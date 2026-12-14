/* Catálogo NPX (aba separada): busca, filtros por linha e fabricante, ficha, comparação e lista de orçamento.
   A lista fica salva neste aparelho (mesma chave da página inicial). Preços sempre "sob consulta". */
(()=>{
const d=document,h=d.documentElement;h.classList.add('js','loaded');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=t=>String(t).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const WA_NPX='5551995640090'; /* prévia: tudo vai para a Riese IT */
const toast=d.querySelector('[data-toast]');
const aviso=t=>{toast.textContent=t;toast.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>toast.classList.remove('on'),1800)};
const liga=(a,txt)=>{a.href='https://wa.me/'+WA_NPX+'?text='+encodeURIComponent(txt);a.target='_blank';a.rel='noopener'};
{const w=d.querySelector('[data-wa]');w.href='https://wa.me/5551995640090?text=Ol%C3%A1%21%20Vi%20o%20site%20da%20NPX%20feito%20pela%20Riese%20IT%20e%20quero%20falar%20com%20voc%C3%AAs.';w.target='_blank';w.rel='noopener'} /* flutuante: Riese IT */

const grid=d.querySelector('[data-grid]'),qn=d.querySelector('[data-n]'),q=d.querySelector('[data-q]'),ord=d.querySelector('[data-ord]');
const fLin=d.querySelector('[data-f-linha]'),fMar=d.querySelector('[data-f-marca]'),fCmp=d.querySelector('[data-f-cmp]'),chips=d.querySelector('[data-chips]');
const dlg=d.querySelector('[data-ficha]'),$=k=>dlg.querySelector('[data-fi-'+k+']');
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});$('x').addEventListener('click',()=>dlg.close());

/* filtros no celular: gaveta */
const side=d.querySelector('[data-side]'),sideBg=d.querySelector('[data-side-bg]');
const sideOpen=v=>{side.classList.toggle('on',v);sideBg.hidden=!v};
d.querySelector('[data-filt-open]').addEventListener('click',()=>sideOpen(true));
[sideBg,d.querySelector('[data-side-x]'),d.querySelector('[data-side-ok]')].forEach(b=>b.addEventListener('click',()=>sideOpen(false)));

fetch('data/catalogo.json').then(r=>r.json()).then(C=>{
 const P=C.produtos,L=C.linhas,LN=id=>L.find(l=>l.id===id),ordemLinha=id=>L.findIndex(l=>l.id===id);
 const marcas=[...new Set(P.map(p=>p.marca))].sort((a,b)=>a.localeCompare(b,'pt'));
 const cnt=(k,v)=>P.filter(p=>p[k]===v).length;
 const quick=d.querySelector('[data-quick]');
 if(quick)quick.innerHTML='<button type="button" data-qk="">Todas</button>'+L.map(l=>`<button type="button" data-qk="${l.id}">${esc(l.titulo.replace(' de combustível','').replace(' de abastecimento','').replace('Equipamentos de pista e oficina','Equipamentos'))}</button>`).join('');
 fLin.innerHTML=L.map(l=>`<label class="ck2"><input type="checkbox" value="${l.id}"><span>${esc(l.titulo)}</span><small>${cnt('linha',l.id)}</small></label>`).join('');
 fMar.innerHTML=marcas.map(m=>`<label class="ck2"><input type="checkbox" value="${esc(m)}"><span>${esc(m)}</span><small>${cnt('marca',m)}</small></label>`).join('');

 /* estado dos filtros, refletido na URL (dá para mandar o link filtrado) */
 const st={q:'',lin:new Set(),mar:new Set(),cmp:false,ord:'linha'};
 const lerURL=()=>{const u=new URLSearchParams(location.search);st.q=u.get('q')||'';(u.get('linha')||'').split(',').filter(Boolean).forEach(x=>st.lin.add(x));(u.get('marca')||'').split('|').filter(Boolean).forEach(x=>st.mar.add(x));st.cmp=u.get('comparaveis')==='1';st.ord=u.get('ordem')||'linha'};
 const gravarURL=()=>{const u=new URLSearchParams();if(st.q)u.set('q',st.q);if(st.lin.size)u.set('linha',[...st.lin].join(','));if(st.mar.size)u.set('marca',[...st.mar].join('|'));if(st.cmp)u.set('comparaveis','1');if(st.ord!=='linha')u.set('ordem',st.ord);history.replaceState(null,'',location.pathname+(u.toString()?'?'+u:'')+location.hash)};
 lerURL();q.value=st.q;ord.value=st.ord;fCmp.checked=st.cmp;
 fLin.querySelectorAll('input').forEach(i=>i.checked=st.lin.has(i.value));fMar.querySelectorAll('input').forEach(i=>i.checked=st.mar.has(i.value));

 const imgDe=p=>{const l=LN(p.linha);return{src:p.foto,alt:l.foto||'',thumb:l.thumb||''}};
 function lista(){const b=norm(st.q.trim());let r=P.filter(p=>(!st.lin.size||st.lin.has(p.linha))&&(!st.mar.size||st.mar.has(p.marca))&&(!st.cmp||p.cmp)&&(!b||norm(p.nome+' '+p.marca+' '+p.spec+' '+p.id+' '+LN(p.linha).titulo).includes(b)));
  if(st.ord==='az')r.sort((a,b)=>a.nome.localeCompare(b.nome,'pt'));else if(st.ord==='marca')r.sort((a,b)=>a.marca.localeCompare(b.marca,'pt')||a.nome.localeCompare(b.nome,'pt'));else r.sort((a,b)=>ordemLinha(a.linha)-ordemLinha(b.linha));return r}
 function desenha(){const r=lista(),nf=st.lin.size+st.mar.size+(st.cmp?1:0);
  qn.textContent=r.length+(r.length===1?' produto':' produtos')+(st.q?' para "'+st.q.trim()+'"':'');
  const fb=d.querySelector('[data-filt-n]');fb.hidden=!nf;fb.textContent=nf;
  chips.innerHTML=[...[...st.lin].map(id=>`<button type="button" data-rmf="lin:${id}">${esc(LN(id).titulo)} ×</button>`),...[...st.mar].map(m=>`<button type="button" data-rmf="mar:${esc(m)}">${esc(m)} ×</button>`),...(st.cmp?['<button type="button" data-rmf="cmp:1">Comparáveis ×</button>']:[]),...(nf?['<button type="button" class="lim" data-rmf="all">Limpar tudo</button>']:[])].join('');
  grid.innerHTML=r.map(p=>{const im=imgDe(p);return `<article class="pc" tabindex="0" data-p="${p.id}"><div class="im ${p.gen?'gen':'real'}"><img src="${esc(im.src)}" alt="${esc(p.nome)}" loading="lazy" data-alt="${esc(im.alt)}" onerror="if(this.dataset.alt&&this.src.indexOf(this.dataset.alt)<0){this.src=this.dataset.alt;this.closest('.im').classList.remove('real')}else{this.closest('.im').classList.remove('real');this.remove()}"><span class="mk">${esc(p.marca)}</span></div><div class="bd"><small>${esc(LN(p.linha).titulo)}</small><h3>${esc(p.nome)}</h3>${p.spec?`<p>${esc(p.spec)}</p>`:''}${p.cmp?`<label class="ck"><input type="checkbox" data-cmpck="${p.id}" aria-label="Comparar ${esc(p.nome)}">Comparar</label>`:''}<div class="pr"><em>Sob consulta</em><button type="button" class="add" data-add="${p.id}">+ Orçamento</button></div></div></article>`}).join('')||'<div class="vazio2"><b>Nenhum produto com esses filtros.</b><p>Tente outro nome ou limpe os filtros. Se não achar o que procura, fale com a NPX.</p></div>';
  if(quick)quick.querySelectorAll('[data-qk]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.qk?(st.lin.size===1&&st.lin.has(b.dataset.qk)):!st.lin.size));
  gravarURL();drawLS();drawCmp()}

 let tq;q.addEventListener('input',()=>{clearTimeout(tq);tq=setTimeout(()=>{st.q=q.value;desenha()},120)});
 ord.addEventListener('change',()=>{st.ord=ord.value;desenha()});
 fLin.addEventListener('change',e=>{const i=e.target;i.checked?st.lin.add(i.value):st.lin.delete(i.value);desenha()});
 fMar.addEventListener('change',e=>{const i=e.target;i.checked?st.mar.add(i.value):st.mar.delete(i.value);desenha()});
 fCmp.addEventListener('change',()=>{st.cmp=fCmp.checked;desenha()});
 if(quick)quick.addEventListener('click',e=>{const b=e.target.closest('[data-qk]');if(!b)return;const v=b.dataset.qk;st.lin.clear();if(v)st.lin.add(v);fLin.querySelectorAll('input').forEach(i=>i.checked=st.lin.has(i.value));desenha();b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})});
 const limpar=()=>{st.lin.clear();st.mar.clear();st.cmp=false;fCmp.checked=false;d.querySelectorAll('[data-side] input[type=checkbox]').forEach(i=>i.checked=false);desenha()};
 d.querySelector('[data-clear]').addEventListener('click',limpar);
 chips.addEventListener('click',e=>{const b=e.target.closest('[data-rmf]');if(!b)return;const[k,v]=b.dataset.rmf.split(/:(.*)/s);
  if(k==='all')return limpar();if(k==='lin'){st.lin.delete(v);fLin.querySelector(`input[value="${v}"]`).checked=false}if(k==='mar'){st.mar.delete(v);[...fMar.querySelectorAll('input')].find(i=>i.value===v).checked=false}if(k==='cmp'){st.cmp=false;fCmp.checked=false}desenha()});

 /* lista de orçamento */
 let LS={};const ler=()=>{try{LS=JSON.parse(localStorage.getItem('npx-lista')||'{}')||{}}catch(e){LS={}}};ler();
 const saveLS=()=>{try{localStorage.setItem('npx-lista',JSON.stringify(LS))}catch(e){}};
 const lsEl=d.querySelector('[data-lista]'),lsBg=d.querySelector('[data-lista-bg]'),lsBtn=d.querySelector('[data-lista-open]');
 function drawLS(){const it=Object.entries(LS).map(([id,qt])=>[P.find(p=>p.id===id),qt]).filter(x=>x[0]&&x[1]>0),n=it.reduce((a,[,q])=>a+q,0);
  lsBtn.querySelector('[data-lista-n]').textContent=n;
  d.dispatchEvent(new CustomEvent('npx:count',{detail:n}));
  d.querySelector('[data-ls-list]').innerHTML=it.map(([p,qt])=>`<li><img src="${esc(p.foto)}" alt="" class="${p.gen?'gen':''}" onerror="this.style.visibility='hidden'"><div><b>${esc(p.nome)}</b><small>${esc(p.marca)} · ${p.id}</small><div class="qt"><button type="button" data-q="${p.id}" data-d="-1" aria-label="Menos">−</button><span>${qt}</span><button type="button" data-q="${p.id}" data-d="1" aria-label="Mais">+</button></div></div><button type="button" class="rm" data-rm="${p.id}">remover</button></li>`).join('');
  d.querySelector('[data-ls-vazia]').hidden=!!n;d.querySelector('[data-ls-foot]').hidden=!n;
  const cid=d.querySelector('[data-ls-cidade]').value.trim(),tp=d.querySelector('[data-ls-tipo]').value;
  liga(d.querySelector('[data-ls-send]'),'Olá! Vim pelo catálogo da NPX e quero um orçamento destes produtos:\n'+it.map(([p,qt])=>'• '+qt+'x '+p.nome+' ('+p.marca+', código '+p.id+')').join('\n')+'\nProjeto: '+tp.toLowerCase()+(cid?' em '+cid:'')+'.');
  grid.querySelectorAll('[data-add]').forEach(b=>{const on=!!LS[b.dataset.add];b.classList.toggle('on',on);b.textContent=on?'✓ Na lista':'+ Orçamento'})}
 const syncList=()=>{ler();drawLS()};
 addEventListener('storage',e=>{if(e.key==='npx-lista'||e.key===null)syncList()});
 addEventListener('pageshow',e=>{if(e.persisted)syncList()});
 const addLS=id=>{LS[id]=(LS[id]||0)+1;saveLS();drawLS();lsBtn.classList.remove('pulo');void lsBtn.offsetWidth;lsBtn.classList.add('pulo');aviso(P.find(p=>p.id===id).nome+' na lista de orçamento')};
 const lsOpen=v=>{lsEl.classList.toggle('on',v);lsBg.hidden=!v;lsEl.setAttribute('aria-hidden',!v)};
 lsBtn.addEventListener('click',()=>lsOpen(true));lsBg.addEventListener('click',()=>lsOpen(false));d.querySelector('[data-lista-x]').addEventListener('click',()=>lsOpen(false));
 lsEl.addEventListener('click',e=>{const a=e.target.closest('[data-q]'),r=e.target.closest('[data-rm]');if(a){const id=a.dataset.q;LS[id]=Math.max(0,(LS[id]||0)+ +a.dataset.d);if(!LS[id])delete LS[id]}else if(r)delete LS[r.dataset.rm];else return;saveLS();drawLS()});
 lsEl.addEventListener('input',drawLS);lsEl.addEventListener('change',drawLS);

 /* comparar */
 let CMP=[];const MAXC=()=>innerWidth<640?2:3,cmpBar=d.querySelector('[data-cmp-bar]'),cmpDlg=d.querySelector('[data-cmp]');
 function drawCmp(){cmpBar.hidden=!CMP.length;d.querySelector('[data-cmp-txt]').textContent=CMP.length+(CMP.length===1?' modelo':' modelos')+' para comparar';d.querySelector('[data-cmp-go]').disabled=CMP.length<2;
  grid.querySelectorAll('[data-cmpck]').forEach(c=>{c.checked=CMP.includes(c.dataset.cmpck);c.disabled=!c.checked&&CMP.length>=MAXC()})}
 d.querySelector('[data-cmp-clear]').addEventListener('click',()=>{CMP=[];drawCmp()});
 d.querySelector('[data-cmp-go]').addEventListener('click',()=>{const ps=CMP.map(id=>P.find(p=>p.id===id)),ks=Object.keys(ps[0].cmp);
  d.querySelector('[data-cmp-tab]').innerHTML=`<table><thead><tr><th></th>${ps.map(p=>`<th><img src="${esc(p.foto)}" alt="" class="${p.gen?'gen':''}">${esc(p.nome)}</th>`).join('')}</tr></thead><tbody>${ks.map(k=>`<tr><th>${esc(k)}</th>${ps.map(p=>`<td>${esc(p.cmp[k])}</td>`).join('')}</tr>`).join('')}<tr><th>Preço</th>${ps.map(()=>'<td>Sob consulta</td>').join('')}</tr><tr><th></th>${ps.map(p=>`<td><button type="button" class="btn btn-lime" data-add2="${p.id}" style="height:42px;padding:0 14px;font-size:13px">+ Orçamento</button></td>`).join('')}</tr></tbody></table>`;cmpDlg.showModal()});
 cmpDlg.addEventListener('click',e=>{if(e.target===cmpDlg)cmpDlg.close();const b=e.target.closest('[data-add2]');if(b)addLS(b.dataset.add2)});
 d.querySelector('[data-cmp-x]').addEventListener('click',()=>cmpDlg.close());

 /* ficha do produto */
 const abreP=id=>{const p=P.find(x=>x.id===id),l=LN(p.linha),im=imgDe(p);
  $('sub').textContent=p.marca+' · '+l.titulo;$('t').textContent=p.nome;$('d').textContent=p.spec||l.resumo;
  $('list').hidden=!p.cmp;$('list').innerHTML=p.cmp?Object.entries(p.cmp).map(([k,v])=>'<li><b>'+esc(k)+'</b><span>'+esc(v)+'</span></li>').join('')+'<li><b>Preço</b><span>Sob consulta</span></li>':'';
  dlg.querySelectorAll('.fi-th').forEach(x=>x.remove());
  const ph=new Image();ph.onload=()=>{$('t').insertAdjacentHTML('beforebegin','<div class="fi-th '+(p.gen?'gen':'real')+'"><img src="'+esc(p.foto)+'" alt="'+esc(p.nome)+'"></div>');$('nota').textContent=(p.gen?'Imagem ilustrativa do produto do catálogo NPX 2026.':'Imagem do catálogo NPX 2026.')+' Preço sob consulta.';$('nota').hidden=false};
  ph.onerror=()=>{const f=im.thumb||im.alt;if(f)$('t').insertAdjacentHTML('beforebegin','<div class="fi-th'+(im.thumb?'':' photo')+'"><img src="'+esc(f)+'" alt=""></div>');$('nota').textContent='Foto do modelo e preço sob consulta.';$('nota').hidden=false};ph.src=p.foto;
  $('cta').textContent='Pedir orçamento só deste produto';const ad=$('add');ad.hidden=false;ad.dataset.add=p.id;
  liga($('wa'),'Olá! Vim pelo catálogo da NPX e quero um orçamento do produto '+p.nome+' ('+p.marca+', código '+p.id+').');dlg.showModal()};
 $('add').addEventListener('click',e=>{addLS(e.currentTarget.dataset.add);dlg.close();lsOpen(true)});
 grid.addEventListener('change',e=>{const c=e.target.closest('[data-cmpck]');if(!c)return;const id=c.dataset.cmpck,p=P.find(x=>x.id===id);
  if(c.checked){if(CMP.length&&P.find(x=>x.id===CMP[0]).linha!==p.linha)CMP=[];if(CMP.length<MAXC())CMP.push(id);else c.checked=false}else CMP=CMP.filter(x=>x!==id);drawCmp()});
 grid.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a){addLS(a.dataset.add);return}if(e.target.closest('.ck'))return;const c=e.target.closest('[data-p]');if(c)abreP(c.dataset.p)});
 grid.addEventListener('keydown',e=>{const c=e.target.closest('[data-p]');if(c&&e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();abreP(c.dataset.p)}});
 addEventListener('keydown',e=>{if(e.key==='Escape'){lsOpen(false);sideOpen(false)}if(e.key==='/'&&d.activeElement!==q){e.preventDefault();q.focus()}});

 desenha();
 if(location.hash==='#lista')lsOpen(true);
 const m=location.hash.match(/^#([A-Z]{2}-\d{2})$/);if(m&&P.find(p=>p.id===m[1]))abreP(m[1]);
});
})();
