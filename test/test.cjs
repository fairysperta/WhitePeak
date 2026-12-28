const assert=require('node:assert/strict'),{chromium}=require('playwright-core'),path=require('path'),{pathToFileURL}=require('url')
;(async()=>{
 let browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 try{
 let errors=[],page=await browser.newPage({hasTouch:process.argv[4]==='touch',isMobile:process.argv[4]==='touch',viewport:{width:Number(process.argv[2]||1360),height:Number(process.argv[3]||768)}})
 page.on('console',m=>console.log(m.text().slice(0,800)));page.on('pageerror',e=>{console.log(e.stack.slice(0,900));errors.push(e.message)})
 await page.goto(pathToFileURL(path.resolve('断云台·伏虎.html')).href+'?test=1')
 await page.waitForFunction(()=>window.ready,{},{timeout:22000})
 async function snap(id,seconds=0){
 let summary=await page.evaluate(t=>{sim.advance(t);let g=sim.game,{p,b}=g
 return [p.act,p.hp,p.stamina.toFixed(1),b.act,b.hp,b.windup,b.strike,g.distance.toFixed(1),g.mode,sim.cam.position.toArray().map(s=>s.toFixed(1))]},seconds)
 console.log(id,...summary)
 await page.screenshot({path:'test/'+id+'.jpg',quality:92})
 }
 await snap('view')
 if(process.argv[4]==='touch'){
 await page.locator('[data-action=light]').tap()
 await snap('touch',.18)
 }else if(process.argv[4]){
 let play=await page.evaluateHandle('('+require('./duel.cjs').toString()+')')
 await page.keyboard.press('Enter')
 for(let [i,end] of [[1,9],[2,19],[3,45]]){
 let status=await page.evaluate(({play,end})=>{
 let g=sim.game
 for(let t=0;t<3600&&g.clock<end&&g.result<1.9;t++){
 play(g);sim.frame(1/60,false)
 }
 sim.frame(0)
 return [g.mode,g.p.hp,g.b.hp,g.stats,g.clock]}, {play,end})
 console.log(status)
 await snap('duel'+i)
 if(i===3)assert.equal(status[0],'win')
 }
 await page.locator('#resume').click()
 await snap('fresh')
 assert.equal(await page.evaluate(()=>sim.game.mode),'ready')
 await page.keyboard.press('Enter');await snap('tele',1.31)
 await page.keyboard.press('Space');await snap('roll',.2)
 await page.keyboard.press('Escape');await snap('pause',.14)
 await page.keyboard.press('Escape')
 await snap('hurt',3.7)
 await page.keyboard.press('KeyE');await snap('bind',.698)
 await page.keyboard.down('j');await snap('attack',.631);await page.keyboard.up('j')
 await page.keyboard.press('k');await snap('heavy',.803)
 await page.keyboard.press('q');await snap('sip',1.21)
 await page.keyboard.down('d');await snap('side',1.923);await page.keyboard.up('d')
 await page.keyboard.down('s');await snap('edge',2.41);await page.keyboard.up('s')
 await snap('defeat',32);await page.keyboard.press('Enter');await snap('retry');assert.equal(await page.evaluate(()=>sim.game.mode),'ready');assert.equal(errors.length,0)
 }
 }finally{await browser.close()}
})()
