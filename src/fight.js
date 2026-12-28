const {sin,cos,min,max,atan2,hypot,PI}=Math
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
export const duration={light:.445,heavy:.896,bind:.566,drink:.946,roll:.525,hurt:.387,dead:1.4,stun:1.84,howl:1.57}
function action(a,act,dur=duration[act]||1){
 a.act=act;a.dur=dur;a.t=0;a.fired=false
}
function fighter(z,hp){
 return {x:0,z,yaw:0,act:'idle',t:0,dur:1,walk:0,step:0,hp,max:hp,combo:0,side:1,ice:0,windup:false,strike:false}
}
function move(a,x,z){a.x+=x;a.z+=z}
function bound(a,r){
 let d=hypot(a.x,a.z)
 if(d>r){a.x*=r/d;a.z*=r/d}
}
function follow(a,b,t){return a+atan2(sin(b-a),cos(b-a))*t}
export class Fight{
 constructor(event=()=>{}){this.event=event;this.reset()}
 reset(){
 this.p={...fighter(3.6,175),yaw:PI,stamina:100,focus:0,medicine:3,cool:0,inv:0,regen:0,comboLife:0}
 this.b={...fighter(-2.71,2380),rage:false,poise:0,delay:.68}
 this.mode='ready';this.clock=0;this.stop=0;this.slow=0;this.result=0;this.moveX=0;this.moveZ=0;this.n=0;this.queue=null;this.stats={damage:0,dodges:0,perfect:0,hits:0}
 }
 start(){if(this.mode==='ready'){this.mode='live';this.event('start')}}
 get distance(){return hypot(this.b.x-this.p.x,this.b.z-this.p.z)}
 get dir(){return atan2(this.b.x-this.p.x,this.b.z-this.p.z)}
 steer(x,y){let d=max(1,hypot(x,y));this.moveX=x/d;this.moveZ=y/d}
 request(cmd){
 this.start()
 if(this.mode!=='live')return
 // Buffer the direction at key-down even if the previous attack is still finishing.
 this.queue={cmd,time:cmd==='roll'?.23:.39,x:this.moveX,z:this.moveZ}
 this.consume()
 }
 consume(){
 if(!this.queue)return
 let {cmd,x,z}=this.queue,p=this.p,b=this.b
 let cancel=cmd==='roll'&&((p.act==='light'&&p.t>.135)||(p.act==='heavy'&&p.t>.594)||(p.act==='drink'&&p.t>.601))
 if(p.act==='roll'&&p.dodgeSide&&p.t>=.316&&(cmd==='light'||cmd==='heavy'))cancel=true
 if(p.act!=='idle'&&!cancel)return
 this.queue=null
 const cost={light:10,heavy:19,roll:17,bind:0,drink:0}[cmd]
 if(cost===undefined)return
 if(cost>p.stamina){this.event('note','气力不足');return}
 if(cmd==='bind'&&p.cool>0){this.event('note','定身术尚未恢复');return}
 if(cmd==='drink'&&(!p.medicine||p.hp===p.max)){this.event('note',p.medicine?'气血已满':'葫芦已空');return}
 p.stamina-=cost
 if(cost)p.regen=cmd==='light'?.316:.39
 if(cmd==='light'){
 p.combo=p.comboLife>0?p.combo%3+1:1;p.comboLife=.965
 action(p,cmd,p.combo===3?.592:.417)
 }else action(p,cmd)
 if(cmd==='roll'){
 this.stats.dodges++
 p.dodgeSide=Math.abs(x)>.24&&Math.abs(x)>=Math.abs(z)*.8?Math.sign(x):0
 p.dodgeForward=p.dodgeSide?clamp(z/Math.abs(x),-1,1)*.51:0
 const ang=this.dir-Math.atan2(x,z||(!x?-1:0))
 p.dx=sin(ang);p.dz=cos(ang);p.perfect=false
 p.startX=p.x;p.startZ=p.z
 if(p.dodgeSide){p.dur=.437;p.inv=.307}
 else p.inv=.388
 this.event('roll',p)
 }
 if(cmd==='bind'){p.cool=13;this.event('magic',p)}
 if(cmd==='heavy'){p.power=p.focus;p.focus=0;p.comboLife=0;this.event('charge',p)}
 if(cmd==='drink')this.event('sip',p)
 }
 finish(win){
 const a=win?this.b:this.p
 action(a,'dead');a.ice=0;a.strike=a.windup=false
 this.mode=win?'win':'lose';this.result=.001
 this.event(win?'victory':'defeat',a)
 }
 hurtBoss(heavy){
 let {p,b}=this
 const smash=heavy||p.combo===3,critical=heavy&&p.power===3
 if(this.distance>(heavy?3.93:3.24)||b.act==='pounce'&&b.windup&&b.t/b.dur>.49)return
 let points=heavy?64+32*p.power:[0,31,37,53][p.combo]
 if(b.act==='stun')points=Math.round(points*1.34)
 b.hp=max(0,b.hp-points)
 this.stats.damage=min(b.max,this.stats.damage+points);this.stats.hits++
 if(!heavy)p.focus=min(3,p.focus+1)
 b.poise+=b.act==='stun'?0:heavy?19+p.power*7:smash?12:6
 this.stop=smash?.081:.042
 this.event('hit',b,points,smash)
 if(b.hp===0){this.finish(true);return}
 if(b.poise>=100&&b.act!=='howl'){
 action(b,'stun');b.poise=0;b.strike=b.windup=false;b.ice=0;this.event('break',b)
 }else if(b.act!=='stun'&&b.act!=='howl'&&!b.ice&&(!b.strike&&(!b.windup&&smash||critical))){
 action(b,'hurt',.277);b.delay=.03;b.windup=b.strike=false
 }
 const d=heavy?.248:.053
 move(b,d*sin(this.dir),d*cos(this.dir))
 }
 hurtHero(){
 let {b,p}=this
 let angle=atan2(p.x-b.x,p.z-b.z)
 const inRange=this.distance<=b.radius&&cos(angle-b.yaw)>=b.arc
 const crossed=p.act==='roll'&&hypot(p.startX-b.x,p.startZ-b.z)<=b.radius&&
    cos(atan2(p.startX-b.x,p.startZ-b.z)-b.yaw)>=b.arc
 let evaded=p.act==='roll'&&p.inv>0&&(inRange||crossed)
 if(!evaded&&!inRange)return
 if(p.inv>0){
 if(evaded&&p.t<.329&&!p.perfect){
 p.focus=min(3,p.focus+1);p.stamina=min(100,p.stamina+21);p.perfect=true
 this.stats.perfect++;this.slow=.226;this.event('perfect',p)
 }
 return
 }
 let dmg=b.damage+(b.rage?4:0)
 p.hp=max(0,p.hp-dmg);p.inv=.664;this.stop=.088
 p.dx=sin(angle);p.dz=cos(angle);p.comboLife=0
 this.event('pain',p,dmg)
 if(p.hp===0){this.finish(false);return}
 action(p,'hurt')
 }
 player(dt){
 let {p,b}=this
 for(let k of ['inv','cool','regen','comboLife'])p[k]=max(0,p[k]-dt)
 if(p.regen===0)p.stamina=min(100,p.stamina+32*dt)
 if(p.act!=='idle'&&p.t>=p.dur)action(p,'idle')
 if(this.queue){this.queue.time-=dt;if(this.queue.time<=0)this.queue=null;else this.consume()}
 let dir=this.dir,walk=0,q=p.t/p.dur
 p.yaw=dir
 switch(p.act){
 case 'idle':{
 let x=sin(dir)*this.moveZ-cos(dir)*this.moveX,z=cos(dir)*this.moveZ+sin(dir)*this.moveX
 walk=hypot(x,z)
 move(p,x*dt*5.16,z*dt*5.16)
 break}
 case 'roll':{
 if(p.dodgeSide){
 // Distribute the burst over an arc around the target so a melee dodge stays in reach.
 const ease=t=>{let u=clamp(t/.84);return u*u*(3-2*u)}
 const step=2.86*(ease((p.t+dt)/p.dur)-ease(q))
 const r=this.distance,next=max(1.84,r-p.dodgeForward*step)
 const bearing=dir+p.dodgeSide*step*Math.sqrt(1-p.dodgeForward**2)/max(2.42,(r+next)*.5)
 p.x=b.x-next*sin(bearing);p.z=b.z-next*cos(bearing);p.yaw=bearing
 }else move(p,p.dx*10.9*dt*(1-q*.813),p.dz*10.9*dt*(1-q*.813))
 break}
 case 'hurt':{
 move(p,p.dx*4.88*dt*(1-q*.813),p.dz*4.88*dt*(1-q*.813));break}
 case 'heavy':case 'light':{
 let heavy=p.act==='heavy',strike=heavy?.636:.399
 let gap=this.distance-2.16
 if(q<strike&&gap>0){
 let amount=min(gap,dt*(heavy?5.57:6.73))
 move(p,amount*sin(dir),amount*cos(dir))
 }
 if(!p.fired&&q>=strike){
 p.fired=true;this.event('slash',p,heavy);this.hurtBoss(heavy)
 }
 break}
 case 'bind':
 if(q>=.34&&!p.fired){
 p.fired=true;b.ice=2.59;b.strike=b.windup=false
 if(b.act!=='stun')action(b,'idle')
 b.delay=.22;this.event('freeze',b)
 }break
 case 'drink':
 if(q>.526&&!p.fired){p.fired=true;p.medicine--;let gain=min(69,p.max-p.hp);p.hp+=gain;this.event('heal',p,gain)}break
 }
 p.walk+=(walk-p.walk)*min(1,dt*17);p.step+=dt*11.33*walk
 }
 prepare(attack,chain=false){
 let {b}=this
 const specs={swipe:[.732,3.84,-.131,23],rush:[.917,3.66,.23,31],crush:[1.163,4.66,-1,38],pounce:[1.388,4.38,-1,35]}
 let [delay,radius,arc,damage]=specs[attack]
 action(b,attack,delay*(b.rage?.835:1)*(chain?.68:1))
 b.windup=true;b.strike=false;b.side*=-1;b.chain=chain
 Object.assign(b,{radius,arc,damage,tx:this.p.x,tz:this.p.z})
 this.event('warn',b)
 }
 enemy(dt){
 let {b,p}=this
 if(b.ice>0){b.ice=max(0,b.ice-dt);return}
 b.t+=dt
 let q=b.t/b.dur,d=this.distance,ang=atan2(p.x-b.x,p.z-b.z),walk=0
 if(b.act==='idle'){
 b.yaw=follow(b.yaw,ang,min(1,dt*11));b.delay-=dt
 if(b.hp<=b.max*.5&&!b.rage){
 b.rage=true;action(b,'howl');this.event('rage',b)
 }else if(b.delay<=0&&(d<3.41||b.delay<-.84)){
 let k=this.n++,next=d>3.41?(k%2?'pounce':'rush'):['swipe','crush','swipe','pounce','rush','crush'][k%6]
 this.prepare(next)
 }else if(d>2.95){
 walk=1;let stride=dt*(b.rage?3.31:2.36)
 move(b,sin(ang)*stride,cos(ang)*stride)
 }
 }else if(b.windup){
 if(q<.62)b.yaw=follow(b.yaw,ang,min(1,dt*12))
 if(b.act==='pounce'){
 if(q<.38){b.tx=p.x;b.tz=p.z}
 if(q>.252&&q<.905){
 let f=clamp(dt/(b.dur*(.928-q)))
 move(b,(b.tx-b.x)*f,(b.tz-b.z)*f)
 }
 }
 if(b.act==='rush'&&q>.524){
 let stride=min(max(0,d-2.17),24*dt,dt*(5.71+max(0,d-1.94)*3.8))
 move(b,sin(b.yaw)*stride,cos(b.yaw)*stride)
 }
 if(q>=1){
 b.windup=false;b.strike=true;b.t=0;b.dur=b.act==='swipe'?.492:.622
 this.event('swing',b)
 }
 }else if(b.strike){
 if(q>=.268&&!b.fired){b.fired=true;this.event('impact',b);this.hurtHero()}
 if(q>=1){
 b.strike=false
 if(b.rage&&b.act==='swipe'&&!b.chain)this.prepare('swipe',true)
 else action(b,'rest',b.act==='crush'?.94:b.rage?.34:.57)
 }
 }else if(q>=1){
 b.delay=b.act==='stun'?.39:.13;action(b,'idle')
 }
 b.walk+=(walk-b.walk)*min(1,dt*9);b.step+=dt*6.9*walk
 }
 step(dt){
 if(this.mode==='ready')return
 if(this.result){this.result+=dt;this.p.t+=dt;this.b.t+=dt;return}
 if(this.stop>0){this.stop=max(0,this.stop-dt);return}
 this.clock+=dt
 if(this.slow>0){this.slow-=dt;dt*=.29}
 this.p.t+=dt;this.player(dt)
 if(this.result)return
 this.enemy(dt)
 let {p,b}=this
 let gap=(p.act==='roll'&&!p.dodgeSide?1.36:1.989)-this.distance
 if(gap>0){
 let x=sin(this.dir),z=cos(this.dir)
 move(p,-x*gap*.626,-z*gap*.626);move(b,x*gap*.374,z*gap*.374)
 }
 bound(b,7.81);bound(p,8.414)
 }
}
