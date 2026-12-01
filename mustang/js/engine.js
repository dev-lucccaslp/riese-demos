/* Som do carro: gravações reais de Mustang (Wikimedia Commons, CC BY 3.0, crédito no rodapé), nada sintetizado.
   - partida: Mustang Mach 1 2021 (motor de arranque e a partida a frio)
   - lenta:   a marcha lenta da mesma gravação, em loop sem emenda; fica ligada enquanto o hero está na tela
              e acelera um pouco (rotação e volume) com a velocidade do scroll
   - ronco:   Mustang GT 5.0 Coyote, duas aceleradas; toca no botão "Acelerar"
   O navegador só libera áudio depois de um clique: tudo começa em Som.unlock(), chamado pela ignição. */
(()=>{
function envelope(b){const d=b.getChannelData(0),sr=b.sampleRate,step=.02,w=Math.floor(sr*step),v=[],e=[];let mx=0,me=0;
 for(let i=0;i+w<=d.length;i+=w){let s=0,t=0;for(let j=i;j<i+w;j++){s+=d[j]*d[j];const k=d[j]-(j?d[j-1]:0);t+=k*k}
  const r=Math.sqrt(s/w),q=Math.sqrt(t/w);v.push(r);e.push(q);if(r>mx)mx=r;if(q>me)me=q}
 const n=v.map(x=>x/(mx||1)),m=e.map(x=>x/(me||1)),peaks=[];
 // estalos: picos da versão "aguda" do sinal (a diferença entre amostras realça o estouro e ignora o grave
 // contínuo do motor), com pelo menos 120 ms entre um e outro. Servem para soltar as chamas no tempo certo
 for(let i=1;i<m.length-1;i++){const t=+(i*step).toFixed(3);if(m[i]>.45&&m[i]>=m[i-1]&&m[i]>m[i+1]&&m[i]-Math.min(m[i-1],m[i+1])>.08&&(!peaks.length||t-peaks[peaks.length-1]>.12))peaks.push(t)}
 return{v:n,step,peaks}}
const FILES={partida:'audio/partida.mp3?v=6',ronco:'audio/ronco.mp3?v=6',lenta:'audio/lenta.wav?v=6'},IDLE_VOL=.6;
class Som{
 constructor(){this.ctx=null;this.buf={};this.env={};this._m=false;this.cur=null;this.idleOn=false;this.duck=0;this.duckF=.18;this.rx=0;this.idleSrc=null;
  // baixa as gravações já no carregamento; a decodificação acontece depois do primeiro clique
  this.raw={};Object.entries(FILES).forEach(([n,u])=>{this.raw[n]=fetch(u).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)})}
 get muted(){return this._m}
 set muted(m){this._m=m;if(this.out){const t=this.ctx.currentTime;this.out.gain.cancelScheduledValues(t);this.out.gain.setTargetAtTime(m?0:1,t,.08)}}
 init(){if(this.ctx)return;const C=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
  this.out=C.createGain();this.out.gain.value=this._m?0:1;this.out.connect(C.destination);
  this.idleG=C.createGain();this.idleG.gain.value=0;this.idleG.connect(this.out);
  this.dec={};Object.entries(this.raw).forEach(([n,p])=>{this.dec[n]=p.then(a=>a?new Promise((ok,no)=>C.decodeAudioData(a.slice(0),ok,no)):null).then(b=>{if(b){this.buf[n]=b;this.env[n]=envelope(b)}return b}).catch(()=>null)})}
 unlock(){this.init();this.ctx.resume&&this.ctx.resume()}
 // marcha lenta contínua: o loop roda sempre que o motor está ligado; o volume é que sobe e desce
 _loop(){if(this.idleSrc||!this.dec)return;this.dec.lenta.then(b=>{if(!b||this.idleSrc)return;const s=this.ctx.createBufferSource();s.buffer=b;s.loop=true;s.connect(this.idleG);s.start();this.idleSrc=s})}
 // volume e rotação da lenta a partir do estado: ligada?, abaixada por uma gravação avulsa?, quanto o scroll pede
 _apply(tc){if(!this.ctx)return;const t=this.ctx.currentTime,g=this.idleG.gain,x=this.rx||0,
   v=this.idleOn?IDLE_VOL*(this.duck?this.duckF:1)*(1+.6*x):0;
  g.cancelScheduledValues(t);g.setTargetAtTime(v,t,tc);
  if(this.idleSrc){const r=this.idleSrc.playbackRate;r.cancelScheduledValues(t);r.setTargetAtTime(1+.38*x,t,.12)}}
 idle(on,tc){if(!this.ctx&&!on)return;this.init();if(on)this._loop();if(on===this.idleOn&&tc==null)return;this.idleOn=on;this._apply(tc==null?.35:tc)}
 // 0 a 1: quanto o motor "pede" agora (velocidade do scroll); só reaplica quando muda de verdade
 rev(x){x=Math.max(0,Math.min(1,x));if(Math.abs(x-(this.rx||0))<.02&&!(x===0&&this.rx))return;this.rx=x;this._apply(.12)}
 play(n){this.init();if(this._m||!this.dec[n])return Promise.resolve(null);
  // enquanto a gravação toca, a lenta abaixa; perto do fim ela volta, emendando no som que está acabando
  this.duckF=n==='partida'?0:.18;this.duck++;this._apply(.05);const undo=()=>{this.duck=Math.max(0,this.duck-1);this._apply(.25)};
  // áudio ainda bloqueado pelo navegador (ligou sem clique): não agenda nada para tocar "atrasado" depois
  const ready=this.ctx.state==='running'?Promise.resolve(true):Promise.race([this.ctx.resume().then(()=>this.ctx.state==='running',()=>false),new Promise(r=>setTimeout(()=>r(false),400))]);
  return ready.then(ok=>ok?this.dec[n]:null).then(b=>{if(!b){undo();return null}if(this.cur){try{this.cur.src.stop()}catch(e){}}
   const s=this.ctx.createBufferSource();s.buffer=b;s.connect(this.out);const t0=this.ctx.currentTime+.01;s.start(t0);
   const c=this.cur={n,t0,src:s,dur:b.duration,env:this.env[n]};s.onended=()=>{if(this.cur===c)this.cur=null};
   setTimeout(undo,Math.max(0,b.duration-.6)*1000+10);return c})}
 stop(){if(this.cur){try{this.cur.src.stop()}catch(e){}this.cur=null}this.idle(false,.15)}
 // nível (0 a 1) da gravação avulsa que está tocando agora: move o conta-giros junto com ela
 level(){const c=this.cur;if(!c||!this.ctx||!c.env)return 0;const t=this.ctx.currentTime-c.t0;if(t<0||t>c.dur)return 0;return c.env.v[Math.floor(t/c.env.step)]||0}
}
window.Som=new Som();
})();
