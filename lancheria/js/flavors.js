/* Carrossel de sabores (padrão reel7): Draggable + snap com mola, fundo contínuo, palavra gigante mascarada, ingredientes em 3 profundidades */
(()=>{const S=document.querySelector('[data-flv]');if(!S||!window.gsap)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const items=[...S.querySelectorAll('.flv-item')],words=[...S.querySelectorAll('.flv-word')],infos=[...S.querySelectorAll('.flv-info')],dots=[...S.querySelectorAll('.flv-dots button')];
const N=items.length,cols=items.map(i=>i.dataset.bg),fgs=items.map(i=>i.dataset.fg);
const DEPTH={f:1.5,m:1,b:.5},BLUR={f:6,m:0,b:3},SC={f:1.35,m:1,b:.55};
// ingredientes: cada item tem data-ing = [[src,x%,y%,w(px@1440),camada,rot],...]
const ingWrap=S.querySelector('.flv-ings');const ings=[];
items.forEach((it,k)=>JSON.parse(it.dataset.ing||'[]').forEach(([src,x,y,w,d,r,spin])=>{const el=document.createElement('div');el.className='flv-ing d-'+d;
 const im=document.createElement('img');im.src=src;im.alt='';im.loading='lazy';im.draggable=false;el.appendChild(im);
 el.style.cssText=`left:${x}%;top:${y}%;width:max(${(w*.42).toFixed(0)}px,${(w/14.4).toFixed(2)}vw);filter:${BLUR[d]?`blur(${BLUR[d]}px)`:'none'};z-index:${d=='f'?12:d=='m'?4:1}`;
 ingWrap.appendChild(el);ings.push({el,k,d,r});if(!RM&&spin)gsap.to(el,{rotation:spin*360,duration:9+Math.random()*5,repeat:-1,ease:'none'});if(!RM)gsap.to(im,{y:(d=='f'?26:14)*(Math.random()<.5?-1:1),rotation:r+(Math.random()*16-8),duration:2.4+Math.random()*1.8,ease:'sine.inOut',yoyo:true,repeat:-1,delay:-Math.random()*3});gsap.set(im,{rotation:r})}));
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));const A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`};
const st={pos:0};let W=S.clientWidth;
function apply(){const pos=st.pos;W=S.clientWidth;
 const i0=Math.max(0,Math.min(N-1,Math.floor(pos))),i1=Math.min(N-1,i0+1),t=pos-i0;S.style.setProperty('--flv-bg',mix(cols[i0],cols[i1],t));
 const near=Math.round(Math.max(0,Math.min(N-1,pos)));S.style.setProperty('--flv-fg',fgs[near]);S.dataset.cur=near;
 items.forEach((it,i)=>{const d=i-pos,a=Math.abs(d);gsap.set(it,{xPercent:-50,yPercent:-50,x:d*W*.46,scale:1-Math.min(a,1.4)*.32,rotation:d*-9,opacity:Math.max(0,1-a*.75),zIndex:10-Math.round(a)})});
 words.forEach((w,i)=>{const d=i-pos;gsap.set(w.firstElementChild,{xPercent:d*-60,yPercent:Math.min(1,Math.abs(d))*110*Math.sign(d||1)*0+Math.min(1,Math.abs(d))*100,opacity:1-Math.min(1,Math.abs(d))})});
 infos.forEach((f,i)=>{const a=Math.abs(i-pos);gsap.set(f,{opacity:Math.max(0,1-a*2.2),y:(i-pos)*30,pointerEvents:a<.3?'auto':'none'})});
 ings.forEach(o=>{const d=o.k-pos;const a=Math.abs(d);gsap.set(o.el,{x:d*W*.55*DEPTH[o.d],scale:SC[o.d]*(1-Math.min(a,1)*.25),opacity:Math.max(0,1-a*1.1)})});
 dots.forEach((b,i)=>b.classList.toggle('on',i===near))}
const go=i=>{i=Math.max(0,Math.min(N-1,i));gsap.to(st,{pos:i,duration:RM?.01:1.1,ease:'elastic.out(1,0.72)',overwrite:true,onUpdate:apply})};
window.__flv={go,st,apply};
// arraste (mouse e toque) por um proxy invisível
if(window.Draggable){gsap.registerPlugin(Draggable);const proxy=document.createElement('div');let start=0;
 Draggable.create(proxy,{type:'x',trigger:S.querySelector('.flv-stage'),allowNativeTouchScrolling:true,lockAxis:true,minimumMovement:4,
  onPress(){gsap.killTweensOf(st);start=st.pos;S.classList.add('dragging')},
  onDrag(){let p=start-(this.x-this.startX)/(W*.42);if(p<0)p*=.35;if(p>N-1)p=N-1+(p-N+1)*.35;st.pos=p;apply()},
  onRelease(){S.classList.remove('dragging');const v=(this.x-this.startX);let tgt=Math.round(st.pos);if(Math.abs(v)>40&&tgt===Math.round(start))tgt=Math.round(start)+(v<0?1:-1);go(tgt)}})}
S.querySelector('.flv-prev').addEventListener('click',()=>go(Math.round(st.pos)-1));S.querySelector('.flv-next').addEventListener('click',()=>go(Math.round(st.pos)+1));
dots.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
let inView=false;new IntersectionObserver(e=>inView=e[0].intersectionRatio>.4,{threshold:[0,.4,1]}).observe(S);
addEventListener('keydown',e=>{if(!inView)return;if(e.key==='ArrowRight'){go(Math.round(st.pos)+1);e.preventDefault()}if(e.key==='ArrowLeft'){go(Math.round(st.pos)-1);e.preventDefault()}});
addEventListener('resize',apply);apply();
})();
