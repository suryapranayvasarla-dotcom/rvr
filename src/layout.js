// The supplied editor rotates footprints about their centre.
const unit=.175,px=u=>(u-820)*unit,pz=v=>(v-886)*unit+11*clamp((v-920)/28,0,1)
const site=layout.items.map(o=>({...o,name:o.label.replaceAll('|',' '),X:px(o.x+o.w/2),Z:pz(o.y+o.h/2),W:(o.angle%180?o.h:o.w)*unit,D:(o.angle%180?o.w:o.h)*unit}))
const footprint=id=>site.find(o=>o.id===id)
const byType=t=>site.filter(o=>o.type===t),rotors=[],critters=[],performers=[],fielders=[],walkTrees=[],jets=[],lampSpots=[]
const roadY=.038,gateZ=pz(973),archZ=pz(1358)
function marker(key,name,x,z,kind='door',face=0,rear=false){let p={key,name,x,z,kind,face,rear};targets.push(p);return p}
function worldLayout(){
 surface(0,-9,340,302,'#75954a',-.01,'grass',5)
 for(const o of byType('garden'))surface(o.X,o.Z,o.W,o.D,'#709347',.002+site.indexOf(o)*.0001,'grass',4)
 for(let o of byType('path'))surface(o.X,o.Z,o.W,o.D,'#bf9e82',.011+site.indexOf(o)*.00003,'brick')
 for(let {X:x,Z:z,W:w,D:d} of byType('road')){
   road(x,z,w,d)
   if(Math.min(w,d)>5.7){
    let vert=d>w,major=Math.max(w,d),minor=Math.min(w,d)
    for(let i=2;i<major-2;i+=4){
     let t=i-major/2
     if(vert&&Math.abs(z+t-gateZ)<6)continue
     box(0xfff6d3,x+(vert?0:t),roadY+.01,z+(vert?t:0),vert?.11:1.95,.014,vert?1.95:.11)
     for(let s of [-1,1]){
      let edge=s*(minor/2-.19);box(0xe2e3cf,x+(vert?edge:t),.03,z+(vert?t:edge),vert?.08:4,.009,vert?4:.08)
     }
    }
   }
 }
 for(let o of byType('wall')){
   if(o.Z>78)continue
   let w=o.W,d=o.D
   box(0xe8b991,o.X,1.22,o.Z,w>d?w:.46,2.44,d>w?d:.46)
   box(0xa34c38,o.X,2.46,o.Z,w>d?w:.66,.16,d>w?d:.66)
   obstacle(o.X,o.Z,w>d?w:.46,d>w?d:.46)
   for(let k=-Math.max(w,d)/2;k<Math.max(w,d)/2;k+=5)box(cream,o.X+(w>d?k:0),1.29,o.Z+(d>w?k:0),.66,2.58,.66)
 }
 for(let s of [-1,1]){
  box(0xefbe94,s*72,1.25,archZ,126,2.5,.55);box(coral,s*72,2.55,archZ,126,.18,.67);obstacle(s*72,archZ,126,.55)
  for(let x=10;x<135;x+=5)box(white,s*x,1.39,archZ,.61,2.78,.71)
  // the road narrows to a pedestrian checkpoint
  for(let z=25;z<80;z+=2){box(z%4===1?iron:white,6.48*s,.095,z,.25,.17,2)}
  for(let z=26;z<80;z+=13){
   let x=s*7.06;cyl(iron,x,2.45,z,.12,4.9,.12);ball(white,x,5,z,.56,.56,.56);cyl(iron,x,4.74,z,.52,.08,.52)
   box(0x193d4e,x+s*.64,3.7,z,1.19,2.25,.09);sign('RVR & JC',x+s*.64,4.38,z+.06,1.13,.41,'#193d4e');sign('CV',x+s*.64,3.64,z+.06,.9,.75,'#193d4e','#d8f4a8')
  }
 }
 surface(0,11.4,104,18,'#b9977e',.025,'brick')
 surface(0,-14,10,6,'#c4a48d',.028,'brick')
 for(let i=0;i<22;i++)obj('l',0x748278,rand()*364-182,-7,-146-rand()*7,74,25+rand()*51,51,null,0,i)
}
function landscaping(){
 for(let o of byType('trees')){
  let v=o.D>o.W,len=Math.max(o.D,o.W),n=Math.max(1,Math.round(len/6.7))
  for(let j=0;j<n;j++){
   let t=(j+.5)*len/n-len/2,x=o.X+(v?0:t),z=o.Z+(v?t:0)
   if(Math.abs(x)<7.3||Math.hypot(x,z-archZ)<10||Math.abs(z-gateZ)<4||Math.abs(x+57)<2&&Math.abs(z+64)<5)continue
   if(blocks.some(([a,b,w,d])=>Math.abs(x-a)<w+1&&Math.abs(z-b)<d+1)||targets.some(p=>Math.hypot(p.x-x,p.z-z)<2.7)||roads.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.35&&Math.abs(z-b)<d/2+.35))continue
   tree(x,z,5.2+rand()*3.6);walkTrees.push([x,z])
   if(j%2===0)for(let k=0;k<7;k++){let ang=k*PI*2/7;ball(0x498036,x+.76*Math.sin(ang),.3,z+.76*Math.cos(ang),.69,.62,.67)}
  }
 }
 for(let z of [31,51,70])for(let s of [-1,1]){
  let x=s*12;for(let j=0;j<4;j++){box(0x8e5433,x+j*.13,.49,z,.115,.08,2.95);box(0x77442e,x,.62+j*.114,z,.085,.085,2.95)}
  for(let d of [-1,1])box(iron,x+.23,.24,z+d,.55,.5,.11)
  obstacle(x+.24,z,.65,2.95)
 }
}
function wing(o,key,title,floors=3,angle=0,style='modern',skipDoor=false){
 let {X:x,Z:z,W:w,D:d}=o,H=floors*3.44,trim=style==='arch'?0xc7765e:style==='sport'?0x36706e:0xbd6151
 const pass=key==='hitech',mid=footprint('m73').Z
 let parts=pass?[[z-d/2,mid-3],[mid+3,z+d/2]]:[[z-d/2,z+d/2]]
 for(let [za,zb] of parts){
  let zz=(za+zb)/2,dd=zb-za;lots.push([x,zz,w,dd]);obstacle(x,zz,w,dd)
  box(0xffe5be,x,H/2,zz,w,H,dd)
 }
 if(pass){
  box(cream,x,(H+4)/2,mid,w,H-4,6.08)
  surface(x,mid,w+4,6,'#d9be9f',.034,'brick')
  for(let i=-4;i<5;i+=2)box(white,x+i,3.92,mid,.22,.12,2.5)
  sign('CYBER  /  DIGITAL    ↑',x+w/2+.5,3.71,mid,5.9,.61,'#123541','#ffffff',PI/2)
 }
 for(let j=0;j<floors;j++){
  let y=j*3.44
  if(!pass||j){box(trim,x,y+.19,z,w+.31,.38,d+.31);box(white,x,y+.43,z,w+.37,.11,d+.37)}
  for(let side of [-1,1])for(let vert of [false,true]){
   let len=vert?d:w,N=Math.max(1,Math.round(len/3.38)),span=len/N,dir=vert?PI/2:0
   for(let i=0;i<N;i++){
    const t=-len/2+span*(.5+i)
    if(vert&&pass&&!j&&Math.abs(z+t-mid)<4.5)continue
    let X=x+(vert?side*w/2:t),Z=z+(vert?t:side*d/2)
    const B=(col,h,b,ww,hh,dd,u=0,rz=0)=>box(col,X+(vert?side*b:u),y+h,Z+(vert?-u:side*b),ww,hh,dd,null,rz,dir)
    B(style==='arch'?0x555048:0x334c57,1.86,.05,span-.33,2.46,.11)
    B(0xffe4bd,1.72,.16,.29,3.42,.35,-span/2)
    B(white,3.11,.22,span,.18,.57)
    if(style==='arch'){
     for(let k of [-1,1])B(cream,2.83,.18,.96,.52,.17,k*(span/2-.38),-k*.72)
     B(cream,.85,.21,span-.26,.59,.21);B(trim,1.18,.24,span-.23,.1,.26);B(iron,1.43,.22,span-.33,.043,.06)
    }else{
     B(0x95a7a2,1.82,.13,.07,2.45,.04);B(0x91a09e,2.44,.12,span-.31,.05,.075)
     B(0xe6be98,.58,.21,span-.18,.18,.43)
    }
   }
  }
 }
 box(white,x,H+.07,z,w+.49,.29,d+.49);box(trim,x,H+.28,z,w+.38,.18,d+.38)
 if(skipDoor)return
 entrance(x,z,w,d,angle,key,title,trim)
}
function entrance(x,z,w,d,a,key,title,trim,off=0){
 let sn=Math.sin(a),cs=Math.cos(a),edge=(Math.abs(sn)>.5?w:d)/2
 let X=x+sn*edge+cs*off,Z=z+cs*edge-sn*off
 const B=(c,u,y,v,W,H,D)=>box(c,X+u*cs+v*sn,y,Z-u*sn+v*cs,W,H,D,null,0,a)
 B(iron,0,1.47,.28,3.94,2.94,.51)
 for(let u of [-1,1]){B(0x385964,u*.89,1.4,.54,1.72,2.74,.07);B(0xe4bd75,u*.12,1.21,.63,.055,.6,.09)}
 B(trim,0,3.08,1.1,6.2,.28,2.46)
 sign(title,X+sn*2.37,3.25,Z+cs*2.37,6.18,.82,'#173b4b','#fff7d6',a)
 surface(X+sn*1.4,Z+cs*1.4,Math.abs(cs)>0.5?6:3,Math.abs(cs)>0.5?3:6,'#c7a992',.026,'brick')
 return marker(key,title,X+sn*1.9,Z+cs*1.9,'door',a)
}
function campusBuildings(){
 const build=(id,...args)=>wing(footprint(id),...args)
 build('m70','digital','Digital Block',4,0,'arch')
 build('m71','cyber','Cyber Block',4,PI/2,'arch',true)
 let c=footprint('m71');entrance(c.X,c.Z,c.W,c.D,PI/2,'cyber','Cyber Block',coral,c.Z-pz(550))
 build('m72','hitech','Hi-Tech Block',3,PI/2,'arch',true)
 let h=footprint('m72');entrance(h.X,h.Z,h.W,h.D,-PI/2,'hitech','Hi-Tech Block',coral,pz(666)-h.Z)
 marker('hitech','Hi-Tech passage',h.X+h.W/2+1.7,footprint('m73').Z,'door',PI/2,true)
 build('m77','annex','Classrooms',1,PI/2,'modern',true)
 let a=footprint('m77');entrance(a.X,a.Z,a.W,a.D,PI/2,'annex','Classrooms',coral,a.Z-pz(570))
 build('m62','canteen','Canteen & SAC',2)
 build('m61','sport','Sportsplex',2,-PI/2,'sport',true)
 let sp=footprint('m61');entrance(sp.X,sp.Z,sp.W,sp.D,0,'sport','Sportsplex',coral)
 sign('SPORTSPLEX',sp.X-sp.W/2-.43,4.51,sp.Z,11,1.3,'#1a5c57','#fff',-PI/2)
 build('m84','library','Central Library',4,-PI/2,'arch')
 build('m64','silver','Silver Jubilee',4,0,'arch')
 build('m65','mechanical','Mechanical',4,PI/2,'arch')
 build('m66','civil','Civil',4,-PI/2,'arch')
 build('m101','hostel','Boys’ Hostel',4,PI/2,'modern',true)
 let host=footprint('m101');entrance(host.X,host.Z,host.W,host.D,PI/2,'hostel','Boys’ Hostel',coral,7.7)
 for(let o of site.filter(o=>o.name.startsWith('Workshop ')||o.id==='m57')){
  let store=o.id==='m57',x=o.X,z=o.Z,w=o.W,d=o.D,F=z+d/2
  lots.push([x,z,w,d]);obstacle(x,z,w,d)
  box(cream,x,1.98,z,w,3.96,d)
  for(let s of [-1,1]){
   const a=Math.atan(2.6/w),L=Math.sqrt(w*w/4+1.69)
   box(0x7c9098,x+s*w*.25,4.47,z,L+.54,.21,d+.95,null,-s*a)
   for(let j=-d/2;j<d/2+.7;j+=.67)box(0xb9bec0,x+s*w*.25,4.6,z,j===-d/2?L+.46:L,.09,.07,null,-s*a)
   for(let j=-d/2+1.4;j<d/2;j+=3.1){box(0x36505c,x+s*(w/2+.05),2.27,z+j,.11,1.5,2.35);box(coral,x+s*(w/2+.12),1.96,z+j-1.29,.28,3.92,.27)}
   box(coral,x+s*(w/2-.18),1.99,F,.38,4,.31)
  }
  let width=Math.min(5.1,w-.74);box(iron,x,1.48,F+.08,width,2.98,.13)
  for(let j=0;j<12;j++)box(store?j%2?white:coral:0x768c96,x-width/2+(j+.5)*width/12,store?2.9:1.51,F+(store?.73:.17),width/12-.018,store?.13:2.94,store?1.56:.05,null,0,0,store?.18:0)
  if(store){box(0x87512b,x,.58,F+.29,width,1.16,.5);for(let i=-5;i<=5;i++)cyl(i%2?gold:0x57a47e,x+.37*i,1.38,F+.32,.18,.44,.18)}
  sign(o.name,x,3.52,F+.22,w-.5,.75,store?'#98482a':'#164150')
  marker(store?'store':'workshop',o.name,x,F+1.52)
 }
 for(let o of byType('site')){
  let {X:x,Z:z,W:w,D:d}=o;lots.push([x,z,w,d]);obstacle(x,z,w,d)
  for(let i=0;i<2;i++){box(0xbeb7a6,x,i*3.48+.12,z,w,.24,d)
   for(let j=-w/2+.5;j<w/2;j+=4)for(let s of [-1,1]){
    box(0xb6ab97,x+j,i*3.48+1.84,z+s*(d/2-.4),.38,3.4,.38)
    cyl(iron,x+j,3.48*i+3.7,z+s*(d/2-.4),.045,1,.045)
    if(j<w/2-4&&rand()>.42)box(0xb46648,x+j+2,3.48*i+.89,z+s*(d/2-.4),3.72,1.6,.23)
   }
  }
  sign(o.name+'   •   CONSTRUCTION',x,2.3,z+d/2+.08,9,.86,'#fac552','#131e25');actor(x+3,z+d/2+.65,0xe78d19,'worker')
  marker('site',o.name,x,z-d/2-2,'field',PI)
 }
 for(let o of byType('fountain')){
  let R=Math.min(o.W,o.D,6.1)/2,x=o.X,z=o.Z
  cyl(white,x,.23,z,R*2,.46,R*2);cyl(0x498fa7,x,.48,z,R*1.8,.07,R*1.8);cyl(cream,x,.76,z,.33,1.27,.33);cyl(0xddd1b6,x,1.35,z,R*.65,.16,R*.65);obstacle(x,z,R*2,R*2)
  for(let n=0;n<8;n++){let a=n*PI/4;for(let j=0;j<9;j++){let t=j/9;ball(0xb0e5f6,x+Math.sin(a)*t*R*.87,1.47+2.4*t-3.25*t*t,z+Math.cos(a)*t*R*.87,.051,.08,.051)}
   jets.push({x,z,a,r:R*.87,g:ball(0xcaf8ff,x,1.44,z,.092,.12,.092,scene)})}
 }
}

