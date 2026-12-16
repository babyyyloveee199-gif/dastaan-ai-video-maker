'use strict';
const $=id=>document.getElementById(id);
let imageFiles=[],voiceFile=null,musicFile=null,ratio='portrait',recorder=null,recordStream=null,recordChunks=[],voiceUrl=null;
const split=t=>t.split(/(?<=[.!?।])\s+|\n+/).map(x=>x.trim()).filter(Boolean);
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function setStatus(msg,pct){$('status').textContent=msg;if(pct!==undefined){$('percent').textContent=Math.round(pct)+'%';$('progress').style.width=Math.max(0,Math.min(100,pct))+'%'}}
function refresh(){const scenes=split($('story').value);$('chars').textContent=$('story').value.length+' अक्षर';$('scenes').textContent=scenes.length+' scenes';$('preview').innerHTML=scenes.length?scenes.map((s,i)=>'<div class="scene-row"><span>'+(i+1).toString().padStart(2,'0')+'</span><p>'+esc(s)+'</p></div>').join(''):'<div class="empty">पहले अपनी कहानी लिखें।</div>'}
$('story').addEventListener('input',refresh);
document.querySelectorAll('.choice').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.choice').forEach(x=>x.classList.remove('active'));b.classList.add('active');ratio=b.dataset.ratio}));
$('images').addEventListener('change',e=>{imageFiles=[...e.target.files].filter(f=>f.type.startsWith('image/'));$('imageList').textContent=imageFiles.length?imageFiles.length+' image(s): '+imageFiles.map(f=>f.name).join(', '):'बिना फोटो के cinematic animated backgrounds बनेंगे।'});
function setVoice(file){voiceFile=file;if(voiceUrl)URL.revokeObjectURL(voiceUrl);voiceUrl=file?URL.createObjectURL(file):null;$('voicePreview').hidden=!file;if(file){$('voicePreview').src=voiceUrl;$('audioName').textContent='Selected: '+file.name}else $('audioName').textContent='MP3, WAV, M4A या फोन की recording।'}
$('audio').addEventListener('change',e=>{if(e.target.files[0])setVoice(e.target.files[0])});
$('music').addEventListener('change',e=>{musicFile=e.target.files[0]||null;$('musicName').textContent=musicFile?'Music: '+musicFile.name:'अपनी music file जोड़ें। Export में narration के पीछे धीमी music चलेगी।'});
$('speak').addEventListener('click',()=>{const t=$('story').value.trim();if(!t)return setStatus('पहले narration लिखें।');if(!('speechSynthesis'in window))return setStatus('इस browser में voice preview उपलब्ध नहीं।');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=/[\u0900-\u097F]/.test(t)?'hi-IN':'en-IN';u.rate=.92;const v=speechSynthesis.getVoices().find(x=>x.lang.toLowerCase().startsWith(u.lang.slice(0,2)));if(v)u.voice=v;speechSynthesis.speak(u);setStatus('Voice preview चल रहा है। Export में आवाज़ के लिए record या upload करें।')});
$('stopSpeak').addEventListener('click',()=>{if('speechSynthesis'in window)speechSynthesis.cancel();setStatus('Voice preview रोक दिया गया।')});
$('record').addEventListener('click',async()=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('इस browser में microphone recording supported नहीं है।');recordStream=await navigator.mediaDevices.getUserMedia({audio:true});recordChunks=[];recorder=new MediaRecorder(recordStream);recorder.ondataavailable=e=>{if(e.data.size)recordChunks.push(e.data)};recorder.onstop=()=>{const blob=new Blob(recordChunks,{type:recorder.mimeType||'audio/webm'});setVoice(new File([blob],'dastaan-narration.webm',{type:blob.type}));recordStream.getTracks().forEach(t=>t.stop());recordStream=null;$('recDot').classList.remove('live');$('recState').textContent='Recording तैयार — preview सुनें';$('record').disabled=false;$('stopRecord').disabled=true};recorder.start();$('recDot').classList.add('live');$('recState').textContent='Recording चल रही है…';$('record').disabled=true;$('stopRecord').disabled=false}catch(e){$('recState').textContent=e.message||'Microphone permission नहीं मिली।'}}
);
$('stopRecord').addEventListener('click',()=>{if(recorder&&recorder.state!=='inactive')recorder.stop()});
function loadImage(file){return new Promise((resolve,reject)=>{const im=new Image(),url=URL.createObjectURL(file);im.onload=()=>resolve({im,url});im.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Image load failed'))};im.src=url})}
function cover(ctx,img,w,h,p,motion){const scale=Math.max(w/img.width,h/img.height)*(motion==='none'?1:1+.10*p),sw=w/scale,sh=h/scale,pan=motion==='pan'||motion==='both',sx=pan?(img.width-sw)*p:(img.width-sw)/2,sy=pan?(img.height-sh)*(1-p):(img.height-sh)/2;ctx.drawImage(img,sx,sy,sw,sh,0,0,w,h)}
function wrap(ctx,text,max){const lines=[];let line='';for(const word of text.split(/\s+/)){const test=line?line+' '+word:word;if(ctx.measureText(test).width>max&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);return lines.slice(0,6)}
function paint(ctx,w,h,scene,index,p,imgs,motion,clean){if(imgs.length)cover(ctx,imgs[index%imgs.length].im,w,h,p,motion);else{const g=ctx.createLinearGradient(w*(.08+.2*p),0,w*(.9-.12*p),h);g.addColorStop(0,'#17142f');g.addColorStop(.48,'#3b315f');g.addColorStop(1,'#102b3d');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.save();ctx.globalAlpha=.12;ctx.strokeStyle='#d8caff';ctx.lineWidth=2;for(let i=0;i<8;i++){ctx.beginPath();ctx.arc(w*(.15+i*.11),h*(.2+(i%3)*.2),w*(.08+p*.03),0,Math.PI*2);ctx.stroke()}ctx.restore()}const shade=ctx.createLinearGradient(0,h*.28,0,h);shade.addColorStop(0,'rgba(0,0,0,.08)');shade.addColorStop(1,'rgba(0,0,0,.86)');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.shadowColor='#000';ctx.shadowBlur=clean?5:16;ctx.font=(clean?'600 ':'800 ')+Math.round(w*(clean?.037:.047))+'px system-ui,sans-serif';const lines=wrap(ctx,scene,w*.84),lh=w*.062,base=h*.76-(lines.length-1)*lh/2;lines.forEach((line,i)=>ctx.fillText(line,w/2,base+i*lh,w*.86));ctx.shadowBlur=0;ctx.font='600 '+Math.round(w*.019)+'px system-ui';ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillText('DASTAAN  ✦',w/2,h*.94)}
async function decodeAudioFile(file,ctx){
 const data=await file.arrayBuffer();
 return await ctx.decodeAudioData(data.slice(0));
}
async function makeVideo(){
 const scenes=split($('story').value);
 if(!scenes.length)return setStatus('पहले अपनी कहानी paste करें।');
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return setStatus('Latest Chrome browser में खोलें; video recording support नहीं मिला।');
 const btn=$('make');btn.disabled=true;$('progressWrap').hidden=false;
 if('speechSynthesis'in window)speechSynthesis.cancel();
 let imgs=[],audioCtx=null,stream=null,raf=0,voiceSource=null,musicSource=null;
 try{
  setStatus('Audio और visuals तैयार हो रहे हैं…',2);
  audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  const resumePromise=audioCtx.resume();
  for(const f of imageFiles)imgs.push(await loadImage(f));
  const voiceBuffer=voiceFile?await decodeAudioFile(voiceFile,audioCtx):null;
  const musicBuffer=musicFile?await decodeAudioFile(musicFile,audioCtx):null;
  await resumePromise;
  const w=ratio==='portrait'?720:1280,h=ratio==='portrait'?1280:720,canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),motion=$('motion').value,clean=$('style').value==='clean',sceneMs=Number($('duration').value)*1000;
  const voiceDuration=voiceBuffer?voiceBuffer.duration*1000:0,total=Math.max(scenes.length*sceneMs,voiceDuration);
  const dest=audioCtx.createMediaStreamDestination();
  if(voiceBuffer){voiceSource=audioCtx.createBufferSource();voiceSource.buffer=voiceBuffer;const gain=audioCtx.createGain();gain.gain.value=1;voiceSource.connect(gain);gain.connect(dest)}
  if(musicBuffer){musicSource=audioCtx.createBufferSource();musicSource.buffer=musicBuffer;musicSource.loop=true;const gain=audioCtx.createGain();gain.gain.value=.18;musicSource.connect(gain);gain.connect(dest)}
  stream=canvas.captureStream(30);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
  const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))||'';
  const rec=new MediaRecorder(stream,mime?{mimeType:mime}:undefined),chunks=[];
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  const stopped=new Promise(resolve=>rec.onstop=resolve);
  rec.start(300);
  const audioStart=audioCtx.currentTime+.08;
  if(voiceSource)voiceSource.start(audioStart);
  if(musicSource)musicSource.start(audioStart);
  setStatus('आपका वीडियो render हो रहा है…',5);
  const start=performance.now();
  await new Promise((resolve,reject)=>{
   function frame(now){
    const elapsed=now-start,idx=Math.min(scenes.length-1,Math.floor(elapsed/sceneMs)),p=(elapsed%sceneMs)/sceneMs;
    paint(ctx,w,h,scenes[idx],idx,p,imgs,motion,clean);
    setStatus('Scene '+(idx+1)+' / '+scenes.length+' — rendering…',Math.min(99,5+elapsed/total*94));
    if(elapsed<total)raf=requestAnimationFrame(frame);else resolve();
   }
   try{raf=requestAnimationFrame(frame)}catch(e){reject(e)}
  });
  rec.stop();await stopped;
  const blob=new Blob(chunks,{type:rec.mimeType||'video/webm'});
  if(!blob.size)throw new Error('Video file खाली बनी।');
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='dastaan-video.webm';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),120000);
  setStatus('वीडियो तैयार! '+(blob.size/1048576).toFixed(1)+' MB — Downloads में देखें।',100);
 }catch(e){setStatus('वीडियो नहीं बन पाया: '+(e.message||'कृपया दोबारा कोशिश करें।'))}
 finally{
  cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(t=>t.stop());
  imgs.forEach(x=>URL.revokeObjectURL(x.url));
  if(voiceSource)try{voiceSource.stop()}catch(_){}
  if(musicSource)try{musicSource.stop()}catch(_){}
  if(audioCtx)try{await audioCtx.close()}catch(_){}
  btn.disabled=false;
 }
}
$('make').addEventListener('click',makeVideo);refresh();