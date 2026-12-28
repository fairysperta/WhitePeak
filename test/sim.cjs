const {Fight}=require('../src/fight.js')
function fight(strategy){
 const count={}
 let g=new Fight((type,a)=>{if(type==='warn')type=a.act;count[type]=(count[type]||0)+1})
 let {p,b}=g
 g.start()
 for(let i=0;i<10800&&!g.result;i++){
 const perfect=b.windup&&b.dur-b.t<.086
 if(strategy>0&&p.act==='idle'){
 if(strategy>1&&perfect)g.request('roll')
 else if(strategy>1&&p.cool===0)g.request('bind')
 else if(strategy>1&&p.focus===3&&p.stamina>=19)g.request('heavy')
 else if(p.stamina>=10)g.request('light')
 }
 g.step(1/120)
 }
 console.log(strategy,g.clock.toFixed(2),p.hp,b.hp,g.mode,count,g.stats)
}
for(let i=0;i<3;i++)fight(i)
