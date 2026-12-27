const fs=require('fs'),z=require('zlib')
const u32=n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
function chunk(tag,data){
 let b=Buffer.concat([Buffer.from(tag),data]),c=0xffffffff
 for(let x of b){c^=x;for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1}
 return Buffer.concat([u32(data.length),b,u32(~c)])
}
for(let name of ['asphalt','grass','grain','tile','paver','stucco'])for(let [map,suffix] of [['map','Base'],['normalMap','NormalDX'],['roughnessMap','ORM']]){
 const a=fs.readFileSync('/tmp/'+name+'_'+map+'.rgba'),lines=[]
 for(let r=255;r>=0;r--){
  let row=a.subarray(r*1024,(r+1)*1024)
  if(map==='normalMap')for(let j=1;j<1024;j+=4)row[j]=255-row[j]
  lines.push(Buffer.from([0]),row)
 }
 fs.writeFileSync('../Unreal/Assets/Surfaces/'+name+'_'+suffix+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u32(256),u32(256),Buffer.from([8,6,0,0,0])])),chunk('IDAT',z.deflateSync(Buffer.concat(lines))),chunk('IEND',Buffer.alloc(0))]))
}
