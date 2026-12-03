// Sequência de imagens fotográficas tocada num <canvas> pelo scroll (base: mustang/js/seq.js).
// Diferença no Açaí: cada quadro é desenhado em camadas para a palavra gigante ficar ATRÁS do copo:
//   1) a placa (o estúdio vazio, 1 imagem só), 2) a palavra (multiply, desenhada pela página),
//   3) o recorte do quadro (só o que mudou em relação à placa: açaí, fio, coberturas), com alpha.
// Como o recorte é o mesmo pixel da placa, a borda não ganha contorno (sem halo).
// Carga progressiva (1 a cada 8, depois 4, 2, 1); no celular carrega 1 a cada `mstep` quadros.
(function(){
window.Seq=function(cfg){
 const cv=document.querySelector(cfg.canvas);if(!cv)return;const ctx=cv.getContext('2d');
 const P0=innerWidth/innerHeight<.9;
 const sets={};let need=0,loaded=0,W=0,H=0,dpr=1,lastKey='';
 const queue=[];let active=0;const MAXC=6;
 function pump(){while(active<MAXC&&queue.length){const [im,src]=queue.shift();active++;im.src=src}}
 function enqueue(k){const s=sets[k];if(s.started)return;s.started=1;const idx=[],seen=new Set();
  for(const st of [8,4,2,1])for(let i=0;i<s.n;i+=st)if(!seen.has(i)){seen.add(i);idx.push(i)}
  idx.forEach(i=>queue.push([s.arr[i],s.src(i)]));pump()}
 Object.entries(cfg.sets).forEach(([k,o])=>{
  if(o.only==='land'&&P0||o.only==='port'&&!P0)return;
  const step=P0?(o.mstep||1):1,ids=[];for(let i=0;i<o.n;i+=step)ids.push(i);if(ids[ids.length-1]!==o.n-1)ids.push(o.n-1);
  const arr=ids.map((id,i)=>{const im=new Image();im.decoding='async';need++;
   im.onload=im.onerror=()=>{active--;loaded++;pump();if(im.naturalWidth&&im.decode)im.decode().catch(()=>{});
    if(k===cfg.first&&i===0){document.documentElement.classList.add('gl-ready');size()}
    if(loaded===need)window.__seqAll=1;lastKey='';draw()};return im});
  sets[k]={...o,n:ids.length,arr,src:i=>o.n===1&&o.file?o.file:o.pre+String(ids[i]+1).padStart(3,'0')+'.webp'+(o.q||'')}});
 const first=sets[cfg.first]||Object.values(sets)[0];
 enqueue(cfg.first);Object.keys(sets).forEach(k=>{if(!sets[k].lazy)enqueue(k)});
 const lazyKs=Object.keys(sets).filter(k=>!sets[k].started);
 if(lazyKs.length){let done=0;const go=()=>{if(done)return;done=1;lazyKs.forEach(enqueue)};
  ['scroll','wheel','touchstart','keydown'].forEach(e=>addEventListener(e,go,{passive:true,once:true}));
  const t=()=>setTimeout(go,2500);document.readyState==='complete'?t():addEventListener('load',t)}
 function pick(k,i){const s=sets[k];if(!s)return null;i=Math.max(0,Math.min(s.n-1,i));for(let d=0;d<s.n;d++){for(const j of [i-d,i+d]){const im=s.arr[j];if(im&&im.complete&&im.naturalWidth)return im}}return null}
 function size(){dpr=Math.min(devicePixelRatio||1,cfg.dprMax||1.75);W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);lastKey='';cfg.resize&&cfg.resize(W,H);draw()}
 let lastP=-1,movedAt=0;
 function draw(){if(!W)return;const p=cfg.progress(),now=performance.now();if(p!==lastP){lastP=p;movedAt=now}const still=now-movedAt>140;
  const st=cfg.plan(p,W,H,P0);const key=JSON.stringify(st.key||st.layers.map(l=>[l.set,l.f,l.r,l.a]))+still;if(key===lastKey)return;lastKey=key;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  if(cfg.bg){ctx.fillStyle=cfg.bg;ctx.fillRect(0,0,W,H)}else ctx.clearRect(0,0,W,H);
  st.layers.forEach(L=>{ctx.globalCompositeOperation=L.op||'source-over';
   if(L.fn){L.fn(ctx,W,H);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;return}
   const S=sets[L.set];if(!S)return;let fi=Math.max(0,Math.min(1,L.f||0))*(S.n-1);if(still)fi=Math.round(fi);const i0=Math.floor(fi),fr=fi-i0;
   const im=pick(L.set,i0);if(!im)return;const [x,y,w,h]=L.r;const A=L.a==null?1:L.a;
   ctx.globalAlpha=A;ctx.drawImage(im,x,y,w,h);
   // mistura com o quadro seguinte só enquanto rola: parado fica o quadro nítido, sem fantasma
   if(fr>.03){const im2=S.arr[Math.min(S.n-1,i0+1)];if(im2&&im2!==im&&im2.complete&&im2.naturalWidth){ctx.globalAlpha=A*fr;ctx.drawImage(im2,x,y,w,h)}}
   ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'});
  cfg.after&&cfg.after(p,W,H)}
 // tamanho pelo próprio canvas (ResizeObserver): a seção fixada só ganha a largura nova depois do refresh do ScrollTrigger
 if(window.ResizeObserver)new ResizeObserver(()=>{if(cv.clientWidth!==W||cv.clientHeight!==H)size()}).observe(cv);
 addEventListener('orientationchange',()=>setTimeout(size,300));
 window.ScrollTrigger&&ScrollTrigger.addEventListener&&ScrollTrigger.addEventListener('refresh',size);size();
 (function loop(){requestAnimationFrame(loop);try{draw()}catch(e){}})();
 return {draw,size,port:P0,redraw:()=>{lastKey='';draw()}}};
})();
