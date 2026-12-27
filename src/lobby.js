// Main Block is part of the continuous outdoor mesh, with no portal across the centre.
function lobbyDetails(letters){
 const base=0x384248,indianRed=0xae4433
 lots.push([-12.4,-3.2,104,18])
 surface(0,-3.16,43.6,17.9,'#b5ac99',.059,'brick',8)
 surface(0,-3,6.61,18.6,'#cec5ae',.061)
 for(let x of [-2.97,2.97])box(base,x,.072,-3.15,.095,.018,17.99)
 for(let i=0;i<12;i++)box(0xaba694,0,.073,-11.66+i*1.5,6.6,.01,.019)
 box(0xf5e9cf,-17,2,-3.16,10,3.97,17.55);obstacle(-17,-3.16,10,17.55)
 box(cream,0,3.86,-3.15,24,.24,17.95)
 for(let s of [-1,1])for(let k of [-1,1]){
  let x=s*7.1,z=-3+k*5.9
  cyl(white,x,1.93,z,.62,3.86,.62);cyl(0xdf9882,x,.76,z,.67,1.52,.67);cyl(base,x,.14,z,.75,.28,.75);obstacle(x,z,.62,.62)
 }
 const gl=new T.MeshPhongMaterial({color:0x8fcad9,shininess:88,opacity:.32,transparent:true,side:T.DoubleSide,depthWrite:false})
 // Three double glass doorways. All leaves are parked open against the jambs.
 for(let j=-1;j<=1;j++){
  let x=2.18*j
  for(let s of [-1,1]){
   let a=x+s*1.004
   const panel=new T.Mesh(shapes.b,gl);panel.position.set(a,1.53,5.25);panel.scale.set(.038,2.92,1.02);scene.add(panel)
   for(let h of [.12,2.99])box(iron,a,h,5.26,.074,.09,1.06)
   for(let h of [1.06,1.18])box(0xa9d6dd,a,h,5.26,.05,.047,.98)
   for(let z of [4.75,5.76])box(iron,a,1.54,z,.057,2.98,.052)
   cyl(0xe2b576,a-s*.069,1.34,4.92,.036,.76,.036)
   obstacle(a,5.24,.04,.97)
  }
  box(base,x,3.24,5.79,2.16,.49,.17)
  box(0x537782,x,3.22,5.92,1.99,.32,.035)
 }
 for(let x of [-3.27,-1.09,1.09,3.27])box(iron,x,1.7,5.8,.094,3.4,.15)
 // Title and transom are mounted on the building, not freestanding wayfinding boards.
 box(0x213d51,0,3.79,5.97,7.01,.61,.17);letters('MAIN BLOCK',0,3.8,6.08,5.31,.54,'#f7ebcb')
 for(let j=0;j<4;j++)for(let u of [-8,-3,3,8])box(0xfffcea,u,3.695,3.7-j*4.27,1.62,.078,.28)
 for(let z of [1,-7]){
  box(0x1f4a40,0,3.48,z,1.42,.22,.05);letters('EXIT',0,3.48,z+.04,1.2,.2,'#ffffff')
 }
 // Rounded reception kiosk on the left, clear line of sight to the statue.
 for(let [h,r,col] of [[.51,1.22,0xe9dfc9],[1.08,1.29,0x40352e],[.09,1.26,0x373332]]){
  let y=h===.51?1.02:.105
  box(col,-7.48,h,-2,4.74,y,2*r)
  for(let x of [-9.85,-5.11])cyl(col,x,h,-2,2*r,y,2*r)
 }
 obstacle(-7.48,-2,7.26,2.61)
 sign('RECEPTION',-7.37,.65,-.741,3.16,.5,'#183765','#fff8df')
 box(iron,-8.4,1.46,-1.8,.87,.55,.11);box(base,-8.4,1.2,-1.8,.1,.24,.07)
 let attendant=actor(-6.3,-3.84,0xa04e37,'desk');attendant.root.rotation.y=.38
 for(let x of [-10.87,-9.9,-8.93,-7.96]){
  box(0xdbc047,x,.49,-10,.76,.1,.62);box(0xe0bb46,x,.9,-10.3,.76,.77,.11)
  for(let s of [-1,1])box(iron,x+s*.24,.24,-10,.06,.5,.47)
 }
 for(let x of [4.66,9.15]){
   box(0x404749,x,1.56,-11.69,2.9,3.13,.43);for(let s of [-1,1])box(0x909d9e,x+.612*s,1.42,-11.44,1.18,2.82,.1)
   sign('LIFT '+(x<6?'A':'B'),x,3.24,-11.44,2.16,.41)
   marker('main','Lift '+(x<6?'A':'B'),x,-10.16,'hotspot').code='lift'
 }
 for(let z of [-9.2,3.2]){
  box(cream,16.8,2.1,z,10,4.2,5.8);obstacle(16.8,z,10,5.8)
 }
 sign('STAIRS   ↑',11.66,3.32,-3,3.7,.52,'#1f6554','#fff',-PI/2)
 box(iron,-11.9,1.4,2.54,.18,2.82,3.17);sign('ADMISSIONS',-11.75,2.51,2.54,3,.58,'#883924','#fff',PI/2)
 marker('admin','Admissions',-10.47,2.54,'door',PI/2)
 marker('main','Reception',-6.27,.85,'desk')
 marker('main','Main Block',0,7.4,'landmark')
 marker('main','Workshop exit',0,-13.96,'landmark',PI)
 marker('stairs','Main stairs',10.38,-1.64,'landmark',-PI/2)
 for(let s of [-1,1])for(let k=0;k<5;k++){
  let x=s*(19.4+3.1*k);if(x>36)continue
  cyl(0x894b37,x,.33,7.5,.86,.63,.86);ball(0x53753f,x,1.06,7.5,1.36,1.39,1.36)
 }
 cyl(white,18.7,5.5,17.6,.13,11,.13)
 for(let i=0;i<3;i++)box([0xf19430,white,0x259555][i],20,10.64-i*.5,17.6,2.58,.5,.06)
 ball(0x1d4078,19.98,10.14,17.65,.35,.35,.04)
 box(iron,22.5,1.7,17.6,4.38,2.8,.2);sign('CAMPUS NOTICES',22.5,2.45,17.76,4.14,.73)
 for(let i=-1;i<=1;i++)box(i?white:gold,22.5+i*1.31,1.36,17.75,1.1,1.22,.04)
 obstacle(22.5,17.6,4.4,.3);marker('notice','Notice board',22.5,19,'board')
}

