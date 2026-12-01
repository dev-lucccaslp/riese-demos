/* Motor V8 sintetizado com Web Audio: ronco que acompanha o giro (rpm), partida e estalos de escape.
   Se existirem gravações (audio/partida.mp3, audio/ronco.mp3), elas tocam por cima nos momentos certos.
   O navegador só libera som depois de um gesto da pessoa: tudo começa em V8.ligar(). */
(()=>{
const curve=k=>{const n=2048,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=(1+k)*x/(1+k*Math.abs(x))}return c};
class V8{
 constructor(){this.ctx=null;this.on=false;this.rpm=0;this.target=0;this.idle=850;this.max=7500;this.buf={};this.lastPop=0;this.peak=0;this.listeners=[];
  // baixa as gravações já no carregamento; a decodificação só acontece depois do primeiro toque
  this.raw={};['partida','ronco','estouro'].forEach(n=>{this.raw[n]=fetch('audio/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)})}
 get ready(){return !!this.ctx}
 init(){
  if(this.ctx)return;const C=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
  const master=this.master=C.createGain();master.gain.value=.9;
  const comp=C.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=10;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.2;
  master.connect(comp);comp.connect(C.destination);
  // ronco contínuo
  const eng=this.eng=C.createGain();eng.gain.value=0;this.mix=C.createGain();this.mix.gain.value=1;
  this.o1=C.createOscillator();this.o1.type='sawtooth';
  this.o2=C.createOscillator();this.o2.type='square';
  this.o3=C.createOscillator();this.o3.type='sawtooth';
  const g1=C.createGain(),g2=C.createGain(),g3=C.createGain();g1.gain.value=.55;g2.gain.value=.22;g3.gain.value=.35;
  this.am=C.createGain();this.am.gain.value=.65;
  this.lfo=C.createOscillator();this.lfo.type='triangle';this.lfoG=C.createGain();this.lfoG.gain.value=.35;this.lfo.connect(this.lfoG);this.lfoG.connect(this.am.gain);
  const nb=this.noiseBuf=C.createBuffer(1,C.sampleRate*2,C.sampleRate),nd=nb.getChannelData(0);let b=0;for(let i=0;i<nd.length;i++){const w=Math.random()*2-1;b=.97*b+.03*w;nd[i]=w*.6+b*3}
  this.noise=C.createBufferSource();this.noise.buffer=nb;this.noise.loop=true;
  this.nbp=C.createBiquadFilter();this.nbp.type='bandpass';this.nbp.Q.value=.9;this.ng=C.createGain();this.ng.gain.value=.16;
  this.sh=C.createWaveShaper();this.sh.curve=curve(18);this.sh.oversample='4x';
  this.lp=C.createBiquadFilter();this.lp.type='lowpass';this.lp.Q.value=3.5;
  this.low=C.createBiquadFilter();this.low.type='lowshelf';this.low.frequency.value=140;this.low.gain.value=7;
  this.o1.connect(g1);this.o2.connect(g2);this.o3.connect(g3);[g1,g2,g3].forEach(g=>g.connect(this.am));
  this.noise.connect(this.nbp);this.nbp.connect(this.ng);this.ng.connect(this.am);
  this.am.connect(this.sh);this.sh.connect(this.lp);this.lp.connect(this.low);this.low.connect(eng);eng.connect(this.mix);this.mix.connect(master);
  // estalos
  this.popBus=C.createGain();this.popBus.gain.value=.9;const ps=C.createWaveShaper();ps.curve=curve(40);this.popBus.connect(ps);ps.connect(master);
  // gravações (opcionais)
  this.samp=C.createGain();this.samp.gain.value=1;this.samp.connect(master);
  [this.o1,this.o2,this.o3,this.lfo,this.noise].forEach(o=>o.start());
  this.set(0,true);
  this.dec={};Object.entries(this.raw).forEach(([n,p])=>{this.dec[n]=p.then(a=>a?new Promise((ok,no)=>C.decodeAudioData(a.slice(0),ok,no)):null).then(bf=>{if(bf)this.buf[n]=bf;return bf}).catch(()=>null)});
  const tick=()=>{this.step();requestAnimationFrame(tick)};requestAnimationFrame(tick);
 }
 set(rpm,now){
  const C=this.ctx;if(!C)return;const t=C.currentTime,r=Math.max(1,rpm),f=r/60*4,k=Math.min(1,Math.max(0,(r-this.idle)/(this.max-this.idle))),T=now?0:.05;
  this.o1.frequency.setTargetAtTime(f*.5,t,T);this.o2.frequency.setTargetAtTime(f*.25,t,T);this.o3.frequency.setTargetAtTime(f,t,T);
  this.lfo.frequency.setTargetAtTime(r/60*.5,t,T);this.lfoG.gain.setTargetAtTime(.42*(1-k)+.06,t,T);
  this.nbp.frequency.setTargetAtTime(f*2.2+200,t,T);this.ng.gain.setTargetAtTime(.1+.22*k,t,T);
  this.lp.frequency.setTargetAtTime(260+r*.42,t,T);
  this.eng.gain.setTargetAtTime(this.on?(.34+.5*k):0,t,now?0:.08);
 }
 step(){
  if(!this.ctx)return;const prev=this.rpm,tg=this.on?Math.max(this.idle,Math.min(this.max,this.target)):0;
  const up=tg>this.rpm;this.rpm+=(tg-this.rpm)*(up?.11:.045);
  if(this.on&&this.rpm>this.peak)this.peak=this.rpm;
  // desaceleração depois de giro alto = estouros no escape
  if(this.on&&!up&&this.peak>4300&&this.rpm<this.peak-1500){this.crackle(3+Math.round(Math.random()*4));this.peak=this.rpm}
  if(!up&&this.rpm<3000)this.peak=Math.min(this.peak,this.rpm+800);
  if(Math.abs(this.rpm-prev)>1)this.set(this.rpm);
  this.listeners.forEach(fn=>fn(this.on?this.rpm:0));
 }
 onRpm(fn){this.listeners.push(fn)}
 ligar(){
  this.init();const C=this.ctx;C.resume&&C.resume();if(this.on)return Promise.resolve();
  // espera a gravação da partida no máximo 350 ms; sem ela, o motor de arranque é sintetizado
  const wait=Promise.race([this.dec.partida,new Promise(r=>setTimeout(()=>r(null),350))]);
  return wait.then(bf=>{const t=C.currentTime;
   if(bf){const s=C.createBufferSource();s.buffer=bf;s.connect(this.samp);s.start();
    // a gravação já tem a partida e a lenta: o ronco sintetizado entra devagar por baixo e assume no fim
    this.mix.gain.cancelScheduledValues(t);this.mix.gain.setValueAtTime(0,t);this.mix.gain.setValueAtTime(0,t+2.2);this.mix.gain.linearRampToValueAtTime(1,t+4.6)}
   else{this.mix.gain.setValueAtTime(1,t);this.starter()}
   return new Promise(res=>setTimeout(()=>{this.on=true;this.rpm=1800;this.peak=0;this.target=2600;setTimeout(()=>{this.target=this.idle},260);res()},bf?550:650))});
 }
 tocar(n){if(!this.ctx||!this.buf[n])return false;const s=this.ctx.createBufferSource();s.buffer=this.buf[n];s.connect(this.samp);s.start();return true}
 desligar(){this.on=false;this.target=0;this.set(0)}
 starter(){const C=this.ctx,t=C.currentTime,o=C.createOscillator(),g=C.createGain(),a=C.createOscillator(),ag=C.createGain();o.type='sawtooth';o.frequency.setValueAtTime(140,t);o.frequency.linearRampToValueAtTime(220,t+.6);
  a.frequency.value=11;ag.gain.value=.5;a.connect(ag);ag.connect(g.gain);g.gain.setValueAtTime(.18,t);g.gain.setTargetAtTime(0,t+.55,.05);
  const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;o.connect(lp);lp.connect(g);g.connect(this.master);o.start(t);a.start(t);o.stop(t+.8);a.stop(t+.8)}
 pop(t,big){const C=this.ctx,s=C.createBufferSource();s.buffer=this.noiseBuf;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=500+Math.random()*1500;bp.Q.value=.7;
  const g=C.createGain(),d=.05+Math.random()*.09,v=(big?1.5:.9)*(.6+Math.random()*.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.001,t+d);
  s.connect(bp);bp.connect(g);g.connect(this.popBus);s.start(t,Math.random()*1.5,d+.05);
  const o=C.createOscillator(),og=C.createGain();o.type='sine';o.frequency.setValueAtTime(110+Math.random()*40,t);o.frequency.exponentialRampToValueAtTime(38,t+.09);og.gain.setValueAtTime(big?1.1:.7,t);og.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(og);og.connect(this.popBus);o.start(t);o.stop(t+.13);
  const at=(t-C.currentTime)*1000;setTimeout(()=>document.dispatchEvent(new CustomEvent('v8pop',{detail:{big}})),Math.max(0,at))}
 crackle(n){const now=performance.now();if(now-this.lastPop<500||!this.ctx)return;this.lastPop=now;let t=this.ctx.currentTime+.04;for(let i=0;i<n;i++){this.pop(t,i===0);t+=.045+Math.random()*.17}}
 ronco(){return this.tocar('ronco')}
}
window.V8=new V8();
})();
