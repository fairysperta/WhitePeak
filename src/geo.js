import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export {T}
export const pi=Math.PI, tau=pi*2, {sin,cos,max,min,abs,pow,sqrt}=Math, V=(...a)=>new T.Vector3(...a),clamp=(n,l=0,h=1)=>max(l,min(h,n)), mix=(a,b,t)=>a+(b-a)*t, smooth=t=>clamp(t)**2*(3-2*clamp(t))
let seed=73256
export function rand(a=0,b=1){seed=seed*16807%2147483647;return mix(a,b,seed/2147483647)}
export const tex={}
export async function loadTextures(){
 const loader=new T.TextureLoader()
 await Promise.all(Object.entries(ART).map(async ([name,url])=>{
 let map=await loader.loadAsync(url); map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;tex[name]=map
 }))
}
export function draw(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function prepare(){
 tex.glow=draw(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [p,v] of [[0,1],[.08,.81],[.22,.39],[.5,.1],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+v+')');c.fillStyle=g;c.fillRect(0,0,128,128)})
 tex.shadow=draw(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [p,v] of [[0,1],[.25,.83],[.62,.31],[1,0]])g.addColorStop(p,'rgba(5,4,9,'+v+')');c.fillStyle=g;c.fillRect(0,0,128,128)})
 tex.noise=draw(512,512,c=>{
 c.fillStyle='#cccccc';c.fillRect(0,0,512,512)
 for(let k=1;k<256;k*=2)for(let n=0;n<200000/(k*k);n++){let v=rand(0,255);c.fillStyle='rgba('+v+','+v+','+v+',.16)';c.fillRect(rand(-k,512),rand(-k,512),k,k)}
 })
 tex.noise.wrapS=tex.noise.wrapT=T.RepeatWrapping;tex.noise.repeat.set(13,13)
}
const mats=new Map()
export const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.74,metalness:.06,...o})
export const flat=(color,o={})=>new T.MeshBasicMaterial({color,...o})
export function material(m){if(m.isMaterial)return m;if(!mats.has(m)) mats.set(m,mat(m));return mats.get(m)}
export function pos(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
export function group(p,...a){return pos(p,new T.Group,...a)}
export function mesh(p,g,m,...xyz){
 const o=pos(p,new T.Mesh(g,material(m)),...xyz)
 o.castShadow=o.receiveShadow=!o.material.isMeshBasicMaterial; return o
}
const ball=new T.SphereGeometry(1,18,12),cube=new T.BoxGeometry(),little=new T.SphereGeometry(1,10,7)
export function oval(p,m,x,y,z,w,h,d,rz=0,rx=0){let o=mesh(p,w<.09?little:ball,m,x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);return o}
export function box(p,m,x,y,z,w,h,d,rz=0,ry=0){let o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ry,rz);return o}
export function cyl(p,m,x,y,z,top,btm,h,n=16){return mesh(p,new T.CylinderGeometry(top,btm,h,n),m,x,y,z)}
export function ring(p,m,x,y,z,r,t,rx=pi/2,n=32){let o=mesh(p,new T.TorusGeometry(r,t,6,n),m,x,y,z);o.rotation.x=rx;return o}
export function rod(p,m,a,b,r,s=r,n=9){
 let x=V(...a),d=V(...b).sub(x),c=x.addScaledVector(d,.5)
 let o=cyl(p,m,...c.toArray(),s,r,d.length(),n)
 o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o
}
export function line(p,m,points,r,segments=12,sides=6){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),segments,r,sides,false),m)
}
export function grid(n,k,fn){
 let vs=[],uvs=[],fs=[]
 for(let i=0;i<=k;i++)for(let j=0;j<=n;j++){
 let u=j/n,v=i/k,[x,y,z,s=u,t=v]=fn(u,v);vs.push(x,y,z);uvs.push(s,t)
 if(i*k>=0&&i<k&&j<n){let a=i*(n+1)+j;fs.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
 }
 let g=new T.BufferGeometry
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(fs);g.computeVertexNormals();return g
}
// Rings described from hem to collar, with independent radii and offsets.
export function loft(p,m,rows,fold=0,n=32){
 return mesh(p,grid(n,rows.length-1,(u,v)=>{
 let [y,w,d=w,z=0,x=0]=rows[Math.round(v*(rows.length-1))],a=u*tau-pi,t=1+fold*(.67*cos(14*a+.4*v)+.33*sin(21*a+v))
 return [x+sin(a)*w*t,y,z+cos(a)*d*t]
 }),m)
}
export function glow(p,c,x,y,z,w,h=w,alpha=.8){
 let m=new T.SpriteMaterial({map:tex.glow,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:alpha})
 let s=pos(p,new T.Sprite(m),x,y,z);s.scale.set(w,h,1);return s
}
export function shadow(p,x,z,w,h,a=.85){
 const o=mesh(p,new T.PlaneGeometry(w,h),flat(0xffffff,{map:tex.shadow,transparent:true,depthWrite:false,opacity:a}),x,.022,z);o.rotation.x=-pi/2;return o
}
// Consolidate inert detail by surface and joint, keeping the animated skeleton.
const painted=mat(0xffffff,{vertexColors:true,side:T.DoubleSide})
const common=new Map()
export function bake(root,cast=true,noGroups=false){
 root.updateWorldMatrix(true,true);let inv=root.matrixWorld.clone().invert(),pools=new Map,remove=[]
 function capture(o){
 if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.userData.live)return
 let m=o.material,plain=mats.get(m.color.getHex())===m
 let col=plain?m.color:null
 if(plain)m=painted
 else if(m.userData.tint){col=m.color;if(!common.has(m.userData.tint)){let b=m.clone();b.vertexColors=true;b.color.set(0xffffff);common.set(m.userData.tint,b)}m=common.get(m.userData.tint)}
 const src=o.geometry,g=src.index?src.toNonIndexed():src.clone()
 g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
 if(col){let a=new Float32Array(g.attributes.position.count*3);for(let j=0;j<a.length;j+=3)col.toArray(a,j);g.setAttribute('color',new T.BufferAttribute(a,3))}
 if(!pools.has(m))pools.set(m,[])
 pools.get(m).push(g);remove.push(o)
 }
 if(noGroups)root.children.forEach(capture);else root.traverse(capture)
 for(let o of remove)o.removeFromParent()
 for(let [m,list] of pools){let o=mesh(root,mergeGeometries(list),m);o.castShadow=cast&&o.castShadow}
}
export function metal(c){let m=mat(c,{roughness:.34,metalness:.65,side:T.DoubleSide});m.userData.tint='metal';return m}
export const gold=metal(0xe2ad54),lightGold=metal(0xffdd87),brass=metal(0x926037),iron=metal(0x374457),ink=0x181625,red=0xb31c13,blue=0x14445a
export function fur(p,m,a,b,w,d=w*.55,bend=.07){
 let [x,y,z]=a,[X,Y,Z]=b
 return loft(p,m,[[Y,.002,.002,Z,X],[mix(y,Y,.62),w*.65,d*.7,mix(z,Z,.62)+bend,mix(x,X,.62)],[mix(y,Y,.24),w,d,mix(z,Z,.24)+bend*.7,mix(x,X,.24)],[y,w*.7,d*.8,z,x]],.08,9)
}
