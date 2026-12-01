/* Carrossel da barbearia (padrão reel7, variante): fundos fotográficos em faixa contínua (sem crossfade),
   retratos que saem pela base, 1 objeto em primeiro plano por slide, texto num cartão que nunca fica sob objetos */
(()=>{const S=document.querySelector('[data-flv]');if(!S||!window.gsap)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const items=[...S.querySelectorAll('.flv-item')],words=[...S.querySelectorAll('.flv-word')],infos=[...S.querySelectorAll('.flv-info')],dots=[...S.querySelectorAll('.flv-dots button')],bgs=[...S.querySelectorAll('.flv-bgp')];
const N=items.length,cols=items.map(i=>i.dataset.bg),fgs=items.map(i=>i.dataset.fg),cards=items.map(i=>i.dataset.card.split(',').map(Number));
const DEPTH={f:1.45,m:.8},BLUR={f:1.6,m:0};
const wrap={m:S.querySelector('.flv-ings.mid'),f:S.querySelector('.flv-ings.fg')};const ings=[];
const mob=()=>innerWidth<=820;
items.forEach((it,k)=>JSON.parse(it.dataset.ing||'[]').forEach(([src,x,y,w,d,r,mx,my])=>{const el=document.createElement('div');el.className='flv-ing d-'+d;
 const im=document.createElement('img');im.src=src;im.alt='';im.loading='lazy';im.draggable=false;el.appendChild(im);
 el.style.cssText=`width:max(${(w*.5).toFixed(0)}px,${(w/14.4).toFixed(2)}vw);filter:${BLUR[d]?`blur(${BLUR[d]}px)`:'none'}`;
 wrap[d].appendChild(el);const o={el,k,d,x,y,mx,my};ings.push(o);
 if(!RM)gsap.to(im,{y:(d=='f'?14:8)*(Math.random()<.5?-1:1),rotation:r+(Math.random()*8-4),duration:2.6+Math.random()*1.6,ease:'sine.inOut',yoyo:true,repeat:-1,delay:-Math.random()*3});gsap.set(im,{rotation:r})}));
function place(){const m=mob();ings.forEach(o=>{o.el.style.left=(m?o.mx:o.x)+'%';o.el.style.top=(m?o.my:o.y)+'%'})}
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(A,B,t)=>A.map((v,i)=>v+(B[i]-v)*t);
const st={pos:0};let shown=-1;let W=S.clientWidth;
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function apply(){const pos=st.pos;W=S.clientWidth;
 const i0=Math.max(0,Math.min(N-1,Math.floor(pos))),i1=Math.min(N-1,i0+1),t=pos-i0;
 S.style.setProperty('--flv-bg','rgb('+mix(hex(cols[i0]),hex(cols[i1]),t).map(Math.round).join(',')+')');
 const c=mix(cards[i0],cards[i1],ss(.35,.65,t));S.style.setProperty('--card',`rgba(${c.slice(0,3).map(Math.round).join(',')},${c[3].toFixed(3)})`);
 const near=Math.round(Math.max(0,Math.min(N-1,pos)));S.style.setProperty('--flv-fg',fgs[near]);S.dataset.cur=near;
 // fundo: faixa contínua (cada foto anda junto com o slide; borda com fusão suave só na emenda)
 bgs.forEach((b,i)=>gsap.set(b,{x:(i-pos)*W*1.18}));
 // foto do ofício (recorte em quadro inteiro, alinhado 1:1 com a placa vazia): anda junto com a própria placa, sem fade
 items.forEach((it,i)=>{const d=i-pos;gsap.set(it,{x:d*W*1.18})});
 words.forEach((w,i)=>{const d=i-pos,a=Math.abs(d);gsap.set(w.firstElementChild,{x:d*W*.62,opacity:1-ss(.25,.75,a)})});
 // texto do cartão: troca por tempo, no mesmo lugar (sem deslizar): o antigo some em 120 ms e só então o novo aparece em 140 ms
 if(near!==shown){const prev=shown;shown=near;gsap.killTweensOf(infos);infos.forEach((f,i)=>{if(i!==prev&&i!==near)gsap.set(f,{opacity:0})});
  if(prev>=0)gsap.to(infos[prev],{opacity:0,duration:RM?0:.12,ease:'power1.in'});gsap.to(infos[near],{opacity:1,duration:RM?0:.14,delay:RM?0:.12,ease:'power1.out'});
  infos.forEach((f,i)=>f.style.pointerEvents=i===near?'auto':'none')}
 ings.forEach(o=>{const d=o.k-pos;gsap.set(o.el,{x:d*W*1.18*DEPTH[o.d],opacity:1-(o.d=='f'?ss(.1,.26,Math.abs(d)):ss(.18,.4,Math.abs(d)))})});
 dots.forEach((b,i)=>b.classList.toggle('on',i===near))}
const go=i=>{i=Math.max(0,Math.min(N-1,i));gsap.to(st,{pos:i,duration:RM?.01:1.25,ease:'power3.inOut',overwrite:true,onUpdate:apply})};
window.__flv={go,st,apply};
if(window.Draggable){gsap.registerPlugin(Draggable);const proxy=document.createElement('div');let start=0;
 Draggable.create(proxy,{type:'x',trigger:S.querySelector('.flv-stage'),allowNativeTouchScrolling:true,lockAxis:true,minimumMovement:4,
  onPress(){gsap.killTweensOf(st);start=st.pos;S.classList.add('dragging')},
  onDrag(){let p=start-(this.x-this.startX)/(W*.5);if(p<0)p*=.3;if(p>N-1)p=N-1+(p-N+1)*.3;st.pos=p;apply()},
  onRelease(){S.classList.remove('dragging');const v=(this.x-this.startX);let tgt=Math.round(st.pos);if(Math.abs(v)>40&&tgt===Math.round(start))tgt=Math.round(start)+(v<0?1:-1);go(tgt)}})}
S.querySelector('.flv-prev').addEventListener('click',()=>go(Math.round(st.pos)-1));S.querySelector('.flv-next').addEventListener('click',()=>go(Math.round(st.pos)+1));
dots.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
let inView=false;new IntersectionObserver(e=>inView=e[0].intersectionRatio>.4,{threshold:[0,.4,1]}).observe(S);
addEventListener('keydown',e=>{if(!inView)return;if(e.key==='ArrowRight'){go(Math.round(st.pos)+1);e.preventDefault()}if(e.key==='ArrowLeft'){go(Math.round(st.pos)-1);e.preventDefault()}});
addEventListener('resize',()=>{place();apply()});place();apply();
})();
