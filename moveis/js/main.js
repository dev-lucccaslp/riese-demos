(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
h.classList.add('js');
const REC=/[?&]rec/.test(location.search);if(REC)h.classList.add('rec','loaded');
const PORT=innerWidth/innerHeight<.9,seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));

/* ---------- PAINEL: as peças vêm de uma planilha do Google ----------
   O cliente edita a planilha (Arquivo > Compartilhar > Publicar na Web > CSV) e cola o link abaixo.
   Colunas: codigo, titulo, tipo (ambiente), bairro (linha da peça), preco, foto, selo, medidas, material, acabamento, prazo, descricao, diferenciais (cores, separadas por ;)
   Sem link, o site usa data/pecas.json. */
const PLANILHA_CSV='';

/* a Cedro & Linho é fictícia e o número é o da Riese: toda mensagem deixa claro que veio da demonstração */
const WA='5551995640090',wa=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);
const DEMO='Olá! Vi a demonstração do site de loja de móveis (Cedro & Linho) e quero um site assim para o meu negócio.';
const brl=n=>Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* título: divide em palavras para a máscara (mantém <br> e <em>) */
d.querySelectorAll('[data-split]').forEach(el=>{let i=0;const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=d.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.appendChild(d.createTextNode(t));return}const w=d.createElement('span');w.className='w';w.innerHTML='<span style="--i:'+(i++)+'">'+t+'</span>';f.appendChild(w)});c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};walk(el)});

/* abertura */
const t0=performance.now(),open=()=>setTimeout(()=>h.classList.add('loaded'),Math.max(0,1100-(performance.now()-t0)));
d.readyState==='complete'?open():addEventListener('load',open);setTimeout(()=>h.classList.add('loaded'),4000);

const setWa=()=>d.querySelectorAll('[data-wa]').forEach(a=>{a.href=wa(DEMO);a.target='_blank';a.rel='noopener'});

/* ---------- dados ---------- */
function csv(t){const L=[];let row=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];
 if(q){if(ch=='"'&&t[i+1]=='"'){c+='"';i++}else if(ch=='"')q=false;else c+=ch}
 else if(ch=='"')q=true;else if(ch==','){row.push(c);c=''}else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;row.push(c);L.push(row);row=[];c=''}else c+=ch}
 if(c||row.length){row.push(c);L.push(row)}const [H,...R]=L.filter(r=>r.some(x=>x.trim()));const k=H.map(x=>x.trim().toLowerCase());
 return R.map(r=>Object.fromEntries(k.map((x,i)=>[x,(r[i]||'').trim()])))}
async function load(){
 if(PLANILHA_CSV){try{const r=await fetch(PLANILHA_CSV,{cache:'no-store'});if(r.ok)return csv(await r.text())}catch(e){}}
 try{const r=await fetch('data/pecas.json');if(r.ok)return await r.json()}catch(e){}
 return []}

const grid=d.querySelector('[data-grid]'),chips=d.querySelector('[data-chips]'),vazio=d.querySelector('[data-vazio]');
const fB=d.querySelector('[data-f-bairro]'),fT=d.querySelector('[data-f-tipo]'),ctB=d.querySelector('[data-ct-bairro]');
let ALL=[],CUR=[],tipo='',bairro='';
const waImv=i=>wa('Olá! Vi a demonstração do site de loja de móveis (Cedro & Linho), na peça '+i.codigo+' — '+i.titulo+'. Quero um site assim para o meu negócio.');
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');cio.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
const card=i=>`<article class="card rv in" data-cod="${esc(i.codigo)}">
 <div class="ph"><span class="selo">${esc(i.selo||i.tipo)}</span><span class="cod">${esc(i.codigo)}</span><img src="${esc(i.foto)}" alt="${esc(i.titulo)}" loading="lazy" onerror="this.remove()"></div>
 <div class="card-b"><small>${esc(i.tipo)} · ${esc(i.bairro)}</small><h3>${esc(i.titulo)}</h3>
  <div class="specs"><span><svg><use href="#i-area"/></svg>${esc(i.medidas)}</span></div><p class="prazo">${esc(i.prazo)}</p>
  <div class="card-f"><span class="preco">${i.orcamento?'<small class="apartir">a partir de</small>':''}${brl(i.preco)}${i.orcamento?'':`<small class="parc">ou 10x de ${brl(Math.ceil(i.preco/10))}</small>`}</span>
   <div class="card-acts">${i.orcamento?`<a class="btn add" target="_blank" rel="noopener" href="${waImv(i)}">Pedir projeto</a>`:`<button type="button" class="btn add" data-add="${esc(i.codigo)}">Adicionar</button>`}<a class="btn wa-mini" target="_blank" rel="noopener" href="${waImv(i)}" aria-label="Tirar dúvida sobre ${esc(i.titulo)} no WhatsApp"><svg aria-hidden="true"><use href="#i-wa"/></svg></a></div></div>
  <button type="button" class="ver" data-ver>Ver ficha completa</button>
 </div></article>`;
function render(){const L=ALL.filter(i=>(!tipo||i.tipo===tipo)&&(!bairro||i.bairro===bairro));CUR=L;
 grid.innerHTML=L.map(card).join('');vazio.hidden=!!L.length;
 [...grid.children].forEach((c,k)=>{c.style.setProperty('--cd',(k%3)*.08+'s');c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')});REC?c.classList.add('show'):cio.observe(c)});
 if(G)ScrollTrigger.refresh()}
function setup(){
 const tipos=[...new Set(ALL.map(i=>i.tipo))],bairros=[...new Set(ALL.map(i=>i.bairro))];
 const opt=v=>`<option value="${esc(v)}">${esc(v)}</option>`;
 fB.insertAdjacentHTML('beforeend',bairros.map(opt).join(''));ctB.insertAdjacentHTML('beforeend',bairros.map(opt).join(''));fT.insertAdjacentHTML('beforeend',tipos.map(opt).join(''));
 chips.innerHTML=['',...tipos].map(t=>`<button type="button" data-t="${esc(t)}" aria-pressed="${t===''}">${t?esc(t):'Todos'}</button>`).join('');
 chips.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tipo=b.dataset.t;bairro='';chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
 d.querySelector('[data-busca]').addEventListener('submit',()=>{tipo=fT.value;bairro=fB.value;chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t===tipo));render();go('#imoveis')});
 const cnt=d.querySelector('[data-count]');if(cnt){if(G){const o={v:0};gsap.to(o,{v:ALL.length,duration:1.6,delay:1,ease:'power2.out',onUpdate:()=>cnt.textContent=Math.round(o.v)})}else cnt.textContent=ALL.length}
 /* linhas: cartões gerados das próprias peças */
 d.querySelector('[data-brr]').innerHTML=bairros.map(b=>{const n=ALL.filter(i=>i.bairro===b).length;
  return `<a href="#imoveis" data-b="${esc(b)}"><img src="img/bairro-${slug(b)}.webp" alt="" loading="lazy" onerror="this.remove()"><b>${esc(b)}</b><span>${n} ${n===1?'peça':'peças'} no catálogo</span></a>`}).join('');
 d.querySelectorAll('[data-b]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();bairro=a.dataset.b;tipo='';chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t===''));render();go('#imoveis')}));
 const mq=d.querySelector('[data-mq]');if(mq){const it=[...bairros,'Pronta entrega','Sob medida','Montagem inclusa'].map(t=>'<span>'+esc(t)+'</span>').join('');mq.innerHTML=it+it}
 render();setWa();bairrosAnim()}

/* contato: monta a mensagem e abre o WhatsApp (não é sistema, só a conversa) */
const ct=d.querySelector('[data-ct]');
if(ct){const send=ct.querySelector('[data-send]');const upd=()=>{const q=ct.querySelector('input[name=q]:checked').value,dd=ct.querySelector('input[name=d]:checked').value,b=ctB.value;
 send.href=wa('Olá! Testei a demonstração do site de loja de móveis (Cedro & Linho). Num site real, o cliente mandaria: "Quero '+q+(b?' de '+b.toLowerCase():'')+', '+dd+'." Quero um site assim para o meu negócio.')};
 ct.addEventListener('change',upd);upd()}

/* cabeçalho */
const hdr=d.querySelector('.hdr'),waF=d.querySelector('.wa');const hs=()=>{hdr.classList.toggle('solid',scrollY>40);waF&&waF.classList.toggle('on',scrollY>innerHeight*.8)};addEventListener('scroll',hs,{passive:true});addEventListener('load',hs);hs();setInterval(hs,300);

/* revelar ao rolar */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('.rv').forEach(el=>REC?el.classList.add('in'):io.observe(el));

/* rolagem suave */
let lenis=null;const go=sel=>{const el=d.querySelector(sel);if(!el)return;lenis?lenis.scrollTo(el,{offset:-60}):el.scrollIntoView({behavior:'smooth'})};
if(G&&window.Lenis){lenis=new Lenis({lerp:.09,smoothWheel:true});lenis.on('scroll',ScrollTrigger.update);lenis.on('scroll',hs);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
d.querySelectorAll('a[href^="#"]:not([data-wa]):not([data-b])').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2)return;e.preventDefault();go(id)}));

/* hero: sequência de quadros se existir (seq/d/001.webp no computador, seq/m/001.webp no celular) */
const hero=d.querySelector('.hero');
const heroP=()=>{const r=hero.getBoundingClientRect(),run=hero.offsetHeight-innerHeight;return run>0?Math.max(0,Math.min(1,-r.top/run)):0};
const SN=72,probe=new Image();
probe.onload=()=>{if(!window.Seq)return;Seq({canvas:'#seq',first:PORT?'m':'D',bg:null,blend:true,dprMax:1.5,portraitW:1.3,
 sets:{D:{n:SN,pre:'seq/d/',only:'land'},m:{n:SN,pre:'seq/m/',only:'port'}},
 progress:heroP,plan:p=>({layers:[{set:PORT?'m':'D',f:seg(p,0,.9)}]})})};
probe.src=(PORT?'seq/m/':'seq/d/')+'001.webp';

function bairrosAnim(){if(!G)return;const mm=gsap.matchMedia();
 mm.add('(min-width:861px)',()=>{const tr=d.querySelector('.brr-track'),dist=()=>Math.max(0,tr.scrollWidth-innerWidth+40);
  if(dist()<10)return;gsap.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'.brr-pin',start:'top top',end:()=>'+='+dist(),pin:true,scrub:.6,invalidateOnRefresh:true}})});
 ScrollTrigger.refresh()}

if(G){gsap.registerPlugin(ScrollTrigger);
 const tl=gsap.timeline({scrollTrigger:{trigger:hero,start:'top top',end:'bottom bottom',scrub:.6}});
 tl.fromTo('.hero-img',{scale:1.12},{scale:1,ease:'none'},0)
   .to('.hero-copy',{y:-60,opacity:0,ease:'none'},.6)
   .to('.hero-stats',{opacity:0,ease:'none'},.5);
 d.querySelectorAll('.cor-foto img').forEach(im=>gsap.fromTo(im,{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:{trigger:im.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
 gsap.from('.ft-giant',{yPercent:40,opacity:0,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});
 addEventListener('load',()=>ScrollTrigger.refresh())}


/* ---------- ficha da peça (dialog nativo: Esc fecha, foco preso, link #CL-01 abre direto) ---------- */
const dlg=d.querySelector('[data-ficha]'),$=k=>dlg.querySelector('[data-fi-'+k+']');let atual=null;
function fill(i){atual=i;const im=$('img');im.src=i.foto;im.alt=i.titulo;$('selo').textContent=i.selo||i.tipo;$('cod').textContent=i.codigo;
 $('sub').textContent=i.tipo+' · '+i.bairro;$('t').textContent=i.titulo;$('preco').innerHTML=(i.orcamento?'a partir de ':'')+brl(i.preco)+(i.orcamento?'<small>valor final depende do projeto</small>':'<small>ou 10x de '+brl(Math.ceil(i.preco/10))+' sem juros</small>');
 const sp=[['Medidas',i.medidas],['Prazo',i.prazo],['Código',i.codigo],['Material',i.material],['Acabamento',i.acabamento]].filter(x=>x[1]!==undefined&&x[1]!=='');
 $('specs').innerHTML=sp.map(x=>'<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>').join('');
 $('desc').textContent=i.descricao||'';$('desc').hidden=!i.descricao;
 const dif=String(i.diferenciais||'').split(';').map(x=>x.trim()).filter(Boolean);$('dif').innerHTML=dif.length?'<li class="dif-t">Cores e madeiras:</li>'+dif.map(x=>'<li>'+esc(x)+'</li>').join(''):'';
 $('wa').href=waImv(i);const ad=$('add');ad.hidden=!!i.orcamento;ad.dataset.add=i.codigo;const n=(CUR.length?CUR:ALL).length;$('prev').hidden=$('next').hidden=n<2}
function abre(cod,push=true){const i=ALL.find(x=>x.codigo===cod);if(!i)return;fill(i);
 if(!dlg.open){dlg.showModal();lenis&&lenis.stop();h.style.overflow='hidden'}
 if(push)history.pushState({ficha:cod},'','#'+cod);else history.replaceState({ficha:cod},'','#'+cod)}
function fecha(){if(dlg.open)dlg.close()}
dlg.addEventListener('close',()=>{lenis&&lenis.start();h.style.overflow='';if(history.state&&history.state.ficha)history.back()});
addEventListener('popstate',()=>{if(dlg.open&&!(history.state&&history.state.ficha)){history.replaceState(null,'',location.pathname+location.search);dlg.close()}});
dlg.addEventListener('click',e=>{if(e.target===dlg)fecha()});
$('x').addEventListener('click',fecha);
const passo=k=>{const L=CUR.length?CUR:ALL,j=(L.indexOf(atual)+k+L.length)%L.length;abre(L[j].codigo,false);dlg.querySelector('.fi-body').scrollTop=0;dlg.querySelector('.fi-in').scrollTop=0};
$('prev').addEventListener('click',()=>passo(-1));$('next').addEventListener('click',()=>passo(1));
dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')passo(-1);if(e.key==='ArrowRight')passo(1)});
grid.addEventListener('click',e=>{const ad=e.target.closest('[data-add]');if(ad){addBag(ad.dataset.add);return}if(e.target.closest('.btn'))return;const c=e.target.closest('[data-cod]');if(c)abre(c.dataset.cod)});


/* ---------- sacola: lista local (fica salva neste aparelho) e fecha numa mensagem só de WhatsApp ---------- */
const bagEl=d.querySelector('[data-bag]'),bagBg=d.querySelector('[data-bag-bg]'),bagBtn=d.querySelector('[data-bag-open]'),toast=d.querySelector('[data-toast]');
let BAG={};try{BAG=JSON.parse(localStorage.getItem('cl-sacola')||'{}')||{}}catch(e){BAG={}}
const saveBag=()=>{try{localStorage.setItem('cl-sacola',JSON.stringify(BAG))}catch(e){}};
function drawBag(){const it=Object.entries(BAG).map(([c,q])=>[ALL.find(x=>x.codigo===c),q]).filter(x=>x[0]&&x[1]>0);
 const n=it.reduce((a,[,q])=>a+q,0),tot=it.reduce((a,[p,q])=>a+p.preco*q,0);
 bagBtn.querySelector('[data-bag-n]').textContent=n;bagBtn.classList.toggle('tem',n>0);
 d.querySelector('[data-bag-list]').innerHTML=it.map(([p,q])=>`<li><img src="${esc(p.foto)}" alt=""><div><b>${esc(p.titulo)}</b><small>${esc(p.codigo)} · ${brl(p.preco)}</small><div class="qtd"><button type="button" data-q="${esc(p.codigo)}" data-d="-1" aria-label="Menos uma">−</button><span>${q}</span><button type="button" data-q="${esc(p.codigo)}" data-d="1" aria-label="Mais uma">+</button></div></div><div><span class="sub">${brl(p.preco*q)}</span><button type="button" class="rm" data-rm="${esc(p.codigo)}">remover</button></div></li>`).join('');
 d.querySelector('[data-bag-empty]').hidden=!!n;d.querySelector('[data-bag-foot]').hidden=!n;d.querySelector('[data-bag-tot]').textContent=brl(tot);
 const linhas=it.map(([p,q])=>'• '+q+'x '+p.titulo+' ('+p.codigo+') — '+brl(p.preco*q)).join('\n');
 d.querySelector('[data-bag-send]').href=wa('Olá! Montei uma sacola na demonstração do site de loja de móveis (Cedro & Linho). Num site real, o cliente mandaria:\n\n'+linhas+'\nTotal estimado: '+brl(tot)+'\n\nQuero um site assim para o meu negócio.')}
function addBag(c){const p=ALL.find(x=>x.codigo===c);if(!p)return;BAG[c]=(BAG[c]||0)+1;saveBag();drawBag();
 bagBtn.classList.remove('pulo');void bagBtn.offsetWidth;bagBtn.classList.add('pulo');
 toast.textContent=p.titulo+' na sacola';toast.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>toast.classList.remove('on'),1800)}
const bagOpen=v=>{bagEl.classList.toggle('on',v);bagBg.hidden=!v;bagEl.setAttribute('aria-hidden',!v);if(v){lenis&&lenis.stop();bagEl.querySelector('[data-bag-x]').focus()}else lenis&&lenis.start()};
bagBtn.addEventListener('click',()=>bagOpen(true));bagBg.addEventListener('click',()=>bagOpen(false));d.querySelector('[data-bag-x]').addEventListener('click',()=>bagOpen(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&bagEl.classList.contains('on'))bagOpen(false)});
bagEl.addEventListener('click',e=>{const q=e.target.closest('[data-q]'),r=e.target.closest('[data-rm]');
 if(q){const c=q.dataset.q;BAG[c]=Math.max(0,(BAG[c]||0)+ +q.dataset.d);if(!BAG[c])delete BAG[c]}else if(r){delete BAG[r.dataset.rm]}else return;saveBag();drawBag()});
$('add').addEventListener('click',e=>addBag(e.currentTarget.dataset.add));

setWa();load().then(L=>{ALL=L;setup();drawBag();const m=location.hash.match(/^#(CL-\d+)$/i);if(m)abre(m[1].toUpperCase(),false)});
})();
