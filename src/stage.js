import {T,pi,tau,sin,cos,max,min,abs,sqrt,V,rand,tex,draw,group,mesh,oval,box,cyl,ring,rod,line,grid,loft,glow,shadow,bake,mat,flat,gold,lightGold,brass,iron,ink,red,blue} from './geo.js'
const charcoal=0x24222a,rock=0x615c56,trim=0x918575,old=0x3c3940,vermilion=0x712416
export function stage(scene,cam,renderer){
 scene.background=new T.Color(0x46636a)
 scene.fog=new T.FogExp2(0xe5bc96,.018)
 const hemi=new T.HemisphereLight(0xfff2e5,0xa9a6c0,1.57);scene.add(hemi)
 const sun=new T.DirectionalLight(0xffd6a3,3.83)
 sun.position.set(-8,10,-10);scene.add(sun)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:44})
 sun.shadow.normalBias=.018;sun.shadow.bias=-.00019
 const fill=new T.DirectionalLight(0xc9e5ff,1.19);fill.position.set(5,7,4);scene.add(fill)
 const heat=new T.PointLight(0xff9122,0,7);scene.add(heat)
 // Map distant peaks onto the sky, independent of camera translation.
 let sky=mesh(scene,grid(144,4,(u,v)=>{
 let a=(u-.5)*tau+.396
 let h=v*3-1.5
 return [89*sin(a),89*(h-.526)*1.12,-89*cos(a),u*2-.5,h]
 }),flat(0xffffff,{map:tex.sky,side:T.DoubleSide,fog:false,depthWrite:false}))
 tex.sky.wrapS=T.MirroredRepeatWrapping;sky.renderOrder=-9
 const floor=mesh(scene,new T.CircleGeometry(10.55,144),mat(0xf5e4cf,{map:tex.stone,bumpMap:tex.stone,bumpScale:.155,roughnessMap:tex.noise,roughness:.99,metalness:.19}))
 floor.receiveShadow=true;floor.castShadow=false;floor.rotation.x=-pi/2
 const stage=group(scene),flames=[],banners=[]
 cyl(stage,rock,0,-.32,0,10.91,11,.602,128)
 cyl(stage,old,0,-6.09,0,12.3,12.65,10.99,68)
 cyl(stage,old,0,-.473,0,11.8,12.45,.289,80)
 ring(stage,brass,0,.006,0,10.488,.029,pi/2,128)
 for(let j=0;j<48;j++){
 let a=tau*j/48,g=group(stage,10.469*sin(a),0,10.469*cos(a));g.rotation.y=a
 let tower=j%6===3
 box(g,old,0,.073,0,1.4,.146,.43)
 box(g,trim,0,.16,0,1.4,.048,.461)
 if(j%3!==0){
 box(g,rock,0,.411,.01,1.328,.454,.156)
 box(g,trim,0,.689,0,1.42,.136,.292)
 box(g,old,0,.608,0,1.42,.053,.238)
 for(let i=-1;i<=1;i++){
 box(g,old,.407*i,.391,-.086,.24,.242,.029,pi*.25)
 box(g,rock,.407*i,.391,-.117,.163,.163,.043,pi*.25)
 }
 }
 let q=group(g,-.689,0,-.019)
 for(let [y,w,h,col] of [[.214,.382,.18,old],[.525,.275,.714,rock],[.883,.335,.095,old],[.975,.356,.112,trim]])box(q,col,0,y,0,w,h,w)
 cyl(q,rock,0,1.104,0,.092,.164,.17,8);oval(q,rock,0,1.205,0,.111,.116,.111)
 if(tower){
 cyl(g,charcoal,0,.71,0,.191,.22,1.1,8)
 for(let [y,w,r,h,c] of [[.19,.353,.482,.242,old],[.316,.344,.324,.11,brass],[1.018,.29,.2,.216,brass],[1.244,.45,.193,.29,iron],[1.374,.454,.441,.065,gold]])cyl(g,c,0,y,0,w,r,h,8)
 for(let i=0;i<8;i++){let a=i*pi/4;rod(g,brass,[sin(a)*.236,1.217,cos(a)*.236],[sin(a)*.506,1.655,cos(a)*.506],.057,.009)}
 let fg=group(g,0,1.389,0)
 for(let j=0;j<10;j++){
 let a=tau*j/10
 let f=cyl(fg,flat(j%2?0xff791a:0xffd465),sin(a)*.144,.194,cos(a)*.144,0,.121,rand(.36,.85),6)
 f.rotation.z=rand(-.25,.25);f.rotation.x=rand(-.23,.23);f.userData.live=true
 }
 let light=glow(g,0xff5a0a,0,1.57,0,3.7,3.36,.82)
 glow(g,0xff9226,0,1.61,0,1.6,1.8)
 flames.push({fg,light,a})
 }
 }
 bake(stage,false)
 // A layered tiled roof, flared ridges and carved red bracket sets.
 function roof(p,y,w,d){
 let g=group(p,0,y,0)
 box(g,vermilion,0,0,0,w*1.65,.38,d*1.48)
 for(let i=-4;i<=4;i++){
 let x=w*i*.19
 box(g,0x204039,x,-.148,0,w*.131,.33,d*1.554)
 for(let k=0;k<3;k++)box(g,k===1?vermilion:brass,x,-.671+.154*k,0,w*(.071+k*.055),.157,d*(.976+.212*k))
 }
 for(let s of [-1,1]){
 let fn=(x,v)=>{
 let r=abs(x)
 return [w*x*(1-.28*v),d*(.19+.773*v*v+.39*r**5+.29*r**11*(1-v)),s*d*(1-v)]
 }
 mesh(g,grid(28,7,(u,v)=>fn(u*2-1,v)),mat(0x172830,{side:T.DoubleSide}))
 for(let j=-20;j<=20;j++){
 let x=j/20
 line(g,j%4===0?old:0x283640,[0,.3,.6,1].map(v=>fn(x,v)),.052,6,5)
 }
 for(let v of [0,1]){let curve=Array.from({length:21},(_,j)=>fn(j*.1-1,v))
 line(g,v?iron:brass,curve,.107,34)
 line(g,v?brass:charcoal,curve.map(([x,y,z])=>[x,y+.112,z]),.065,34)}
 line(g,brass,[fn(s,1),fn(s,.52),fn(s,0),[s*w*1.103,d*1.31,d*s*1.147]],.109)
 for(let i of [-1,1]){
 let x=w*.839*i,z=d*s*.821
 line(g,brass,[[x,d*.433,z],[x,-.4,z]],.023)
 oval(g,flat(0xff6a25),x,-.63,z,.218,.332,.218)
 for(let yy of [-.96,-.34])cyl(g,brass,x,yy,z,.138,.15,.073)
 cyl(g,red,x,-1.23,z,.037,.062,.451)
 glow(g,0xff6a16,x,-.6,z,1.65,1.8,.73)
 }
 }
 }
 function temple(a,r,my,levels,size){
 let p=group(scene,r*sin(a),my,r*cos(a));p.rotation.y=a+pi;p.scale.setScalar(size)
 cyl(p,old,0,-2.7,0,4.72,5,5.4,8)
 for(let i=0;i<levels;i++){
 let y=i*3.447,w=5-i*.415
 for(let s of [-1,1])for(let k of [-1,1]){
 let x=w*.683*s,z=1.264*k
 cyl(p,vermilion,x,y+1.92,z,.218,.271,4,12)
 for(let t of [.12,.34,2.87,3.2])cyl(p,t===.12?rock:brass,x,y+t,z,.295,.293,.116,12)
 box(p,vermilion,0,y+2.97,z,1.69*w,.381,.315)
 box(p,brass,0,y+2.773,z,1.69*w,.048,.347)
 }
 if(levels>1){
 box(p,0x321d19,0,y+1.694,0,w*1.244,3.348,2.6)
 for(let j=-6;j<=6;j++)box(p,flat(0xd07436),j*.088*w,y+1.63,1.312,.197,1.25,.045)
 }
 roof(p,y+3.865,w,2.37-i*.136)
 }
 bake(p,false)
 }
 temple(2.202,16,-.86,1,1.16);temple(-2.12,27,-5.6,4,1.13)
 temple(.1,16,-1.84,2,1.17);temple(-.84,23,-2.1,3,.74)
 function flag(a){
 let g=group(scene,11.25*sin(a),0,11.25*cos(a));g.rotation.y=a
 cyl(g,0x372319,0,2.36,0,.052,.076,6.42)
 cyl(g,old,0,-.124,0,.134,.234,.62,8)
 cyl(g,brass,0,5.723,0,0,.128,.591)
 rod(g,gold,[-.644,5.372,0],[.638,5.372,0],.038)
 const banner=draw(256,768,(c,w,h)=>{
 c.fillStyle='#9b1912';c.fillRect(0,0,w,h)
 c.strokeStyle='#e79f54';c.lineWidth=6;c.strokeRect(13,14,230,718)
 c.translate(128,216);c.rotate(.7854);c.strokeRect(-69,-69,138,138);c.rotate(-.7854)
 c.textAlign='center';c.fillStyle='#ffdc85';c.font='111px Brush, KaiTi';c.fillText('山',0,42)
 for(let j=0;j<5;j++){c.beginPath();c.arc(0,213,25+13*j,pi,tau);c.stroke()}
 })
 let o=mesh(g,grid(14,24,(u,v)=>[u,v,0]),mat(0xffffff,{map:banner,side:T.DoubleSide}))
 o.frustumCulled=false;o.castShadow=false;banners.push({o,a})
 }
 for(let a of [2.61,2.71,-2.54,-2.44,1.076,-1.206,.49,-.39])flag(a)
 const leaves=[]
 function maple(a,r,w){
 let g=group(scene,r*sin(a),-.9,r*cos(a));g.rotation.y=a;g.scale.setScalar(w)
 function spread(x,y,z,rad,deep){
 let X=x+rand(-1.81,1.81),Y=y+rand(.66,1.62),Z=z+rand(-1.42,1.42)
 if(!deep){leaves.push([g,X,Y,Z]);return}
 if(deep===4){X=x+.26;Y=3.5;Z=z}
 let k=[(x+X)*.5+rand(-.22,.22),(y+Y)*.5,(z+Z)*.5]
 rod(g,0x2f2021,[x,y,z],k,rad,rad*.743,6);rod(g,0x271b1f,k,[X,Y,Z],rad*.76,rad*.635,6)
 for(let i=0;i<3;i++)spread(X,Y,Z,rad*.497,deep-1)
 }
 spread(0,0,0,.55,4);bake(g,false)
 }
 for(let [a,r,w] of [[-2.21,13,1.05],[2.018,13,1.269],[1.485,14,1],[-1.68,13,.86],[-.7,14,.83],[.7,14,1.03],[2.49,15,.847]])maple(a,r,w)
 const leaf=draw(128,128,c=>{
 c.fillStyle='#fff'
 for(let j=-3;j<=3;j++){
 c.save();c.translate(64,83);c.rotate(.68*j);let h=72-abs(j)*8
 c.beginPath();c.moveTo(0,2)
 for(let i of [1,-1]){if(i<0)c.lineTo(-i*13,-h*.41)
 c.lineTo(i*10,-h*.329);c.lineTo(i*14,-h*.565);c.lineTo(i*9,-h*.524)
 c.lineTo(i*10,-h*.748);c.lineTo(i*5,-h*.69);c.lineTo(0,-h)}
 c.fill();c.restore()
 }
 c.fillRect(63,80,2,48)
 })
 let cluster=draw(256,256,c=>{for(let i=0;i<136;i++){let a=rand(0,tau),r=rand(0,109),w=rand(14,41)
 c.save();c.translate(128+cos(a)*r,128+sin(a)*r);c.rotate(a);c.drawImage(leaf.image,-w/2,-w/2,w,w);c.restore()}})
 let cards=new T.InstancedMesh(new T.PlaneGeometry(1,1),flat(0xffffff,{map:cluster,side:T.DoubleSide,alphaTest:.42}),leaves.length*17)
 let temp=new T.Object3D(),j=0
 for(let [g,x,y,z] of leaves){
 for(let k=0;k<17;k++){
 let t=rand(-.61,.6)
 temp.position.copy(g.localToWorld(V(x+rand(-.935,.935),y+t,z+rand(-.87,.87))))
 temp.scale.setScalar(rand(.69,1.84));temp.rotation.set(rand(0,pi),rand(0,pi),rand(0,pi));temp.updateMatrix()
 cards.setMatrixAt(j,temp.matrix)
 cards.setColorAt(j++,new T.Color([0xa11905,0xcf2202,0xe84403,0x580c06,0x8f0a03,0x601007][Math.floor(rand(0,6))]).multiplyScalar(.79+t*.61))
 }}
 scene.add(cards)
 let n=1430,ground=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat(0xffffff,{map:leaf,side:T.DoubleSide,alphaTest:.37}),n)
 let flying=[]
 for(let k=0;k<n;k++){
 let a=rand(0,tau),r=10.3-9.8*rand()**4
 temp.position.set(cos(a)*r,rand(.017,.033),sin(a)*r)
 temp.rotation.set(-pi/2,0,a*18);temp.scale.setScalar(rand(.053,.234));temp.updateMatrix()
 ground.setMatrixAt(k,temp.matrix);ground.setColorAt(k,new T.Color([0x8e1306,0xab2102,0xe84906,0xae3805,0xd88113][k%5]))
 if(k<93)flying.push({x:rand(-11,11),y:rand(0,9),z:rand(-11,10),a:rand(0,10)})
 }
 ground.frustumCulled=false;ground.receiveShadow=true;scene.add(ground)
 // Luminous dust suspended in the backlight.
 let pts=new T.BufferGeometry,coords=[]
 for(let i=0;i<460;i++)coords.push(rand(-12,12),rand(-1,9),rand(-12,12))
 pts.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 let sparks=new T.Points(pts,new T.PointsMaterial({color:0xffbd6b,map:tex.glow,size:.134,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));scene.add(sparks)
 return {heat,sun,update(t,rage){
 sky.position.copy(cam.position);sky.position.y=cam.position.y
 sparks.rotation.y=t*.047;sparks.position.y=sin(t*.5)*.7
 for(let {fg,light,a} of flames){fg.scale.y=.88+.17*sin(t*17+a)+.14*cos(t*28-a);fg.rotation.y=t*4+a;light.material.opacity=.67+.12*sin(t*17+a)}
 for(let {o,a} of banners){
 let pa=o.geometry.attributes.position
 for(let j=0;j<25;j++)for(let i=0;i<15;i++){
 let u=i/14,v=1-j/24,ph=a+t*3-v*6+u*2
 pa.setXYZ(j*15+i,(u-.5)*.998+v*.54*sin(a*2)+v*.23*sin(ph),5.367-3.54*v+.18*v*sin(ph)+v**14*(.14*sin(u*24)+.06*sin(u*64)),-.17+v*(.396*sin(ph)+.223*cos(13*u-t*2.2)))
 }
 pa.needsUpdate=true;o.geometry.computeVertexNormals()
 }
 flying.forEach(({x,y,z,a},i)=>{
 temp.position.set((x+22+t*.71)%22-11+.68*cos(a+t),9-((y+t*(.58+.26*sin(a)))%9),z+sin(t*.71+a))
 temp.rotation.set(a+t*2,t*.61+a,t*1.51);temp.scale.setScalar(.119+.07*cos(a));temp.updateMatrix();ground.setMatrixAt(i,temp.matrix)
 })
 ground.instanceMatrix.needsUpdate=true
 sun.color.set(rage?0xffaa70:0xffd6a3)
 }}
}
