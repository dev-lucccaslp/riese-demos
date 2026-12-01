/* Som do carro: gravações reais de Mustang (Wikimedia Commons, CC BY 3.0, crédito no rodapé), nada sintetizado.
   - partida: Mustang Mach 1 2021 (motor de arranque e a partida a frio)
   - lenta:   a marcha lenta da mesma gravação, em loop sem emenda, sempre na mesma rotação
   - sobe / topo / solta: uma acelerada do Mustang GT 5.0 Coyote cortada em três. Segurar o pedal toca a subida;
     se passar do pico, o "topo" fica em loop (batendo no limitador); soltar toca a descida com os estalos do escape.
     Para soltar no meio da subida, a descida começa no ponto em que o volume é o mesmo (o giro não "pula").
   O navegador só libera áudio depois de um clique: tudo começa em Som.unlock(). */
(()=>{
function envelope(b){const d=b.getChannelData(0),sr=b.sampleRate,step=.02,w=Math.floor(sr*step),v=[],e=[];let mx=0,me=0;
 for(let i=0;i+w<=d.length;i+=w){let s=0,t=0;for(let j=i;j<i+w;j++){s+=d[j]*d[j];const k=d[j]-(j?d[j-1]:0);t+=k*k}
  const r=Math.sqrt(s/w),q=Math.sqrt(t/w);v.push(r);e.push(q);if(r>mx)mx=r;if(q>me)me=q}
 const n=v.map(x=>x/(mx||1)),m=e.map(x=>x/(me||1)),peaks=[];
 // estalos: picos da versão "aguda" do sinal (a diferença entre amostras realça o estouro e ignora o grave
 // contínuo do motor), com pelo menos 120 ms entre um e outro. Servem para soltar as chamas no tempo certo
 for(let i=1;i<m.length-1;i++){const t=+(i*step).toFixed(3);if(m[i]>.45&&m[i]>=m[i-1]&&m[i]>m[i+1]&&m[i]-Math.min(m[i-1],m[i+1])>.08&&(!peaks.length||t-peaks[peaks.length-1]>.12))peaks.push(t)}
 return{v:n,raw:v,step,peaks}}
const V='?v=10',FILES={partida:'audio/partida.mp3'+V,lenta:'audio/lenta.wav'+V,sobe:'audio/sobe.wav'+V,topo:'audio/topo.wav'+V,solta:'audio/solta.wav'+V},IDLE_VOL=.6,XF=.06;
const RPM_IDLE=900,RPM_TOP=7250;
class Som{
 constructor(){this.ctx=null;this.buf={};this.env={};this._m=false;this.cur=null;this.idleOn=false;this.duck=0;this.duckF=.18;this.idleSrc=null;this.thr=null;
  // baixa as gravações já no carregamento; a decodificação acontece depois do primeiro clique
  this.raw={};Object.entries(FILES).forEach(([n,u])=>{this.raw[n]=fetch(u).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)})}
 get muted(){return this._m}
 set muted(m){this._m=m;if(this.out){const t=this.ctx.currentTime;this.out.gain.cancelScheduledValues(t);this.out.gain.setTargetAtTime(m?0:1,t,.08)}}
 init(){if(this.ctx)return;const C=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
  this.out=C.createGain();this.out.gain.value=this._m?0:1;this.out.connect(C.destination);
  this.idleG=C.createGain();this.idleG.gain.value=0;this.idleG.connect(this.out);
  this.dec={};Object.entries(this.raw).forEach(([n,p])=>{this.dec[n]=p.then(a=>a?new Promise((ok,no)=>C.decodeAudioData(a.slice(0),ok,no)):null).then(b=>{if(b){this.buf[n]=b;this.env[n]=envelope(b)}return b}).catch(()=>null)})}
 unlock(){this.init();this.ctx.resume&&this.ctx.resume()}
 _ready(){return this.ctx.state==='running'?Promise.resolve(true):Promise.race([this.ctx.resume().then(()=>this.ctx.state==='running',()=>false),new Promise(r=>setTimeout(()=>r(false),400))])}
 /* ---------- marcha lenta contínua: o loop roda sempre que o motor está ligado; o volume é que sobe e desce ---------- */
 _loop(){if(this.idleSrc||!this.dec)return;this.dec.lenta.then(b=>{if(!b||this.idleSrc)return;const s=this.ctx.createBufferSource();s.buffer=b;s.loop=true;s.connect(this.idleG);s.start();this.idleSrc=s})}
 _apply(tc){if(!this.ctx)return;const t=this.ctx.currentTime,g=this.idleG.gain,v=this.idleOn&&!this.thr?IDLE_VOL*(this.duck?this.duckF:1):0;
  g.cancelScheduledValues(t);g.setTargetAtTime(v,t,tc)}
 idle(on,tc){if(!this.ctx&&!on)return;this.init();if(on)this._loop();if(on===this.idleOn&&tc==null)return;this.idleOn=on;this._apply(tc==null?.35:tc)}
 /* ---------- gravação avulsa (a partida) ---------- */
 play(n){this.init();if(this._m||!this.dec[n])return Promise.resolve(null);
  // enquanto a gravação toca, a lenta abaixa; perto do fim ela volta, emendando no som que está acabando
  this.duckF=n==='partida'?0:.18;this.duck++;this._apply(.05);const undo=()=>{this.duck=Math.max(0,this.duck-1);this._apply(.25)};
  // áudio ainda bloqueado pelo navegador (ligou sem clique): não agenda nada para tocar "atrasado" depois
  return this._ready().then(ok=>ok?this.dec[n]:null).then(b=>{if(!b){undo();return null}if(this.cur){try{this.cur.src.stop()}catch(e){}}
   const s=this.ctx.createBufferSource();s.buffer=b;s.connect(this.out);const t0=this.ctx.currentTime+.01;s.start(t0);
   const c=this.cur={n,t0,src:s,dur:b.duration,env:this.env[n]};s.onended=()=>{if(this.cur===c)this.cur=null};
   setTimeout(undo,Math.max(0,b.duration-.6)*1000+10);return c})}
 stop(){if(this.cur){try{this.cur.src.stop()}catch(e){}this.cur=null}this._thrKill(.05);this.thr=null;this.idle(false,.15)}
 level(){const c=this.cur;if(!c||!this.ctx||!c.env)return 0;const t=this.ctx.currentTime-c.t0;if(t<0||t>c.dur)return 0;return c.env.v[Math.floor(t/c.env.step)]||0}
 /* ---------- acelerador ---------- */
 _voice(buf,at,off,fade,loop){const C=this.ctx,s=C.createBufferSource(),g=C.createGain();s.buffer=buf;s.loop=!!loop;s.connect(g);g.connect(this.out);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(1,at+fade);s.start(at,off||0);return{s,g}}
 _end(v,at,fade){if(!v)return;try{v.g.gain.cancelScheduledValues(at);v.g.gain.setValueAtTime(v.g.gain.value,at);v.g.gain.linearRampToValueAtTime(0,at+fade);v.s.stop(at+fade+.02)}catch(e){}}
 _thrKill(f){const T=this.thr;if(!T||!this.ctx)return;const at=this.ctx.currentTime;this._end(T.up,at,f);this._end(T.top,at,f);this._end(T.down,at,f)}
 // tudo em volume real (RMS sem normalizar): as três partes saíram da mesma gravação com o mesmo ganho, então dá para comparar
 _raw(n,t){const e=this.env[n];return e.raw[Math.max(0,Math.min(e.raw.length-1,Math.floor(t/e.step)))]||0}
 _ref(){const r=this.env.sobe.raw;return{lo:r[1]||r[0],hi:Math.max(...r)}}
 // ponto da gravação em que o volume cruza "lv": na subida o primeiro que alcança, na descida (depois do pico) o primeiro que cai abaixo
 _seek(n,lv,rising){const e=this.env[n];if(!e)return 0;const r=e.raw;let i0=0;if(!rising){r.forEach((x,i)=>{if(x>r[i0])i0=i})}
  for(let i=i0;i<r.length;i++){if(rising?r[i]>=lv:r[i]<=lv)return i*e.step}return rising?0:(r.length-1)*e.step}
 _thrLevel(){const T=this.thr;if(!T)return 0;const now=this.ctx.currentTime;
  if(T.phase==='top')return this._ref().hi;if(T.phase==='up')return this._raw('sobe',now-T.t0);return now-T.t0>=T.dur?0:this._raw('solta',now-T.t0)}
 // pisou: retorna false se o som está mudo ou bloqueado (o visual segue funcionando)
 press(){this.init();if(this._m)return Promise.resolve(false);
  return this._ready().then(ok=>ok?Promise.all([this.dec.sobe,this.dec.topo,this.dec.solta]):null).then(bs=>{if(!bs||bs.some(b=>!b))return false;
   const[up,top]=bs,now=this.ctx.currentTime+.005,lv=this.thr?this._thrLevel():0,R=this._ref();this._thrKill(.04);
   const off=lv>R.lo+.25*(R.hi-R.lo)?Math.max(0,this._seek('sobe',lv,true)-.05):0,remain=up.duration-off;
   const T=this.thr={phase:'up',t0:now-off,up:this._voice(up,now,off,.03),top:null,down:null,tTop:now+remain-XF,pressAt:now};
   // segurou até o pico: o limitador entra em loop por baixo do fim da subida
   T.top=this._voice(top,T.tTop,0,XF,true);this._end(T.up,T.tTop,XF);
   T.timer=setTimeout(()=>{if(this.thr===T&&T.phase==='up')T.phase='top'},(T.tTop-this.ctx.currentTime+XF)*1000);
   this._apply(.05);return true})}
 // soltou: a descida (com os estalos) começa no ponto de mesmo volume; devolve os instantes dos estalos
 release(){const T=this.thr;if(!T||T.phase==='down'||!this.ctx)return null;clearTimeout(T.timer);
  const now=this.ctx.currentTime;
  // toque rápido: deixa a subida chegar a pelo menos ~0,35 s, como uma "blipada" de verdade
  const minAt=T.pressAt+.35,at=Math.max(now,Math.min(minAt,T.tTop))+.005;
  const R=this._ref(),lv=at<T.tTop?this._raw('sobe',at-T.t0):R.hi;
  const dn=this.buf.solta,off=lv>=R.hi*.97?0:this._seek('solta',lv,false);
  this._end(T.up,at,.04);this._end(T.top,at,.04);
  const r0=this.tach();T.r0=r0?r0.rpm:RPM_TOP;T.v0=this._raw('solta',off)||R.hi;
  T.down=this._voice(dn,at,off,.025);T.phase='down';T.t0=at-off;T.dur=dn.duration;
  const tid=setTimeout(()=>{if(this.thr===T){this.thr=null;this._apply(.3)}},(at+dn.duration-off-.45-this.ctx.currentTime)*1000);T.timer=tid;
  return{delay:(at-now)*1000,peaks:this.env.solta.peaks.filter(p=>p>=off).map(p=>p-off),level:(lv-R.lo)/(R.hi-R.lo)}}
 // conta-giros do acelerador: rotação a partir do volume real da gravação (null quando o pedal não está em uso)
 tach(){const T=this.thr;if(!T||!this.ctx)return null;const now=this.ctx.currentTime;
  if(T.phase==='top'||(T.phase==='up'&&now>=T.tTop+XF))return{rpm:RPM_TOP-120+Math.abs(Math.sin(now*22))*240,lim:true};
  const t=now-T.t0;if(t<0)return{rpm:RPM_IDLE,lim:false};
  // subindo: o tom da gravação sobe sem parar, então o ponteiro segue o tempo da subida (o volume oscila e enganaria)
  if(T.phase==='up'){const k=Math.max(0,Math.min(1,t/(this.buf.sobe.duration-XF)));return{rpm:RPM_IDLE+Math.pow(k,1.25)*(RPM_TOP-RPM_IDLE-150),lim:false}}
  // descendo: parte do giro em que soltou e cai junto com o volume real da descida
  if(t>=T.dur)return null;const R=this._ref(),v=this._raw('solta',t),k=Math.max(0,Math.min(1,(v-R.lo)/Math.max(1e-4,T.v0-R.lo)));
  return{rpm:RPM_IDLE+(T.r0-RPM_IDLE)*k,lim:false}}
}
window.Som=new Som();
})();
