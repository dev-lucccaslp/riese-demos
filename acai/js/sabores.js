/* Carrossel de sabores (base: barbearia/js/flavors-bb.js).
   Foto inteira de fundo + o mesmo quadro recortado (copo e mesa) por cima, alinhados 1:1 e andando juntos;
   entre os dois, a palavra gigante em multiply (fica "pintada" na parede, atrás do copo, por cima da sombra).
   Ingredientes soltos em duas profundidades (o da frente desfocado), cor de fundo interpolada entre os sabores,
   texto do cartão trocando com fade cruzado no mesmo lugar. */
(()=>{const S=document.querySelector('[data-flv]');if(!S||!window.gsap)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const items=[...S.querySelectorAll('.flv-item')],bgs=[...S.querySelectorAll('.flv-bgp')],words=[...S.querySelectorAll('.flv-word')],infos=[...S.querySelectorAll('.flv-info')],dots=[...S.querySelectorAll('.flv-dots button')];
const N=items.length,cols=items.map(i=>i.dataset.bg);
const DEPTH={f:1.5,m:.82},BLUR={f:2,m:0};
const layer={m:S.querySelector('.flv-ings.mid'),f:S.querySelector('.flv-ings.fg')},ings=[];
const mob=()=>innerWidth<=820;
items.forEach((it,k)=>JSON.parse(it.dataset.ing||'[]').forEach(([src,x,y,w,dp,r,mx,my])=>{const el=document.createElement('div');el.className='flv-ing d-'+dp;
 const im=document.createElement('img');im.src=src;im.alt='';im.draggable=false;im.loading='lazy';el.appendChild(im);
 el.style.cssText=`width:max(${(w*.48).toFixed(0)}px,${(w/14.4).toFixed(2)}vw);${BLUR[dp]?`filter:blur(${BLUR[dp]}px)`:''}`;
 layer[dp].appendChild(el);ings.push({el,k,dp,x,y,mx,my});
 gsap.set(im,{rotation:r});
 if(!RM)gsap.to(im,{y:(dp==='f'?16:9)*(Math.random()<.5?-1:1),rotation:r+(Math.random()*10-5),duration:2.8+Math.random()*1.6,ease:'sine.inOut',yoyo:true,repeat:-1,delay:-Math.random()*3})}));
function place(){const m=mob();ings.forEach(o=>{o.el.style.left=(m?o.mx:o.x)+'%';o.el.style.top=(m?o.my:o.y)+'%'})}
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const st={pos:0};let shown=-1,W=S.clientWidth;
function apply(){const pos=st.pos;W=S.clientWidth;
 const i0=Math.max(0,Math.min(N-1,Math.floor(pos))),i1=Math.min(N-1,i0+1),t=pos-i0;
 S.style.setProperty('--flv-bg','rgb('+mix(hex(cols[i0]),hex(cols[i1]),t).map(Math.round).join(',')+')');
 const near=Math.round(Math.max(0,Math.min(N-1,pos)));S.dataset.cur=near;
 // foto e recorte do mesmo sabor andam juntos (faixa contínua, emenda com fusão suave)
 bgs.forEach((b,i)=>gsap.set(b,{x:(i-pos)*W*1.18}));
 items.forEach((it,i)=>gsap.set(it,{x:(i-pos)*W*1.18}));
 words.forEach((w,i)=>{const dd=i-pos,a=Math.abs(dd);gsap.set(w.firstElementChild,{x:dd*W*.62,opacity:1-ss(.2,.7,a)})});
 // texto do cartão: troca no mesmo lugar, o antigo some em 120 ms e o novo entra em 160 ms
 if(near!==shown){const prev=shown;shown=near;gsap.killTweensOf(infos);infos.forEach((f,i)=>{if(i!==prev&&i!==near)gsap.set(f,{opacity:0})});
  if(prev>=0)gsap.to(infos[prev],{opacity:0,duration:RM?0:.12,ease:'power1.in'});gsap.to(infos[near],{opacity:1,duration:RM?0:.16,delay:RM?0:.12,ease:'power1.out'});
  infos.forEach((f,i)=>{f.style.pointerEvents=i===near?'auto':'none';f.querySelectorAll('a').forEach(a=>a.tabIndex=i===near?0:-1);f.setAttribute('aria-hidden',i!==near)})}
 ings.forEach(o=>{const dd=o.k-pos;gsap.set(o.el,{x:dd*W*1.18*DEPTH[o.dp],opacity:1-(o.dp==='f'?ss(.08,.26,Math.abs(dd)):ss(.16,.4,Math.abs(dd)))})});
 dots.forEach((b,i)=>{b.classList.toggle('on',i===near);b.setAttribute('aria-current',i===near)})}
const go=i=>{i=Math.max(0,Math.min(N-1,i));gsap.to(st,{pos:i,duration:RM?.01:1.15,ease:'power3.inOut',overwrite:true,onUpdate:apply})};
window.__flv={go,st,apply};
if(window.Draggable){gsap.registerPlugin(Draggable);const proxy=document.createElement('div');let start=0;
 Draggable.create(proxy,{type:'x',trigger:S.querySelector('.flv-stage'),allowNativeTouchScrolling:true,lockAxis:true,minimumMovement:4,
  onPress(){gsap.killTweensOf(st);start=st.pos;S.classList.add('dragging')},
  onDrag(){let p=start-(this.x-this.startX)/(W*.5);if(p<0)p*=.3;if(p>N-1)p=N-1+(p-N+1)*.3;st.pos=p;apply()},
  onRelease(){S.classList.remove('dragging');const v=this.x-this.startX;let tg=Math.round(st.pos);if(Math.abs(v)>40&&tg===Math.round(start))tg=Math.round(start)+(v<0?1:-1);go(tg)}})}
S.querySelector('.flv-prev').addEventListener('click',()=>go(Math.round(st.pos)-1));S.querySelector('.flv-next').addEventListener('click',()=>go(Math.round(st.pos)+1));
dots.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
// no celular o botão flutuante sai enquanto o carrossel ocupa a tela: o cartão já tem o próprio botão e as setas ficam livres
let inView=false;new IntersectionObserver(e=>{inView=e[0].intersectionRatio>.4;document.body.classList.toggle('no-float',e[0].intersectionRatio>.35&&mob())},{threshold:[0,.35,.4,.7,1]}).observe(S);
addEventListener('keydown',e=>{if(!inView||e.target.closest('input,textarea'))return;if(e.key==='ArrowRight'){go(Math.round(st.pos)+1);e.preventDefault()}if(e.key==='ArrowLeft'){go(Math.round(st.pos)-1);e.preventDefault()}});
addEventListener('resize',()=>{place();apply()});place();apply();
})();
