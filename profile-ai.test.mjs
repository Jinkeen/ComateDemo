import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp,validate,ground} from './profile-ai.mjs';
const projects=[{action:'我邀请用户测试交互原型。',result:'完成迭代并收集反馈。'},{action:'我搭建了质量校验规则。',result:'共十二个测试用例。'}];
test('only selected action and result are accepted',()=>{
  assert.ok(validate({projects}));
  assert.equal(validate({projects,private:true}),false);
  assert.equal(validate({projects:[{...projects[0],title:'个人资料'}]}),false);
  assert.equal(validate({projects:[]}),false);
});
test('discard misattributed or invented quotes; keep the surrounding sentence',()=>{
  const skills=[{name:'用户研究',quote:'邀请用户测试'},{name:'用户研究',quote:'用户测试交互原型'},
    {name:'虚构能力',quote:'带领团队作出决策'},{name:'质量检验',quote:'搭建了质量校验规则'}];
  assert.deepEqual(ground(projects,{projects:[{index:0,skills}]}),
    [[{name:'用户研究',quote:'我邀请用户测试交互原型'}],[]]);
});
test('same-origin proxy, no keys in responses, no static access to .env',async()=>{
  let calls=0,token='';
  const server=createApp({key:()=>token,send:async(url,o)=>{
    calls++;assert.equal(url,'https://api.deepseek.com/chat/completions');
    const payload=JSON.parse(o.body);assert.equal(payload.model,'deepseek-flash');
    const data=JSON.parse(payload.messages[1].content);
    assert.deepEqual(data.projects[0],{index:0,...projects[0]});
    return Response.json({choices:[{message:{content:JSON.stringify({projects:[{index:0,skills:[{name:'用户测试',quote:'邀请用户测试'}]}]})}}]});
  }});
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const url='http://127.0.0.1:'+server.address().port;
  const post=(origin=url)=>fetch(url+'/api/skills',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({projects})});
  try{
    assert.equal((await fetch(url+'/.env')).status,404);
    assert.equal((await fetch(url+'/profile-ai.mjs')).status,404);
    assert.deepEqual(await (await fetch(url+'/api/skills/status')).json(),{ready:false});
    assert.equal((await post()).status,503);
    token='local-test-only';
    assert.equal((await post('https://example.com')).status,403);
    const response=await post();assert.equal(response.status,200);
    const data=await response.json();
    assert.equal(data.matches[0][0].name,'用户测试');
    assert.equal(JSON.stringify(data).includes(token),false);
    assert.equal(calls,1);
  }finally{await new Promise(ok=>server.close(ok));}
});
