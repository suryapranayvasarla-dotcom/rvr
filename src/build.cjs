const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const files=['core','grove','finish','avatar','entry','lobby','rooms','layout','architecture','precinct','wildlife','land','journey','sound','activities','stairs','walks','atmosphere','welcome','motion','firstday']
const main='const layout='+JSON.stringify(JSON.parse(read('layout.json'))).replaceAll('<','\\u003c')+';\n'+files.map(n=>read(n+'.js')).join('\n;\n')
new Function(main)
const photos=[1,2,3,4,5].map(i=>'data:image/png;base64,'+read('work/cv'+i+'.txt').trim())
const html=read('game.html').replace('<canvas id="view"',()=>read('welcome.html')+'<canvas id="view"').replace('/*THREE*/',()=> '/*'+read('phase1/LICENSE')+'*/\n'+read('phase1/three.min.js')).replace('/*MAIN*/',()=> 'const photos='+JSON.stringify(photos)+';\n'+main)
fs.writeFileSync('../index.html',html)

