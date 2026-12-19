import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import {mkdtemp,rm,rmdir,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from './profile-ai.mjs';
import {evidence,checkReply,writer} from './chat-api.mjs';
import guide from './assets/js/features/candidate/chat-guide.js';

const quote='我组织了一次评审，邀请设计和开发一起确定交付范围。';
const sample={index:1,focus:'团队协作',quote};
const messages=(...answers)=>answers.map((answer,index)=>({answer,reply:index===answers.length-1?'':'听着呢。'}));

test('support persists without turning every response into an interview',()=>{
  const story='我为了找到大厂实习一直在做项目，担心自己会被 AI 替代。';
  assert.equal(guide.mode(messages(story)),'comfort');
  assert.equal(guide.mode(messages(story,'安慰我','我已经说了呀','然后呢')),'comfort');
  assert.equal(guide.mode(messages(story,'安慰我','给点建议')),'advice');
  assert.equal(guide.mode(messages('今天终于拿到实习了')),'celebrate');
  assert.equal(checkReply('你投入的时间值得被看见。你最累的时候是什么？','comfort',[]),'你投入的时间值得被看见。');
  assert.equal(checkReply('你想让我听还是给建议？','comfort',[]),'');
  assert.equal(checkReply('我听着呢。','talk',[{reply:'我听着呢！'}]),'');
  assert.equal(guide.mode(messages('别帮我搜了，我很焦虑')),'comfort');
  assert.equal(guide.keywords(messages('帮我查字节跳动 AI 产品经理的实习，我叫李明，手机号13800000000')).query,'字节跳动 AI 产品经理 实习');
});
test('never write proposed labels, private context, simulations, invented or duplicate quotes',()=>{
  assert.deepEqual(evidence([quote,quote],[sample,{...sample,index:2}]),[sample]);
  for(const text of ['我非常焦虑。'+quote,'如果情况允许，'+quote,'比如说我'+quote,'我没有做。'+quote,'别人说过这句话']){
    assert.deepEqual(evidence([text],[sample]),[]);
  }
  assert.deepEqual(evidence([quote],[{...sample,focus:'天生外向'},{...sample,quote:'我带领大家做事'}]),[]);
});
test('one call: isolate search terms, allow only complete explicit approval, reject forged writes',async t=>{
  const saves=[],lookups=[],prompts=[];
  const app=createApp({key:()=> 'fake',searchKey:()=> 'fake-search',save:async data=>{saves.push(data);return 'saved';},send:async(url,o)=>{
    if(url.startsWith('https://api.github.com/')){
      lookups.push(url);
      return Response.json({items:[{full_name:'demo/one',html_url:'https://github.com/demo/one',description:'sample'}]});
    }
    if(url==='https://api.tavily.com/search'){
      lookups.push(o.body);
      return Response.json({results:[{title:'官网',url:'https://example.org',content:'公开资料'}]});
    }
    assert.equal(url,'https://api.deepseek.com/chat/completions');
    const [{content:prompt},{content}]=JSON.parse(o.body).messages;
    const request=JSON.parse(content);
    prompts.push(prompt);
    const output=request.answers?{title:'一件小事',body:'你提到团队合作。',evidence:[sample]}:
      {reply:request.sources.length?'我找到了一个参考。':'你已经很努力了，今天慢慢来就好。'};
    return Response.json({choices:[{message:{content:JSON.stringify(output)}}]});
  }});
  await new Promise(ok=>app.listen(0,'127.0.0.1',ok));
  t.after(()=>app.close());
  const base='http://127.0.0.1:'+app.address().port;
  const post=(path,obj,origin=base)=>fetch(base+'/api/chat/'+path,{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(obj)});
  const chat=(...answers)=>post('reply',{allowCloud:true,turns:messages(...answers)});
  assert.equal((await post('reply',{allowCloud:false,turns:messages('你好')})).status,400);
  assert.equal((await post('summary',{},'https://example.com')).status,403);
  assert.equal((await post('interview',{})).status,404);
  assert.equal((await chat('很累','安慰我')).status,200);
  assert.match(prompts[0],/这轮只用陈述句/);
  assert.equal(lookups.length,0);
  assert.equal((await (await chat('我叫小明','帮我搜 GitHub 上的开源智能体')).json()).sources.length,1);
  assert.equal((await (await chat('我超级焦虑','帮我查一下腾讯暑期实习什么时候截止')).json()).sources.length,1);
  assert.equal(lookups.length,2);
  assert.doesNotMatch(decodeURIComponent(lookups.join('')),/小明|焦虑|帮我/);
  const summarize=answers=>post('summary',{allowCloud:true,answers}).then(r=>r.json());
  assert.equal((await summarize(['我有点焦虑'])).draft,null);
  const {draft}=await summarize([quote,'我有点焦虑']);
  const data={id:draft.id,consent:true,alias:'JY'};
  assert.equal((await post('confirm',{...data,consent:false})).status,400);
  assert.equal((await post('confirm',{...data,quote:'编造的资料'})).status,400);
  assert.equal(saves.length,0);
  assert.equal((await post('confirm',data)).status,200);
  assert.equal((await post('confirm',data)).status,200);
  assert.deepEqual(saves,[{alias:'JY',id:data.id,turns:[sample]}]);
  const next=await summarize([quote]);
  await post('discard',{id:next.draft.id});
  assert.equal((await post('confirm',{...data,id:next.draft.id})).status,410);
});
test('existing workbook template: append once on retry',{skip:process.platform!=='win32'},async t=>{
  const folder=await mkdtemp(join(tmpdir(),'comate-voice-'));
  const file=join(folder,'test.xlsx');
  t.after(async()=>{await rm(file,{force:true});await rmdir(folder);});
  const save=writer(file);
  const input={id:randomUUID(),alias:'TEST',turns:[sample]};
  assert.deepEqual(await Promise.all([save(input),save(input)]),['saved','duplicate']);
  assert.equal((await readFile(file)).subarray(0,2).toString(),'PK');
});
