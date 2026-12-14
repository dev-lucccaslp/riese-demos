/* Experiência de celular, igual nas duas páginas: menu em tela cheia e barra fixa embaixo (Catálogo · Orçamento · WhatsApp). */
(()=>{
const d=document,naPagCat=d.body.classList.contains('pg-cat');
const WA='5551993931010',wa=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);
const ic={
 menu:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 cat:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
 home:'<svg viewBox="0 0 24 24"><path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
 lista:'<svg viewBox="0 0 24 24"><path d="M8 7h11M8 12h11M8 17h11M4 7h.01M4 12h.01M4 17h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'};
const n=()=>{try{return Object.values(JSON.parse(localStorage.getItem('npx-lista')||'{}')||{}).reduce((a,b)=>a+b,0)}catch(e){return 0}};

/* menu */
const hdrWrap=d.querySelector('.hdr .wrap'),btn=d.createElement('button');
btn.type='button';btn.className='m-menu';btn.setAttribute('aria-label','Abrir menu');btn.setAttribute('aria-expanded','false');btn.innerHTML=ic.menu;hdrWrap.appendChild(btn);
const ov=d.createElement('div');ov.className='m-ov';ov.hidden=true;ov.innerHTML=`<nav aria-label="Menu">
 <a href="${naPagCat?'index.html':'#topo'}">Início</a><a href="${naPagCat?'index.html#linhas':'#linhas'}">Linhas de produto</a><a href="catalogo.html">Catálogo</a><a href="${naPagCat?'index.html#orcamento':'#orcamento'}">Pedir orçamento</a></nav>
 <div class="m-ov-ct"><a class="btn btn-lime wide" href="${wa('Olá! Vim pelo site da NPX e quero falar sobre um projeto.')}" target="_blank" rel="noopener">Falar no WhatsApp</a><a class="m-ov-mail" href="mailto:jl.assis@npxcomercial.com.br">jl.assis@npxcomercial.com.br</a></div>
 <button type="button" class="m-ov-x" aria-label="Fechar menu">×</button>`;
d.body.appendChild(ov);
const abre=v=>{ov.hidden=!v;btn.setAttribute('aria-expanded',v);d.documentElement.classList.toggle('m-lock',v)};
btn.addEventListener('click',()=>abre(true));ov.querySelector('.m-ov-x').addEventListener('click',()=>abre(false));
ov.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>abre(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')abre(false)});

/* barra fixa embaixo */
const bar=d.createElement('nav');bar.className='m-bar';bar.setAttribute('aria-label','Atalhos');
bar.innerHTML=(naPagCat?`<a href="index.html">${ic.home}<span>Início</span></a>`:`<a href="catalogo.html">${ic.cat}<span>Catálogo</span></a>`)+
 `<a href="#lista" data-mb-lista>${ic.lista}<span>Orçamento</span><b data-mb-n>0</b></a>`+
 `<a class="mb-wa" href="https://wa.me/5551995640090?text=Ol%C3%A1%21%20Vi%20o%20site%20da%20NPX%20feito%20pela%20Riese%20IT%20e%20quero%20falar%20com%20voc%C3%AAs." target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>WhatsApp</span></a>`;
d.body.appendChild(bar);
const cnt=()=>{const v=n(),b=bar.querySelector('[data-mb-n]');b.textContent=v;b.hidden=!v};cnt();
addEventListener('storage',cnt);setInterval(cnt,800);
bar.querySelector('[data-mb-lista]').addEventListener('click',e=>{const o=d.querySelector('[data-lista-open]');if(o){e.preventDefault();o.click()}});
})();
