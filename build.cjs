const fs=require('fs'),esbuild=require('esbuild')
const read=p=>fs.readFileSync(p,'utf8')
let game=esbuild.buildSync({entryPoints:['src/game.js'],bundle:true,write:false,minify:true,legalComments:'inline',charset:'utf8',target:['chrome100','safari16']}).outputFiles[0].text
const data=(name,fmt)=>'data:'+fmt+';base64,'+fs.readFileSync('assets/'+name).toString('base64')
const assets=Object.fromEntries(['stone','sky','fang'].map(k=>[k,data(k+'.png','image/png')]))
const html=read('src/ui.html').replace('FONT_LINK',data('brush.ttf','font/ttf')).replace('<!--GAME-->',()=>'<script>const ART='+JSON.stringify(assets)+';\n'+game.replace(/<\/script/ig,'<\\/script')+'</script>')+'\n<!--\n'+read('assets/OFL.txt')+'\n'+read('node_modules/three/LICENSE')+'\n-->'
fs.writeFileSync('断云台·伏虎.html',html)
console.log((Buffer.byteLength(html)/1048576).toFixed(1)+' MB')
