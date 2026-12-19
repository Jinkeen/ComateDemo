import {readFile} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {randomUUID} from 'node:crypto';

const model='qwen-audio-3.1-tts-plus';
const voice='longanlingxin_v3.1';
const directions={
  comfort:'请说普通话。像和熟悉的朋友通电话，声音轻柔，语速稍慢，留出自然的呼吸停顿。安慰要真诚克制，不要念稿。',
  celebrate:'请说普通话。听到朋友的好消息，含着笑意，明快、自然，别夸张。',
  advice:'请说普通话。像坐在朋友身边一起想办法，语气平和，重点说清楚，避免播报腔。',
  search:'请说普通话。像跟朋友分享刚查到的信息，清楚轻松，数字和专有名词稍慢。',
  talk:'请说普通话。像给熟悉的朋友打电话，亲切放松，有自然的轻重音和停顿，避免客服腔。'
};
export async function voiceConfig(){
  let env={};
  try{env=parseEnv(await readFile(new URL('./.env',import.meta.url),'utf8'));}catch{}
  const token=(process.env.DASHSCOPE_API_KEY||env.DASHSCOPE_API_KEY||'').trim();
  const workspace=(process.env.DASHSCOPE_WORKSPACE_ID||env.DASHSCOPE_WORKSPACE_ID||'').trim();
  if(!token || (workspace && !/^[a-z0-9][a-z0-9-]{0,62}$/i.test(workspace)))return null;
  const host=workspace?workspace+'.cn-beijing.maas.aliyuncs.com':'dashscope.aliyuncs.com';
  return {token,url:'wss://'+host+'/api-ws/v1/inference'};
}

const connect=({url,token})=>new WebSocket(url,{headers:{Authorization:'Bearer '+token}});

// One socket per utterance, closed immediately when the caller interrupts.
export function synthesize({config,text,style,signal,write,dial=connect}){
  return new Promise((resolve,reject)=>{
    if(signal.aborted)return reject(Error('aborted'));
    const socket=dial(config);
    socket.binaryType='arraybuffer';
    const id=randomUUID();
    let done=false,started=false,size=0;
    const stop=reason=>{
      if(done)return;
      done=true;
      clearTimeout(timer);
      signal.removeEventListener('abort',abort);
      try{socket.close();}catch{}
      if(reason)reject(Error(reason));else resolve();
    };
    const abort=()=>stop('aborted');
    const timer=setTimeout(()=>stop('timeout'),30000);
    signal.addEventListener('abort',abort,{once:true});
    const send=(action,payload)=>{
      try{socket.send(JSON.stringify({header:{action,task_id:id,streaming:'duplex'},payload}));}
      catch{stop('send');}
    };
    socket.onopen=()=>{
      if(done)return;
      send('run-task',{task_group:'audio',task:'tts',function:'SpeechSynthesizer',model,
        parameters:{text_type:'PlainText',voice,format:'pcm',sample_rate:24000,enable_ssml:false,
          instruction:directions[style]||directions.talk},input:{}});
    };
    socket.onmessage=({data})=>{
      if(done)return;
      try{
        if(data instanceof ArrayBuffer){
          if(!started || !data.byteLength)return;
          size+=data.byteLength;
          if(size>48000*150)return stop('length');
          write(Buffer.from(data));
          return;
        }
        const {header}=JSON.parse(data);
        if(header.task_id && header.task_id!==id)return stop('mismatch');
        switch(header.event){
          case 'task-started':
            if(started)return;
            started=true;
            send('continue-task',{input:{text}});
            send('finish-task',{input:{}});
            break;
          case 'task-finished':
            stop(size && size%2===0?null:'audio');
            break;
          case 'task-failed':stop('rejected');break;
        }
      }catch{stop('invalid');}
    };
    socket.onerror=()=>stop('connection');
    socket.onclose=()=>stop('closed');
  });
}

// Only short-lived AI replies and the static preview can reach the speech provider.
export function voiceService({config=voiceConfig,dial}={}){
  const queue=new Map();
  let inflight=0;
  function issue(text,style){
    if(queue.size>=16)queue.delete(queue.keys().next().value);
    const id=randomUUID();
    const expiry=setTimeout(()=>queue.delete(id),180000);
    expiry.unref();
    queue.set(id,{text,style,tries:0});
    return id;
  }
  async function play(id,res,json,signal){
    const entry=id==='preview' ? {
      text:'嗨，今天过得怎么样？要是有点累，咱们就慢慢聊，不着急。',style:'talk',tries:0
    } : queue.get(id);
    if(!entry || entry.tries>=3)return json(410,{error:'这条语音已过期。'});
    const settings=await config();
    if(!settings)return json(503,{error:'请配置百炼北京地域密钥。'});
    if(inflight>=2)return json(429,{error:'上一条语音还在合成，请稍后重试。'});
    entry.tries++;
    inflight++;
    try{
      await synthesize({config:settings,...entry,signal,dial,write:chunk=>{
        if(!res.headersSent)res.writeHead(200,{'Content-Type':'audio/pcm','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
        res.write(chunk);
      }});
      res.end();
    }catch{
      if(signal.aborted||res.destroyed)return;
      if(res.headersSent)return res.destroy();
      return json(502,{error:'龙安灵心合成失败，请检查百炼密钥、业务空间和网络。'});
    }finally{inflight--;}
  }
  return {configured:async()=>Boolean(await config()),issue,play};
}
