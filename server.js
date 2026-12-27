const http=require('http'),fs=require('fs'),zlib=require('zlib')
const {SHEET_API_URL,SHEET_SECRET,PORT=3000}=process.env
const page=fs.readFileSync(__dirname+'/index.html'),packed=zlib.gzipSync(page)
const hits=new Map();setInterval(()=>hits.clear(),60000)
const reply=(res,code,body)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(body))}
http.createServer((req,res)=>{
  const path=req.url.split('?')[0]
  if(path==='/health')return reply(res,200,{ok:true,sheet:!!SHEET_API_URL})
  if(path==='/api/event'&&req.method==='POST'){
    const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').pop().trim()
    hits.set(ip,(hits.get(ip)||0)+1)
    if(hits.get(ip)>120)return reply(res,429,{ok:false})
    let raw=''
    req.on('data',c=>{raw+=c;if(raw.length>2000)req.destroy()})
    req.on('end',async()=>{
      let body;try{body=JSON.parse(raw)}catch{return reply(res,400,{ok:false})}
      const row={secret:SHEET_SECRET}
      for(const k of ['player','name','student','day','event','detail'])row[k]=String(body?.[k]??'').slice(0,80)
      if(!SHEET_API_URL)return reply(res,200,{ok:true,saved:false})
      try{
        const r=await fetch(SHEET_API_URL,{method:'POST',body:JSON.stringify(row),signal:AbortSignal.timeout(10000)})
        const out=await r.json()
        if(!out.ok)console.error('Sheet refused the row:',out.error)
        reply(res,out.ok?200:502,{ok:!!out.ok})
      }catch(e){console.error('Sheet error:',e.message);reply(res,502,{ok:false})}
    })
    return
  }
  if(path!=='/'&&path!=='/index.html')return reply(res,404,{ok:false})
  const gz=/gzip/.test(req.headers['accept-encoding']||'')
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8',...(gz&&{'Content-Encoding':'gzip'})})
  res.end(gz?packed:page)
}).listen(PORT,()=>console.log('CampusVerse on port '+PORT))
