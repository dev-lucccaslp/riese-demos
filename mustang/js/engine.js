/* Som do carro: só gravações, tocadas em dois momentos — a partida (ao ligar o carro) e quando a pessoa
   clica para acelerar. Nada de motor sintetizado. O navegador só libera áudio depois de um clique: tudo
   começa em Som.unlock(), chamado pelo botão de ignição. */
(()=>{
function envelope(b){const d=b.getChannelData(0),sr=b.sampleRate,step=.02,w=Math.floor(sr*step),v=[],e=[];let mx=0,me=0;
 for(let i=0;i+w<=d.length;i+=w){let s=0,t=0;for(let j=i;j<i+w;j++){s+=d[j]*d[j];const k=d[j]-(j?d[j-1]:0);t+=k*k}
  const r=Math.sqrt(s/w),q=Math.sqrt(t/w);v.push(r);e.push(q);if(r>mx)mx=r;if(q>me)me=q}
 const n=v.map(x=>x/(mx||1)),m=e.map(x=>x/(me||1)),peaks=[];
 // estalos: picos da versão "aguda" do sinal (a diferença entre amostras realça o estouro e ignora o grave
 // contínuo do motor), com pelo menos 120 ms entre um e outro. Servem para soltar as chamas no tempo certo
 for(let i=1;i<m.length-1;i++){const t=+(i*step).toFixed(3);if(m[i]>.45&&m[i]>=m[i-1]&&m[i]>m[i+1]&&m[i]-Math.min(m[i-1],m[i+1])>.08&&(!peaks.length||t-peaks[peaks.length-1]>.12))peaks.push(t)}
 return{v:n,step,peaks}}
class Som{
 constructor(){this.ctx=null;this.buf={};this.env={};this.muted=false;this.cur=null;
  // baixa as gravações já no carregamento; a decodificação acontece depois do primeiro clique
  this.raw={};['partida','ronco'].forEach(n=>{this.raw[n]=fetch('audio/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)})}
 init(){if(this.ctx)return;const C=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
  this.out=C.createGain();this.out.gain.value=1;this.out.connect(C.destination);
  this.dec={};Object.entries(this.raw).forEach(([n,p])=>{this.dec[n]=p.then(a=>a?new Promise((ok,no)=>C.decodeAudioData(a.slice(0),ok,no)):null).then(b=>{if(b){this.buf[n]=b;this.env[n]=envelope(b)}return b}).catch(()=>null)})}
 unlock(){this.init();this.ctx.resume&&this.ctx.resume()}
 play(n){this.init();if(this.muted||!this.dec[n])return Promise.resolve(null);
  return this.dec[n].then(b=>{if(!b)return null;if(this.cur){try{this.cur.src.stop()}catch(e){}}
   const s=this.ctx.createBufferSource();s.buffer=b;s.connect(this.out);const t0=this.ctx.currentTime+.01;s.start(t0);
   const c=this.cur={n,t0,src:s,dur:b.duration,env:this.env[n]};s.onended=()=>{if(this.cur===c)this.cur=null};return c})}
 stop(){if(this.cur){try{this.cur.src.stop()}catch(e){}this.cur=null}}
 // nível (0 a 1) do som que está tocando agora: move o conta-giros junto com a gravação
 level(){const c=this.cur;if(!c||!this.ctx||!c.env)return 0;const t=this.ctx.currentTime-c.t0;if(t<0||t>c.dur)return 0;return c.env.v[Math.floor(t/c.env.step)]||0}
}
window.Som=new Som();
})();
