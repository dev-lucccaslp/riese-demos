(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
h.classList.add('js');
const REC=/[?&]rec/.test(location.search);if(REC)h.classList.add('rec','loaded');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* WhatsApp da NPX: preencher quando o Lucas confirmar o número (só dígitos, com 55 e DDD).
   Enquanto estiver vazio, os botões avisam que o número entra aqui, sem mandar mensagem a ninguém. */
const WA_NPX='5551993931010';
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
liga(waF,'Olá! Vim pelo site da NPX e quero falar sobre um projeto.');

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
 tr.innerHTML=L.map((l,k)=>`<article class="lin" tabindex="0" data-l="${k}">${l.foto?`<div class="ph"><picture><source media="(max-width:860px)" srcset="${esc(l.foto.replace('.webp','-v.webp'))}"><img src="${esc(l.foto)}" alt="" loading="lazy" onerror="this.closest('.ph').remove()"></picture></div>`:''}${l.thumb&&!l.foto?`<div class="th"><img src="${esc(l.thumb)}" alt="${esc(l.titulo)}" loading="lazy"></div>`:''}<span class="n">0${k+1} / 0${L.length}</span><span class="mk">${esc(l.marca)}</span><h3>${esc(l.titulo)}</h3><p>${esc(l.resumo)}</p><ul>${l.itens.map(i=>'<li>'+esc(i.nome)+'</li>').join('')}</ul><span class="ver">Ver a linha <svg><use href="#i-ar"/></svg></span></article>`).join('');
 const abre=k=>{const l=L[k];$('sub').textContent=l.marca;$('t').textContent=l.titulo;$('d').textContent=l.resumo;const ft=dlg.querySelector('.fi-th');if(ft)ft.remove();if(l.thumb)$('t').insertAdjacentHTML('beforebegin','<div class="fi-th"><img src="'+esc(l.thumb)+'" alt=""></div>');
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

 /* ---------- catálogo navegável ---------- */
 const tabs=d.querySelector('[data-tabs]'),sel=d.querySelector('[data-lin-sel]'),ban=d.querySelector('[data-banner]'),grid=d.querySelector('[data-grid]'),qn=d.querySelector('[data-n]'),q=d.querySelector('[data-q]');let lin='',busca='';
 const norm=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase(),LN=id=>L.find(l=>l.id===id);
 const opts=[{id:'',titulo:'Todas as linhas'},...L];
 tabs.innerHTML=opts.map(l=>`<button type="button" data-lin="${l.id}" aria-pressed="${l.id===''}">${esc(l.id?l.titulo:'Todas')}<small>${l.id?P.filter(p=>p.linha===l.id).length:P.length}</small></button>`).join('');
 sel.innerHTML=opts.map(l=>`<option value="${l.id}">${esc(l.titulo)} (${l.id?P.filter(p=>p.linha===l.id).length:P.length})</option>`).join('');
 const setLin=v=>{lin=v;sel.value=v;tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.lin===v));
  const l=LN(v);ban.hidden=!l;if(l)ban.innerHTML=(l.foto?`<img src="${esc(l.foto)}" alt="">`:'')+`<div><small>${esc(l.marca)}</small><h3>${esc(l.titulo)}</h3><p>${esc(l.destaque||l.resumo)}</p></div>`;drawCat()};
 /* lista de orçamento (fica salva neste aparelho) */
 let LS={};try{LS=JSON.parse(localStorage.getItem('npx-lista')||'{}')||{}}catch(e){LS={}}
 const saveLS=()=>{try{localStorage.setItem('npx-lista',JSON.stringify(LS))}catch(e){}};
 const lsEl=d.querySelector('[data-lista]'),lsBg=d.querySelector('[data-lista-bg]'),lsBtn=d.querySelector('[data-lista-open]');
 function drawLS(){const it=Object.entries(LS).map(([id,qt])=>[P.find(p=>p.id===id),qt]).filter(x=>x[0]&&x[1]>0),n=it.reduce((a,[,q])=>a+q,0);
  lsBtn.querySelector('[data-lista-n]').textContent=n;
  d.querySelector('[data-ls-list]').innerHTML=it.map(([p,qt])=>`<li><img src="${esc(p.foto)}" alt="" onerror="this.style.visibility='hidden'"><div><b>${esc(p.nome)}</b><small>${esc(p.marca)} · ${p.id}</small><div class="qt"><button type="button" data-q="${p.id}" data-d="-1" aria-label="Menos">−</button><span>${qt}</span><button type="button" data-q="${p.id}" data-d="1" aria-label="Mais">+</button></div></div><button type="button" class="rm" data-rm="${p.id}">remover</button></li>`).join('');
  d.querySelector('[data-ls-vazia]').hidden=!!n;d.querySelector('[data-ls-foot]').hidden=!n;
  const cid=d.querySelector('[data-ls-cidade]').value.trim(),tp=d.querySelector('[data-ls-tipo]').value;
  liga(d.querySelector('[data-ls-send]'),'Olá! Vim pelo site da NPX e quero um orçamento destes produtos:\n'+it.map(([p,qt])=>'• '+qt+'x '+p.nome+' ('+p.marca+', código '+p.id+')').join('\n')+'\nProjeto: '+tp.toLowerCase()+(cid?' em '+cid:'')+'.');
  grid.querySelectorAll('[data-add]').forEach(b=>{const on=!!LS[b.dataset.add];b.classList.toggle('on',on);b.textContent=on?'✓ Na lista':'+ Orçamento'})}
 const addLS=id=>{LS[id]=(LS[id]||0)+1;saveLS();drawLS();lsBtn.classList.remove('pulo');void lsBtn.offsetWidth;lsBtn.classList.add('pulo');
  toast.textContent=P.find(p=>p.id===id).nome+' na lista de orçamento';toast.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>toast.classList.remove('on'),1800)};
 const lsOpen=v=>{lsEl.classList.toggle('on',v);lsBg.hidden=!v;lsEl.setAttribute('aria-hidden',!v);v?lenis&&lenis.stop():lenis&&lenis.start()};
 lsBtn.addEventListener('click',()=>lsOpen(true));lsBg.addEventListener('click',()=>lsOpen(false));d.querySelector('[data-lista-x]').addEventListener('click',()=>lsOpen(false));
 lsEl.addEventListener('click',e=>{const a=e.target.closest('[data-q]'),r=e.target.closest('[data-rm]');if(a){const id=a.dataset.q;LS[id]=Math.max(0,(LS[id]||0)+ +a.dataset.d);if(!LS[id])delete LS[id]}else if(r)delete LS[r.dataset.rm];else return;saveLS();drawLS()});
 lsEl.addEventListener('input',drawLS);lsEl.addEventListener('change',drawLS);
 /* comparar (até 3 modelos da mesma linha, quando há dados comparáveis) */
 let CMP=[];const MAXC=()=>innerWidth<640?2:3;const cmpBar=d.querySelector('[data-cmp-bar]'),cmpDlg=d.querySelector('[data-cmp]');
 const drawCmp=()=>{cmpBar.hidden=CMP.length<1;d.querySelector('[data-cmp-txt]').textContent=CMP.length+(CMP.length===1?' modelo':' modelos')+' para comparar';d.querySelector('[data-cmp-go]').disabled=CMP.length<2;
  grid.querySelectorAll('[data-cmpck]').forEach(c=>{c.checked=CMP.includes(c.dataset.cmpck);c.disabled=!c.checked&&CMP.length>=MAXC()})};
 d.querySelector('[data-cmp-clear]').addEventListener('click',()=>{CMP=[];drawCmp()});
 d.querySelector('[data-cmp-go]').addEventListener('click',()=>{const ps=CMP.map(id=>P.find(p=>p.id===id)),ks=Object.keys(ps[0].cmp);
  d.querySelector('[data-cmp-tab]').innerHTML=`<table><thead><tr><th></th>${ps.map(p=>`<th><img src="${esc(p.foto)}" alt="">${esc(p.nome)}</th>`).join('')}</tr></thead><tbody>${ks.map(k=>`<tr><th>${esc(k)}</th>${ps.map(p=>`<td>${esc(p.cmp[k])}</td>`).join('')}</tr>`).join('')}<tr><th>Preço</th>${ps.map(()=>'<td>Sob consulta</td>').join('')}</tr><tr><th></th>${ps.map(p=>`<td><button type="button" class="pc-add btn btn-lime" data-add2="${p.id}" style="height:42px;padding:0 14px;font-size:13px">+ Orçamento</button></td>`).join('')}</tr></tbody></table>`;
  cmpDlg.showModal();lenis&&lenis.stop()});
 cmpDlg.addEventListener('click',e=>{if(e.target===cmpDlg)cmpDlg.close();const b=e.target.closest('[data-add2]');if(b)addLS(b.dataset.add2)});
 d.querySelector('[data-cmp-x]').addEventListener('click',()=>cmpDlg.close());cmpDlg.addEventListener('close',()=>lenis&&lenis.start());
 const imgDe=p=>{const l=LN(p.linha);return {src:p.foto,alt:l.foto||'',thumb:l.thumb||''}};
 function drawCat(){const lista=P.filter(p=>(!lin||p.linha===lin)&&(!busca||norm(p.nome+' '+p.marca+' '+p.spec+' '+p.id).includes(busca)));
  qn.textContent=lista.length+(lista.length===1?' produto':' produtos')+(lin?' em '+LN(lin).titulo:'')+(busca?' para "'+q.value.trim()+'"':'');
  grid.innerHTML=lista.map(p=>{const im=imgDe(p);return `<article class="pc" tabindex="0" data-p="${p.id}"><div class="im ${p.gen?'gen':'real'}"><img src="${esc(im.src)}" alt="${esc(p.nome)}" loading="lazy" data-alt="${esc(im.alt)}" onerror="if(this.dataset.alt&&this.src.indexOf(this.dataset.alt)<0){this.src=this.dataset.alt;this.closest('.im').classList.remove('real');this.closest('.im').insertAdjacentHTML('beforeend','<span class=il>foto do modelo sob consulta</span>')}else{this.closest('.im').classList.remove('real');this.remove()}"><span class="mk">${esc(p.marca)}</span></div><div class="bd"><small>${esc(LN(p.linha).titulo)}</small><h3>${esc(p.nome)}</h3>${p.spec?`<p>${esc(p.spec)}</p>`:''}${p.cmp?`<label class="ck"><input type="checkbox" data-cmpck="${p.id}">Comparar</label>`:''}<div class="pr"><em>Sob consulta</em><button type="button" class="add" data-add="${p.id}">+ Orçamento</button></div></div></article>`}).join('')||'<p>Nenhum produto encontrado. Tenta outro nome ou fala direto com a NPX.</p>';
  drawLS();drawCmp()}
 tabs.addEventListener('click',e=>{const b=e.target.closest('[data-lin]');if(b)setLin(b.dataset.lin)});
 sel.addEventListener('change',()=>setLin(sel.value));
 q.addEventListener('input',()=>{busca=norm(q.value.trim());drawCat()});
 const abreP=id=>{const p=P.find(x=>x.id===id),l=LN(p.linha),im=imgDe(p);
  $('sub').textContent=p.marca+' · '+l.titulo;$('t').textContent=p.nome;
  $('d').textContent=p.spec||l.resumo;$('list').hidden=!p.cmp;$('list').innerHTML=p.cmp?Object.entries(p.cmp).map(([k,v])=>'<li><b>'+esc(k)+'</b><span>'+esc(v)+'</span></li>').join('')+'<li><b>Preço</b><span>Sob consulta</span></li>':'';
  const ft=dlg.querySelector('.fi-th');if(ft)ft.remove();
  const ph=new Image();ph.onload=()=>{$('t').insertAdjacentHTML('beforebegin','<div class="fi-th '+(p.gen?'gen':'real')+'"><img src="'+esc(p.foto)+'" alt="'+esc(p.nome)+'"></div>');$('nota').textContent=(p.gen?'Imagem ilustrativa do produto do catálogo NPX 2026.':'Imagem do catálogo NPX 2026.')+' Preço sob consulta.';$('nota').hidden=false};
  ph.onerror=()=>{const f=im.thumb||im.alt;if(f){$('t').insertAdjacentHTML('beforebegin','<div class="fi-th'+(im.thumb?'':' photo')+'"><img src="'+esc(f)+'" alt=""></div>')}$('nota').textContent='Imagem da linha. Foto do modelo e preço sob consulta.';$('nota').hidden=false};ph.src=p.foto;
  $('cta').textContent='Pedir orçamento só deste produto';const ad=$('add');ad.hidden=false;ad.dataset.add=p.id;
  liga($('wa'),'Olá! Vim pelo site da NPX e quero um orçamento do produto '+p.nome+' ('+p.marca+', código '+p.id+').');dlg.showModal();lenis&&lenis.stop()};
 $('add').addEventListener('click',e=>{addLS(e.currentTarget.dataset.add);dlg.close();lsOpen(true)});
 grid.addEventListener('change',e=>{const c=e.target.closest('[data-cmpck]');if(!c)return;const id=c.dataset.cmpck,p=P.find(x=>x.id===id);
  if(c.checked){if(CMP.length&&P.find(x=>x.id===CMP[0]).linha!==p.linha)CMP=[];if(CMP.length<MAXC())CMP.push(id);else c.checked=false}else CMP=CMP.filter(x=>x!==id);drawCmp()});
 grid.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a){addLS(a.dataset.add);return}if(e.target.closest('.ck'))return;const c=e.target.closest('[data-p]');if(c)abreP(c.dataset.p)});
 grid.addEventListener('keydown',e=>{const c=e.target.closest('[data-p]');if(c&&e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();abreP(c.dataset.p)}});
 drawCat();
 /* orçamento */
 const box=d.querySelector('[data-orc-linhas]');box.innerHTML=L.map((l,k)=>`<input type="checkbox" id="ol${k}" value="${esc(l.titulo)}"><label for="ol${k}">${esc(l.titulo)}</label>`).join('');
 const f=d.querySelector('[data-orc]'),send=f.querySelector('[data-orc-send]');
 const upd=()=>{const ls=[...box.querySelectorAll('input:checked')].map(i=>i.value),t=f.querySelector('input[name=t]:checked').value,cid=f.querySelector('[data-orc-cidade]').value.trim();
  liga(send,'Olá! Vim pelo site da NPX. Projeto: '+t+(cid?' em '+cid:'')+'. Tenho interesse em: '+(ls.length?ls.join(', '):'conversar sobre as linhas')+'.')};
 f.addEventListener('input',upd);f.addEventListener('change',upd);upd();
 if(G){const mm=gsap.matchMedia();mm.add('(min-width:861px)',()=>{const dist=()=>Math.max(0,tr.scrollWidth-innerWidth+40);
  gsap.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'.lin-pin',start:'top top',end:()=>'+='+dist(),pin:true,scrub:.6,invalidateOnRefresh:true}})});ScrollTrigger.refresh()}
});

if(G){gsap.registerPlugin(ScrollTrigger);
 /* abertura: as letras crescem até a câmera "entrar" no À; a foto toma a tela e o texto da NPX aparece */
 if(!REC){const M=innerWidth<861,hz=d.querySelector('.hz'),tl=gsap.timeline({scrollTrigger:{trigger:hz,start:'top top',end:'bottom bottom',scrub:.8,onUpdate:st=>hz.classList.toggle('on',st.progress>(M?.4:.7))}});
  tl.to('.hz-top,.hz-cue',{opacity:0,duration:.08},0)
    .fromTo('.hz-ko',{scale:1},{scale:()=>M?14:38,ease:'power2.in',duration:M?.3:.55},0)
    .to('.hz-photo',{opacity:1,scale:1,duration:M?.2:.3,ease:'none'},M?.14:.32)
    .to('.hz-ko',{opacity:0,duration:.06},M?.26:.5)
    .to('.hz-shade',{opacity:1,duration:.12},M?.34:.6)
    .fromTo('.hz-copy',{opacity:0,y:40},{opacity:1,y:0,duration:.18},M?.38:.68)
    .to({},{duration:.12})}
 d.querySelectorAll('[data-count]').forEach(b=>{const o={v:0};ScrollTrigger.create({trigger:b,start:'top 90%',once:true,onEnter:()=>gsap.to(o,{v:+b.dataset.count,duration:1.4,ease:'power2.out',onUpdate:()=>b.textContent=Math.round(o.v)})})});
 gsap.from('.ft-giant',{yPercent:40,opacity:0,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});
 addEventListener('load',()=>ScrollTrigger.refresh())}
})();
