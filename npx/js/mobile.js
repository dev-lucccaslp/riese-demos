/* Experiência de celular, igual nas duas páginas: menu em tela cheia e barra fixa embaixo (Catálogo · Orçamento · WhatsApp). */
(()=>{
const d=document,naPagCat=d.body.classList.contains('pg-cat');
const WA='5551995640090',wa=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);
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
 <div class="m-ov-ct"><a class="btn btn-lime wide" href="https://wa.me/5551995640090?text=${encodeURIComponent('Olá! Vi o site da NPX feito pela Riese IT e quero falar com vocês.')}" target="_blank" rel="noopener">Falar no WhatsApp</a><a class="m-ov-mail" href="mailto:comercial@rieseit.com.br">comercial@rieseit.com.br</a></div>
 <button type="button" class="m-ov-x" aria-label="Fechar menu">×</button>`;
d.body.appendChild(ov);
const abre=v=>{ov.hidden=!v;btn.setAttribute('aria-expanded',v);d.documentElement.classList.toggle('m-lock',v)};
btn.addEventListener('click',()=>abre(true));ov.querySelector('.m-ov-x').addEventListener('click',()=>abre(false));
ov.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>abre(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')abre(false)});

/* barra fixa embaixo */
const bar=d.createElement('nav');bar.className='m-bar';bar.setAttribute('aria-label','Atalhos');
bar.innerHTML=(naPagCat?`<a href="index.html">${ic.home}<span>Início</span></a>`:`<a href="catalogo.html">${ic.cat}<span>Catálogo</span></a>`)+
 `<a href="#lista" data-mb-lista>${ic.lista}<span>Orçamento</span><b data-mb-n>0</b></a>`;
d.body.appendChild(bar);
const cnt=()=>{const v=n(),b=bar.querySelector('[data-mb-n]');b.textContent=v;b.hidden=!v};cnt();
addEventListener('storage',cnt);setInterval(cnt,800);
bar.querySelector('[data-mb-lista]').addEventListener('click',e=>{const o=d.querySelector('[data-lista-open]');if(o){e.preventDefault();o.click()}});
})();

/* balão flutuante do WhatsApp (Riese IT), em todas as telas */
(()=>{const d=document,w=d.querySelector('.wa');if(!w)return;
 const b=d.createElement('span');b.className='wa-bal';b.innerHTML='<b>Fale com a gente</b><span>Resposta rápida no WhatsApp</span><i class="wa-x" role="button" tabindex="0" aria-label="Fechar aviso">×</i>';
 w.appendChild(b);let fechado=false;try{fechado=sessionStorage.getItem('npx-bal')==='1'}catch(e){}
 if(!fechado)setTimeout(()=>w.classList.add('bal-on'),2200);
 const x=b.querySelector('.wa-x');const fecha=e=>{e.preventDefault();e.stopPropagation();w.classList.remove('bal-on');try{sessionStorage.setItem('npx-bal','1')}catch(_){}};
 x.addEventListener('click',fecha);x.addEventListener('keydown',e=>{if(e.key==='Enter')fecha(e)});})();
