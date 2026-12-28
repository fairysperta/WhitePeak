const assert=require('node:assert/strict'), {chromium}=require('playwright-core'),path=require('path'),{pathToFileURL}=require('url')
const {Fight}=require('../src/fight.js')
for(const side of [-1,1]){
 const g=new Fight()
 g.request('light');g.steer(side,0);g.request('roll');g.steer(0,0)
 for(let i=0;i<40;i++)g.step(1/120)
 assert.equal(g.p.dodgeSide,side);assert.ok(g.p.x*side>0)
 for(let i=0;i<18;i++)g.step(1/120)
 g.request('heavy');assert.equal(g.p.act,'heavy')
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 const page=await browser.newPage({viewport:{width:1320,height:744},offline:true,hasTouch:false})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,1000));console.log(errors.at(-1))}})
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,720))})
 await page.goto(pathToFileURL(path.resolve('断云台·伏虎.html')).href+'?test=1')
 await page.waitForFunction(()=>window.ready)
 async function frame(t,name){
 let r=await page.evaluate(t=>{
 sim.advance(t)
 const {game,hero,scene}=sim
 const echoes=scene.children.filter(o=>o.name==='dodge-echo'&&o.visible)
 return {act:game.p.act,side:game.p.dodgeSide,x:game.p.x,angle:hero.root.rotation.x,n:echoes.length,gold:echoes.filter(o=>o.children[1].material.uniforms.gold.value>0).length,perfect:game.stats.perfect,dist:game.distance,phase:game.b.act,stam:game.p.stamina}
 },t)
 if(name){console.log(name,r);await page.screenshot({path:'test/'+name+'.jpg',quality:95})}
 return r
 }
 for(let [key,side,name] of [['a',-1,'left'],['d',1,'right'],['w',0,'forward'],['s',0,'back'],['',0,'default'],['ArrowRight',1,'perfectR'],['ArrowLeft',-1,'perfectL']]){
 await page.evaluate(()=>{sim.restart();sim.frame(0)})
 if(name.startsWith('perfect')){await page.keyboard.press('Enter');await frame(1.92)}
 if(key)await page.keyboard.down(key)
 await page.keyboard.press('Space')
 if(key)await page.keyboard.up(key)
 let r=await frame(name.startsWith('perfect')?.322:.277,name)
 assert.equal(r.side,side);assert.ok(r.n>=2)
 if(side){assert.equal(r.angle,0);assert.ok(r.x*side>0)}
 else assert.ok(r.angle>2)
 if(name.startsWith('perfect')){assert.equal(r.gold,r.n);assert.equal(r.perfect,1)}
 let after=await frame(1.3)
 assert.equal(after.n,0)
 }
 await page.evaluate(()=>{sim.restart();sim.frame(0)})
 await page.keyboard.down('a');await page.keyboard.press('Space');await page.keyboard.up('a')
 await frame(.196)
 await page.keyboard.press('Escape')
 assert.ok((await frame(.64)).n>0)
 await page.locator('#restart').click()
 assert.equal((await frame(0)).n,0)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
