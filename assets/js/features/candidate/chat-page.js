(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
  const notesKey='comate.candidate.private-notes.v1';
  const bars=Array.from({length:19},()=>$('meter').appendChild(el('i','')));
  let active,available,phase='idle';
  function show(view){
    for(const id of ['home','call','result','notes'])$(id).hidden=view!==id;
    $('privacy').open=false;
    stopPreview();
    document.body.classList.toggle('live',view==='call');
    document.querySelector('header').hidden=view==='call';
    window.scrollTo(0,0);
  }
  function setPhase(next){
    phase=next;
    if(active && next==='listening')active.retry=null;
    $('call').dataset.phase=next;
    $('state').textContent=({opening:'正在连接',listening:active?.voice.localMode()?'正在听 · 本机识别':'正在听',
      speaking:'正在说 · 点圆圈打断',waiting:'想一想…',paused:'已静音',error:'已暂停',transcribing:'正在听清这句话…'})[next];
    $('mute').disabled=['error','opening'].includes(next);
    $('mute').setAttribute('aria-pressed',String(next==='paused'));
    $('mute').title=next==='paused'?'继续通话':'静音';
    $('mute').setAttribute('aria-label',$('mute').title);
    $('interrupt').disabled=!['speaking','waiting'].includes(next);
    $('trouble').hidden=next!=='error';
  }
  function level(value){
    $('meter').setAttribute('aria-valuenow',Math.round(value*100));
    for(const [i,bar] of bars.entries()){
      const weight=(1-Math.abs(i-9)*.075)*(.8+.2*Math.sin(performance.now()/92+i*3));
      bar.style.height=5+Math.round(value*43*weight)+'px';
    }
  }
  let preview;
  function stopPreview(){
    if(!preview)return;
    preview.controller.abort();
    preview.audio.close().catch(()=>{});
    preview=null;
    $('preview-state').textContent='';
    $('preview').textContent='试听龙安灵心';
  }
  $('preview').onclick=async()=>{
    if(preview){stopPreview();return;}
    const current=preview={audio:new AudioContext(),controller:new AbortController()};
    $('preview').textContent='停止试听';
    $('preview-state').textContent='正在准备试听…';
    try{
      await current.audio.resume();
      await window.playLingxin(current.audio,'preview',current.controller.signal,()=>{
        $('preview-state').textContent='试听中';
      });
    }catch{
      if(preview===current){
        stopPreview();
        $('preview-state').textContent='暂时无法试听，请稍后再试。';
      }
    }finally{if(preview===current)stopPreview();}
  };
  const privacy=$('privacy');
  privacy.ontoggle=()=>{if(!privacy.open)stopPreview();};
  document.addEventListener('click',event=>{
    if(privacy.open && !privacy.contains(event.target))privacy.open=false;
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && privacy.open){
      privacy.open=false;
      privacy.querySelector('summary').focus();
    }
  });
  async function status(){
    if(location.protocol==='file:')return;
    try{
      const response=await fetch('/api/chat/status',{signal:AbortSignal.timeout(4000)});
      if(!response.ok)return;
      const info=await response.json();
      if(!info.voice)return;
      $('preview').hidden=!info.lingxin || !window.AudioContext;
      $('voice-state').textContent=info.lingxin?'需要朗读的 AI 回复和语气指令会交给阿里云百炼合成语音。试听使用固定短句。':'AI 回复使用系统音色朗读。';
      $('web-state').textContent=info.web?'搜索使用 Tavily 和 GitHub。':'搜索范围为 GitHub 开源项目。';
      return info;
    }catch{return;}
  }
  const initialStatus=status();
  async function connect(){
    available=await status();
    if(available)return;
    // A standalone file cannot access the microphone service's same-origin APIs.
    // Check reachability only after a tap, before leaving the current page.
    const origin='http://127.0.0.1:8798';
    if(location.origin===origin)throw Error();
    await fetch(origin+'/api/chat/status',{mode:'no-cors',signal:AbortSignal.timeout(3000)});
    location.assign(origin+'/candidate/chat.html');
  }
  async function post(path,body,signal,ms=34000){
    const response=await fetch('/api/chat/'+path,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),signal:AbortSignal.any([signal,AbortSignal.timeout(ms)])});
    const result=await response.json();
    if(!response.ok)throw Error(result.error || '本机服务暂时无法完成请求。');
    return result;
  }
  function cancel(s){
    s.pending?.abort();
    s.pending=null;
  }
  async function answer(s,text){
    if(s!==active)return;
    if(text)s.turns.push({answer:text,reply:''});
    s.retry='reply';
    s.voice.wait();
    const controller=s.pending=new AbortController();
    try{
      const complete=s.turns.filter(t=>t.reply);
      // Keep the opening context and recent conversation, including the latest utterance.
      const turns=[...(complete.length>14?[complete[0]]:[]),...complete.slice(-14),s.turns.at(-1)];
      const data=await post('reply',{allowCloud:true,turns},controller.signal,38000);
      if(active!==s || s.pending!==controller)return;
      if(!data.reply)throw Error();
      s.turns.at(-1).reply=data.reply;
      for(const item of data.sources||[])s.links.set(item.url,item.title);
      s.pending=null;
      s.retry='speak';
      s.speechId=data.speechId;
      s.voice.speak(data.reply,s.speechId);
    }catch{
      if(active===s && s.pending===controller)s.voice.error('刚才没能接上回复。点重试，不用重新说。');
    }
  }
  function stop(s){
    clearInterval(s.timer);
    cancel(s);
    s.voice.close();
  }
  $('start').onclick=async()=>{
    $('connection').textContent='';
    $('start').disabled=true;
    $('start-label').textContent='连接中…';
    try{
      available=await initialStatus;
      if(!available?.assistant)await connect();
      if(!available || $('home').hidden)return;
      if(!available.assistant)throw Error();
    }catch{
      $('connection').textContent='语音暂时连不上，稍后再试一次吧。';
      return;
    }finally{
      $('start').disabled=false;
      $('start-label').textContent='开始聊聊';
    }
    if(!navigator.mediaDevices?.getUserMedia || (!available.lingxin && !window.speechSynthesis) || !window.AudioWorkletNode ||
       (!available.local && !window.SpeechRecognition && !window.webkitSpeechRecognition)){
      $('connection').textContent='当前浏览器不支持语音，请用 Chrome 或 Edge 试试。';return;
    }
    const s=active={turns:[],links:new Map(),start:Date.now()};
    s.voice=createVoiceCall({local:available.local,lingxin:available.lingxin,phase:setPhase,level,
      onText:text=>answer(s,text),onError:message=>{$('problem').textContent=message;}});
    $('timer').textContent='00:00';
    show('call');
    setPhase('opening');
    s.timer=setInterval(()=>{
      const seconds=Math.floor((Date.now()-s.start)/1000);
      $('timer').textContent=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
    },1000);
    try{await s.voice.open();}
    catch(e){
      if(active!==s)return;
      stop(s);active=null;
      $('connection').textContent=e.name==='NotAllowedError'?'麦克风权限未开启，请允许后再试。':'没能打开麦克风。请检查设备，使用 Chrome 或 Edge 重试。';
      show('home');
    }
  };
  $('interrupt').onclick=()=>{
    cancel(active);
    active.retry=null;
    active.voice.listen();
  };
  $('mute').onclick=()=>{
    const s=active;
    if(phase==='paused')s.voice.listen();
    else {cancel(s);s.retry=null;s.voice.pause();}
  };
  $('retry').onclick=()=>{
    const s=active;
    if(s.retry==='reply')answer(s);
    else if(s.retry==='speak' && s.turns.at(-1)?.reply)s.voice.speak(s.turns.at(-1).reply,s.speechId);
    else s.voice.listen();
  };
  $('end').onclick=()=>{
    const s=active;
    stop(s);
    if(!s.turns.length){home();return;}
    $('approval').hidden=$('keep').hidden=true;
    $('approval').open=$('consent').checked=false;
    $('keep').disabled=$('consent').disabled=false;
    $('submit').disabled=true;
    $('submit').textContent='确认分享';
    $('save-state').textContent='';
    $('keep').textContent='存入本机手记';
    $('sources').replaceChildren();
    for(const [url,title] of s.links){
      const link=el('a',title+' ↗');
      link.href=url;link.target='_blank';link.rel='noopener noreferrer';
      $('sources').append(link);
    }
    show('result');
    summarize(s);
  };

  const render=note=>[el('h2',note.title),...(note.quote?[el('blockquote',note.quote)]:[]),el('p',note.body||note.step)];
  async function summarize(s){
    const controller=s.pending=new AbortController();
    $('retry-summary').hidden=true;
    $('insight').textContent='正在整理这次聊天…';
    try{
      const answers=[];
      let size=0;
      for(const t of [...s.turns].reverse()){
        size+=JSON.stringify(t.answer).length+1;
        if(size>58000)break;
        answers.unshift(t.answer);
      }
      const data=await post('summary',{allowCloud:true,answers},controller.signal);
      if(s!==active)return;
      s.note={title:data.title,body:data.body,date:new Date().toLocaleDateString('zh-CN')};
      $('insight').replaceChildren(...render(s.note));
      if(answers.length<s.turns.length)$('insight').append(el('small','本次手记仅依据最近 '+answers.length+' 次发言。'));
      $('keep').hidden=false;
      if(data.draft && available.local){
        s.draft=data.draft;
        s.alias='JY';
        $('review-title').textContent='可选分享 · '+s.draft.rows.length+' 条工作经历（代号 '+s.alias+'）';
        $('review').replaceChildren(...s.draft.rows.map(r=>el('blockquote',r.quote)));
        $('approval').hidden=false;
      }
    }catch{
      if(active!==s)return;
      $('insight').textContent='暂时没能整理出手记。没有向招聘方分享任何内容。';
      $('retry-summary').hidden=false;
    }
  }
  $('retry-summary').onclick=()=>summarize(active);
  $('consent').onchange=()=>{$('submit').disabled=!$('consent').checked;};
  $('submit').onclick=async()=>{
    const s=active;
    if(!s.draft||!$('consent').checked||$('submit').disabled)return;
    $('submit').disabled=$('consent').disabled=$('done').disabled=true;
    $('save-state').textContent='正在写入…';
    const controller=s.pending=new AbortController();
    try{
      const result=await post('confirm',{id:s.draft.id,alias:s.alias,consent:true},controller.signal);
      if(!['saved','duplicate'].includes(result.status))throw Error();
      $('save-state').textContent='已写入本机招聘 Excel。';
      $('submit').textContent='已分享';
      s.draft=null;
    }catch(e){
      $('save-state').textContent=e.message.includes('过期')?e.message:'未能确认写入。请检查服务并关闭 Excel 后重试。';
      $('submit').disabled=$('consent').disabled=false;
    }finally{$('done').disabled=false;}
  };

  function discard(){
    if(!active)return;
    stop(active);
    const id=active.draft?.id;
    if(id)fetch('/api/chat/discard',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id}),keepalive:true}).catch(()=>{});
    active=null;
  }
  function home(){
    discard();
    for(const id of ['entries','insight','review','sources'])$(id).replaceChildren();
    show('home');
  }
  window.addEventListener('pagehide',home);
  $('done').onclick=$('close-notes').onclick=home;
  function notes(){
    try{
      const list=JSON.parse(localStorage.getItem(notesKey)||'[]');
      return Array.isArray(list)?list.filter(n=>n&&n.date&&n.title&&(n.body||n.step)):[];
    }catch{return [];}
  }
  $('keep').onclick=()=>{
    if(!active?.note)return;
    try{
      localStorage.setItem(notesKey,JSON.stringify([active.note,...notes()]));
      $('keep').textContent='已存入本机手记';$('keep').disabled=true;
    }catch{$('keep').textContent='请检查浏览器存储权限';}
  };
  $('history').onclick=()=>{
    const list=notes();
    $('entries').replaceChildren(...list.map(note=>{
      const entry=el('article','');
      entry.append(el('time',note.date),...render(note));
      return entry;
    }));
    if(!list.length)$('entries').textContent='你主动保存的小结会留在这个浏览器里。';
    $('clear').hidden=!list.length;
    show('notes');
  };
  $('clear').onclick=()=>{
    if(!confirm('清空此浏览器里的全部私人手记？此操作无法撤回。'))return;
    try{localStorage.removeItem(notesKey); $('history').click();}
    catch{$('entries').textContent='无法清空，请检查浏览器存储权限。';}
  };
})();
