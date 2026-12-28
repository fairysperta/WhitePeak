export class Sound{
 enabled=true
 setup(){
 if(!this.enabled)return
 if(!this.ac){
 const ac=this.ac=new (window.AudioContext||window.webkitAudioContext)()
 this.out=ac.createGain();this.out.gain.value=.52
 const limit=ac.createDynamicsCompressor()
 this.out.connect(limit);limit.connect(ac.destination)
 this.noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
 const a=this.noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 this.next=0;this.beat=0
 }
 if(this.ac.state==='suspended')this.ac.resume().catch(()=>{})
 }
 toggle(){this.enabled=!this.enabled;this.setup();if(this.out)this.out.gain.value=this.enabled?.52:0}
 tone(hz,to,dur,vol,type='sine',delay=0,attack=.006){
 if(!this.ac||!this.enabled)return
 const c=this.ac,t=c.currentTime+delay,o=type==='noise'?c.createBufferSource():c.createOscillator()
 let filter
 if(type==='noise'){
 o.buffer=this.noise;filter=c.createBiquadFilter();filter.type='bandpass';filter.Q.value=.86;o.connect(filter)
 }else o.type=type
 let f=(filter||o).frequency
 f.setValueAtTime(hz,t);f.exponentialRampToValueAtTime(to,t+dur)
 let g=c.createGain()
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 ;(filter||o).connect(g);g.connect(this.out);o.start(t);o.stop(t+dur+.02)
 }
 bell(f,a,d=0){for(let [n,v] of [[1,1],[2.02,.38],[3.52,.18],[6.03,.13]])this.tone(f*n,f*n*.996,2.55,a*v,'sine',d)}
 drum(amp){this.tone(131,34,.666,amp);this.tone(263,61,.32,amp*.385,'triangle');this.tone(470,142,.27,amp*.616,'noise')}
 play(name,big){
 switch(name){
 case 'start':this.bell(146.83,.3);break
 case 'slash':case 'roll':case 'swing':this.tone(big?306:983,144,.34,.55,'noise',0,.074);break
 case 'charge':case 'magic':this.tone(320,2198,.714,.28,'noise',0,.32);this.bell(440,.085);break
 case 'hit':case 'pain':case 'impact':
 this.drum(big?.76:.47);this.tone(3246,385,.267,.66,'noise');this.tone(821,127,.173,.28,'triangle')
 if(name==='hit')this.bell(big?481:647,.124)
 break
 case 'freeze':case 'break':case 'perfect':case 'heal':
 this.bell(587,.25);this.bell(880,.136,.095);this.tone(7204,1267,1.01,.188,'noise');break
 case 'rage':case 'warn':
 this.tone(118,44,1.42,.17,'sawtooth',0,.27);this.tone(255,91,1.428,.53,'noise',0,.29);break
 case 'victory':case 'defeat':
 ;(name==='victory'?[220,293.66,369.99,440,587.32]:[220,196,147,110]).forEach((f,i)=>this.bell(f,.27,.26*i))
 }
 }
 tick(rage){
 if(!this.ac||!this.enabled||this.ac.currentTime<this.next)return
 const i=this.beat++%32
 this.next=this.ac.currentTime+(rage?.247:.326)
 if(i%4===0||i%8===5||rage&&i%4===3)this.drum(i%4===0?.247:.107)
 if(i%8===0)this.tone(i===16?73.42:55,55,2.68,.132,'triangle',0,.32)
 const score={0:220,3:329.63,6:293.66,10:369.99,13:293.66,16:196,19:220,21:293.66,24:329.63,27:293.66,30:220}
 if(score[i])this.bell(score[i],.056)
 }
}
