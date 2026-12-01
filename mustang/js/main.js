(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM,V8=window.V8;
h.classList.add('js');
const seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a))),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,pad=(n,l)=>String(Math.round(n)).padStart(l,'0');
const WA='5551995640090',wa=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);

/* ---------- loader: o ponteiro do conta-giros sobe até o corte e volta à lenta ---------- */
const L=d.querySelector('.loader');
if(L&&!RM){const nd=L.querySelector('.needle'),rd=L.querySelector('[data-rpm]'),t0=performance.now();let done=false;
 const fin=()=>{if(done)return;done=true;L.classList.add('out');h.classList.add('loaded');setTimeout(()=>L.remove(),800)};
 const tick=now=>{if(done)return;const t=(now-t0)/1500;let r;if(t<.55)r=8000*io(t/.55)*.94;else r=7500-(7500-850)*io(Math.min(1,(t-.55)/.45));
  nd.style.transform='rotate('+(r/8000*180).toFixed(1)+'deg)';rd.textContent=pad(r,4);
  if(t<1)requestAnimationFrame(tick);else{const ok=()=>setTimeout(fin,150);h.classList.contains('gl-ready')?ok():(addEventListener('load',ok,{once:true}),setTimeout(fin,1600))}};
 requestAnimationFrame(tick);setTimeout(fin,4500)}
else{L&&L.remove();h.classList.add('loaded')}

/* ---------- revelar, cabeçalho, menu, botão flutuante ---------- */
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('.rv').forEach(el=>ro.observe(el));
const hdr=d.querySelector('.hdr'),mb=d.querySelector('.menu-btn'),waf=d.querySelector('.wa'),after=d.getElementById('ronco');
let hq=false;const hupd=()=>{hq=false;hdr.classList.toggle('scrolled',scrollY>24);waf.classList.toggle('on',after.getBoundingClientRect().top<innerHeight*.5)};
addEventListener('scroll',()=>{if(!hq){hq=true;requestAnimationFrame(hupd)}},{passive:true});addEventListener('resize',hupd);hupd();
const closeMenu=()=>{hdr.classList.remove('menu-open');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','Abrir menu')};
mb.addEventListener('click',()=>{const o=!hdr.classList.contains('menu-open');hdr.classList.toggle('menu-open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Fechar menu':'Abrir menu')});
d.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',closeMenu));

/* ---------- motor: partida, som, conta-giros ---------- */
const startB=d.querySelector('[data-start]'),sndB=d.querySelector('[data-snd]'),hint=d.querySelector('[data-hint]'),hst=d.querySelector('[data-hst]'),hrpm=d.querySelector('[data-hrpm]'),lights=[...d.querySelectorAll('.lights i')],lightsW=d.querySelector('.lights'),grpm=d.querySelector('[data-grpm]'),gval=d.querySelector('.g-val'),rec=d.querySelector('[data-rec]');
lights.forEach((l,i)=>{if(i>=6&&i<9)l.classList.add('y');if(i>=9)l.classList.add('r')});
const setOn=on=>{[startB,sndB].forEach(b=>b.setAttribute('aria-pressed',on));sndB.setAttribute('aria-label',on?'Desligar o som do motor':'Ligar o som do motor');hint.textContent=on?'Motor ligado: role a página e escute':'Aperte o botão para ligar o motor';hst.textContent=on?'Ligado':'Desligado'};
const ligar=()=>{if(!V8)return Promise.resolve();return V8.ligar().then(()=>{setOn(true);setTimeout(()=>{if(V8.buf.ronco)rec.hidden=false},400)})};
const desligar=()=>{V8&&V8.desligar();setOn(false)};
const toggle=()=>{V8&&V8.on?desligar():ligar()};
startB.addEventListener('click',toggle);sndB.addEventListener('click',toggle);
let lim=false;
if(V8)V8.onRpm(r=>{const n=Math.round(r/50)*50;hrpm.textContent=pad(n,4);grpm.textContent=n;gval.style.strokeDasharray=(Math.min(1,r/8000)*100).toFixed(1)+' 100';
 const k=Math.max(0,Math.min(12,Math.round((r-2400)/(7250-2400)*12)));lim=r>7150;lights.forEach((l,i)=>l.classList.toggle('on',lim?(performance.now()/70|0)%2===0:i<k));lightsW.classList.toggle('lim',lim)});

/* ---------- ronco: segurar acelera até o corte, soltar estala ---------- */
const stage=d.querySelector('.rc-stage'),hold=d.querySelector('[data-hold]'),fl=[...stage.querySelectorAll('.fl')],img=stage.querySelector('img');
let holding=false,limT=null;
const down=e=>{e&&e.preventDefault();if(holding)return;holding=true;hold.classList.add('down');(V8&&!V8.on?ligar():Promise.resolve()).then(()=>{if(!holding)return;V8.target=7400;stage.classList.add('shake');
 clearInterval(limT);limT=setInterval(()=>{if(V8.rpm>7100)V8.target=V8.target>7000?6600:7400},90)})};
const up=()=>{if(!holding)return;holding=false;hold.classList.remove('down');stage.classList.remove('shake');clearInterval(limT);if(V8)V8.target=V8.idle};
hold.addEventListener('pointerdown',down);addEventListener('pointerup',up);addEventListener('pointercancel',up);hold.addEventListener('contextmenu',e=>e.preventDefault());
hold.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)down(e)});hold.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')up()});
rec.addEventListener('click',()=>{(V8.on?Promise.resolve():ligar()).then(()=>V8.ronco())});
// chamas nas saídas reais da foto (object-fit: cover)
const EX=[[.598,.672],[.798,.655]];
const placeFlames=()=>{const w=stage.clientWidth,hh=stage.clientHeight,s=Math.max(w/1920,hh/1072),dw=1920*s,dh=1072*s,op=getComputedStyle(img).objectPosition.split(' ').map(v=>parseFloat(v)/100),ox=(w-dw)*(op[0]||.5),oy=(hh-dh)*(op[1]||.5);
 fl.forEach((f,i)=>{f.style.left=(ox+EX[i][0]*dw)+'px';f.style.top=(oy+EX[i][1]*dh)+'px';f.style.width=(dw*.12)+'px'})};
addEventListener('resize',placeFlames);img.complete?placeFlames():img.addEventListener('load',placeFlames);placeFlames();
d.addEventListener('v8pop',e=>{const r=stage.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;fl.forEach((f,i)=>{if(Math.random()<.85||e.detail.big){f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}})});

/* ---------- test drive: monta a mensagem ---------- */
const F=d.querySelector('[data-td]');
if(F){const days=F.querySelector('[data-days]'),when=F.querySelector('[data-when]'),send=F.querySelector('[data-send]'),wd=['dom','seg','ter','qua','qui','sex','sáb'];
 let dt=new Date(),n=0,html='';while(n<6){dt.setDate(dt.getDate()+1);if(dt.getDay()===0)continue;const id='d'+n,v=wd[dt.getDay()]+' '+pad(dt.getDate(),2)+'/'+pad(dt.getMonth()+1,2);html+='<input type="radio" name="dia" id="'+id+'" value="'+v+'"'+(n===1?' checked':'')+'><label for="'+id+'"><small>'+wd[dt.getDay()]+'</small>'+pad(dt.getDate(),2)+'/'+pad(dt.getMonth()+1,2)+'</label>';n++}
 days.innerHTML=html;
 const v=k=>{const c=F.querySelector('[name="'+k+'"]:checked');if(c)return c.value;const e=F.querySelector('[name="'+k+'"]');return e&&e.type!=='radio'&&e.type!=='checkbox'?e.value.trim():''};
 const build=()=>{const dia=v('dia'),hora=v('hora'),nome=v('nome'),tel=v('tel'),pista=F.querySelector('[name="pista"]').checked;when.textContent=dia&&hora?dia+' · '+hora:'escolha ao lado';
  send.href=wa('Olá, Pista Sul! Quero agendar um test drive do Mustang Dark Horse.\n• Dia: '+dia+'\n• Horário: '+hora+(nome?'\n• Nome: '+nome:'')+(tel?'\n• WhatsApp: '+tel:'')+(pista?'\n• Quero saber do track day em Tarumã':'')+'\n\n(Enviado pelo site de demonstração)')};
 F.addEventListener('input',build);F.addEventListener('change',build);build()}

if(!G){h.classList.add('static');d.querySelectorAll('.co').forEach(c=>c.classList.add('on'));d.querySelectorAll('[data-count]').forEach(e=>e.textContent=(+e.dataset.count).toLocaleString('pt-BR'));return}

/* ================= GSAP + Lenis ================= */
h.classList.add('gsap-on','lenis');gsap.registerPlugin(ScrollTrigger);
let lenis=null,vel=0;
if(window.Lenis){lenis=new Lenis({duration:1.1,easing:x=>Math.min(1,1.001-Math.pow(2,-10*x)),smoothWheel:true});window.__lenis=lenis;lenis.on('scroll',e=>{ScrollTrigger.update();vel=Math.abs(e.velocity||0)});gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href'),tg=id==='#topo'?0:d.querySelector(id);if(tg===null)return;e.preventDefault();lenis.scrollTo(tg,{offset:tg?-(innerWidth<=900?64:74)+1:0})}))}
// o giro acompanha a velocidade do scroll; ao parar de rolar o giro cai e o escape estala
gsap.ticker.add(()=>{vel*=.9;if(V8&&V8.on&&!holding)V8.target=V8.idle+Math.min(1,vel/42)*5900});

d.querySelectorAll('[data-mq]').forEach(el=>gsap.fromTo(el,{xPercent:0},{xPercent:-30,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));

/* ---------- hero: estúdio acende, câmera dá a volta, escape estoura ---------- */
const A=d.getElementById('ignicao'),q=s=>A.querySelector(s),copy=q('.hero-copy'),endc=q('.hero-end'),giant=q('.giant'),ph=[...A.querySelectorAll('.phases li')],cue=q('.hud-cue');
// trecho fixo mais curto (4,5 telas) e sem "scrub" do GSAP: a suavização é uma só, feita abaixo com inércia,
// para o carro não travar quando a pessoa para de rolar nem dar trancos quando volta
const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:A,start:'top top',end:()=>'+='+innerHeight*4.5,pin:true,scrub:true,anticipatePin:1,refreshPriority:10}});tl.to({},{duration:1});
let sp=0,lastT=performance.now();
gsap.ticker.add(()=>{const now=performance.now(),dt=Math.min(64,now-lastT)/16.67;lastT=now;const tp=tl.progress(),k=1-Math.pow(1-.14,dt);sp+=(tp-sp)*k;if(Math.abs(tp-sp)<1e-4)sp=tp});
// linha do tempo do hero: garagem acende (r) → frente com a luz fria (a) → transição suave no corte → traseira cuspindo fogo (b)
const R0=.03,R1=.42,A0=.47,A1=.66,X1=.71,B1=.9,WIN=[[.1,.38],[.48,.66],[.72,.88]];let fired=false;
function dom(p){const c=seg(p,.03,.12);copy.style.opacity=(1-c).toFixed(3);copy.style.transform='translateY('+(-50*io(c)).toFixed(1)+'px)';copy.style.pointerEvents=c>.5?'none':'';
 cue.style.opacity=(1-seg(p,.01,.05)).toFixed(3);
 giant.style.transform='translateY('+(-p*90).toFixed(1)+'px) scale('+(1+p*.06).toFixed(4)+')';giant.style.opacity=(1-seg(p,.86,.95)*.6).toFixed(3);
 ph.forEach((li,i)=>{const[a,b]=WIN[i],o=seg(p,a,a+.04)*(1-seg(p,b-.04,b));li.style.opacity=o.toFixed(3);li.style.transform='translateY(calc(-50% + '+((1-seg(p,a,a+.05))*24-seg(p,b-.04,b)*24).toFixed(1)+'px))'});
 const e=io(seg(p,.91,.97));endc.style.opacity=e.toFixed(3);endc.style.transform='translateY('+(30*(1-e)).toFixed(1)+'px)';endc.style.pointerEvents=e>.5?'auto':'none';
 // quando as chamas aparecem no vídeo, toca o estouro gravado (ou o sintetizado)
 const fb=seg(p,X1,B1);if(fb>.18&&!fired){fired=true;if(V8&&V8.on){V8.tocar('estouro')||V8.crackle(6);d.dispatchEvent(new CustomEvent('v8pop',{detail:{big:true}}))}}if(p<A1)fired=false}
// "respiração" da câmera quando ninguém rola (e uma vibração leve com o motor ligado): a cena nunca fica congelada
const life=()=>{const t=performance.now()/1000,idle=V8&&V8.on?Math.min(1,V8.rpm/2500):0;return{z:.006*Math.sin(t*.55),x:.0025*Math.sin(t*.37),j:idle?(Math.random()-.5)*.0012*(1+idle):0}};
const layersAt=p=>{if(p<(R1+A0)/2)return[{set:'r',f:seg(p,R0,R1)}];if(p<A1)return[{set:'a',f:seg(p,A0,A1)}];
 if(p<X1){const t=io(seg(p,A1,X1));return[{set:'a',f:1,a:1},{set:'b',f:0,a:t,id:'b'}]}return[{set:'b',f:seg(p,X1,B1)}]};
window.Seq&&Seq({canvas:'#seq',bg:'#0b0e12',first:'r',portraitW:1.5,dprMax:1.5,blend:true,sets:{r:{pre:'seq/r',n:121,mstep:2},a:{pre:'seq/a',n:65,mstep:2},b:{pre:'seq/b',n:56,mstep:2}},progress:()=>sp,
 plan:(p,W,H)=>{const L=life(),por=W/H<.9;let s,ox,oy,fe;
  if(por){s=1+L.z;ox=L.x+L.j;oy=Math.min(.16,Math.max(.04,((H*.6)-(H/2))/H))+L.j;fe=60}
  // desktop: carro um pouco à direita para o texto não cobrir os faróis
  else{s=1.07+L.z;const mx=(Math.max(W/1280,H/720)*1280*s-W)/2/W;ox=Math.min(mx,.09+L.x+L.j);oy=.015+L.j;fe=0}
  return{layers:layersAt(p).map(l=>({...l,f:+l.f.toFixed(4),a:l.a==null?1:+l.a.toFixed(3),s:+s.toFixed(4),ox:+ox.toFixed(4),oy:+oy.toFixed(4),feather:fe}))}},
 after:p=>dom(p)});

/* ---------- números: pontos de destaque e contadores ---------- */
const cos=[...d.querySelectorAll('.co')];
ScrollTrigger.create({trigger:'[data-callouts]',start:'top 70%',onEnter:()=>cos.forEach((c,i)=>setTimeout(()=>c.classList.add('on'),i*220))});
d.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count,o={v:0};ScrollTrigger.create({trigger:el,start:'top 88%',once:true,onEnter:()=>gsap.to(o,{v:to,duration:1.6,ease:'power3.out',onUpdate:()=>{el.textContent=Math.round(o.v).toLocaleString('pt-BR')}})})});

/* ---------- detalhe: aproxima da roda com borrão de movimento ---------- */
const di=d.querySelector('.det-img img'),dc=d.querySelector('.det-copy');
gsap.timeline({scrollTrigger:{trigger:'.det',start:'top top',end:'bottom bottom',scrub:.5}})
 .fromTo(di,{scale:1.02,filter:'blur(0px) brightness(1)'},{scale:1.75,filter:'blur(0px) brightness(.9)',ease:'none',duration:.7})
 .to(di,{filter:'blur(6px) brightness(.5)',scale:2.05,ease:'none',duration:.3})
 .fromTo(dc,{opacity:0,y:40},{opacity:1,y:0,duration:.25,ease:'none'},.08);

/* ---------- galeria: trilho horizontal ---------- */
ScrollTrigger.matchMedia({'(min-width: 901px)':()=>{const sec=d.querySelector('[data-hs]'),tr=sec.querySelector('.gal-track'),bar=sec.querySelector('.gal-prog i'),dist=()=>Math.max(0,tr.scrollWidth-innerWidth);
 const t=gsap.timeline({scrollTrigger:{trigger:sec,start:'top top',end:()=>'+='+dist(),pin:true,scrub:.6,invalidateOnRefresh:true,anticipatePin:1}});t.to(tr,{x:()=>-dist(),ease:'none'},0).to(bar,{scaleX:1,ease:'none'},0);return()=>gsap.set(tr,{x:0})}});

addEventListener('load',()=>ScrollTrigger.refresh());d.fonts&&d.fonts.ready.then(()=>ScrollTrigger.refresh());
})();
