import {T,clamp,smooth} from './geo.js'

// One persistent mesh per echo. Copy the current world-space pose including the moving sash.
export function echoes(scene,actor){
 const parts=[]
 let count=0
 actor.root.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return
  const source=o.geometry.attributes.position
  parts.push({o,offset:count,size:source.count})
  count+=source.count
 })
 const indices=[],tones=new Float32Array(count)
 for(const {o,offset,size} of parts){
  const index=o.geometry.index?.array,colors=o.geometry.attributes.color
  const {r,g,b}=o.material.color
  for(let j=0;j<(index?.length??size);j++)indices.push(offset+(index?index[j]:j))
  for(let j=0;j<size;j++){
   let c=colors?colors.getX(j)*.38+colors.getY(j)*.48+colors.getZ(j)*.14:r*.38+g*.48+b*.14
   tones[offset+j]=Math.sqrt(c)
  }
 }
 const triangles=new T.Uint32BufferAttribute(indices,1),tone=new T.BufferAttribute(tones,1)
 const vs=`
 attribute float tone;
 varying float edge,lit,shade;
 varying vec3 world;
 void main(){
   vec4 view=modelViewMatrix*vec4(position,1.);
   vec3 n=normalize(normalMatrix*normal);
   edge=pow(1.-clamp(abs(dot(n,normalize(-view.xyz))),0.,1.),2.2);
   lit=dot(n,normalize(vec3(-.5,.85,.34)))*.5+.5;
   shade=tone;
   world=position;
   gl_Position=projectionMatrix*view;
 }`
 const fs=`
 uniform float fade,gold,separation;
 varying float edge,lit,shade;
 varying vec3 world;
 float hash(vec2 p){
   vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));
   v+=dot(v,v.yzx+19.19);
   return fract((v.x+v.y)*v.z);
 }
 float fog(vec2 p){
   vec2 i=floor(p),u=fract(p);
   u=u*u*(3.-2.*u);
   return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 void main(){
   vec2 uv=vec2(world.x*.82+world.z*.65,world.y);
   float cloud=.65*fog(uv*6.)+.35*fog(uv*23.);
   float coverage=cloud+.3-1.1*fade;
   if(coverage<0.)discard;
   float line=1.-smoothstep(0.,.055,coverage);
   float rim=clamp(edge*1.8+.4*shade+.7*line,0.,1.);
   vec3 ink=mix(vec3(.017,.114,.15),vec3(.26,.091,.014),gold);
   vec3 silk=mix(vec3(.15,.84,1.),vec3(1.,.64,.087),gold);
   vec3 tint=mix(ink,silk,clamp(.34*lit+.38*shade+.11*cloud,0.,1.));
   vec3 col=mix(tint,vec3(1.0,.98,.78),rim);
   float alpha=(.42+.39*rim+.11*line)*(1.-smoothstep(.14,.96,fade))*(1.+gold*.16)*separation;
   gl_FragColor=vec4(col,alpha);
   #include <colorspace_fragment>
 }`
 function slot(){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('tone',tone);geometry.setIndex(triangles)
  const buffers={}
  for(const name of ['position','normal']){
   const data=new Float32Array(count*3)
   const attr=new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage)
   geometry.setAttribute(name,attr)
   buffers[name]=parts.map(({offset,size})=>new T.BufferAttribute(data.subarray(offset*3,(offset+size)*3),3))
  }
  const uniforms={fade:{value:0},gold:{value:0},separation:{value:0}}
  const batch=new T.Group()
  batch.name='dodge-echo';batch.visible=false;scene.add(batch)
  // Resolve only the closest surface before tinting. Otherwise the rear armor shows through.
  for(const prepass of [true,false]){
   const material=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,
    transparent:true,depthWrite:prepass,colorWrite:!prepass,side:T.DoubleSide,forceSinglePass:true})
   const o=new T.Mesh(geometry,material);o.frustumCulled=false
   o.renderOrder=prepass?0:1;batch.add(o)
  }
  return {batch,geometry,buffers,uniforms,age:0,life:0,serial:-1,origin:new T.Vector3()}
 }
 const pool=Array.from({length:5},slot),normalMatrix=new T.Matrix3()
 let index=0,serial=0,next=0,perfect=false
 function capture(){
  actor.root.updateWorldMatrix(true,true)
  const copy=pool[index]
  index=(index+1)%pool.length
  for(let i=0;i<parts.length;i++){
   const {o}=parts[i],src=o.geometry.attributes
   const pos=copy.buffers.position[i],n=copy.buffers.normal[i]
   pos.array.set(src.position.array);pos.applyMatrix4(o.matrixWorld)
   normalMatrix.getNormalMatrix(o.matrixWorld)
   n.array.set(src.normal.array);n.applyNormalMatrix(normalMatrix)
  }
  copy.geometry.attributes.position.needsUpdate=true;copy.geometry.attributes.normal.needsUpdate=true
  copy.age=0;copy.life=next===0?.49:.35
  copy.uniforms.fade.value=0;copy.uniforms.gold.value=0
  copy.origin.copy(actor.base.position)
  copy.uniforms.separation.value=0
  copy.serial=serial;copy.batch.visible=false;copy.batch.renderOrder=10+next
  if(perfect)ignite(copy)
  next++
 }
 function ignite(copy){
  copy.uniforms.gold.value=1
  copy.life=copy.age+(copy.batch.renderOrder===10?.79:.56)
 }
 function start(){
  next=0;serial++;perfect=false
  capture()
 }
 function reward(){
  perfect=true
  for(let copy of pool)if(copy.serial===serial)ignite(copy)
 }
 function tick(dt,p){
  for(let c of pool)if(c.age<c.life){
   c.age+=dt;c.uniforms.fade.value=clamp(c.age/c.life)
   const gap=Math.hypot(c.origin.x-p.x,c.origin.z-p.z)
   c.uniforms.separation.value=smooth((gap-.12)/.4)
   c.batch.visible=c.age<c.life&&gap>.12
  }
  if(p.act!=='roll'||next>=4)return
  const progress=p.t/p.dur
  if(progress>=[0,.247,.424,.601][next])capture()
 }
 function clear(){for(let c of pool){c.batch.visible=false;c.life=0}next=4;perfect=false}
 return {start,reward,tick,clear}
}
