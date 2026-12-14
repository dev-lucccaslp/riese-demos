(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
h.classList.add('js');
const REC=/[?&]rec/.test(location.search);if(REC)h.classList.add('rec','loaded');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* WhatsApp da NPX: preencher quando o Lucas confirmar o número (só dígitos, com 55 e DDD).
   Enquanto estiver vazio, os botões avisam que o número entra aqui, sem mandar mensagem a ninguém. */
const WA_NPX='5551995640090'; /* prévia: tudo vai para a Riese IT */
const toast=d.querySelector('[data-toast]');
const aviso=()=>{toast.textContent='Prévia: aqui entra o WhatsApp comercial da NPX.';toast.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>toast.classList.remove('on'),2600)};
const waLink=t=>WA_NPX?'https://wa.me/'+WA_NPX+'?text='+encodeURIComponent(t):'#';
function liga(a,txt){a.href=waLink(txt);if(WA_NPX){a.target='_blank';a.rel='noopener'}else{a.removeAttribute('target');a.onclick=e=>{e.preventDefault();aviso()}}}

/* título palavra por palavra */
d.querySelectorAll('[data-split]').forEach(el=>{let i=0;const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=d.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.appendChild(d.createTextNode(t));return}const w=d.createElement('span');w.className='w';w.innerHTML='<span style="--i:'+(i++)+'">'+t+'</span>';f.appendChild(w)});c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};walk(el)});

const t0=performance.now(),open=()=>setTimeout(()=>h.classList.add('loaded'),Math.max(0,1000-(performance.now()-t0)));
d.readyState==='complete'?open():addEventListener('load',open);setTimeout(()=>h.classList.add('loaded'),4000);

const hdr=d.querySelector('.hdr'),waF=d.querySelector('.wa');
const hs=()=>{hdr.classList.toggle('solid',scrollY>40);waF.classList.toggle('on',scrollY>innerHeight*.8)};
addEventListener('scroll',hs,{passive:true});setInterval(hs,300);hs();
/* botão flutuante do WhatsApp: vai para a Riese IT */
waF.href='https://wa.me/5551995640090?text=Ol%C3%A1%21%20Vi%20o%20site%20da%20NPX%20feito%20pela%20Riese%20IT%20e%20quero%20falar%20com%20voc%C3%AAs.';waF.target='_blank';waF.rel='noopener';

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
const watch=root=>root.querySelectorAll('.rv').forEach(el=>REC?el.classList.add('in'):io.observe(el));watch(d);

let lenis=null;const go=s=>{const el=d.querySelector(s);if(!el)return;lenis?lenis.scrollTo(el,{offset:-60}):el.scrollIntoView({behavior:'smooth'})};
if(G&&window.Lenis){lenis=new Lenis({lerp:.09});lenis.on('scroll',ScrollTrigger.update);lenis.on('scroll',hs);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2||a.hasAttribute('data-wa')||a.hasAttribute('data-fi-wa')||a.hasAttribute('data-orc-send'))return;e.preventDefault();go(id)}));

/* botões que "puxam" o cursor (só com mouse) */
if(matchMedia('(pointer:fine)').matches&&G)d.querySelectorAll('.mag').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.25,y:(e.clientY-r.top-r.height/2)*.35,duration:.4})});b.addEventListener('pointerleave',()=>gsap.to(b,{x:0,y:0,duration:.6,ease:'elastic.out(1,.4)'}))});

const dlg=d.querySelector('[data-ficha]'),$=k=>dlg.querySelector('[data-fi-'+k+']');
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});$('x').addEventListener('click',()=>dlg.close());
dlg.addEventListener('close',()=>lenis&&lenis.start());

fetch('data/catalogo.json').then(r=>r.json()).then(C=>{
 const P=C.produtos,L=C.linhas.map(l=>({...l,itens:P.filter(p=>p.linha===l.id).map(p=>({nome:p.nome,desc:p.spec||p.marca}))}));
 /* cartões das linhas */
 const tr=d.querySelector('[data-track]');
 tr.innerHTML=L.map((l,k)=>`<article class="lin${l.comp?' comp':''}" tabindex="0" data-l="${k}">${l.foto?`<div class="ph"><picture>${l.comp?'':`<source media="(max-width:860px)" srcset="${esc(l.foto.replace('.webp','-v.webp'))}">`}<img src="${esc(l.foto)}" alt="" loading="lazy" onerror="this.closest('.ph').remove()"></picture></div>`:''}${l.thumb&&!l.foto?`<div class="th"><img src="${esc(l.thumb)}" alt="${esc(l.titulo)}" loading="lazy"></div>`:''}<span class="n">0${k+1} / 0${L.length}</span><span class="mk">${esc(l.marca)}</span><h3>${esc(l.titulo)}</h3><p>${esc(l.resumo)}</p><ul>${l.itens.slice(0,4).map(i=>'<li>'+esc(i.nome)+'</li>').join('')}${l.itens.length>4?'<li class="mais">+'+(l.itens.length-4)+'</li>':''}</ul><span class="ver">Ver a linha <svg><use href="#i-ar"/></svg></span></article>`).join('');
 const abre=k=>{const l=L[k];$('sub').textContent=l.marca;$('t').textContent=l.titulo;$('d').textContent=l.resumo;const ft=dlg.querySelector('.fi-th');if(ft)ft.remove();if(l.foto)$('t').insertAdjacentHTML('beforebegin','<div class="fi-th '+(l.comp?'gen':'photo')+'"><img src="'+esc(l.foto)+'" alt="'+esc(l.titulo)+'"></div>');
  $('list').innerHTML=l.itens.map(i=>'<li><b>'+esc(i.nome)+'</b><span>'+esc(i.desc)+'</span></li>').join('');
  $('cta').textContent='Solicitar orçamento desta linha';$('nota').hidden=true;$('list').hidden=false;$('add').hidden=true;
  liga($('wa'),'Olá! Vim pelo site da NPX e quero um orçamento da linha '+l.titulo+' ('+l.marca+').');dlg.showModal();lenis&&lenis.stop()};
 tr.addEventListener('click',e=>{const a=e.target.closest('[data-l]');if(a)abre(+a.dataset.l)});
 tr.addEventListener('keydown',e=>{const a=e.target.closest('[data-l]');if(a&&(e.key==='Enter'||e.key===' ')){e.preventDefault();abre(+a.dataset.l)}});
 tr.querySelectorAll('.lin').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}));
 /* fabricantes e faixa */
 const fab=[...new Set(P.map(p=>p.marca))].filter(m=>m!=='NPX');
 d.querySelector('[data-marcas]').innerHTML=fab.map(m=>{const ls=[...new Set(P.filter(p=>p.marca===m).map(p=>L.find(l=>l.id===p.linha).titulo))];return `<li class="rv"><b>${esc(m)}</b><span>${esc(ls.join(' · '))}</span></li>`}).join('');watch(d.querySelector('[data-marcas]'));
 const it=[...fab,'Do tanque à pista','Um só orçamento'].map(t=>'<span>'+esc(t)+'</span>').join('');d.querySelector('[data-mq]').innerHTML=it+it;

 /* lista de orçamento: abre aqui mesmo (mesma lista salva do catálogo) */
 {const P=C.produtos;let LS={};const ler=()=>{try{LS=JSON.parse(localStorage.getItem('npx-lista')||'{}')||{}}catch(e){LS={}}};ler();
  const save=()=>{try{localStorage.setItem('npx-lista',JSON.stringify(LS))}catch(e){}};
  const el=d.querySelector('[data-lista]'),bg=d.querySelector('[data-lista-bg]'),bt=d.querySelector('[data-lista-open]');
  const draw=()=>{const it=Object.entries(LS).map(([id,qt])=>[P.find(p=>p.id===id),qt]).filter(x=>x[0]&&x[1]>0),n=it.reduce((a,[,q])=>a+q,0);
   if(bt)bt.querySelector('[data-lista-n]').textContent=n;
  d.dispatchEvent(new CustomEvent('npx:count',{detail:n}));
   el.querySelector('[data-ls-list]').innerHTML=it.map(([p,qt])=>`<li><img src="${esc(p.foto)}" alt="" class="${p.gen?'gen':''}" onerror="this.style.visibility='hidden'"><div><b>${esc(p.nome)}</b><small>${esc(p.marca)} · ${p.id}</small><div class="qt"><button type="button" data-q="${p.id}" data-d="-1" aria-label="Menos">−</button><span>${qt}</span><button type="button" data-q="${p.id}" data-d="1" aria-label="Mais">+</button></div></div><button type="button" class="rm" data-rm="${p.id}">remover</button></li>`).join('');
   el.querySelector('[data-ls-vazia]').hidden=!!n;el.querySelector('[data-ls-foot]').hidden=!n;
   const cid=el.querySelector('[data-ls-cidade]').value.trim(),tp=el.querySelector('[data-ls-tipo]').value;
   liga(el.querySelector('[data-ls-send]'),'Olá! Vim pelo site da NPX e quero um orçamento destes produtos:\n'+it.map(([p,qt])=>'• '+qt+'x '+p.nome+' ('+p.marca+', código '+p.id+')').join('\n')+'\nProjeto: '+tp.toLowerCase()+(cid?' em '+cid:'')+'.')};
  const abreL=v=>{if(v){ler();draw()}el.classList.toggle('on',v);bg.hidden=!v;el.setAttribute('aria-hidden',!v);v?lenis&&lenis.stop():lenis&&lenis.start()};
  if(bt)bt.addEventListener('click',()=>abreL(true));bg.addEventListener('click',()=>abreL(false));el.querySelector('[data-lista-x]').addEventListener('click',()=>abreL(false));
  el.addEventListener('click',e=>{const a=e.target.closest('[data-q]'),r=e.target.closest('[data-rm]');if(a){const id=a.dataset.q;LS[id]=Math.max(0,(LS[id]||0)+ +a.dataset.d);if(!LS[id])delete LS[id]}else if(r)delete LS[r.dataset.rm];else return;save();draw()});
  el.addEventListener('input',draw);el.addEventListener('change',draw);addEventListener('keydown',e=>{if(e.key==='Escape')abreL(false)});
  const syncList=()=>{ler();draw()};
 addEventListener('storage',e=>{if(e.key==='npx-lista'||e.key===null)syncList()});
 addEventListener('pageshow',e=>{if(e.persisted)syncList()});
 draw();if(location.hash==='#lista')abreL(true)}
 /* orçamento */
 const box=d.querySelector('[data-orc-linhas]');box.innerHTML=L.map((l,k)=>`<input type="checkbox" id="ol${k}" value="${esc(l.titulo)}"><label for="ol${k}">${esc(l.titulo)}</label>`).join('');
 const f=d.querySelector('[data-orc]'),send=f.querySelector('[data-orc-send]');
 const upd=()=>{const ls=[...box.querySelectorAll('input:checked')].map(i=>i.value),t=f.querySelector('input[name=t]:checked').value,cid=f.querySelector('[data-orc-cidade]').value.trim();
  liga(send,'Olá! Vim pelo site da NPX. Projeto: '+t+(cid?' em '+cid:'')+'. Tenho interesse em: '+(ls.length?ls.join(', '):'conversar sobre as linhas')+'.')};
 f.addEventListener('input',upd);f.addEventListener('change',upd);upd();
 /* carrossel das linhas: setas, arrastar e barra de progresso (sem prender a rolagem da página) */
 const pv=d.querySelector('[data-lin-prev]'),nx=d.querySelector('[data-lin-next]'),bar=d.querySelector('[data-lin-bar]');
 const passo=()=>{const c=tr.querySelector('.lin');return c?c.getBoundingClientRect().width+20:400};
 const navUpd=()=>{const max=tr.scrollWidth-tr.clientWidth;pv.disabled=tr.scrollLeft<8;nx.disabled=tr.scrollLeft>max-8;if(bar)bar.style.width=Math.max(12,(tr.clientWidth/tr.scrollWidth)*100)+'%',bar.style.marginLeft=(max>0?tr.scrollLeft/max*(100-Math.max(12,(tr.clientWidth/tr.scrollWidth)*100)):0)+'%'};
 pv.addEventListener('click',()=>tr.scrollBy({left:-passo(),behavior:'smooth'}));nx.addEventListener('click',()=>tr.scrollBy({left:passo(),behavior:'smooth'}));
 tr.addEventListener('scroll',navUpd,{passive:true});addEventListener('resize',navUpd);navUpd();
 tr.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();nx.click()}if(e.key==='ArrowLeft'){e.preventDefault();pv.click()}});
 if(G)ScrollTrigger.refresh()
});

if(G){gsap.registerPlugin(ScrollTrigger);
 /* abertura: as letras crescem até a câmera "entrar" no À; a foto toma a tela e o texto da NPX aparece */
 if(!REC){const M=innerWidth<861,hz=d.querySelector('.hz'),tl=gsap.timeline({scrollTrigger:{trigger:hz,start:'top top',end:'bottom bottom',scrub:.8,onUpdate:st=>hz.classList.toggle('on',st.progress>(M?.4:.7))}});
  /* as letras são "furos" numa camada escura por cima da foto (mix-blend multiply): crescer e sumir funciona igual nos dois sentidos */
  tl.to('.hz-top,.hz-cue',{opacity:0,duration:.08},0)
    .fromTo('.hz-ko',{scale:1},{scale:()=>M?9:16,ease:'power2.in',duration:M?.32:.5,immediateRender:false},0)
    .fromTo('.hz-photo',{scale:1.15},{scale:1,duration:M?.4:.62,ease:'none',immediateRender:false},0)
    .fromTo('.hz-ko',{opacity:1},{opacity:0,duration:.1,immediateRender:false},M?.24:.42)
    .fromTo('.hz-shade',{opacity:0},{opacity:1,duration:.12,immediateRender:false},M?.34:.58)
    .fromTo('.hz-copy',{opacity:0,y:40},{opacity:1,y:0,duration:.18,immediateRender:false},M?.38:.66)
    .to({},{duration:.12})}
 d.querySelectorAll('[data-count]').forEach(b=>{const o={v:0};ScrollTrigger.create({trigger:b,start:'top 90%',once:true,onEnter:()=>gsap.to(o,{v:+b.dataset.count,duration:1.4,ease:'power2.out',onUpdate:()=>b.textContent=Math.round(o.v)})})});
 gsap.from('.ft-giant',{yPercent:40,opacity:0,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});
 addEventListener('load',()=>ScrollTrigger.refresh())}
})();
