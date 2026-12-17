(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
h.classList.add('js');
const REC=/[?&]rec/.test(location.search);if(REC)h.classList.add('rec','loaded');
const WA='5551995640090',wa=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);
const PORT=innerWidth/innerHeight<.9;
const seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));

/* abertura */
const t0=performance.now(),open=()=>setTimeout(()=>h.classList.add('loaded'),Math.max(0,900-(performance.now()-t0)));
d.readyState==='complete'?open():addEventListener('load',open);setTimeout(()=>h.classList.add('loaded'),4000);

/* a Amora Pet é fictícia e o número é o da Riese: toda mensagem deixa claro que veio da demonstração */
const DEMO='Olá! Vi a demonstração do site da Amora Pet e quero um site assim para o meu negócio.';
const demoMsg=t=>'Olá! Testei a demonstração do site da Amora Pet. Num site real, o cliente mandaria: "'+t+'" Quero um site assim para o meu negócio.';
d.querySelectorAll('[data-wa]').forEach(a=>{a.href=wa(DEMO);a.target='_blank';a.rel='noopener'});

/* serviços (na entrega real, vêm da planilha do cliente) */
const S=[
 {id:'banho',n:'01',t:'Banho',tag:'a partir de 1h',img:'img/s-banho.webp',c:['#E9DCC6','#B99B74'],
  d:'Água morna, produtos neutros e secagem em baixo ruído. Sem pressa e sem susto.',
  l:['Escovação e desembaraço','Limpeza de ouvidos','Corte de unhas','Perfume suave (se tu quiser)']},
 {id:'tosa',n:'02',t:'Tosa',tag:'higiênica ou completa',img:'img/s-tosa.webp',c:['#DCE4D8','#7F9A84'],
  d:'Tosa na tesoura ou na máquina, do jeito que combina com o pelo e com a rotina dele.',
  l:['Tosa higiênica','Tosa da raça','Tosa bebê','Acabamento na tesoura']},
 {id:'consulta',n:'03',t:'Consulta',tag:'veterinária',img:'img/s-consulta.webp',c:['#E6E1D8','#8E8A7E'],
  d:'Atendimento clínico em consultório separado do banho, para ele ficar tranquilo.',
  l:['Clínica geral','Retorno combinado no WhatsApp','Orientação de alimentação','Encaminhamento quando precisar']},
 {id:'vacinas',n:'04',t:'Vacinas',tag:'calendário em dia',img:'img/s-vacina.webp',c:['#F0E2D2','#C9925F'],
  d:'A gente organiza o calendário e avisa no WhatsApp quando chegar a próxima dose.',
  l:['Vacinas para cães e gatos','Carteirinha atualizada','Lembrete da próxima dose']},
 {id:'creche',n:'05',t:'Creche',tag:'diária ou pacote',img:'img/s-creche.webp',c:['#E3E8D6','#93A27A'],
  d:'Um dia de brincadeira supervisionada, com descanso e água sempre à vontade.',
  l:['Grupos por porte e energia','Fotos durante o dia','Banho de saída (opcional)']},
 {id:'loja',n:'06',t:'Loja',tag:'rações e acessórios',img:'img/s-loja.webp',c:['#EFE0CC','#B8875A'],
  d:'Ração, petiscos, coleiras e brinquedos. Separa pelo WhatsApp e retira na hora do banho.',
  l:['Rações para cães e gatos','Petiscos e brinquedos','Separação pelo WhatsApp']}
];
const ARW='<svg viewBox="0 0 24 24"><path d="M5 19 19 5m0 0H8m11 0v11" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const grid=d.querySelector('[data-cards]');
grid.innerHTML=S.map((s,i)=>`<button class="card rv" style="--d:${(i%3)*.08}s" data-s="${s.id}" aria-label="${s.t}: ver detalhes">
 <div class="ph" style="--c1:${s.c[0]};--c2:${s.c[1]};--d:${(i%3)*.08}s"><img src="${s.img}" alt="" loading="lazy" onerror="this.remove()"><span class="tag">${s.tag}</span></div>
 <div class="tx"><h3>${s.t}<i>${ARW}</i></h3><p>${s.d}</p></div></button>`).join('');

/* luz que segue o cursor */
grid.addEventListener('pointermove',e=>{const c=e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')});

/* ficha do serviço */
const fi=d.querySelector('[data-ficha]'),q=s=>fi.querySelector(s);
const abre=id=>{const s=S.find(x=>x.id===id);if(!s)return;
 const im=q('[data-fi-img]');im.src=s.img;im.alt=s.t;im.onerror=()=>{im.removeAttribute('src')};
 q('.fi-ph').style.background=`linear-gradient(150deg,${s.c[0]},${s.c[1]})`;
 q('[data-fi-n]').textContent=s.n+' · '+s.tag;q('[data-fi-t]').textContent=s.t;q('[data-fi-d]').textContent=s.d;
 q('[data-fi-l]').innerHTML=s.l.map(x=>'<li>'+x+'</li>').join('');
 q('[data-fi-wa]').href=wa(demoMsg('Oi! Quero agendar '+s.t.toLowerCase()+' para o meu pet.'));
 if(lenis)lenis.stop();fi.showModal()};
grid.addEventListener('click',e=>{const c=e.target.closest('.card');if(c)abre(c.dataset.s)});
fi.addEventListener('close',()=>{if(lenis)lenis.start()});
fi.addEventListener('click',e=>{if(e.target===fi||e.target.closest('[data-close]'))fi.close()});

/* agendar: monta a mensagem a partir das escolhas (não é sistema de reservas) */
const ag=d.querySelector('[data-ag]');
ag.querySelector('[data-ag-svc]').innerHTML=S.map((s,i)=>`<input type="checkbox" id="sv${i}" value="${s.t.toLowerCase()}"${i===0?' checked':''}><label for="sv${i}">${s.t}</label>`).join('');
const send=ag.querySelector('[data-send]'),val=n=>{const r=ag.querySelector(`input[name=${n}]:checked`);return r?r.value:''};
const upd=()=>{const t=[...ag.querySelectorAll('[data-ag-svc] input:checked')].map(i=>i.value);
 const lista=t.length?t.length>1?t.slice(0,-1).join(', ')+' e '+t[t.length-1]:t[0]:'uma avaliação';
 send.href=wa(demoMsg('Tenho '+val('e')+' de porte '+val('t')+' e quero '+lista+'. Melhor período: '+val('p')+'.'))};
ag.addEventListener('change',upd);upd();

/* título palavra por palavra */
d.querySelectorAll('[data-split]').forEach(el=>{let i=0;const walk=n=>{[...n.childNodes].forEach(c=>{
 if(c.nodeType===3){const f=d.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){f.append(p);return}
  const w=d.createElement('span');w.className='w';const s=d.createElement('span');s.textContent=p;s.style.setProperty('--i',i++);w.append(s);f.append(w)});c.replaceWith(f)}
 else if(c.nodeType===1)walk(c)})};walk(el)});

/* cabeçalho e WhatsApp flutuante */
const hdr=d.querySelector('.hdr'),hero=d.querySelector('.hero'),waB=d.querySelector('.wa');
const agS=d.getElementById('agendar');
const hs=()=>{const past=hero.getBoundingClientRect().bottom<innerHeight*.6;hdr.classList.toggle('solid',past);waB.classList.toggle('on',past||REC);
 const r=agS.getBoundingClientRect();waB.classList.toggle('off',r.top<innerHeight*.8&&r.bottom>innerHeight*.2)};
addEventListener('scroll',hs,{passive:true});addEventListener('load',hs);hs();
/* o botão flutuante some quando o formulário de agendar está na tela, para não cobrir o botão dele */


/* revelar ao entrar na tela */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('.rv,[data-split]').forEach(el=>REC?el.classList.add('in'):io.observe(el));

/* rolagem suave */
let lenis=null;
if(G&&window.Lenis){lenis=new Lenis({lerp:.09,smoothWheel:true});lenis.on('scroll',()=>{ScrollTrigger.update();hs()});
 gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2)return;const el=d.querySelector(id);if(!el)return;e.preventDefault();lenis.scrollTo(el,{offset:-60})}))}

/* CENA 1 · progresso do hero (0 a 1 enquanto ele fica fixo) */
const heroP=()=>{const r=hero.getBoundingClientRect(),run=hero.offsetHeight-innerHeight;return run>0?Math.max(0,Math.min(1,-r.top/run)):0};

/* quadros do vídeo: só ligam se o primeiro existir (seq/d/001.webp no computador, seq/m/001.webp no celular) */
const SN=72,probe=new Image();
probe.onload=()=>{if(!window.Seq)return;const cvs=d.getElementById('seq');cvs.style.transition='none';
 Seq({canvas:'#seq',after:()=>{cvs.style.opacity=1},first:PORT?'h':'H',bg:null,blend:true,dprMax:1.5,
 sets:{H:{n:SN,pre:'seq/d/',only:'land'},h:{n:SN,pre:'seq/m/',only:'port',mstep:1}},
 progress:heroP,plan:p=>({layers:[{set:PORT?'h':'H',f:seg(p,0,.62),fit:'cover'}]})})};
probe.src=(PORT?'seq/m/':'seq/d/')+'001.webp';

/* serviços dentro do hero acendem um a um conforme a rolagem */
const svcs=[...d.querySelectorAll('.hero-svc li')];
if(G){
 gsap.registerPlugin(ScrollTrigger);
 const tl=gsap.timeline({scrollTrigger:{trigger:hero,start:'top top',end:'bottom bottom',scrub:.6,
  onUpdate:st=>{const k=seg(st.progress,.62,.95);svcs.forEach((li,i)=>li.classList.toggle('on',k>=i/svcs.length&&k>0))}}});
 tl.to('.cue',{opacity:0,duration:.05},0)
   .to('.hero h1 .ln:nth-child(1)',{xPercent:PORT?-6:-14,duration:.5,ease:'none'},0)
   .to('.hero h1 .ln:nth-child(2)',{xPercent:PORT?6:14,duration:.5,ease:'none'},0)
   .to('.hero-copy',{opacity:0,y:-60,duration:.18,ease:'none'},.36)
   .to('.blob',{scale:1.4,opacity:.3,duration:.6,ease:'none'},0)
   .to('.hero-shade',{opacity:.6,duration:.2},.1)
   .fromTo('.hero-svc',{opacity:0,y:50},{opacity:1,y:0,duration:.12,ease:'none'},.58)
   .to('.hero-shade',{background:'rgba(14,28,20,.62)',duration:.12},.56)
   .to({},{duration:.3});

 const mm=gsap.matchMedia();
 /* CENA 3 · computador: trilho horizontal fixo */
 mm.add('(min-width:861px)',()=>{const tr=d.querySelector('.track'),dist=()=>tr.scrollWidth-innerWidth+48;
  gsap.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'.esp-pin',start:'top top',end:()=>'+='+dist(),pin:true,scrub:.6,invalidateOnRefresh:true}})});
 /* parallax leve nas fotos */
 d.querySelectorAll('.fr .ph img').forEach(im=>gsap.fromTo(im,{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:{trigger:im.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
 gsap.from('.ft-giant',{yPercent:40,opacity:0,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});
 addEventListener('load',()=>ScrollTrigger.refresh());
}else{svcs.forEach(li=>li.classList.add('on'))}

})();
