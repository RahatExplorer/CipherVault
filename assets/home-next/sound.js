/* Optional sound, off by default. Made here with Web Audio: no files, nothing starts before the visitor asks for it.
   Works on any audio context, so it can be rendered and measured in a test. */
export function makeSound(ctx){
  let pinNo=0,pinAt=-9;
  const out=ctx.createGain(),lim=ctx.createDynamicsCompressor();out.gain.value=.5;lim.threshold.value=-10;lim.ratio.value=8;out.connect(lim).connect(ctx.destination);
  const n=ctx.sampleRate*2,buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);let s=9;for(let i=0;i<n;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1;}
  const noise=(type,f,q=.7)=>{const b=ctx.createBufferSource(),k=ctx.createBiquadFilter(),g=ctx.createGain();b.buffer=buf;b.loop=true;k.type=type;k.frequency.value=f;k.Q.value=q;g.gain.value=0;b.connect(k).connect(g).connect(out);return{b,k,g};};
  const tone=(f,type='sine')=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.value=0;o.connect(g).connect(out);return{o,g};};
  /* always running, silent until used */
  const hum=[tone(49),tone(73.6),tone(98.4)],roll=noise('bandpass',150,.9),grit=noise('bandpass',900,1.4),wind=tone(62,'triangle');
  for(const h of hum)h.o.start();for(const h of[roll,grit])h.b.start();wind.o.start();
  const set=(p,v,t=.08)=>p.setTargetAtTime(v,ctx.currentTime,t);
  const ring=(t,f,k,len)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.setValueAtTime(k,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len);};
  const hit=(t,f,k,len,type='lowpass')=>{const b=ctx.createBufferSource(),q=ctx.createBiquadFilter(),g=ctx.createGain();b.buffer=buf;q.type=type;q.frequency.value=f;g.gain.setValueAtTime(k,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);b.connect(q).connect(g).connect(out);b.start(t,Math.random());b.stop(t+len);};
  return {ctx,out,
    /* room: 0 to 1, how far inside the chamber. turning: speed of the ring. lift: speed of the ram on its way up */
    follow(room,turning,lift){[.05,.028,.012].forEach((v,i)=>set(hum[i].g.gain,v*room,.4));const v=Math.min(1,turning);set(roll.g.gain,v*.5);set(grit.g.gain,v*v*.07);set(roll.k.frequency,110+v*120);set(wind.g.gain,Math.min(1,lift)*.05);set(wind.o.frequency,58+Math.min(1,lift)*26,.2);},
    slam(at=ctx.currentTime){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(118,at);o.frequency.exponentialRampToValueAtTime(36,at+.16);g.gain.setValueAtTime(.95,at);g.gain.exponentialRampToValueAtTime(.0001,at+.5);o.connect(g).connect(out);o.start(at);o.stop(at+.5);
      hit(at,1500,.55,.07);hit(at,260,.6,.24);[[331,.09,.7],[547,.06,.5],[893,.04,.36],[1427,.02,.22]].forEach(q=>ring(at,...q));},
    bolt(at=ctx.currentTime){hit(at,2100,.22,.035,'bandpass');hit(at+.045,420,.5,.13);ring(at+.045,212,.16,.22);ring(at+.045,633,.05,.16);},
    /* Encoder: a teleprinter */
    type(at=ctx.currentTime){hit(at,2300,.2,.018,'bandpass');hit(at+.006,700,.22,.03);hit(at+.03,3600,.06,.012,'bandpass');},
    key1(at=ctx.currentTime){hit(at,1500,.2,.02,'bandpass');hit(at+.01,380,.2,.035);},
    /* Ciphers: a light ratchet */
    tick(at=ctx.currentTime){hit(at,5200,.16,.012,'bandpass');hit(at+.004,1500,.22,.022,'bandpass');ring(at,1980,.012,.05);},
    /* Passwords: a lever, wheels that run, twelve stops */
    pull(at=ctx.currentTime){for(let i=0;i<6;i++)hit(at+i*.045,1100+i*70,.12,.025,'bandpass');hit(at+.3,260,.6,.1);ring(at+.3,174,.1,.25);for(let i=0;i<16;i++)hit(at+.36+i*.07,2600-i*60,.07*(1-i/18),.03,'bandpass');},
    stop(at=ctx.currentTime){hit(at,1250,.32,.03,'bandpass');hit(at+.004,430,.3,.045);},
    last(at=ctx.currentTime){hit(at,900,.42,.05);hit(at,210,.5,.14);ring(at,392,.06,.4);ring(at,588,.035,.5);},
    /* RSA Keys: a long slide, pins that chime a little higher each time, a drawer */
    slide(at=ctx.currentTime){for(let i=0;i<11;i++)hit(at+i*.1,1500+i*90,.05+.05*Math.sin(i/10*Math.PI),.16,'bandpass');},
    pin(at=ctx.currentTime){pinNo=at-pinAt>1.2?0:pinNo+1;pinAt=at;hit(at,4200,.12,.012,'bandpass');ring(at,1320*2**(Math.min(pinNo,8)*2/12),.045,.16);},
    drawer(at=ctx.currentTime){hit(at,420,.5,.09);hit(at+.06,1800,.16,.04,'bandpass');ring(at,196,.09,.25);},
    held(at=ctx.currentTime){hit(at,310,.55,.07);hit(at+.012,150,.5,.11);},
    /* AES Vault */
    latch(at=ctx.currentTime){hit(at,900,.7,.05);hit(at,190,.6,.16);ring(at,286,.1,.3);ring(at,771,.05,.22);hit(at+.09,2600,.3,.03,'bandpass');hit(at+.1,520,.45,.09);ring(at+.1,1130,.035,.18);},
    key(at=ctx.currentTime){for(let i=0;i<5;i++)hit(at+i*.055,3200+i*180,.07,.018,'bandpass');},
    spring(at=ctx.currentTime){hit(at,1700,.4,.05,'bandpass');const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(210,at);o.frequency.exponentialRampToValueAtTime(420,at+.18);g.gain.setValueAtTime(.12,at);g.gain.exponentialRampToValueAtTime(.0001,at+.34);o.connect(g).connect(out);o.start(at);o.stop(at+.35);ring(at+.02,1240,.03,.5);},
    refuse(at=ctx.currentTime){hit(at,240,.8,.12);hit(at,95,.7,.2);ring(at,118,.18,.13);},
    scratch(at=ctx.currentTime){hit(at,4200,.13,.05,'bandpass');hit(at+.05,3500,.09,.06,'bandpass');}};
}
/* the switch in the top bar */
export function soundSwitch(button){
  let s=null,on=false;
  button.addEventListener('click',async()=>{on=!on;button.setAttribute('aria-pressed',on);
    if(on){s??=makeSound(new AudioContext());await s.ctx.resume();s.out.gain.setTargetAtTime(.5,s.ctx.currentTime,.05);onChange();}
    else if(s){s.out.gain.setTargetAtTime(0,s.ctx.currentTime,.04);setTimeout(()=>{if(!on)s.ctx.suspend();},260);}});
  document.addEventListener('visibilitychange',()=>{if(s&&on)document.hidden?s.ctx.suspend():s.ctx.resume();});
  let onChange=()=>{};
  return {get on(){return on;},get ctx(){return s?.ctx;},set changed(f){onChange=f;},follow(...a){if(on)s.follow(...a);},play(name){if(on)s[name]?.();},slam(){if(on)s.slam();},bolt(){if(on)s.bolt();}};
}
