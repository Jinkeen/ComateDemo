import {test} from 'node:test';
import assert from 'node:assert/strict';
import {voiceService,synthesize} from './chat-tts.mjs';
import {createApp} from './profile-ai.mjs';

test('Bailian streams just the AI reply, with selected voice and scenario',async t=>{
  const frames=[];
  let closed=false;
  const dial=()=>{
    const socket={
      send(s){
        const event=JSON.parse(s);
        frames.push(event);
        const {action,task_id}=event.header;
        const notify=event=>socket.onmessage({data:JSON.stringify({header:{event,task_id}})});
        if(action==='run-task')queueMicrotask(()=>notify('task-started'));
        if(action==='finish-task')queueMicrotask(()=>{
          socket.onmessage({data:new Uint8Array([0,1,2]).buffer});
          socket.onmessage({data:new Uint8Array([3,4,5]).buffer});
          notify('task-finished');
        });
      },
      close(){closed=true;}
    };
    queueMicrotask(()=>socket.onopen());
    return socket;
  };
  const reply='今天你已经很尽力了，咱们慢慢来。';
  const token='fake-credential';
  const tts=voiceService({config:async()=>({token}),dial});
  const server=createApp({key:()=>token,tts,send:async()=>Response.json({choices:[{message:{content:JSON.stringify({reply})}}]})});
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port;
  const post=(path,body,origin=base)=>fetch(base+'/api/chat/'+path,{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const status=await (await fetch(base+'/api/chat/status')).json();
  assert.equal(status.lingxin,true);
  assert.ok(!JSON.stringify(status).includes(token));
  assert.equal((await post('speech',{id:'preview'},'https://example.com')).status,403);
  assert.equal((await post('speech',{id:'preview',text:'not allowed'})).status,400);
  assert.equal((await post('speech',{id:'invalid'})).status,410);
  assert.equal(frames.length,0);
  const result=await (await post('reply',{allowCloud:true,turns:[{answer:'我担心实习，安慰我',reply:''}]})).json();
  const res=await post('speech',{id:result.speechId});
  assert.equal(res.status,200);
  assert.equal(res.headers.get('content-type'),'audio/pcm');
  assert.deepEqual([...new Uint8Array(await res.arrayBuffer())],[0,1,2,3,4,5]);
  assert.equal(closed,true);
  assert.deepEqual(frames.map(f=>f.header.action),['run-task','continue-task','finish-task']);
  assert.equal(frames[0].payload.parameters.voice,'longanlingxin_v3.1');
  assert.equal(frames[0].payload.model,'qwen-audio-3.1-tts-plus');
  assert.equal(frames[0].payload.parameters.sample_rate,24000);
  assert.match(frames[0].payload.parameters.instruction,/轻柔/);
  assert.equal(frames[1].payload.input.text,reply);
  assert.doesNotMatch(JSON.stringify(frames),/实习|fake-credential/);
});
test('interruption closes the socket and drops late chunks',async()=>{
  let socket,closed=false,played=false;
  const controller=new AbortController();
  const run=synthesize({dial:()=>socket={close(){closed=true;}},signal:controller.signal,write(){played=true;}});
  controller.abort();
  await assert.rejects(run,/aborted/);
  socket.onmessage({data:new ArrayBuffer(100)});
  assert.equal(closed,true);
  assert.equal(played,false);
});
test('no key, no cloud synthesis, no false preview',async()=>{
  let code;
  const service=voiceService({config:async()=>null,dial:()=>assert.fail()});
  assert.equal(await service.configured(),false);
  await service.play('preview',{},status=>code=status,new AbortController().signal);
  assert.equal(code,503);
});
