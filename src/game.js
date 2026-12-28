import {T,pi,V,loadTextures,prepare,sin,cos,clamp,mix,min,max,abs} from './geo.js'
import {actor} from './actors.js'
import {stage} from './stage.js'
import {Fight} from './fight.js'
import {effects} from './effects.js'
import {Sound} from './sound.js'
const $=id=>document.getElementById(id),sound=new Sound(),test=location.search==='?test=1'
const labels={swipe:'裂风爪',rush:'奔雷突',pounce:'踏云扑',crush:'撼地'}
const keys={KeyJ:'light',KeyK:'heavy',KeyE:'bind',KeyQ:'drink',Space:'roll'}
const actions=document.querySelectorAll('[data-action]'),focus=document.querySelectorAll('#focus i')
const btns=new Set()
let paused=false,time=1,engine,notice=0,joyX=0,joyY=0,joyID=null,pointer=-1,won=false
function note(t,d=1){$('note').textContent=t;notice=d}
function onEvent(name,a,v,big){
 sound.play(name,name==='hit'?big:v)
 engine.emit(name,a,v,big)
 switch(name){
 case 'note':note(a,.64);break
 case 'freeze':note('定　身');break
 case 'perfect':note('妙闪  ·  棍势 +1');break
 case 'break':note('破　防',1.39);break
 case 'rage':note('虎啸山林  ·  怒相',1.58);break
 case 'victory':case 'defeat':won=name==='victory';note('');break
 }
}
const game=new Fight(onEvent)
const scale=(id,t)=>$(id).style.transform='scaleX('+t+')'
function updateHud(dt){
 let {p,b,mode}=game
 $('prompt').hidden=mode!=='ready'
 scale('hp',p.hp/p.max);scale('trail',p.hp/p.max);scale('stam',p.stamina/100)
 scale('bossHP',b.hp/b.max);scale('bossTrail',b.hp/b.max);scale('guard',b.poise/100)
 $('uses').textContent=p.medicine
 $('spell').textContent=p.cool>0?Math.ceil(p.cool):'定'
 $('warn').textContent=mode!=='live'?'':b.ice>0?'定身  '+b.ice.toFixed(1):b.windup?labels[b.act]:b.act==='stun'?'破绽':b.rage?'怒相':''
 $('bossName').style.color=b.rage?'#ffbd7c':''
 notice-=dt
 if(notice<=0)$('note').textContent=''
 actions.forEach(btn=>{
 const cmd=btn.dataset.action
 btn.classList.toggle('active',p.act===cmd)
 btn.classList.toggle('focus',cmd==='heavy'&&p.focus===3)
 btn.classList.toggle('faded',cmd==='bind'&&p.cool>0||cmd==='drink'&&p.medicine===0)
 })
 focus.forEach((o,i)=>o.classList.toggle('full',i<p.focus))
}
function clearKeys(){
 btns.clear();joyX=joyY=0;joyID=null;pointer=-1
 $('stick').style.cssText='';game.steer(0,0)
}
function menu(show){
 paused=show;clearKeys();$('panel').hidden=!show
 if(!show){sound.setup();return}
 let end=game.result>0
 $('heading').textContent=end?(won?'伏虎功成':'惜败'):'暂歇'
 $('help').hidden=end;$('restart').hidden=end
 $('resume').textContent=end?'再战一场':game.mode==='ready'?'返回擂台':'继续迎战'
 $('summary').textContent=end?'用时 '+game.clock.toFixed(1)+' 秒　·　命中 '+game.stats.hits+' 次　·　妙闪 '+game.stats.perfect+' 次':'断云台　·　白虎啸岳君'
 if(sound.ac?.state==='running')sound.ac.suspend().catch(()=>{})
}
let camAngle=0,camFocus=0
function restart(){
 game.reset();engine.clear();camAngle=0;camFocus=0;notice=0;menu(false)
}
function resume(){if(game.result)restart();else menu(false)}
function go(cmd){
 if(paused||game.result)return
 sound.setup()
 steer()
 if(cmd)game.request(cmd);else game.start()
}
function steer(){
 let x=joyX+Number(btns.has('KeyD')||btns.has('ArrowRight'))-Number(btns.has('KeyA')||btns.has('ArrowLeft'))
 let y=joyY+Number(btns.has('KeyW')||btns.has('ArrowUp'))-Number(btns.has('KeyS')||btns.has('ArrowDown'))
 game.steer(x,y)
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen()
 else document.documentElement.requestFullscreen?.().catch(()=>note('请按 F11 切换全屏'))
}
function toggle(){
 sound.toggle();$('waves').setAttribute('d',sound.enabled?'M16 8q4 4 0 8 M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')
}
function controls(){
 $('pause').onclick=()=>menu(true);$('full').onclick=fullscreen;$('sound').onclick=toggle
 $('resume').onclick=resume;$('restart').onclick=restart
 document.addEventListener('contextmenu',e=>e.preventDefault())
 window.addEventListener('keydown',e=>{
 const k=e.code
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||/^F\d+$/.test(k)||['ShiftLeft','ShiftRight','Tab','CapsLock'].includes(k))return
 if((k==='Enter'||k==='Space')&&e.target.matches('button:focus-visible')&&e.target.getBoundingClientRect().width)return
 e.preventDefault()
 if(k==='KeyM')return toggle()
 if(k==='KeyF')return fullscreen()
 if(k==='Escape'||k==='KeyP'){if(!game.result)menu(!paused);return}
 if(paused){if(k==='KeyR')restart();else if(k==='Space'||k==='Enter')resume();return}
 if(game.result)return
 btns.add(k);go(keys[k])
 })
 window.addEventListener('keyup',e=>{btns.delete(e.code);steer()})
 window.addEventListener('blur',()=>{clearKeys();if(game.mode==='live'&&!paused&&!test)menu(true)})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&game.mode==='live'&&!paused)menu(true)})
 window.addEventListener('pointerdown',e=>{
 if(e.target.closest('#tools,#stick,#panel')||paused||game.result)return
 let cmd=e.target.closest('[data-action]')?.dataset.action
 if(!cmd&&e.pointerType==='mouse')cmd=e.button===2?'heavy':'light'
 if(cmd==='light')pointer=e.pointerId
 go(cmd)
 })
 function end(e){
 if(e.pointerId===pointer)pointer=-1
 if(e.pointerId===joyID){joyID=null;joyX=joyY=0;$('stick').style.cssText='';steer()}
 }
 window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end)
 function drag(e){
 if(e.pointerId!==joyID)return
 let rect=$('stick').getBoundingClientRect(),dx=(e.clientX-rect.left)/rect.width-.5,dy=(e.clientY-rect.top)/rect.height-.5
 let d=max(.275,Math.hypot(dx,dy));joyX=dx/d;joyY=-dy/d
 $('stick').style.cssText='--x:'+joyX*65+'%;--y:'+-joyY*65+'%';steer()
 }
 $('stick').onpointerdown=e=>{joyID=e.pointerId;$('stick').setPointerCapture(joyID);go();drag(e)}
 $('stick').onpointermove=drag
 if(matchMedia('(pointer:coarse)').matches)$('prompt').firstElementChild.textContent='轻触迎战'
}
async function main(){
 const renderer=new T.WebGLRenderer({canvas:$('game'),antialias:true,powerPreference:'high-performance',alpha:false})
 await Promise.all([loadTextures(),document.fonts.load('48px Brush')]);prepare()
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 let scene=new T.Scene,cam=new T.PerspectiveCamera(43,innerWidth/innerHeight,.05,162)
 const land=stage(scene,cam,renderer),hero=actor(scene,false),boss=actor(scene,true)
 engine=effects(scene,land,[hero,boss],cam,$('fx'))
 let ratio,cap=1.5
 function resize(){
 cam.aspect=innerWidth/innerHeight
 ratio=Math.min(cap,devicePixelRatio,Math.sqrt(2420000/(innerWidth*innerHeight)))
 renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight)
 let r=Math.min(2,devicePixelRatio)
 $('fx').width=innerWidth*r;$('fx').height=innerHeight*r
 }
 resize();window.addEventListener('resize',resize)
 function camera(dt){
 let {p,b}=game
 let d=game.distance,angle=Math.atan2(p.x-b.x,p.z-b.z)
 const slip=p.act==='roll'&&p.dodgeSide?sin(pi*clamp(p.t/p.dur)):0
 camAngle+=Math.atan2(sin(angle-camAngle),cos(angle-camAngle))*(1-Math.exp(-dt*(14.1-slip*7.3)))
 let near=clamp((6.31-d)/4.34)
 camFocus=mix(camFocus,near,1-Math.exp(-dt*8.4))
 let c=camFocus,narrow=clamp((1.46-cam.aspect)*1.15),extra=clamp((d-7)*.25)
 let back=4.58-.226*c+1.51*narrow+.57*extra,offset=2.75+.44*c-1.95*narrow
 let dx=sin(camAngle),dz=cos(camAngle)
 const anchorX=slip?mix(p.x,p.startX,slip*.29):p.x
 const anchorZ=slip?mix(p.z,p.startZ,slip*.29):p.z
 let x=anchorX+dx*back+dz*offset,z=anchorZ+dz*back-dx*offset
 let edge=clamp((Math.hypot(x,z)-8.73)*.33)
 let jump=b.act==='pounce'&&b.windup?sin(pi*clamp((b.t/b.dur-.17)/.75)):0
 let y=1.884+.46*jump+1.09*c+edge*1.31+.71*narrow+.667*extra
 cam.position.set(x,y,z)
 let depth=min(4.51,d*.57),left=.18+.049*c
 cam.lookAt(anchorX-dx*depth-dz*left,1.189+.231*c-.46*edge+.42*jump,anchorZ-dz*depth+dx*left)
 cam.fov=43+3.5*jump+c*8.5+5*edge+11*narrow+extra*3.3+3*slip+(game.slow>0?-2:0)
 cam.near=max(.069,Math.hypot(x,z)-9.49)
 cam.updateProjectionMatrix()
 }
 function frame(dt,show=true){
 if(paused)return
 if((btns.has('KeyJ')||pointer!==-1)&&game.mode==='live'&&game.p.act==='idle'&&!game.queue&&game.p.stamina>=10)game.request('light')
 if(game.stop<=0)time+=dt*(game.slow>0?.3:1)
 let n=max(1,Math.ceil(dt*120))
 for(let i=0;i<n;i++)game.step(dt/n)
 camera(dt)
 if(game.mode==='live')sound.tick(game.b.rage)
 if(show||game.p.act==='roll')hero.animate(game.p,time,dt)
 if(show){
 boss.animate(game.b,game.b.ice>0?time+game.b.ice:time,dt)
 engine.tick(dt,time,game);land.update(time,game.b.rage);updateHud(dt)
 renderer.render(scene,cam)
 }else {engine.tick(dt,time,game);notice-=dt}
 if(game.result>1.886)menu(true)
 }
 controls();frame(0);$('loading').hidden=true;window.ready=1
 if(test){
 window.sim={game,renderer,cam,scene,hero,boss,frame,advance(seconds){
 let count=max(1,Math.round(seconds*60))
 for(let i=0;i<count;i++)frame(seconds/count,i===count-1)
 },restart}
 return
 }
 let last=performance.now(),samples=0,slow=0
 function loop(now){
 requestAnimationFrame(loop)
 const elapsed=max(.001,(now-last)*.001);last=now
 if(paused)return
 if(elapsed>.034)slow++
 if(++samples>87){
 if(slow>45&&ratio>.72){cap=max(.69,ratio*.8);resize()}
 samples=slow=0
 }
 frame(min(.083,elapsed))
 }
 requestAnimationFrame(loop)
}
main().catch(e=>{console.error(e);$('loading').textContent='启动失败，请在开启硬件加速的 Chrome 或 Edge 中打开。'})
