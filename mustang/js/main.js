(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM,Som=window.Som;
h.classList.add('js');
const seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a))),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,pad=(n,l)=>String(Math.round(n)).padStart(l,'0');
const WA='5551995640090',wa=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);
// computador: quadros de 1920 px (ampliados com nitidez a partir do vídeo 720p); celular em pé: 1280 px, um a cada dois
const PORT=innerWidth/innerHeight<.9,HS=PORT?'h':'H',SS=PORT?'s':'S',IS=PORT?'i':'I';
const HN=241,SN=121,IN_N=121; // quadros do vídeo da garagem (10 s), do estúdio (5 s) e da cabine (5 s)
let lenis=null;

/* ---------- abertura, sempre nesta ordem: 1) o cavalo preto atravessa a tela galopando; 2) a logo da Ford acende;
   3) o site abre. Quem manda é o próprio vídeo, não um relógio: em rede lenta a logo espera o cavalo passar.
   Se o celular bloquear o vídeo (modo de economia do iPhone, por exemplo), entra o mesmo galope em WebP animado. ---------- */
const L=d.querySelector('.loader');
const BIG=Math.max(innerWidth,innerHeight)*(devicePixelRatio||1)>1400&&innerWidth/innerHeight>=.9;
if(L){let hv=L.querySelector('.ld-horse');if(hv&&hv.dataset.src){hv.src=BIG&&hv.dataset.srcHd?hv.dataset.srcHd:hv.dataset.src}const pc=L.querySelector('[data-pct]'),t0=performance.now();
 const RATE=1.4,LOGO_AT=.8,HOLD=1800;let stage=0,runT=0,runMs=3600,last=-1,lastMove=0;
 const pct=v=>{pc.textContent=pad(Math.max(+pc.textContent||0,Math.min(100,v)),3)};
 const open=()=>{if(stage>=3)return;stage=3;L.classList.add('out');h.classList.add('loaded');setTimeout(()=>L.remove(),1100)};
 const showLogo=()=>{if(stage>=2)return;stage=2;pct(100);L.classList.add('logo');
  const go=()=>h.classList.contains('gl-ready')||performance.now()-t0>15000?open():setTimeout(go,150);setTimeout(go,HOLD)};
 const run=ms=>{if(stage>=1)return;stage=1;runT=performance.now();runMs=ms;lastMove=runT;L.classList.add('run')};
 const useImg=()=>{if(stage>=1)return;const im=new Image();im.className='ld-horse';im.alt='';
  im.onload=()=>{if(stage>=1)return;hv&&hv.remove();hv=null;L.insertBefore(im,L.firstChild);run(3600);setTimeout(showLogo,3600*LOGO_AT)};
  im.onerror=showLogo;im.src='video/cavalo.webp'};
 if(RM||!hv)showLogo();
 else{hv.defaultPlaybackRate=hv.playbackRate=RATE;
  hv.addEventListener('loadedmetadata',()=>{hv.playbackRate=RATE});
  hv.addEventListener('playing',()=>{hv.playbackRate=RATE;run((hv.duration||5)/RATE*1000)});
  hv.addEventListener('timeupdate',()=>{if(stage===1&&hv.duration&&hv.currentTime>=hv.duration*LOGO_AT)showLogo()});
  hv.addEventListener('ended',showLogo);hv.addEventListener('error',useImg);
  const pl=hv.play();pl&&pl.catch(useImg);
  // vídeo que não começa (rede ruim) cai para o WebP; se nem isso vier, a logo entra sozinha
  const wd=()=>{if(stage>=1)return;if(d.hidden){setTimeout(wd,500);return}useImg();setTimeout(()=>{if(stage<1)showLogo()},3000)};setTimeout(wd,4500)}
 // porcentagem: carga do vídeo antes do galope, depois o próprio galope
 const tick=()=>{if(stage>=2)return;const now=performance.now();
  if(stage===0){let bf=0;try{if(hv&&hv.duration&&hv.buffered.length)bf=hv.buffered.end(hv.buffered.length-1)/hv.duration}catch(e){}pct(Math.min(40,bf*40+(now-t0)/150))}
  else{const k=hv&&hv.tagName==='VIDEO'&&hv.duration?hv.currentTime/(hv.duration*LOGO_AT):(now-runT)/(runMs*LOGO_AT);pct(40+60*Math.min(1,k));
   // vídeo travado no meio do galope (aba em segundo plano não conta): segue para a logo
   if(hv&&hv.tagName==='VIDEO'){if(hv.currentTime!==last){last=hv.currentTime;lastMove=now}else if(!d.hidden&&now-lastMove>2500)showLogo()}}
  requestAnimationFrame(tick)};
 requestAnimationFrame(tick)}
else h.classList.add('loaded');

/* ---------- revelar, cabeçalho, menu, botão flutuante ---------- */
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('.rv').forEach(el=>ro.observe(el));
const hdr=d.querySelector('.hdr'),mb=d.querySelector('.menu-btn'),waf=d.querySelector('.wa'),after=d.getElementById('estudio');
let hq=false;const hupd=()=>{hq=false;hdr.classList.toggle('scrolled',scrollY>24);waf.classList.toggle('on',after.getBoundingClientRect().top<innerHeight*.5)};
addEventListener('scroll',()=>{if(!hq){hq=true;requestAnimationFrame(hupd)}},{passive:true});addEventListener('resize',hupd);hupd();
const closeMenu=()=>{hdr.classList.remove('menu-open');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','Abrir menu')};
mb.addEventListener('click',()=>{const o=!hdr.classList.contains('menu-open');hdr.classList.toggle('menu-open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Fechar menu':'Abrir menu')});
d.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',closeMenu));

/* ---------- carro: ligado/desligado, conta-giros, partida, marcha lenta contínua no hero e ronco no clique ---------- */
const startB=d.querySelector('[data-start]'),sndB=d.querySelector('[data-snd]'),hst=d.querySelector('[data-hst]'),hrpm=d.querySelector('[data-hrpm]'),lights=[...d.querySelectorAll('.lights i')],lightsW=d.querySelector('.lights'),grpm=d.querySelector('[data-grpm]'),gval=d.querySelector('.g-val'),orlaV=d.querySelector('[data-orla]');
lights.forEach((l,i)=>{if(i>=6&&i<9)l.classList.add('y');if(i>=9)l.classList.add('r')});
let on=false,rpm=0,rpmT=0,flick=0;
const setMuted=m=>{if(Som)Som.muted=m;sndB.setAttribute('aria-pressed',!m);sndB.setAttribute('aria-label',m?'Ligar o som':'Desligar o som')};
const setOn=v=>{on=v;startB.setAttribute('aria-pressed',v);hst.textContent=v?'Ligado':'Desligado'};
// partida: o som gravado toca uma vez e o ponteiro dá a "esticada" de quando o motor pega
const heroEl=d.getElementById('garagem');
// o motor segue ligado (marcha lenta contínua) enquanto o hero está na tela, até o card final; depois some devagar
let heroST=null;const heroOn=()=>on&&ignited&&(heroST?scrollY<heroST.end+innerHeight*.65:heroEl.getBoundingClientRect().bottom>innerHeight*.35);
let pendP=0;
const partida=()=>{setOn(true);rpm=0;flick=performance.now();if(!Som)return;Som.unlock();
 Som.play('partida').then(c=>{if(!c&&!Som.muted)pendP=performance.now()});if(!G)Som.idle(true)};
// ligou rolando a roda do mouse (que não libera áudio): o primeiro clique, tecla ou toque libera o som;
// se for logo em seguida, ainda dá tempo de ouvir a partida
const wake=()=>{if(!Som||!ignited||Som.muted)return;Som.unlock();if(pendP&&performance.now()-pendP<4000){flick=performance.now();Som.play('partida')}pendP=0};
['pointerdown','keydown','touchend'].forEach(t=>addEventListener(t,wake,{passive:true}));
startB.addEventListener('click',()=>{if(on){setOn(false);Som&&Som.stop()}else partida()});
sndB.addEventListener('click',()=>{if(Som){Som.unlock();setMuted(!Som.muted)}});
setMuted(true);
const drawRpm=r=>{const n=Math.round(r/50)*50;hrpm.textContent=pad(n,4);grpm.textContent=n;gval.style.strokeDasharray=(Math.min(1,r/8000)*100).toFixed(1)+' 100';
 const k=Math.max(0,Math.min(12,Math.round((r-2400)/(7250-2400)*12))),lim=r>7150;lights.forEach((l,i)=>l.classList.toggle('on',lim?(performance.now()/70|0)%2===0:i<k));lightsW.classList.toggle('lim',lim)};

/* ---------- ignição: o site abre com o carro desligado; o clique liga o carro (e libera o som) ---------- */
const gate=d.querySelector('[data-gate]'),dark=d.querySelector('.hero-dark');
let ignited=!gate;
const ignite=withSound=>{if(ignited)return;ignited=true;gate.classList.add('out');h.classList.add('ignited');
 setMuted(!withSound);partida();
 // faróis piscam e acendem junto com a partida
 if(dark&&window.gsap&&!RM){gsap.timeline().set(dark,{opacity:.93}).to(dark,{opacity:.5,duration:.05,delay:.18}).to(dark,{opacity:.9,duration:.07}).to(dark,{opacity:.25,duration:.06,delay:.1}).to(dark,{opacity:.75,duration:.09}).to(dark,{opacity:0,duration:1,ease:'power2.out'})}
 else if(dark)dark.style.opacity=0;
 lenis&&lenis.start();setTimeout(()=>gate.remove(),1200)};
if(gate){gate.querySelector('[data-ign]').addEventListener('click',()=>ignite(true));gate.querySelector('[data-mute]').addEventListener('click',()=>ignite(false));
 addEventListener('keydown',e=>{if(!ignited&&h.classList.contains('loaded')&&['Enter',' ','ArrowDown','PageDown','End'].includes(e.key)){e.preventDefault();ignite(true)}})}

/* ---------- ronco: um pedal de acelerador. Segurar sobe o giro (gravação real), passar do pico bate no limitador,
   soltar desce com os estalos do escape: chamas e vibração do celular no instante de cada estalo ---------- */
const stage=d.querySelector('.rc-stage'),rev=d.querySelector('[data-rev]'),pdLab=rev.querySelector('[data-pdl]'),fl=[...stage.querySelectorAll('.fl')],img=stage.querySelector('img'),rcEl=d.getElementById('ronco');
let holding=false,rcUsed=false,popT=[],pid=0,pd={t0:0,rel:0,relLv:0},vibT=0;
const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const flame=big=>fl.forEach(f=>{if(big||Math.random()<.8){f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}});
// giro "de mentira" para quando o som está desligado ou bloqueado: o visual responde igual
const fakeRpm=()=>{const n=performance.now();if(holding){const t=(n-pd.t0)/1000;return t<2.25?900+Math.pow(t/2.25,1.2)*6050:7130+Math.abs(Math.sin(n/45))*240}
 if(pd.rel){const t=(n-pd.rel)/1000;return t>1.5?null:900+(pd.relLv-900)*Math.exp(-t*3.2)}return null};
const pedalDown=e=>{if(holding)return;if(e&&e.pointerId!=null){try{rev.setPointerCapture(e.pointerId)}catch(_){}}
 holding=true;rcUsed=true;pd.t0=performance.now();pd.rel=0;rev.classList.add('down');pdLab.textContent='Acelerando';popT.forEach(clearTimeout);popT=[];vib(15);
 if(!on)setOn(true);if(!Som)return;Som.unlock();if(Som.muted)setMuted(false);
 const my=++pid;Som.press().then(ok=>{if(ok&&!holding&&my===pid)pedalRelease(true)})};
const pedalRelease=late=>{const r=Som&&Som.release();
 const delay=r?r.delay:0,peaks=r?r.peaks:[.1,.24,.4,.62],big=r?r.level>.4:true;
 if(big)popT.push(setTimeout(()=>{flame(true);vib(35)},delay+30));
 peaks.forEach(t=>popT.push(setTimeout(()=>{flame(false);vib(20)},delay+t*1000)));
 if(!late){pd.relLv=rpm;pd.rel=performance.now()}};
const pedalUp=()=>{if(!holding)return;holding=false;rev.classList.remove('down','lim');pdLab.textContent='Segure';pedalRelease(false)};
rev.addEventListener('pointerdown',e=>{e.preventDefault();pedalDown(e)});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>rev.addEventListener(t,pedalUp));
rev.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();pedalDown()}});
rev.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();pedalUp()}});
rev.addEventListener('click',e=>e.preventDefault());rev.addEventListener('contextmenu',e=>e.preventDefault());
// depois que a pessoa usou o pedal, a lenta fica rodando enquanto a seção do ronco está na tela
const rcB={t:0,b:0},rcMeasure=()=>{const r=rcEl.getBoundingClientRect();rcB.t=r.top+scrollY;rcB.b=r.bottom+scrollY};
const rcOn=()=>on&&rcUsed&&scrollY+innerHeight*.6>rcB.t&&scrollY+innerHeight*.4<rcB.b;
const EX=[[.598,.672],[.798,.655]];
const placeFlames=()=>{const w=stage.clientWidth,hh=stage.clientHeight,s=Math.max(w/1920,hh/1072),dw=1920*s,dh=1072*s,ox=(w-dw)/2,oy=(hh-dh)/2;
 fl.forEach((f,i)=>{f.style.left=(ox+EX[i][0]*dw)+'px';f.style.top=(oy+EX[i][1]*dh)+'px';f.style.width=(dw*.12)+'px'})};
addEventListener('resize',placeFlames);img.complete?placeFlames():img.addEventListener('load',placeFlames);placeFlames();

/* ---------- test drive: monta a mensagem ---------- */
const F=d.querySelector('[data-td]');
if(F){const days=F.querySelector('[data-days]'),when=F.querySelector('[data-when]'),send=F.querySelector('[data-send]'),wd=['dom','seg','ter','qua','qui','sex','sáb'];
 let dt=new Date(),n=0,html='';while(n<6){dt.setDate(dt.getDate()+1);if(dt.getDay()===0)continue;const id='d'+n,v=wd[dt.getDay()]+' '+pad(dt.getDate(),2)+'/'+pad(dt.getMonth()+1,2);html+='<input type="radio" name="dia" id="'+id+'" value="'+v+'"'+(n===1?' checked':'')+'><label for="'+id+'"><small>'+wd[dt.getDay()]+'</small>'+pad(dt.getDate(),2)+'/'+pad(dt.getMonth()+1,2)+'</label>';n++}
 days.innerHTML=html;
 const v=k=>{const c=F.querySelector('[name="'+k+'"]:checked');if(c)return c.value;const e=F.querySelector('[name="'+k+'"]');return e&&e.type!=='radio'&&e.type!=='checkbox'?e.value.trim():''};
 const build=()=>{const dia=v('dia'),hora=v('hora'),nome=v('nome'),tel=v('tel'),pista=F.querySelector('[name="pista"]').checked;when.textContent=dia&&hora?dia+' · '+hora:'escolha o dia';
  send.href=wa('Olá, Pista Sul! Quero agendar um test drive do Mustang Dark Horse.\n• Dia: '+dia+'\n• Horário: '+hora+(nome?'\n• Nome: '+nome:'')+(tel?'\n• WhatsApp: '+tel:'')+(pista?'\n• Quero saber do track day em Tarumã':'')+'\n\n(Enviado pelo site de demonstração)')};
 F.addEventListener('input',build);F.addEventListener('change',build);build()}

/* vídeo da orla só toca quando aparece (em tela grande, a versão 1080p) */
if(orlaV&&BIG){const so=orlaV.querySelector('source[data-hd]');if(so){so.src=so.dataset.hd;orlaV.load()}}
if(orlaV){new IntersectionObserver(e=>{if(e[0].isIntersecting){orlaV.preload='auto';const p=orlaV.play();p&&p.catch(()=>{})}else orlaV.pause()},{threshold:.15}).observe(orlaV)}

if(!G){h.classList.add('static','ignited');gate&&gate.remove();dark&&(dark.style.opacity=0);d.querySelectorAll('.specs-list li').forEach(li=>li.classList.add('on'));d.querySelectorAll('.or-video,.or-copy').forEach(e=>e.style.opacity=1);return}

/* ================= GSAP + Lenis ================= */
h.classList.add('gsap-on','lenis');gsap.registerPlugin(ScrollTrigger);
let vel=0;
if(window.Lenis){lenis=new Lenis({duration:.95,easing:x=>Math.min(1,1.001-Math.pow(2,-10*x)),smoothWheel:true});window.__lenis=lenis;lenis.on('scroll',e=>{ScrollTrigger.update();vel=Math.abs(e.velocity||0)});gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 if(!ignited)lenis.stop();
 d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href'),tg=id==='#topo'?0:d.querySelector(id);if(tg===null)return;e.preventDefault();if(!ignited)ignite(false);lenis.scrollTo(tg,{offset:tg?-(innerWidth<=900?64:74)+1:0})}))}
// carro desligado: o primeiro gesto de rolar (roda do mouse, arrastar no celular) dá a partida em vez de travar a página;
// esse primeiro gesto não rola (é a "chave"), os seguintes já rolam normalmente
const lock=e=>{if(ignited)return;e.preventDefault();if(h.classList.contains('loaded')&&!(e.type==='wheel'&&Math.abs(e.deltaY)<2))ignite(true)};
addEventListener('touchmove',lock,{passive:false});addEventListener('wheel',lock,{passive:false});
// conta-giros e lenta: no hero o giro (e o som da lenta) sobe com a velocidade do scroll; a gravação avulsa também move o ponteiro
rcMeasure();ScrollTrigger.addEventListener('refresh',rcMeasure);let lastRv=-1;
gsap.ticker.add(()=>{vel*=.9;const lv=Som?Som.level():0,kick=flick?Math.max(0,1-(performance.now()-flick)/900):0,hv=heroOn(),pedal=hv?Math.min(1,vel/42):0;
 if(Som)Som.idle(hv||rcOn()); // a lenta toca sempre igual: mudar a rotação do áudio com o scroll soava falso
 const tk=Som&&Som.tach(),pr=tk?tk.rpm:fakeRpm(),lim=tk?tk.lim:holding&&performance.now()-pd.t0>2250;
 rpmT=on?(pr!=null?pr:850+pedal*5200+lv*6400+kick*1800):0;rpm+=(rpmT-rpm)*(pr!=null?.4:rpmT>rpm?.18:.07);drawRpm(rpm);
 // o pedal "conversa" com a mão: a foto se aproxima com o giro e o celular vibra mais forte quanto mais alto
 const rv=Math.max(0,Math.min(1,(rpm-900)/6350));if(Math.abs(rv-lastRv)>.004){lastRv=rv;stage.style.setProperty('--rv',rv.toFixed(3));rev.style.setProperty('--rv',rv.toFixed(3))}
 rev.classList.toggle('lim',holding&&lim);if(holding)pdLab.textContent=lim?'Limitador':'Acelerando';
 const now=performance.now();if(holding&&now-vibT>(lim?70:120)){vibT=now;vib(lim?28:Math.round(8+rv*30))}});
// suavização única (com inércia) para cada cena fixa: nada de "scrub" em dobro
const smooth=tl=>{const o={v:0};let last=performance.now();gsap.ticker.add(()=>{const now=performance.now(),dt=Math.min(64,now-last)/16.67;last=now;const tp=tl.progress();o.v+=(tp-o.v)*(1-Math.pow(1-.2,dt));if(Math.abs(tp-o.v)<1e-4)o.v=tp});return o};
const inView=el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
// imagens paradas: sem tremida nem balanço; só o scroll move a cena
const life=()=>({z:0,x:0,j:0});

/* ---------- CENA 1 · garagem: uma tomada só, do escuro até o escape ---------- */
const A=d.getElementById('garagem'),q=s=>A.querySelector(s),copy=q('.hero-copy'),endc=q('.hero-end'),giant=q('.giant'),ph=[...A.querySelectorAll('.phases li')],cue=q('.hud-cue');
const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:A,start:'top top',end:()=>'+='+innerHeight*4,pin:true,scrub:true,anticipatePin:1,refreshPriority:10}});tl.to({},{duration:1});heroST=tl.scrollTrigger;
const S1=smooth(tl),F0=.02,F1=.9,WIN=[[.12,.34],[.4,.66],[.72,.88]];
function dom(p){const c=seg(p,.03,.12);copy.style.opacity=(1-c).toFixed(3);copy.style.transform='translateY('+(-50*io(c)).toFixed(1)+'px)';copy.style.pointerEvents=c>.5?'none':'';
 cue.style.opacity=(1-seg(p,.005,.04)).toFixed(3);
 giant.style.transform='translateY('+(-p*90).toFixed(1)+'px) scale('+(1+p*.06).toFixed(4)+')';
 ph.forEach((li,i)=>{const[a,b]=WIN[i],o=seg(p,a,a+.04)*(1-seg(p,b-.04,b));li.style.opacity=o.toFixed(3);li.style.transform='translateY(calc(var(--ph-off,-50%) + '+((1-seg(p,a,a+.05))*24-seg(p,b-.04,b)*24).toFixed(1)+'px))'});
 const e=io(seg(p,.91,.97));endc.style.opacity=e.toFixed(3);endc.style.transform='translateY('+(30*(1-e)).toFixed(1)+'px)';endc.style.pointerEvents=e>.5?'auto':'none';
 }
window.Seq&&Seq({canvas:'#seq',bg:'#0b0e12',first:HS,portraitW:1.3,dprMax:1.5,blend:true,sets:{H:{pre:'seq/hd/h',n:HN,only:'land'},h:{pre:'seq/h',n:HN,mstep:2,only:'port'}},progress:()=>S1.v,
 plan:(p,W,H)=>{const L=life(inView(A)&&ignited),f=+seg(p,F0,F1).toFixed(4);
  // celular: a cena inteira aparece (sem zoom), um pouco abaixo do título
  if(W/H<.9){const oy=Math.min(.12,Math.max(.03,(H*.56-H/2)/H));return{layers:[{set:HS,f,s:+(1+L.z).toFixed(4),ox:+(L.x+L.j).toFixed(4),oy:+(oy+L.j).toFixed(4),feather:70}]}}
  const s=1.03+L.z;return{layers:[{set:HS,f,s:+s.toFixed(4),ox:+(L.x+L.j).toFixed(4),oy:+(.01+L.j).toFixed(4),feather:0}]}},
 after:p=>dom(p)});

/* ---------- CENA 2 · estúdio branco: o carro gira e os números aparecem ---------- */
const ST=d.getElementById('estudio'),stPin=ST.querySelector('.st-pin'),specs=[...ST.querySelectorAll('.specs-list li')],stWord=ST.querySelector('.st-word');
const tl2=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:ST,start:'top top',end:()=>'+='+innerHeight*2.2,pin:stPin,scrub:true,anticipatePin:1}});tl2.to({},{duration:1});
const S2=smooth(tl2);
window.Seq&&Seq({canvas:'#seq2',bg:'#d7d8d9',first:SS,portraitW:1.15,dprMax:1.5,blend:true,sets:{S:{pre:'seq/hd/s',n:SN,lazy:true,only:'land'},s:{pre:'seq/s',n:SN,mstep:2,lazy:true,only:'port'}},progress:()=>S2.v,
 plan:(p,W,H)=>{const L=life(inView(ST)),f=+seg(p,.04,.92).toFixed(4);
  if(W/H<.9)return{layers:[{set:SS,f,s:+(1+L.z).toFixed(4),ox:0,oy:-.02,feather:50}]};
  return{layers:[{set:SS,f,s:+(1+L.z).toFixed(4),ox:+L.x.toFixed(4),oy:-.04,feather:0}]}},
 after:p=>{specs.forEach((li,i)=>li.classList.toggle('on',p>.08+i*.2));stWord.style.transform='translateY('+(-p*50).toFixed(1)+'px)'}});

/* ---------- CENA 3 · zoom na roda e o carro andando na orla ---------- */
const OR=d.getElementById('orla'),orPin=OR.querySelector('.or-pin'),wi=OR.querySelector('.or-wheel img'),ov=OR.querySelector('.or-video'),oc=OR.querySelector('.or-copy');
gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:OR,start:'top top',end:()=>'+='+innerHeight*1.8,pin:orPin,scrub:.4,anticipatePin:1}})
 .fromTo(wi,{scale:1,filter:'blur(0px) brightness(1)'},{scale:2.3,filter:'blur(10px) brightness(.55)',duration:.45})
 .fromTo(ov,{opacity:0,scale:1.08},{opacity:1,scale:1,duration:.2},.35)
 .fromTo(oc,{opacity:0,y:40},{opacity:1,y:0,duration:.2},.55)
 .to({},{duration:.2});

/* ---------- CENA 5 · por dentro: a câmera entra pela janela até o painel, que acende; os destaques entram um a um ---------- */
const IN=d.getElementById('cabine');
if(IN){const inPin=IN.querySelector('.in-pin'),inCopy=IN.querySelector('.in-copy'),inSt=[...IN.querySelectorAll('.in-steps li')],IWIN=[[.16,.37],[.37,.58],[.58,.79],[.79,1.2]];
 const tl3=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:IN,start:'top top',end:()=>'+='+innerHeight*2.6,pin:inPin,scrub:true,anticipatePin:1}});tl3.to({},{duration:1});
 const S3=smooth(tl3);
 window.Seq&&Seq({canvas:'#seq3',bg:'#000000',first:IS,portraitW:1.4,dprMax:1.5,blend:true,sets:{I:{pre:'seq/hd/i',n:IN_N,lazy:true,only:'land'},i:{pre:'seq/i',n:IN_N,mstep:2,lazy:true,only:'port'}},progress:()=>S3.v,
  plan:(p,W,H)=>{const f=+seg(p,.02,.95).toFixed(4);
   if(W/H<.9)return{layers:[{set:IS,f,s:1,ox:0,oy:-.06,feather:60}]};
   return{layers:[{set:IS,f,s:1.02,ox:0,oy:0,feather:0}]}},
  after:p=>{const c=seg(p,.03,.14);inCopy.style.opacity=(1-c).toFixed(3);inCopy.style.transform='translateY('+(-30*io(c)).toFixed(1)+'px)';
   inSt.forEach((li,i)=>{const[a,b]=IWIN[i],o=seg(p,a,a+.04)*(1-seg(p,b-.04,b));li.style.opacity=o.toFixed(3);li.style.transform='translateY('+((1-seg(p,a,a+.05))*22-seg(p,b-.04,b)*22).toFixed(1)+'px)'})}})}

addEventListener('load',()=>ScrollTrigger.refresh());d.fonts&&d.fonts.ready.then(()=>ScrollTrigger.refresh());
})();
