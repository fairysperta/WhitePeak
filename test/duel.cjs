const assert=require('node:assert/strict')
const {Fight}=require('../src/fight.js')
function tactic(g,dt){
 const {p,b}=g
 if(g.queue||g.stop>0||g.result)return
 let left=b.windup?b.dur-b.t:3
 if(left<.077&&p.inv===0&&p.stamina>=17&&p.act!=='roll'&&
 (b.act!=='swipe'||g.distance<3.88)){
 g.steer(1,0);g.request('roll');return
 }
 if(p.act!=='idle')return
 if(p.hp<108&&p.medicine&&left>1){g.request('drink');return}
 if(!p.cool&&b.act!=='stun'){g.request('bind');return}
 if(left<.3||p.stamina<27&&left<1.18)return
 if(p.focus===3&&p.stamina>=19&&left>.71)g.request('heavy')
 else if(p.stamina>=10)g.request('light')
}
if(require.main===module){
for(let fps of [20,30,60,72,120]){
 let g=new Fight()
 g.start()
 for(let i=0;i<140*fps&&!g.result;i++){
 tactic(g)
 let n=Math.ceil(120/fps)
 for(let k=0;k<n;k++)g.step(1/fps/n)
 }
 console.log(fps,g.mode,g.clock.toFixed(2),g.p.hp,g.p.medicine,g.b.hp,g.stats)
 assert.equal(g.mode,'win');assert.ok(g.b.rage)
 g.reset()
 assert.equal(g.p.medicine,3);assert.equal(g.mode,'ready')
}
}
module.exports=tactic
