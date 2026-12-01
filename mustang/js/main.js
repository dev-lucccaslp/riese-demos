(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM,V8=window.V8;
h.classList.add('js');
const seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a))),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,pad=(n,l)=>String(Math.round(n)).padStart(l,'0');
const WA='5551995640090',wa=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);
const HN=241,SN=121; // quadros do vídeo da garagem (10 s) e do estúdio (5 s)
let lenis=null;

/* ---------- loader: as lanternas tri-bar acendem de dentro para fora, piscam duas vezes e a palavra recebe um brilho ---------- */
const L=d.querySelector('.loader');
if(L&&!RM){const lb=[...L.querySelectorAll('.tl.l i')].reverse(),rb=[...L.querySelectorAll('.tl.r i')],pc=L.querySelector('[data-pct]'),t0=performance.now();let done=false;
 const light=k=>{lb.forEach((b,i)=>b.classList.toggle('on',i<k));rb.forEach((b,i)=>b.classList.toggle('on',i<k))};
 const fin=()=>{if(done)return;done=true;pc.textContent='100';light(3);
  const seq=[[0,0],[130,3],[260,0],[390,3]];seq.forEach(([t,k])=>setTimeout(()=>light(k),t));
  setTimeout(()=>L.classList.add('lit'),420);setTimeout(()=>{L.classList.add('out');h.classList.add('loaded')},1500);setTimeout(()=>L.remove(),2500)};
 const tick=now=>{if(done)return;const ready=h.classList.contains('gl-ready'),t=Math.min(ready?1:.92,(now-t0)/1200);pc.textContent=pad(t*100,3);light(Math.floor(t*3.999));
  if(t>=1)fin();else requestAnimationFrame(tick)};
 requestAnimationFrame(tick);setTimeout(fin,5000)}
else{L&&L.remove();h.classList.add('loaded')}

/* ---------- revelar, cabeçalho, menu, botão flutuante ---------- */
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('.rv').forEach(el=>ro.observe(el));
const hdr=d.querySelector('.hdr'),mb=d.querySelector('.menu-btn'),waf=d.querySelector('.wa'),after=d.getElementById('estudio');
let hq=false;const hupd=()=>{hq=false;hdr.classList.toggle('scrolled',scrollY>24);waf.classList.toggle('on',after.getBoundingClientRect().top<innerHeight*.5)};
addEventListener('scroll',()=>{if(!hq){hq=true;requestAnimationFrame(hupd)}},{passive:true});addEventListener('resize',hupd);hupd();
const closeMenu=()=>{hdr.classList.remove('menu-open');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','Abrir menu')};
mb.addEventListener('click',()=>{const o=!hdr.classList.contains('menu-open');hdr.classList.toggle('menu-open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Fechar menu':'Abrir menu')});
d.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',closeMenu));

/* ---------- motor: partida, som, conta-giros ---------- */
const startB=d.querySelector('[data-start]'),sndB=d.querySelector('[data-snd]'),hst=d.querySelector('[data-hst]'),hrpm=d.querySelector('[data-hrpm]'),lights=[...d.querySelectorAll('.lights i')],lightsW=d.querySelector('.lights'),grpm=d.querySelector('[data-grpm]'),gval=d.querySelector('.g-val'),rec=d.querySelector('[data-rec]'),orlaV=d.querySelector('[data-orla]');
lights.forEach((l,i)=>{if(i>=6&&i<9)l.classList.add('y');if(i>=9)l.classList.add('r')});
const setOn=on=>{[startB,sndB].forEach(b=>b.setAttribute('aria-pressed',on));sndB.setAttribute('aria-label',on?'Desligar o som do motor':'Ligar o som do motor');hst.textContent=on?'Ligado':'Desligado';if(orlaV){orlaV.muted=!on;orlaV.volume=.45}};
const ligar=()=>{if(!V8)return Promise.resolve();return V8.ligar().then(()=>{setOn(true);setTimeout(()=>{if(V8.buf.ronco)rec.hidden=false},400)})};
const desligar=()=>{V8&&V8.desligar();setOn(false)};
const toggle=()=>{V8&&V8.on?desligar():ligar()};
startB.addEventListener('click',toggle);sndB.addEventListener('click',toggle);
if(V8)V8.onRpm(r=>{const n=Math.round(r/50)*50;hrpm.textContent=pad(n,4);grpm.textContent=n;gval.style.strokeDasharray=(Math.min(1,r/8000)*100).toFixed(1)+' 100';
 const k=Math.max(0,Math.min(12,Math.round((r-2400)/(7250-2400)*12))),lim=r>7150;lights.forEach((l,i)=>l.classList.toggle('on',lim?(performance.now()/70|0)%2===0:i<k));lightsW.classList.toggle('lim',lim)});

/* ---------- ignição: o site abre com o carro desligado; o clique libera o som e liga o carro ---------- */
const gate=d.querySelector('[data-gate]'),dark=d.querySelector('.hero-dark');
let ignited=!gate;
const ignite=withSound=>{if(ignited)return;ignited=true;gate.classList.add('out');h.classList.add('ignited');
 if(withSound)ligar();
 // faróis piscam e acendem junto com a partida
 if(dark&&window.gsap&&!RM){gsap.timeline().set(dark,{opacity:.93}).to(dark,{opacity:.5,duration:.05,delay:.18}).to(dark,{opacity:.9,duration:.07}).to(dark,{opacity:.25,duration:.06,delay:.1}).to(dark,{opacity:.75,duration:.09}).to(dark,{opacity:0,duration:1,ease:'power2.out'})}
 else if(dark)dark.style.opacity=0;
 lenis&&lenis.start();setTimeout(()=>gate.remove(),1200)};
if(gate){gate.querySelector('[data-ign]').addEventListener('click',()=>ignite(true));gate.querySelector('[data-mute]').addEventListener('click',()=>ignite(false));
 addEventListener('keydown',e=>{if(!ignited&&h.classList.contains('loaded')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();ignite(true)}})}

/* ---------- ronco: segurar acelera até o corte, soltar estala ---------- */
const stage=d.querySelector('.rc-stage'),hold=d.querySelector('[data-hold]'),fl=[...stage.querySelectorAll('.fl')],img=stage.querySelector('img');
let holding=false,limT=null;
const down=e=>{e&&e.preventDefault();if(holding)return;holding=true;hold.classList.add('down');(V8&&!V8.on?ligar():Promise.resolve()).then(()=>{if(!holding)return;V8.target=7400;stage.classList.add('shake');
 clearInterval(limT);limT=setInterval(()=>{if(V8.rpm>7100)V8.target=V8.target>7000?6600:7400},90)})};
const up=()=>{if(!holding)return;holding=false;hold.classList.remove('down');stage.classList.remove('shake');clearInterval(limT);if(V8)V8.target=V8.idle};
hold.addEventListener('pointerdown',down);addEventListener('pointerup',up);addEventListener('pointercancel',up);hold.addEventListener('contextmenu',e=>e.preventDefault());
hold.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)down(e)});hold.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')up()});
rec.addEventListener('click',()=>{(V8.on?Promise.resolve():ligar()).then(()=>V8.ronco())});
const EX=[[.598,.672],[.798,.655]];
const placeFlames=()=>{const w=stage.clientWidth,hh=stage.clientHeight,s=Math.max(w/1920,hh/1072),dw=1920*s,dh=1072*s,ox=(w-dw)/2,oy=(hh-dh)/2;
 fl.forEach((f,i)=>{f.style.left=(ox+EX[i][0]*dw)+'px';f.style.top=(oy+EX[i][1]*dh)+'px';f.style.width=(dw*.12)+'px'})};
addEventListener('resize',placeFlames);img.complete?placeFlames():img.addEventListener('load',placeFlames);placeFlames();
d.addEventListener('v8pop',e=>{const r=stage.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;fl.forEach(f=>{if(Math.random()<.85||e.detail.big){f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}})});

/* ---------- test drive: monta a mensagem ---------- */
const F=d.querySelector('[data-td]');
if(F){const days=F.querySelector('[data-days]'),when=F.querySelector('[data-when]'),send=F.querySelector('[data-send]'),wd=['dom','seg','ter','qua','qui','sex','sáb'];
 let dt=new Date(),n=0,html='';while(n<6){dt.setDate(dt.getDate()+1);if(dt.getDay()===0)continue;const id='d'+n,v=wd[dt.getDay()]+' '+pad(dt.getDate(),2)+'/'+pad(dt.getMonth()+1,2);html+='<input type="radio" name="dia" id="'+id+'" value="'+v+'"'+(n===1?' checked':'')+'><label for="'+id+'"><small>'+wd[dt.getDay()]+'</small>'+pad(dt.getDate(),2)+'/'+pad(dt.getMonth()+1,2)+'</label>';n++}
 days.innerHTML=html;
 const v=k=>{const c=F.querySelector('[name="'+k+'"]:checked');if(c)return c.value;const e=F.querySelector('[name="'+k+'"]');return e&&e.type!=='radio'&&e.type!=='checkbox'?e.value.trim():''};
 const build=()=>{const dia=v('dia'),hora=v('hora'),nome=v('nome'),tel=v('tel'),pista=F.querySelector('[name="pista"]').checked;when.textContent=dia&&hora?dia+' · '+hora:'escolha o dia';
  send.href=wa('Olá, Pista Sul! Quero agendar um test drive do Mustang Dark Horse.\n• Dia: '+dia+'\n• Horário: '+hora+(nome?'\n• Nome: '+nome:'')+(tel?'\n• WhatsApp: '+tel:'')+(pista?'\n• Quero saber do track day em Tarumã':'')+'\n\n(Enviado pelo site de demonstração)')};
 F.addEventListener('input',build);F.addEventListener('change',build);build()}

/* vídeo da orla só toca quando aparece */
if(orlaV){new IntersectionObserver(e=>{if(e[0].isIntersecting){orlaV.preload='auto';const p=orlaV.play();p&&p.catch(()=>{})}else orlaV.pause()},{threshold:.15}).observe(orlaV)}

if(!G){h.classList.add('static','ignited');gate&&gate.remove();dark&&(dark.style.opacity=0);d.querySelectorAll('.specs-list li').forEach(li=>li.classList.add('on'));d.querySelectorAll('.or-video,.or-copy').forEach(e=>e.style.opacity=1);return}

/* ================= GSAP + Lenis ================= */
h.classList.add('gsap-on','lenis');gsap.registerPlugin(ScrollTrigger);
let vel=0;
if(window.Lenis){lenis=new Lenis({duration:1.1,easing:x=>Math.min(1,1.001-Math.pow(2,-10*x)),smoothWheel:true});window.__lenis=lenis;lenis.on('scroll',e=>{ScrollTrigger.update();vel=Math.abs(e.velocity||0)});gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 if(!ignited)lenis.stop();
 d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href'),tg=id==='#topo'?0:d.querySelector(id);if(tg===null)return;e.preventDefault();if(!ignited)ignite(false);lenis.scrollTo(tg,{offset:tg?-(innerWidth<=900?64:74)+1:0})}))}
// enquanto o carro está desligado a página não rola (no celular também)
const lock=e=>{if(!ignited)e.preventDefault()};addEventListener('touchmove',lock,{passive:false});addEventListener('wheel',lock,{passive:false});
// o giro acompanha a velocidade do scroll; ao parar de rolar o giro cai e o escape estala
gsap.ticker.add(()=>{vel*=.9;if(V8&&V8.on&&!holding)V8.target=V8.idle+Math.min(1,vel/42)*5900});
// suavização única (com inércia) para cada cena fixa: nada de "scrub" em dobro
const smooth=tl=>{const o={v:0};let last=performance.now();gsap.ticker.add(()=>{const now=performance.now(),dt=Math.min(64,now-last)/16.67;last=now;const tp=tl.progress();o.v+=(tp-o.v)*(1-Math.pow(1-.14,dt));if(Math.abs(tp-o.v)<1e-4)o.v=tp});return o};
const inView=el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
const life=on=>{if(!on)return{z:0,x:0,j:0};const t=performance.now()/1000,idle=V8&&V8.on?Math.min(1,V8.rpm/2500):0;return{z:.006*Math.sin(t*.55),x:.0025*Math.sin(t*.37),j:idle?(Math.random()-.5)*.0012*(1+idle):0}};

/* ---------- CENA 1 · garagem: uma tomada só, do escuro até o escape ---------- */
const A=d.getElementById('garagem'),q=s=>A.querySelector(s),copy=q('.hero-copy'),endc=q('.hero-end'),giant=q('.giant'),ph=[...A.querySelectorAll('.phases li')],cue=q('.hud-cue');
const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:A,start:'top top',end:()=>'+='+innerHeight*5,pin:true,scrub:true,anticipatePin:1,refreshPriority:10}});tl.to({},{duration:1});
const S1=smooth(tl),F0=.02,F1=.9,WIN=[[.08,.34],[.4,.66],[.72,.88]];let fired=false;
function dom(p){const c=seg(p,.03,.12);copy.style.opacity=(1-c).toFixed(3);copy.style.transform='translateY('+(-50*io(c)).toFixed(1)+'px)';copy.style.pointerEvents=c>.5?'none':'';
 cue.style.opacity=(1-seg(p,.005,.04)).toFixed(3);
 giant.style.transform='translateY('+(-p*90).toFixed(1)+'px) scale('+(1+p*.06).toFixed(4)+')';
 ph.forEach((li,i)=>{const[a,b]=WIN[i],o=seg(p,a,a+.04)*(1-seg(p,b-.04,b));li.style.opacity=o.toFixed(3);li.style.transform='translateY(calc(var(--ph-off,-50%) + '+((1-seg(p,a,a+.05))*24-seg(p,b-.04,b)*24).toFixed(1)+'px))'});
 const e=io(seg(p,.91,.97));endc.style.opacity=e.toFixed(3);endc.style.transform='translateY('+(30*(1-e)).toFixed(1)+'px)';endc.style.pointerEvents=e>.5?'auto':'none';
 const f=seg(p,F0,F1);if(f>.86&&!fired){fired=true;if(V8&&V8.on){V8.tocar('estouro')||V8.crackle(6);d.dispatchEvent(new CustomEvent('v8pop',{detail:{big:true}}))}}if(f<.7)fired=false}
window.Seq&&Seq({canvas:'#seq',bg:'#0b0e12',first:'h',portraitW:1.3,dprMax:1.5,blend:true,sets:{h:{pre:'seq/h',n:HN,mstep:2}},progress:()=>S1.v,
 plan:(p,W,H)=>{const L=life(inView(A)&&ignited),f=+seg(p,F0,F1).toFixed(4);
  // celular: a cena inteira aparece (sem zoom), um pouco abaixo do título
  if(W/H<.9){const oy=Math.min(.12,Math.max(.03,(H*.56-H/2)/H));return{layers:[{set:'h',f,s:+(1+L.z).toFixed(4),ox:+(L.x+L.j).toFixed(4),oy:+(oy+L.j).toFixed(4),feather:70}]}}
  const s=1.03+L.z;return{layers:[{set:'h',f,s:+s.toFixed(4),ox:+(L.x+L.j).toFixed(4),oy:+(.01+L.j).toFixed(4),feather:0}]}},
 after:p=>dom(p)});

/* ---------- CENA 2 · estúdio branco: o carro gira e os números aparecem ---------- */
const ST=d.getElementById('estudio'),stPin=ST.querySelector('.st-pin'),specs=[...ST.querySelectorAll('.specs-list li')],stWord=ST.querySelector('.st-word');
const tl2=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:ST,start:'top top',end:()=>'+='+innerHeight*2.2,pin:stPin,scrub:true,anticipatePin:1}});tl2.to({},{duration:1});
const S2=smooth(tl2);
window.Seq&&Seq({canvas:'#seq2',bg:'#d7d8d9',first:'s',portraitW:1.15,dprMax:1.5,blend:true,sets:{s:{pre:'seq/s',n:SN,mstep:2,lazy:true}},progress:()=>S2.v,
 plan:(p,W,H)=>{const L=life(inView(ST)),f=+seg(p,.04,.92).toFixed(4);
  if(W/H<.9)return{layers:[{set:'s',f,s:+(1+L.z).toFixed(4),ox:0,oy:-.02,feather:50}]};
  return{layers:[{set:'s',f,s:+(1+L.z).toFixed(4),ox:+L.x.toFixed(4),oy:-.04,feather:0}]}},
 after:p=>{specs.forEach((li,i)=>li.classList.toggle('on',p>.08+i*.2));stWord.style.transform='translateY('+(-p*50).toFixed(1)+'px)'}});

/* ---------- CENA 3 · zoom na roda e o carro andando na orla ---------- */
const OR=d.getElementById('orla'),orPin=OR.querySelector('.or-pin'),wi=OR.querySelector('.or-wheel img'),ov=OR.querySelector('.or-video'),oc=OR.querySelector('.or-copy');
gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:OR,start:'top top',end:()=>'+='+innerHeight*1.8,pin:orPin,scrub:.4,anticipatePin:1}})
 .fromTo(wi,{scale:1,filter:'blur(0px) brightness(1)'},{scale:2.3,filter:'blur(10px) brightness(.55)',duration:.45})
 .fromTo(ov,{opacity:0,scale:1.08},{opacity:1,scale:1,duration:.2},.35)
 .fromTo(oc,{opacity:0,y:40},{opacity:1,y:0,duration:.2},.55)
 .to({},{duration:.2});

addEventListener('load',()=>ScrollTrigger.refresh());d.fonts&&d.fonts.ready.then(()=>ScrollTrigger.refresh());
})();
