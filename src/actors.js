import {T,pi,tau,sin,cos,pow,max,min,sqrt,abs,V,clamp,mix,smooth,rand,tex,draw,group,mesh,oval,box,cyl,ring,rod,line,grid,loft,glow,shadow,bake,mat,flat,gold,lightGold,brass,iron,ink,red,blue,fur} from './geo.js'
const sides=[-1,1],white=0xd6d3cb,ash=0xa8a5a3,black=0x201e25,ruby=0x940f16
function bands(p,y,r,n,mat=gold){
 for(let i=0;i<n;i++)cyl(p,mat,0,y-i*r*.21,0,r,r*1.01,r*.102,20)
}
function disk(p,x,y,z,r){
 let g=group(p,x,y,z)
 cyl(g,brass,0,0,0,r,r*.9,r*.26,16).rotation.x=pi/2
 ring(g,lightGold,0,0,r*.16,r*.88,r*.06,0,20)
 for(let j=0;j<8;j++){
 let a=j*pi/4;oval(g,gold,r*.54*sin(a),r*.54*cos(a),r*.18,r*.134,r*.275,r*.11,-a)
 }
 oval(g,red,0,0,r*.24,r*.29,r*.29,r*.15)
 return g
}
function hat(head){
 let hat=group(head,0,.107,0);hat.rotation.x=.12;hat.rotation.z=.065
 // Tightly woven straw, concentric wicker seams, silk binding.
 const weave=draw(512,256,(c,w,h)=>{
 c.fillStyle='#bf8341';c.fillRect(0,0,w,h)
 for(let i=0;i<128;i++)for(let k=0;k<56;k++){
 c.fillStyle='rgba('+(i%2?'255,218,139':'64,31,15')+','+rand(.1,.63)+')'
 c.fillRect(i*4+(k%2)*2,k*4.6,3.7,3.6)
 }
 for(let j=0;j<57;j++){c.fillStyle='#3e1d1277';c.fillRect(0,j*4.6,w,1)}
 })
 weave.wrapS=T.RepeatWrapping;weave.repeat.x=3
 loft(hat,mat(0xffffff,{map:weave,side:T.DoubleSide}),[[0,.442],[.017,.438],[.087,.293],[.183,.117],[.216,.057],[.218,0]],0,80)
 cyl(hat,0x614128,0,.007,0,.446,.448,.017,72)
 for(let i=0;i<40;i++){let a=i*tau/40;rod(hat,i%5?0x653b1b:gold,[.438*cos(a),.014,.438*sin(a)],[.062*cos(a),.215,.062*sin(a)],.003,.0018,5)}
 for(let [r,y] of [[.447,0],[.437,.02],[.328,.073],[.112,.192],[.071,.214]])ring(hat,r<.1||y===0?gold:0x492116,0,y,0,r,.006,pi/2,64)
 cyl(hat,brass,0,.224,0,.034,.063,.024);oval(hat,gold,0,.243,0,.029,.022,.029)
 for(let s of sides){line(head,0x4f1714,[[s*.19,.12,0],[s*.145,-.035,.06],[.008,-.147,.08]],.006)}
 const knot=group(hat,.377,.022,-.22)
 for(let j=0;j<4;j++)oval(knot,j%2?gold:ruby,0,-j*.025,0,.016,.018,.016)
 cyl(knot,red,0,-.168,0,.01,.029,.132)
}
function shoulder(p,s,r){
 for(let i=0;i<3;i++){
 const g=group(p,s*r*i*.09,-r*i*.47,0);g.rotation.z=.21*s
 let q=r*(1-i*.042)
 loft(g,i===0?brass:iron,[[-.19*q,q,q*.96],[.01*q,q,q*.97],[.47*q,q*.83,q*.77],[.78*q,q*.44,q*.38],[.8*q,.001,.001]],0,20)
 ring(g,gold,0,-q*.13,0,q,q*.045,pi/2,20).scale.y=.97
 for(let j=0;j<8;j++){let a=j*pi/4;oval(g,lightGold,cos(a)*q*.98,q*.075,sin(a)*q*.94,q*.068,q*.068,q*.068)}
 }
 let plaque=disk(p,s*r*1.03,0,0,r*.59);plaque.rotation.y=s*pi/2
}
function leg(root,s,big){
 const hip=group(root,s*(big?.193:.138),0,s*(big?.14:.064)),knee=group(hip,0,-.435,0),foot=group(knee,0,-.412,0)
 loft(hip,big?0x303044:0x182432,[[-.51,.07],[-.43,.112],[-.38,.139],[-.35,.131],[-.28,.154],[-.12,.17],[0,.131]],.047)
 for(let j=0;j<3;j++)oval(hip,j===1?ink:0x27313e,0,-.308-j*.052,0,.141-j*.006,.047,.147-j*.006,.19*s)
 loft(knee,ink,[[-.43,.063],[-.34,.073],[-.18,.099],[-.074,.109],[.04,.099]])
 for(let j=0;j<6;j++){let r=.103-.005*j;cyl(knee,j%2?iron:0x50433a,0,-.12-.046*j,0,r+.002,r,.038).rotation.z=s*.11}
 bands(knee,-.32,.086,2);disk(knee,0,-.04,.088,.092)
 oval(foot,black,0,-.028,.054,.097,.076,.154)
 oval(foot,0x0e0d15,0,-.077,.052,.098,.034,.162)
 if(big)for(let j=-1;j<=1;j++){oval(foot,white,j*.071,-.05,.155,.047,.044,.07);rod(foot,0x362526,[j*.071,-.05,.19],[j*.075,-.085,.266],.026,0)}
 else{oval(foot,0x714221,0,-.05,.173,.082,.031,.055);bands(foot,.005,.085,2,brass)}
 for(let o of [hip,knee,foot])bake(o,true,true)
 return {hip,knee,foot,s}
}
function ribbon(p,x,y,z,w,len,color){
 const n=18,m=mat(color,{side:T.DoubleSide,roughness:.89})
 const o=mesh(p,grid(n,1,(u,v)=>[u,v,0]),m,x,y,z)
 o.frustumCulled=false;o.userData.live=true
 return (t,wind,drift=0)=>{
 const a=o.geometry.attributes.position
 for(let j=0;j<=n;j++)for(let k=0;k<2;k++){
 let u=j/n,v=(k-.5)*w*(1-u*u*.42),s=t*5-7*u+x*17
 let l=u*len
 const trail=mix(.68+.135*cos(s),Math.sign(drift)*.87,abs(drift))
 a.setXYZ(k*(n+1)+j,l*trail+.66*v*cos(s),-.43*l+.17*l*sin(s)+v+.24*u*wind-.062*abs(drift)*l,-.39*l-.22*l*sin(s*.77)-.3*wind*l+.19*abs(drift)*l+v*sin(s))
 }
 a.needsUpdate=true;o.geometry.computeVertexNormals()
 }
}
function brocade(){
 const map=draw(1024,416,(c,w,h)=>{
 c.fillStyle='#123448';c.fillRect(0,0,w,h)
 for(let i=0;i<11000;i++){c.fillStyle=rand()>.5?'#00000018':'#eaecee0a';c.fillRect(rand(0,w),rand(0,h),rand(1,6),rand(1,6))}
 for(let j=0;j<12;j++)for(let i=0;i<21;i++)for(let n=0;n<4;n++){
 c.strokeStyle=j<9?'#70b9b841':'#d0a95ab0';c.lineWidth=1.8;c.beginPath();c.arc(i*52+(j%2)*26,j*33+20,8+n*6,pi,tau);c.stroke()
 }
 for(let y of [364,372,398,403]){c.fillStyle='#e7b264';c.fillRect(0,y,w,3)}
 for(let i=0;i<80;i++){c.save();c.fillStyle='#d3aa66';c.translate(16*i,386);c.rotate(.785);c.fillRect(-4,-4,8,8);c.restore()}
 })
 return mat(0xffffff,{map,side:T.DoubleSide})
}
function traveler(body,waist,head,root){
 loft(body,blue,[[-.11,.165,.135],[.04,.189,.13],[.13,.214,.141],[.27,.264,.163],[.396,.269,.139],[.47,.118,.1]],.043)
 for(let s of sides){
 line(body,brass,[[.115*s,.457,-.05],[.224*s,.34,-.1],[.148*s,.147,-.105],[.068*s,.04,-.135]],.028)
 line(body,gold,[[.115*s,.458,-.06],[.224*s,.34,-.114],[.148*s,.147,-.122],[.068*s,.04,-.154]],.005)
 }
 disk(body,0,.265,-.172,.119).rotation.y=pi
 const silk=brocade()
 for(let s of sides){
 let g=group(waist,0,0,0)
 mesh(g,grid(36,12,(u,v)=>{
 let a=(.24+u*2.85)*s,r=.21+.255*pow(v,1.34)+.032*sin(u*26+v*2)*v+.014*sin(u*24),z=cos(a)*r*.72-.23*v*v
 return [sin(a)*r,-v*(.56+.133*u+.04*sin(u*10)),z,u,1-v]
 }),silk)
 for(let j=0;j<5;j++){
 let m=j%2?ink:iron
 let f=group(waist,s*(.192+.026*j),-.017-j*.063,0)
 f.rotation.z=s*.27
 box(f,m,0,0,0,.064,.102,.265);box(f,gold,0,-.041,0,.067,.008,.271)
 for(let k=-2;k<=2;k++)oval(f,brass,.034*s,.012,.05*k,.007,.023,.021)
 }
 }
 for(let j=0;j<5;j++)cyl(waist,j%2?ruby:red,0,.063-j*.022,0,.227,.221,.024).scale.z=.81
 bands(waist,.08,.225,1);disk(waist,0,0,-.18,.061).rotation.y=pi
 const gourd=group(waist,.203,-.054,-.18);gourd.rotation.z=-.5
 for(let [r,y] of [[.052,-.04],[.077,-.139]])oval(gourd,0x99401b,0,y,0,r,r*1.1,r)
 bands(gourd,-.072,.05,2);cyl(gourd,gold,0,.026,0,.023,.018,.037)
 oval(head,0xa97053,0,0,0,.133,.167,.127)
 oval(head,ink,0,.011,-.036,.15,.176,.143)
 for(let j=0;j<16;j++){
 let x=rand(-.137,.137);fur(head,j%3?ink:0x3a2a29,[x,.06,-.102],[x*1.1,-rand(.13,.31),-.2],.034,.018,-.039)
 }
 hat(head)
 for(let i=0;i<4;i++){
 let o=ring(body,i%2?ruby:red,0,.42+i*.028,0,.182-i*.008,.046,pi/2);o.rotation.y=.17*cos(i*3);o.scale.y=.88
 }
 oval(body,red,.105,.417,-.154,.102,.068,.055)
 return [ribbon(body,.09,.426,-.162,.12,1.62,red),ribbon(body,.12,.39,-.161,.078,1.18,0xd83212)]
}
function staff(root){
 const stick=group(root)
 cyl(stick,0x47170a,0,0,0,.032,.032,2.56)
 for(let s of sides){
 for(let j=0;j<9;j++){let r=j%2?.043:.039;cyl(stick,j%3===0?gold:brass,0,s*(.956+j*.039),0,r,r,.041)}
 for(let j=0;j<7;j++)cyl(stick,j%2?lightGold:iron,0,s*(1.19+j*.017),0,.047,.047,.012)
 for(let k=0;k<3;k++){
 let path=[];for(let j=0;j<24;j++)path.push([sin(j*.46+k*2.094)*.044,s*(.964+j*.009),cos(j*.46+k*2.094)*.044])
 line(stick,lightGold,path,.005,20,5)
 }
 for(let j=0;j<4;j++)cyl(stick,gold,0,s*(.811+j*.035),0,.036,.036,.015)
 for(let j=0;j<20;j++)cyl(stick,j%3?ink:0x5d2014,0,s*(.022+j*.025),0,.035,.035,.021).rotation.z=.12
 oval(stick,lightGold,0,1.301*s,0,.043,.029,.043)
 }
 bake(stick);return stick
}
function tiger(body,waist,head,root){
 // Model the brow, muzzle and cheek pads in a common UV chart.
 const skin=mat(0xffffff,{map:tex.fang,roughness:.94,side:T.DoubleSide,emissiveMap:tex.fang,emissive:0x74716c})
 function face(u,v){
 let a=u*2-1,b=v*2-1,h=abs(a),t=abs(b)
 let x=a*.304*sqrt(1-.5*b*b), y=b*.286*sqrt(1-.5*a*a)
 let d=(x,z,w,q)=>Math.exp(-(((h-x)/w)**2+((b-z)/q)**2))
 let z=.026+.206*sqrt(max(0,(1-a*a)*(1-b*b)))+.099*d(.167,-.241,.48,.34)+.052*d(0,-.28,.21,.15)+.028*d(.46,.49,.36,.18)+.05*d(0,-.75,.36,.17)-.015*d(.43,.3,.17,.09)
 return [x,y,z]
 }
 mesh(head,grid(56,44,face),skin)
 oval(head,ash,0,.017,-.035,.282,.267,.242)
 let eyes=[]
 for(let s of sides){
 oval(head,black,s*.231,.204,-.096,.095,.12,.06,-s*.6)
 oval(head,white,s*.231,.204,-.047,.069,.096,.023,-s*.6)
 oval(head,0x66322b,s*.229,.204,-.024,.052,.073,.017,-s*.6)
 for(let j=0;j<11;j++){
 let t=j/10,x=s*(.174+.114*sin(pi*t)),y=.208-.355*t
 fur(head,[ash,white,black,white,white][j%5],[x*.87,y+.042,.01],[x+s*rand(.066,.118),y-.09-.099*t,-.044],.074,.088,.032)
 }
 for(let j=0;j<6;j++){
 let y=.09-j*.032
 line(head,0xe0d4b6,[[.078*s,-.076,.309],[s*.234,y-.098,.31],[s*(.37+j*.021),y-.16-j*.01,.19]],.0016,10,4)
 }
 let [x,y,z]=face(.5+s*.216,.644)
 eyes.push(glow(head,0xff5505,x,y,z+.025,.181,.115,.9))
 }
 for(let k=-3;k<=3;k++)fur(head,k%2?ash:white,[k*.031,-.177,.109],[k*.041,-.35+.03*abs(k),.17],.052,.055)
 loft(body,ash,[[0,.218,.169],[.178,.284,.186],[.32,.39,.191],[.48,.451,.234],[.61,.365,.186],[.69,.225,.166]])
 for(let s of sides){
 oval(body,white,.176*s,.423,.136,.226,.151,.14,s*.12)
 oval(body,white,.238*s,.581,-.006,.259,.131,.196,-s*.25)
 for(let j=0;j<3;j++){
 oval(body,white,.069*s,.095+j*.09,.158,.092,.077,.056)
 fur(body,black,[s*(.327+j*.025),.29+j*.072,.18],[s*(.161+j*.037),.226+j*.063,.249],.026,.012,-.015)
 }
 for(let j=0;j<7;j++){
 let x=s*(.1+j*.049)
 fur(body,j%3?white:ash,[x,.672,.023],[x*1.28,.504+rand(-.03,.065),-.072],.072,.124)
 }
 }
 let beads=[]
 for(let j=0;j<18;j++){
 let a=tau*j/18
 let pt=[.353*sin(a),.523-.168*cos(a),.257*cos(a)+.055]
 beads.push(pt);oval(body,j%6?0x301a1b:gold,...pt,.061,.062,.063)
 }
 line(body,brass,[...beads,beads[0]],.017,44)
 oval(body,ash,0,.588,.012,.25,.148,.193)
 disk(body,0,.281,.296,.089)
 loft(waist,ink,[[-.294,.354,.24,-.04],[-.068,.293,.213],[.022,.248,.182]],.11)
 for(let j=0;j<12;j++){
 let g=group(waist)
 g.rotation.y=tau*j/12
 for(let k=0;k<4;k++){
 let zz=.2+.023*k,yy=-.03-k*.085-.052*cos(j*pi*.5)
 box(g,iron,0,yy,zz,.135,.109,.034).rotation.x=-.191
 box(g,gold,0,yy-.048,zz+.025,.138,.01,.014)
 for(let s of sides)oval(g,brass,s*.041,yy,zz+.021,.015,.022,.009)
 }
 }
 for(let i=0;i<5;i++){
 let o=ring(waist,i%2?ruby:red,0,.115-.035*i,0,.263,.037,pi/2)
 o.scale.y=.824;o.rotation.y=i%2?.142:-.076
 }
 disk(waist,0,.05,.251,.102)
 let tail=[],parent=root
 for(let k=0;k<15;k++){
 let seg=group(parent,0,k?0:.771,k?-.091:-.145)
 let r=.053-k*.0016
 cyl(seg,k%3?white:black,0,0,-.046,r,r,.104,10).rotation.x=pi/2
 tail.push(seg);parent=seg
 }
 oval(parent,black,0,0,-.096,.044,.038,.072)
 return {eyes,tail}
}
const down=V(0,-1,0)
function arm(body,s,big){
 let up=group(body,s*(big?.408:.243),big?.501:.356,0),low=group(body),palm=group(body)
 let r=big?.175:.089,l=big?.437:.321
 oval(up,big?white:blue,0,-l*.45,0,r,l*.71,r*.97)
 oval(up,big?white:blue,0,-l*.61,r*.46,r*.87,l*.46,r*.64)
 if(big)for(let j=0;j<3;j++)cyl(up,black,0,-.12-.07*j,0,r*.986,r*.99,.027).rotation.z=s*(.36-.21*j)
 if(!big||s===1)shoulder(up,s,r*1.39)
 else {
 oval(up,white,0,.005,0,.198,.197,.192)
 for(let j=0;j<10;j++){let a=j*tau/10;fur(up,j%4?white:ash,[cos(a)*.131,.118,sin(a)*.13],[cos(a)*.247,-.115,sin(a)*.237],.065,.064,.01)}
 }
 loft(low,big?white:ink,[[-l,.64*r],[-l*.84,.79*r],[-l*.34,1.04*r],[-.029,.931*r],[.068,.6*r]])
 oval(low,big?white:blue,0,0,0,r*.934,r*.89,r*.942)
 for(let j=0;j<5;j++){
 let q=(1.16-.061*j)*r
 cyl(low,j%2?iron:brass,0,-l*(.288+j*.138),0,q,q-.005,.145*l)
 bands(low,-l*(.33+j*.138),q*1.013,1,lightGold)
 }
 bands(low,-l*.927,r*.87,2)
 oval(palm,big?white:0x422721,0,-r*.254,0,r*.86,r*.944,r*.77)
 if(big)for(let j=-1.5;j<2;j++){
 let x=.407*j*r
 oval(palm,white,x,-r,.046,.043,.12,.068,0,-.31)
 rod(palm,0x55443e,[x,-.221,.078],[x*1.19,-.302,.149],.041,.018)
 rod(palm,lightGold,[x*1.19,-.301,.149],[x*1.19,-.311,.23],.018,.001)
 }
 else for(let j=-1.5;j<2;j++)oval(palm,ink,j*.032,-.043,.036,.02,.058,.03)
 for(let part of [up,low,palm])bake(part)
 return (target,twist=0)=>{
 let axis=target.clone().sub(up.position),d=axis.length();axis.normalize()
 const dir=V(s*.86,-.72,-.77);dir.addScaledVector(axis,-dir.dot(axis)).normalize()
 const elbow=up.position.clone().addScaledVector(axis,d*.505).addScaledVector(dir,sqrt(max(.002,l*l-d*d*.25)))
 up.quaternion.setFromUnitVectors(down,elbow.clone().sub(up.position).normalize());up.scale.y=elbow.distanceTo(up.position)/l
 low.position.copy(elbow);low.quaternion.setFromUnitVectors(down,target.clone().sub(elbow).normalize());low.scale.y=target.distanceTo(elbow)/l
 palm.position.copy(target);palm.rotation.set(-twist,0,s*.126)
 }
}
export function actor(scene,big){
 let base=group(scene),root=group(base),body=group(root,0,.953,0),waist=group(root,0,.953,0),head=group(body,0,big?.689:.6,big?.268:.04)
 let legs=sides.map(s=>leg(root,s,big))
 // Keep joints independent when merging armor pieces.
 head.removeFromParent()
 let beast=big?tiger(body,waist,head,root):null,scarves=big?[]:traveler(body,waist,head,root)
 bake(waist);bake(head);bake(body);body.add(head)
 let arms=sides.map(s=>arm(body,s,big)),stick=big?null:staff(body)
 let size=big?1.96:1
 root.scale.setScalar(size)
 let shade=shadow(base,0,0,big?3.8:1.8,big?2.34:1.17)
 const bones=legs.map(()=>shadow(base,0,0,big?.93:.44,big?1.27:.68,.93))
 function animate(a,time,dt){
 let {act,t,dur}=a,q=clamp(t/dur),swing=sin(q*pi),hit=act==='hurt'?swing:0,fall=act==='dead'?smooth(q):0
 const lateral=act==='roll'?a.dodgeSide||0:0
 const run=a.walk,step=a.step,breath=sin(time*2.71),roll=act==='roll'&&!lateral?q:0,turn=sin(pi*roll),daze=act==='stun'?sin(pi*q)**.5:0
 const slip=lateral?smooth(q/.23)*(1-smooth((q-.55)/.45)):0
 const push=lateral?sin(pi*clamp((q-.05)/.69)):0
 const plant=lateral?sin(pi*clamp((q-.54)/.46)):0
 let height=(big?.799:.856)-.05*run+.047*abs(sin(step))*run+.01*breath-.31*turn-.094*hit-.066*daze,lean=.086+.211*run-.59*hit+.32*turn+.281*daze,twist=.096*sin(step)*run,spread=big?.335:.23
 let air=0,tilt=0,look=0
 if(big){
 let freeze=a.ice>0?1:0
 let slash=act==='swipe'||act==='rush',jump=act==='pounce',smash=act==='crush',howl=act==='howl'
 let wind=a.windup?min(1,q*1.74):0,cut=a.strike?sin(pi*q):0
 let ready=wind+(a.strike?max(0,1-4*q):0),thrust=a.strike?smooth(q*2.6)*(1-smooth((q-.53)*2.13)):0
 let aft=act==='rest'?1-smooth(q*2):0
 if(jump){air=1.29*sin(clamp((q-.17)/.75)*pi);height-=.13*(wind+thrust);lean+=.15*ready+.45*thrust}
 if(smash){lean+=-.48*ready+.74*thrust;height-=.197*thrust}
 if(slash)twist+=a.side*(.95*ready-.99*thrust)
 if(howl){lean-=.35*swing;look=-.47*swing}
 if(freeze){lean=.27;twist=.26}
 lean+=.231+.2*aft+.15*thrust;tilt=hit*.12
 arms.forEach((fn,i)=>{
 let s=sides[i],r=slash&&s===a.side?ready:0,h=slash&&s===a.side?thrust:0
 let raise=(smash||jump)?ready:0,slam=(smash||jump)?thrust:0
 let x=s*(.826+.056*sin(time*2+s)+.43*r+.248*h+.06*daze+.25*hit+.39*swing*howl)
 let y=-.018+.097*s+.049*breath+.06*s*run*cos(step)+.868*r+.57*h+1.36*raise+.42*slam+.72*howl*swing+.484*hit+.2*freeze
 let z=.504+.124*s-.264*run*s*cos(step)-.536*r+.236*h+.027*raise+.474*slam-.39*hit
 fn(V(x,y,z),.94+.14*r+.77*slam+.615*h)
 })
 beast.tail[0].position.y=height-.057
 beast.tail.forEach((o,i)=>{o.rotation.x=i===0?-.48:.084+.051*sin(time*3-i*.27);o.rotation.y=i===0?.858:.16*cos(i*.221-time*2)})
 beast.eyes.forEach(o=>{o.material.opacity=.82+ready*.6+(a.rage?.61:0);o.scale.x=.175+.165*ready+(a.rage?.159:0);o.material.color.set(freeze?0x65bcff:a.rage?0xff1c04:0xff5505)})
 }else{
 let light=act==='light',heavy=act==='heavy',spell=act==='bind',drink=act==='drink'
 let beat=light||heavy,sign=a.combo===2?-1:1
 let x=-.215,y=.106,z=.367,dir=V(.887,.42,-.165).normalize()
 twist+=-.16+.24*run
 if(beat){
 let w=smooth(q*(heavy?2.18:4.7)),cut=smooth((q-(heavy?.43:.198))/(heavy?.28:.416)),end=smooth((q-.728)/.272)
 let k=w*(1-end),theta=mix(-1.44,1.63,cut)*sign
 if(heavy||a.combo===3){
 let angle=mix(-.87,1.89,cut)
 dir.lerp(V(.147*sign,cos(angle),sin(angle)),k).normalize();x=mix(x,.065,k);y+=k*(.52-.51*cut);z+=.14*k
 air=heavy?.52*sin(pi*clamp((q-.095)/.605)):0
 lean+=k*(-.42+.98*cut);twist+=.48*k
 }else{
 dir.lerp(V(sin(theta),sign*(.36-.521*cut),cos(theta)),k).normalize()
 twist+=.38*k+theta*.62*k
 x=mix(x,.29*sin(theta),k);y+=.218*k;z+=.151*k
 lean+=k*.19
 }
 }
 if(spell){twist+=.94*swing;dir.set(-.2,1,.145).normalize();x-=.271*swing;z-=.31*swing}
 if(drink){lean-=.387*swing;x-=.27*swing}
 if(turn){dir.set(.88,.031,.24).normalize();z=.188}
 if(lateral){
 // A bent supporting leg launches the body, the opposite foot catches its weight.
 height-=.175*slip+.114*plant
 air=.105*push
 lean+=.29*slip+.11*plant
 tilt=lateral*(.49*slip-.15*plant)
 twist+=lateral*(-.22*slip+.14*plant)
 dir.lerp(V(.92,.19*lateral,.33*lateral),slip).normalize()
 x=mix(x,.094*lateral,slip);y+=.127*slip;z+=.041*slip
 }
 stick.position.set(x,y,z);stick.quaternion.setFromUnitVectors(V(0,1,0),dir)
 arms.forEach((fn,i)=>{
 let s=sides[i],target=stick.position.clone().addScaledVector(dir,s*.205)
 if(s===1&&(spell||drink))target.lerp(spell?V(.28,.367,.627):V(.023,.586,.209),swing)
 fn(target)
 })
 for(let f of scarves)f(time,run+.862*swing,lateral*slip)
 }
 body.position.y=waist.position.y=height
 body.rotation.set(lean,twist,tilt,'YXZ');head.rotation.set(-lean*.786+look,-twist*.763,-tilt*.62,'YXZ')
 waist.rotation.y=twist*.43
 waist.rotation.z=tilt*.28
 waist.scale.y=1-.178*slip-.127*plant
 for(let [i,{hip,knee,foot,s}] of legs.entries()){
 let stride=run*sin(step)*s,h=height-.07*max(0,cos(step)*s)*run-.158*turn-.108*min(air,1)*(i+.23)
 const lead=s===-lateral
 if(lateral){
 stride+=lead?.51*push:-.59*push
 h+=lead?-.093*push+.06*plant:.116*push-.1*plant
 }
 let bend=Math.acos(clamp((h-.105)/.847,-1,1))
 let side=spread*s+.063*s*hit+s*(lead?.37*plant:.56*push)
 hip.position.y=height;hip.rotation.set(-bend+.609*stride+s*(big?.299:.168),0,side)
 knee.rotation.x=2*bend+max(0,cos(step)*s)*.39*run
 foot.rotation.set(-knee.rotation.x-hip.rotation.x+(lead?-.15:.32)*push,-s*.27,-side)
 foot.updateWorldMatrix(true,false)
 let loc=root.worldToLocal(foot.getWorldPosition(V()))
 if(air===0&&turn===0)hip.position.y+=.102-loc.y
 bones[i].position.set(loc.x*size,.025,loc.z*size);bones[i].visible=air<.15&&turn<.1&&fall<.23
 }
 shade.material.opacity=.93-air*.37
 root.rotation.x=roll*tau-1.49*fall
 root.position.set(0,air+size*((1-cos(roll*tau))*.75+.32*fall),-.736*size*sin(roll*tau))
 base.position.set(a.x,0,a.z);base.rotation.y=a.yaw
 }
 return {base,root,stick,animate}
}
