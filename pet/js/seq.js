// Sequência de imagens fotográficas tocada num <canvas> pelo scroll (estilo Apple / ALL STAR).
// Os quadros vêm de vídeos gerados por IA a partir de fotos (ver relatório); nada é 3D.
// Peso: cada conjunto pode ser só desktop (only:'land') ou só celular (only:'port'); no celular
// carrega 1 a cada `mstep` quadros; a carga é progressiva (1 a cada 8, depois 4, 2, 1) e os
// conjuntos `lazy` só começam quando a seção chega perto da tela.
(function(){
window.Seq=function(cfg){
 const cv=document.querySelector(cfg.canvas);if(!cv)return;const ctx=cv.getContext('2d');
 const port=()=>innerWidth/innerHeight<.9,P0=port();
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
   im.onload=im.onerror=()=>{active--;loaded++;pump();if(im.naturalWidth&&im.decode)im.decode().catch(()=>{});if(k===cfg.first&&i===0){document.documentElement.classList.add('gl-ready');size()}
    if(loaded===need){window.__seqAll=1}lastKey='';draw()};return im});
  sets[k]={...o,n:ids.length,arr,src:i=>o.pre+String(ids[i]+1).padStart(3,'0')+'.webp'}});
 const first=sets[cfg.first]||Object.values(sets)[0];
 Object.entries(sets).forEach(([k,s])=>{if(s===first||!s.lazy)enqueue(k)});
 // conjuntos lazy (ex.: a caixa, que só aparece depois de meia tela de scroll): começam no primeiro gesto
 // de scroll/toque ou 3 s depois do load, para não disputar banda com o primeiro quadro
 const lazyKs=Object.keys(sets).filter(k=>!sets[k].started);
 if(lazyKs.length){let done=0;const go=()=>{if(done)return;done=1;lazyKs.forEach(enqueue);['scroll','wheel','touchstart','keydown'].forEach(e=>removeEventListener(e,go))};
  if(/[?&]rec/.test(location.search))go();
  else{['scroll','wheel','touchstart','keydown'].forEach(e=>addEventListener(e,go,{passive:true,once:true}));
   const t=()=>setTimeout(go,3000);document.readyState==='complete'?t():addEventListener('load',t)}}
 function pick(k,f){const s=sets[k];if(!s)return null;let i=Math.round(Math.max(0,Math.min(1,f))*(s.n-1));for(let d=0;d<s.n;d++){for(const j of [i-d,i+d]){const im=s.arr[j];if(im&&im.complete&&im.naturalWidth)return im}}return null}
 function size(){dpr=/[?&]rec/.test(location.search)?1:Math.min(devicePixelRatio||1,cfg.dprMax||1.5);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);lastKey='';draw()}
 function draw(){if(!W)return;const p=cfg.progress(),now=performance.now();if(p!==lastP){lastP=p;movedAt=now}const still=now-movedAt>140;const st=cfg.plan(p,W,H);const key=JSON.stringify(st.layers)+still;if(key===lastKey&&!st.force){cfg.after&&cfg.after(p,lastGeo,W,H,lastGeos);return}lastKey=key;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(cfg.bg===null)ctx.clearRect(0,0,W,H);else{ctx.fillStyle=cfg.bg||'#000';ctx.fillRect(0,0,W,H)}let geo=null;const geos={};
  st.layers.forEach(L=>{const S=sets[L.set];if(!S)return;let fi=Math.max(0,Math.min(1,L.f))*(S.n-1);if(still)fi=Math.round(fi);const i0=Math.floor(fi),fr=fi-i0;
   const im=pick(L.set,S.n>1?i0/(S.n-1):0);if(!im)return;const iw=im.naturalWidth,ih=im.naturalHeight;
   const base=L.fit==='contain'?Math.min(W/iw,H/ih):L.fit==='cover'?Math.max(W/iw,H/ih):W/H<.9?(W*(cfg.portraitW||2))/iw:Math.max(W/iw,H/ih);const sc=base*(L.s||1),dw=iw*sc,dh=ih*sc,x=(W-dw)/2+(L.ox||0)*W,y=(H-dh)/2+(L.oy||0)*H;
   const A=L.a==null?1:L.a;ctx.globalAlpha=A;ctx.drawImage(im,x,y,dw,dh);
   // mistura com o quadro seguinte só enquanto rola (o scroll lento não "pula"); parado, fica o quadro nítido, sem fantasma
   if(cfg.blend&&fr>.03){const im2=S.arr[Math.min(S.n-1,i0+1)];if(im2&&im2!==im&&im2.complete&&im2.naturalWidth){ctx.globalAlpha=A*fr;ctx.drawImage(im2,x,y,dw,dh)}}
   if(L.feather){const fz=L.feather,bg=cfg.bg||'#000';const g=(x0,y0,x1,y1)=>{const gr=ctx.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,bg);gr.addColorStop(1,bg+'00');return gr};
    ctx.fillStyle=g(x,0,x+fz,0);ctx.fillRect(x-1,y,fz,dh);ctx.fillStyle=g(x+dw,0,x+dw-fz,0);ctx.fillRect(x+dw-fz,y,fz+1,dh);
    ctx.fillStyle=g(0,y,0,y+fz);ctx.fillRect(x,y-1,dw,fz);ctx.fillStyle=g(0,y+dh,0,y+dh-fz);ctx.fillRect(x,y+dh-fz,dw,fz+1)}
   geo={x,y,dw,dh,set:L.set};geos[L.id||L.set]=geo});
  ctx.globalAlpha=1;lastGeo=geo;lastGeos=geos;window.__seqGeo=geo;window.__seqGeos=geos;window.__seqP=p;cfg.after&&cfg.after(p,geo,W,H,geos)}
 let lastGeo=null,lastGeos={},lastP=-1,movedAt=0;
 // o tamanho vem do próprio canvas (ResizeObserver), não do evento resize: a seção fixada pelo ScrollTrigger
 // só ganha a largura nova depois do refresh dele, e ler antes deixava o desenho esticado
 if(window.ResizeObserver)new ResizeObserver(()=>{if(cv.clientWidth!==W||cv.clientHeight!==H)size()}).observe(cv);
 addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,300));
 window.ScrollTrigger&&ScrollTrigger.addEventListener&&ScrollTrigger.addEventListener('refresh',size);size();
 (function loop(){requestAnimationFrame(loop);if(window.__vt==null){try{draw()}catch(e){}}})();
 window.__step=()=>{lastKey='';draw()};
 return {draw,size,port:P0}};
})();
