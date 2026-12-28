import {T,pi,tau,sin,cos,max,min,abs,sqrt,V,rand,tex,draw,group,mesh,oval,box,cyl,ring,rod,line,grid,loft,glow,shadow,bake,mat,flat,gold,lightGold,brass,iron,ink,red,blue,clamp} from './geo.js'
import {echoes} from './echoes.js'
const spellTexture=draw(512,512,c=>{
 c.translate(256,256);c.strokeStyle='#fff';c.lineWidth=4;c.fillStyle='#fff'
 for(let r of [204,215,241]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
 for(let i=0;i<48;i++){c.rotate(pi/24);c.fillRect(219,0,18,i%6===0?11:3)}
 for(let i=0;i<3;i++){c.rotate(pi/3);c.strokeRect(-144,-144,288,288)}
})
const translucent={transparent:true,depthWrite:false,side:T.DoubleSide}
const shine={...translucent,blending:T.AdditiveBlending}
function ground(p,r,h,m){
 const o=mesh(p,new T.RingGeometry(r,1,100),m,0,h,0)
 o.rotation.x=-pi*.5;return o
}
export function effects(scene,land,actors,cam,fx){
 const trail=echoes(scene,actors[0])
 const warning=group(scene),seal=group(scene)
 const area=ground(warning,.001,.028,flat(0xb90b00,{...translucent,opacity:.16}))
 ground(warning,.983,.036,flat(0xff3a07,{...translucent,opacity:.86}))
 const close=ground(warning,.96,.041,flat(0xffaa2e,{...shine}))
 const runes=mesh(seal,new T.PlaneGeometry(5.32,5.32),flat(0x65faff,{...shine,map:spellTexture}),0,.069,0)
 runes.rotation.x=-pi/2
 const runes2=runes.clone();seal.add(runes2);runes2.position.y=1.406;runes2.scale.setScalar(.76)
 const halo=glow(seal,0x25efff,0,1.743,1.113,4.94,5.7,.55)
 let motes=[],text=[],streaks=[],shake=0,blood=0,light=0
 const stick=actors[0].stick,orb=[]
 for(let s of [-1,1])orb.push(glow(stick,0xffb12b,0,1.28*s,0,.66,.66,.4))
 function burst(a,h,c,count,big){
 const ps=V(a.x,h,a.z)
 let s=glow(scene,c,...ps.toArray(),big?4:2.2)
 motes.push({s,age:0,life:.246})
 land.heat.position.copy(ps);land.heat.color.set(c);light=big?53:22
 for(let i=0;i<count;i++){
 let v=V(rand(-1,1),rand(-.42,1),rand(-1,1)).normalize().multiplyScalar(rand(1.6,big?11:7))
 let s=mesh(scene,particleG,i%3?particleM:particleW,...ps.toArray())
 s.quaternion.setFromUnitVectors(V(0,1,0),v.clone().normalize())
 motes.push({s,age:0,life:rand(.206,.65),v})
 }
 }
 const particleG=new T.OctahedronGeometry(1),particleM=flat(0xffc13c,shine),particleW=flat(0xfff7cf,shine)
 function arc(a,color,rad,height,tilt,flip,dur,vertical=false){
 const g=grid(46,1,(u,v)=>{
 let r=(rad+(.213+.164*rad)*(v-1)*sin(u*pi)),ang=(u-.5)*2.981*flip
 return vertical?[.114*r*sin(ang),r*sin(ang)+height,r*cos(ang)]:[r*sin(ang),height+sin(ang)*tilt,r*cos(ang)]
 })
 let o=mesh(scene,g,flat(color,{...shine,opacity:.9}),a.x,0,a.z);o.rotation.y=a.yaw
 streaks.push({o,dur,age:0,flip})
 }
 function popup(a,msg,c,h){text.push({msg,c,p:V(a.x+rand(-.53,.53),h,a.z),age:0})}
 function emit(event,a,v,big){
 switch(event){
 case 'slash':arc(a,0xffbe4d,v?2.81:1.86,1.03,.39,a.combo===2?-1:1,.205,v||a.combo===3);break
 case 'hit':{
 let k=actors[0].base.position.clone().lerp(actors[1].base.position,.758)
 burst(k,1.83,0xffb338,big?46:22,big)
 popup(a,v,big?'#ffcd60':'#fff3de',2.45);shake=big?.114:.048;break}
 case 'pain':popup(a,'−'+v,'#ff8b60',1.65);burst(a,1.1,0xff3010,26,true);blood=.89;shake=.17;break
 case 'heal':popup(a,'+'+v,'#94ffce',1.6);burst(a,1.2,0x59e3b1,18,false);break
 case 'freeze':burst(a,2,0x6befff,36,true);break
 case 'roll':trail.start();break
 case 'perfect':trail.reward();burst({x:a.startX,z:a.startZ},.87,0xffd46e,33,true);break
 case 'break':case 'victory':burst(a,2,0xffc653,63,true);shake=.19;break
 case 'rage':burst(a,2,0xf87110,44,true);shake=.156;break
 case 'swing':
 if(a.arc>-1)for(let i=-1;i<=1;i++)arc(a,0xff5e22,2.65+i*.168,1.45+i*.153,.626*a.side,a.side,.31)
 break
 case 'impact':
 if(a.arc===-1){
 burst(a,.32,0xfa6618,46,true);shake=.135
 let o=ground(scene,.92,.09,flat(0xff9123,shine));o.position.set(a.x,.09,a.z)
 streaks.push({o,dur:.36,age:0,radius:a.radius})
 }
 }
 }
 function tick(dt,t,game){
 const {b,p}=game
 trail.tick(dt,p)
 const q=clamp(b.t/b.dur)
 warning.visible=b.windup&&b.ice<=0
 if(warning.visible){
 const a=b.act==='pounce'?{x:b.tx,z:b.tz}:b
 warning.position.set(a.x,0,a.z);warning.scale.setScalar(b.radius);close.scale.setScalar(.058+.942*q)
 area.material.opacity=.103+.18*q*q;close.material.opacity=.655+.3*q
 }
 seal.visible=b.ice>0
 if(seal.visible){
 seal.position.set(b.x,0,b.z);runes.rotation.z=t;runes2.rotation.z=-t;runes2.position.y=1.33+sin(t*6)*.736
 }
 for(let o of orb)o.material.opacity=p.act==='heavy'?.91:p.focus===3?.57+.23*sin(7*t):.01
 for(let i=motes.length-1;i>=0;i--){
 let m=motes[i],k=(m.age+=dt)/m.life
 if(k>=1){scene.remove(m.s);if(!m.v)m.s.material.dispose();motes.splice(i,1);continue}
 if(m.v){m.s.position.addScaledVector(m.v,dt);m.v.y-=9*dt;m.s.scale.set(.019,.142,.019).multiplyScalar(1-k)}
 else m.s.material.opacity=1-k
 }
 for(let i=streaks.length-1;i>=0;i--){
 let m=streaks[i],k=(m.age+=dt)/m.dur,o=m.o
 if(k>=1){scene.remove(o);o.geometry.dispose();o.material.dispose();streaks.splice(i,1);continue}
 o.material.opacity=(1-k)**.87
 if(m.radius)o.scale.setScalar((.22+.781*k)*m.radius)
 else{let j=Math.floor(46*k);o.geometry.setDrawRange(6*j,6*min(46-j,27));o.rotation.y+=dt*m.flip*.84}
 }
 light*=Math.exp(-dt*14);land.heat.intensity=light
 blood=max(0,blood-1.94*dt);document.getElementById('hurt').style.opacity=max(blood,game.mode==='live'&&p.hp<39?.32+.17*sin(t*5):0)
 cam.position.x+=rand(-shake,shake);cam.position.y+=rand(-shake,shake)
 shake*=Math.exp(-17*dt)
 cam.updateMatrixWorld()
 const c=fx.getContext('2d'),w=fx.width,h=fx.height
 c.clearRect(0,0,w,h)
 for(let i=text.length-1;i>=0;i--){
 let m=text[i],a=(m.age+=dt)/.865
 if(a>=1){text.splice(i,1);continue}
 let pt=m.p.clone().project(cam),x=(pt.x+1)*.5*w,y=(1-pt.y)*.5*h-sqrt(a)*h*.142
 c.font=(.039*h*(1+.37*Math.exp(-11*a)))+'px Georgia';c.textAlign='center';c.shadowBlur=5;c.shadowColor='#140903';c.globalAlpha=min(1,(1-a)*3.28)
 c.fillStyle=m.c;c.strokeStyle='#271209b0';c.lineWidth=2.4;c.strokeText(m.msg,x,y);c.fillText(m.msg,x,y)
 }
 c.globalAlpha=1
 }
 function clear(){
 trail.clear()
 for(let m of motes){scene.remove(m.s);if(!m.v)m.s.material.dispose()}
 for(let m of streaks){scene.remove(m.o);m.o.geometry.dispose();m.o.material.dispose()}
 text.length=streaks.length=motes.length=0
 shake=blood=light=0
 }
 return {emit,tick,clear}
}
