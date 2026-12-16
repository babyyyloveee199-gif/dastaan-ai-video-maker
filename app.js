const $=id=>document.getElementById(id);
let chosenImages=[], audioFile=null, ratio="portrait";
const splitScenes=t=>t.split(/(?<=[.!?।])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
function refresh(){const s=splitScenes($("story").value);$("chars").textContent=$("story").value.length+" characters";$("scenes").textContent=s.length+" scenes";$("preview").innerHTML=s.length?s.map((x,i)=>`<div class="scene"><b>Scene ${i+1}</b> — ${escapeHtml(x)}</div>`).join(""):"Narration likhne par scenes yahan dikhengi."}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("story").addEventListener("input",refresh);
document.querySelectorAll(".choice").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".choice").forEach(x=>x.classList.remove("active"));b.classList.add("active");ratio=b.dataset.ratio}));
$("images").addEventListener("change",e=>{chosenImages=[...e.target.files].filter(f=>f.type.startsWith("image/"));$("imageList").innerHTML=chosenImages.length?chosenImages.map(f=>`<span>${escapeHtml(f.name)}</span>`).join(" · "):"Abhi koi image select nahi ki gayi."});
$("audio").addEventListener("change",e=>{audioFile=e.target.files[0]||null;$("audioName").textContent=audioFile?audioFile.name:"Audio optional hai. Audio ke bina video silent export hoga."});
function loadImage(file){return new Promise((res,rej)=>{const im=new Image();const u=URL.createObjectURL(file);im.onload=()=>res({im,u});im.onerror=rej;im.src=u})}
function drawCover(ctx,img,w,h){const scale=Math.max(w/img.width,h/img.height),sw=w/scale,sh=h/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;ctx.drawImage(img,sx,sy,sw,sh,0,0,w,h)}
$("make").addEventListener("click",async()=>{
 const scenes=splitScenes($("story").value);
 if(!scenes.length){$("status").textContent="Pehle narration paste karein.";return}
 if(!chosenImages.length){$("status").textContent="Kam se kam ek image add karein.";return}
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){$("status").textContent="Is browser mein video recording support nahi mila. Chrome ka latest version try karein.";return}
 const btn=$("make");btn.disabled=true;$("status").textContent="Images load ho rahi hain...";
 let loaded=[];
 try{for(const f of chosenImages)loaded.push(await loadImage(f))}catch(e){$("status").textContent="Kisi image ko load nahi kar paye.";btn.disabled=false;return}
 const w=ratio==="portrait"?720:1280,h=ratio==="portrait"?1280:720,canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;const ctx=canvas.getContext("2d");
 const stream=canvas.captureStream(24);let audioCtx=null,source=null,audioEl=null;
 if(audioFile){try{audioCtx=new AudioContext();audioEl=new Audio();audioEl.src=URL.createObjectURL(audioFile);audioEl.crossOrigin="anonymous";await audioEl.play().catch(()=>{});source=audioCtx.createMediaElementSource(audioEl);const dest=audioCtx.createMediaStreamDestination();source.connect(dest);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));audioEl.pause();audioEl.currentTime=0}catch(e){$("status").textContent="Audio attach nahi ho paya; video silent export hoga."}}
 const mime=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(x=>MediaRecorder.isTypeSupported(x))||"";
 let recorder;try{recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined)}catch(e){$("status").textContent="Is phone par recording format support nahi hua.";btn.disabled=false;return}
 const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 const done=new Promise(resolve=>recorder.onstop=resolve);recorder.start();
 const dur=Number($("duration").value)*1000;const start=performance.now();let lastScene=-1;
 function frame(now){const elapsed=now-start;const idx=Math.min(scenes.length-1,Math.floor(elapsed/dur));if(idx!==lastScene){lastScene=idx;$("status").textContent=`Video render ho raha hai: scene ${idx+1}/${scenes.length}`;}
 const img=loaded[idx%loaded.length].im;drawCover(ctx,img,w,h);
 const grad=ctx.createLinearGradient(0,h*.45,0,h);grad.addColorStop(0,"rgba(0,0,0,0)");grad.addColorStop(1,"rgba(0,0,0,.82)");ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 const text=scenes[idx];ctx.textAlign="center";ctx.fillStyle="white";ctx.shadowColor="black";ctx.shadowBlur=8;
 const maxWidth=w*.84,words=text.split(/\s+/),lines=[];let line="";
 ctx.font=`bold ${Math.round(w*.045)}px sans-serif`;
 for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);
 const lineH=Math.round(w*.06),baseY=h*.78-(lines.length-1)*lineH/2;
 lines.slice(0,5).forEach((l,i)=>ctx.fillText(l,w/2,baseY+i*lineH,maxWidth));
 ctx.shadowBlur=0;ctx.fillStyle="rgba(255,255,255,.8)";ctx.font=`${Math.round(w*.022)}px sans-serif`;ctx.fillText("DASTAAN",w/2,h-35);
 if(elapsed<scenes.length*dur)requestAnimationFrame(frame);else recorder.stop();
 }
 requestAnimationFrame(frame);await done;
 const blob=new Blob(chunks,{type:recorder.mimeType||"video/webm"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="dastaan-video.webm";document.body.appendChild(a);a.click();a.remove();
 stream.getTracks().forEach(t=>t.stop());loaded.forEach(x=>URL.revokeObjectURL(x.u));if(audioCtx)await audioCtx.close();$("status").textContent=`Video export ho gaya (${(blob.size/1024/1024).toFixed(1)} MB). File WebM format mein hai; MP4 conversion ke liye alag conversion step chahiye.`;btn.disabled=false;
});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
