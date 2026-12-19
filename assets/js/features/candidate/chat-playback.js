// Both the preview and the call use the same 24 kHz, mono PCM output.
window.playLingxin=async function playLingxin(context,id,signal,onReady){
  let nextTime=0,tail,carry,buffered=0;
  const playing=new Set(),chunks=[];
  const controller=new AbortController();
  const stop=()=>{
    controller.abort();
    for(const node of playing){
      node.onended=null;
      node.stop();
      node.disconnect();
    }
    playing.clear();
  };
  signal.throwIfAborted();
  signal.addEventListener('abort',stop,{once:true});
  function schedule(){
    if(!buffered)return;
    const bytes=new Uint8Array(buffered);
    let offset=0;
    for(const block of chunks){bytes.set(block,offset);offset+=block.length;}
    chunks.length=buffered=0;
    const samples=new DataView(bytes.buffer);
    const sound=context.createBuffer(1,bytes.length/2,24000);
    const channel=sound.getChannelData(0);
    for(let i=0;i<channel.length;i++)channel[i]=samples.getInt16(i*2,true)/32768;
    const source=context.createBufferSource();
    source.buffer=sound;
    source.connect(context.destination);
    playing.add(source);
    tail=new Promise(resolve=>{
      source.onended=()=>{playing.delete(source);source.disconnect();resolve();};
    });
    if(!nextTime)onReady?.();
    nextTime=Math.max(nextTime,context.currentTime+.015);
    source.start(nextTime);
    nextTime+=sound.duration;
  }
  try{
    const result=await fetch('/api/chat/speech',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({id}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(35000)])});
    if(!result.ok || result.headers.get('Content-Type')!=='audio/pcm')throw Error('synthesis');
    const reader=result.body.getReader();
    for(;;){
      const {value,done}=await reader.read();
      signal.throwIfAborted();
      if(done)break;
      if(!value.length)continue;
      // Network chunks need not end at a sample boundary.
      let bytes=value;
      if(carry!==undefined){
        bytes=new Uint8Array(value.length+1);bytes[0]=carry;bytes.set(value,1);carry=undefined;
      }
      if(bytes.length%2){carry=bytes.at(-1);bytes=bytes.subarray(0,-1);}
      chunks.push(bytes);buffered+=bytes.length;
      if(buffered>=4800)schedule();
    }
    if(carry!==undefined)throw Error('truncated');
    schedule();
    if(!tail)throw Error('empty');
    await Promise.race([tail,new Promise((_,reject)=>{
      signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
    })]);
  }catch(err){
    stop();
    throw err;
  }finally{signal.removeEventListener('abort',stop);}
};
