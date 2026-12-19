// Hands-free, half-duplex turns. No persistent audio, no transcription while speaking.
window.createVoiceCall=function({phase,level,onText,onError,local,lingxin}){
  const Native=window.SpeechRecognition||window.webkitSpeechRecognition;
  const synth=window.speechSynthesis;
  let audio,stream,worklet,source,rec,utterance,timeout,guard,mode='idle',generation=0;
  let localMode=!Native,recognitionText='',pieces=[],startAt=0,lastVoiced=0,voiced=0,noise=.005;
  let running=true,request;
  function set(next){mode=next;phase(next);}
  function reset(){
    generation++;
    clearTimeout(timeout);
    clearTimeout(guard);
    request?.abort();
    request=null;
    const previous=rec;
    rec=null;
    try{previous?.abort();}catch{}
    utterance=null;
    synth?.cancel();
    recognitionText='';
    pieces=[];
    startAt=lastVoiced=voiced=0;
    stream?.getTracks().forEach(t=>t.enabled=false);
    level(0);
  }
  function error(message){
    if(!running)return;
    reset();
    set('error');
    onError(message);
  }
  function deliver(text){
    if(!running || !text.trim())return;
    reset();
    set('waiting');
    onText(text.trim().slice(0,3200));
  }
  function debounce(ms){
    clearTimeout(timeout);
    timeout=setTimeout(()=>{
      if(mode!=='listening')return;
      if(recognitionText) deliver(recognitionText);
      else if(localMode && voiced>0.19)convert();
    },ms);
  }
  function capture(samples){
    if(!running || mode!=='listening')return;
    let sum=0;
    for(const x of samples)sum+=x*x;
    const rms=Math.sqrt(sum/samples.length);
    const loud=rms>Math.max(.014,noise*2.5);
    level(Math.min(1,Math.max(0,rms-noise)*8));
    const duration=samples.length/audio.sampleRate;
    if(!loud)noise=noise*.95+Math.min(.024,rms)*.05;
    const now=performance.now();
    if(localMode){
      pieces.push(samples);
      // Keep a short pre-roll: speech detection should not cut off the first syllable.
      if(!startAt && pieces.length*duration>.38)pieces.shift();
      if(loud){
        startAt ||= now;
        voiced+=duration;
        lastVoiced=now;
        debounce(1350);
      }
      if(startAt && voiced<=.19 && now-lastVoiced>600){
        pieces=[];startAt=voiced=0;
      }
      if(startAt && now-startAt>=89000) convert();
    }
  }
  async function convert(){
    if(mode!=='listening')return;
    const blocks=pieces;
    reset();
    set('transcribing');
    const version=generation;
    const controller=request=new AbortController();
    try{
      const one=new Float32Array(blocks.length*blocks[0].length);
      blocks.forEach((b,i)=>one.set(b,i*b.length));
      const ratio=audio.sampleRate/16000;
      const pcm=new Int16Array(Math.floor(one.length/ratio));
      for(let i=0;i<pcm.length;i++){
        let start=Math.floor(i*ratio),end=Math.floor((i+1)*ratio),sum=0;
        for(let j=start;j<end;j++)sum+=one[j];
        pcm[i]=Math.min(32767,Math.max(-32768,Math.round(sum*32767/(end-start))));
      }
      const response=await fetch('/api/chat/transcribe',{method:'POST',headers:{'Content-Type':'audio/pcm'},
        body:pcm.buffer,signal:AbortSignal.any([controller.signal,AbortSignal.timeout(30000)])});
      if(!response.ok)throw Error();
      const {text}=await response.json();
      if(version!==generation || !running)return;
      if(text)deliver(text);
      else error('这句没听清，点重试再说一次。');
    }catch{if(version===generation)error('本机语音识别暂时不可用，检查中文语音组件后重试。');}
  }
  function listen(){
    if(!running)return;
    reset();
    if(!stream?.active){error('麦克风已断开，请重新接入。');return;}
    stream.getAudioTracks().forEach(t=>t.enabled=true);
    set('listening');
    if(localMode)return;
    const speech=rec=new Native();
    speech.lang='zh-CN';
    speech.continuous=true;
    speech.interimResults=true;
    const fallback=()=>{
      if(speech!==rec)return;
      if(recognitionText)deliver(recognitionText);
      else if(local && worklet){
        localMode=true;
        listen();
      }else error('转写服务暂不可用，请检查网络或使用 Chrome 浏览器。');
    };
    speech.onresult=e=>{
      if(rec!==speech)return;
      recognitionText=Array.from(e.results,r=>r[0]?.transcript||'').join('').trim();
      // A short pause after a connective is unlikely to end the speaker's turn.
      const unfinished=/(然后|其实|就是|因为|所以|我觉得|比如|还有|但是|嗯|呃)[，。 ]*$/.test(recognitionText);
      debounce(unfinished?2350:e.results[e.results.length-1].isFinal?1100:1500);
    };
    speech.onerror=e=>{
      if(rec!==speech)return;
      if(['not-allowed','audio-capture'].includes(e.error))error('请在浏览器里允许使用麦克风，再试一次。');
      else if(e.error!=='no-speech')fallback();
    };
    speech.onend=()=>{
      if(rec!==speech)return;
      rec=null;
      if(!recognitionText)timeout=setTimeout(listen,300);
      else debounce(1200);
    };
    try{speech.start();}catch{fallback();}
  }
  async function open(){
    audio=new AudioContext();
    await audio.resume();
    if(!running)return;
    const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(!running){mic.getTracks().forEach(t=>t.stop());return;}
    stream=mic;
    source=audio.createMediaStreamSource(mic);
    const path=new URL('../assets/js/features/candidate/chat-audio.js',location.href);
    await audio.audioWorklet.addModule(path.href);
    if(!running)return;
    worklet=new AudioWorkletNode(audio,'mic-buffer');
    worklet.port.onmessage=e=>capture(e.data);
    // The processor leaves its output silent. No microphone playback.
    source.connect(worklet).connect(audio.destination);
    mic.getAudioTracks()[0].onended=()=>{if(running)error('麦克风已断开，请重新开始通话。');};
    listen();
  }
  function speak(text,speechId){
    if(!running)return;
    reset();
    if(lingxin){
      if(!speechId){error('龙安灵心未配置，请检查百炼设置后刷新。');return;}
      const version=generation;
      const controller=request=new AbortController();
      set('waiting');
      window.playLingxin(audio,speechId,controller.signal,()=>{
        if(version===generation)set('speaking');
      }).then(()=>{
        if(version===generation)timeout=setTimeout(listen,240);
      }).catch(()=>{
        if(version===generation)error('龙安灵心暂时无法播放。请检查百炼配置和网络，再点重试。');
      });
      return;
    }
    set('speaking');
    const line=utterance=new SpeechSynthesisUtterance(text);
    line.lang='zh-CN';
    const voices=synth.getVoices().filter(v=>/^zh[-_]CN/i.test(v.lang));
    line.voice=voices.find(v=>v.localService && /Huihui|Yaoyao|晓晓|Xiaoxiao|慧慧/.test(v.name))||voices.find(v=>v.localService)||voices[0]||null;
    line.rate=1.04;
    line.onend=()=>{
      if(utterance!==line)return;
      clearTimeout(guard);
      timeout=setTimeout(listen,280);
    };
    line.onerror=()=>{if(utterance===line)error('播放失败，请检查系统中文语音和扬声器。');};
    guard=setTimeout(()=>{if(utterance===line)error('语音播放超时，请点重试。');},Math.max(18000,text.length*500));
    synth.speak(line);
  }
  return {open,listen,speak,error,localMode:()=>localMode,
    wait(){reset();set('waiting');},
    pause(){reset();set('paused');},
    close(){
      if(!running)return;
      running=false;
      reset();
      stream?.getTracks().forEach(t=>t.stop());
      source?.disconnect();
      worklet?.disconnect();
      if(worklet)worklet.port.onmessage=null;
      audio?.close().catch(()=>{});
    }
  };
};
