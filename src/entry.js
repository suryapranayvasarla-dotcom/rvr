// CampusVerse • From the outer arch to the reception arcade
function buildEntry(){
  const ivory=0xffefcf, chalk=0xfffdf1, ochre=0xf5c992, brick=0xb84439, trim=0xe68c72,
        slate=0x343b43, granite=0x858489, metal=0x343439, plinth=0xba8065;
  let noise=19231;
  const rng=()=>((noise=noise*16807%2147483647)/2147483647);
  const surface=(geo,mat,x,y,z,ry=0)=>{
    let m=new T.Mesh(geo,mat);
    m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m
  };
  function letters(text,x,y,z,w,h,color,face='Arial',rot=0){
    let W=w>10?2048:1024,H=Math.max(64,Math.ceil(W*h/w));
    const map=texture(W,H,c=>{
      c.font='900 '+Math.floor(H*0.88)+'px '+face;
      c.textBaseline='middle';c.textAlign='center';
      c.fillStyle='#552819'; c.fillText(text,W*.5+H*.026,H*.58,W*.99);
      c.fillStyle=color;c.fillText(text,W*.5,H*.55,W*.99);
    });
    surface(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.32}),x,y,z,rot);
  }
  // Seamless hemispherical UVs keep the ribs continuous from drum to crown.
  const shell=texture(1024,256,c=>{
    c.fillStyle='#fff5dc';c.fillRect(0,0,1024,256);
    for(let i=0;i<18000;i++){
      c.fillStyle='rgba(128,74,25,'+rng()*.12+')';c.fillRect(rng()*1024,rng()*256,2,2);
    }
    for(let [col,o] of [['#f0d7b6',2],['#a65c44',0]]){
      c.fillStyle=col;
      for(let j=0;j<=20;j++) c.fillRect(j*51.2-2+o,0,4,256);
      for(let j=1;j<=6;j++) c.fillRect(0,j*256/6-3+o,1024,4);
    }
  });
  const shellMat=new T.MeshStandardMaterial({map:shell,roughness:.79});
  const outer=archZ;
  for(let s of [-1,1]){
    let x=s*7.55;
    shadow(x,outer,7,5);obstacle(x,outer,3.1,3.2);
    box(ivory,x,.72,outer,3.06,1.44,3.1);
    box(0xe4c89e,x,.12,outer,3.14,.24,3.21);
    box(brick,x,1.45,outer,3.2,.15,3.22);
    box(chalk,x,1.56,outer,3.13,.09,3.16);
  }
  const profile=[[0,1.59],[.64,1.59],[.64,1.69],[.55,1.73],[.55,1.82],[.50,1.88],[.46,1.93],[.44,2.02],[.367,6.12],[.42,6.15],[.428,6.23],[.5,6.29],[.51,6.36],[.57,6.43],[.57,6.49],[.67,6.53],[.68,6.65],[0,6.65]];
  const pillars=new T.InstancedMesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),28),new T.MeshLambertMaterial({color:chalk}),8);
  let ind=0;
  for(let s of [-1,1])for(let q of [-1,1])for(let r of [-1,1]){
    let x=s*7.55+.72*q,z=outer+r*.7;
    pillars.setMatrixAt(ind++,new T.Matrix4().makeTranslation(x,0,z));
    box(trim,x,6.68,z,1.38,.12,1.38);
  }
  pillars.castShadow=true;pillars.receiveShadow=true;scene.add(pillars);
  for(let [y,w,h,d,m] of [[6.78,19.5,.18,4,ivory],[6.91,19.17,.1,3.79,0xbca88d],[7.78,18.9,1.67,3.56,ivory],[8.65,19.4,.16,3.92,chalk],[8.8,19.65,.18,4,0xeed4b2]]){
    box(m,0,y,outer,w,h,d)
  }
  for(let s of [-1,1]){
    letters('R.V.R. & J.C. COLLEGE OF ENGINEERING',0,8,outer+s*1.8,17.95,1.12,'#9b251e','Georgia',s<0?PI:0);
    letters('A U T O N O M O U S',0,7.23,outer+s*1.81,5.5,.43,'#242a2d','Arial',s<0?PI:0);
  }
  for(let x of [-7.15,0,7.15]){
    const r=x?1.77:3.05,y=8.91+r*.21;
    cyl(ivory,x,8.85+r*.09,outer,r*2.08,.24+r*.24,r*2.08);
    cyl(0xbb8266,x,y,outer,r*2.07,.095,r*2.07);
    let dome=surface(new T.SphereGeometry(r,56,20,0,PI*2,0,PI/2),shellMat,x,y,outer);
    dome.scale.y=.94;dome.castShadow=true;dome.receiveShadow=true;
    let top=y+r*.94;
    cyl(brick,x,top,outer,.49,.11,.49);ball(0xa05638,x,top+.19,outer,.36,.4,.36);
    obj('t',0x874122,x,top+.47,outer,.2,.4,.2);
  }

  // Checkpoint. The slim iron leaves move as two draw calls.
  const pivots=[];
  for(let s of [-1,1]){
    let p=group(scene,7*s,0,gateZ);pivots.push(p);
    let rails=[];
    for(let j=0;j<=36;j++){
      let x=-s*j*7/36;
      rails.push([x,1.18,0,j%9?.039:.09,2.3,.069]);
    }
    for(let y of [.13,.35,1.86,2.21]) rails.push([-s*3.5,y,0,7.08,.076,.098]);
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:metal,metalness:.45,roughness:.52}),rails.length);
    rails.forEach(([x,y,z,w,h,d],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)));
    mesh.castShadow=mesh.receiveShadow=true;p.add(mesh);
    let x=s*7.38;
    box(brick,x,1.34,gateZ,.76,2.68,.78);
    for(let y of [.15,2.56,2.7])box(0xd86751,x,y,gateZ,.9,.13,.92);
    ball(0xba5446,x,2.75,gateZ,.47,.35,.47);shadow(x,gateZ,3,3);
    box(0xf4b690,s*71.5,.68,gateZ,127.8,1.36,.34);
    box(0xc67655,s*71.5,1.38,gateZ,127.8,.09,.43);
    obstacle(71*s,gateZ,128,.86);
    for(let j=8;j<=132;j+=4){
      box(ivory,s*j,.84,gateZ,.5,1.68,.52);box(trim,s*j,1.68,gateZ,.58,.08,.56);
      for(let y of [1.52,2.08])box(metal,s*(j+2),y,gateZ,4,.055,.05);
      for(let k=1;k<16;k++)box(metal,s*(j+k*.25),1.81,gateZ,.035,.78,.035);
    }
  }
  function roof(x,y,z,w,d,h){
    const tiles=texture(512,256,c=>{
      for(let j=0;j<20;j++)for(let i=0;i<24;i++){
        c.fillStyle='hsl('+(12+rng()*6)+',48%,'+(40+rng()*12)+'%)';
        c.fillRect(i*22,j*13,22,13);
        c.fillStyle='#742d1d';c.fillRect(i*22,j*13,22,1);
        c.fillStyle='#f4926c';c.fillRect(i*22,j*13+1,2,12);
      }
    });
    const g=new T.ConeGeometry(1,h,4,1,false,Math.PI*.25);
    g.scale(w/Math.SQRT2,1,d/Math.SQRT2);
    let m=surface(g,new T.MeshLambertMaterial({map:tiles}),x,y+h/2,z);
    m.castShadow=true;box(0x783c30,x,y,z,w,.12,d);
  }
  const booth=-10.65;
  obstacle(booth,gateZ,4.35,3.6);shadow(booth,gateZ,9,7);
  box(ochre,booth,1.67,gateZ,4.35,3.34,3.6);
  box(plinth,booth,.17,gateZ,4.4,.34,3.66);
  roof(booth,3.34,gateZ,5.4,4.65,1.26);
  for(let s of [-1,1]){
    box(0x405352,booth,1.92,gateZ+1.82*s,3.22,1.54,.06);
    box(ivory,booth,1.1,gateZ+1.91*s,3.51,.1,.34);
    box(0x344c50,booth+2.18*s,1.92,gateZ,.06,1.54,2.29);
    for(let j=0;j<=8;j++){
      box(metal,booth+(.4*j-1.6),1.92,gateZ+1.87*s,j%4?.025:.075,1.54,.04);
      box(metal,booth+2.23*s,1.92,gateZ+.285*j-1.14,.04,1.54,j%4?.025:.075);
    }
    for(let y of [1.21,1.73,2.3,2.66]){
      box(metal,booth,y,gateZ+1.865*s,3.3,.04,.05);
      box(metal,booth+2.23*s,y,gateZ,.05,.04,2.3);
    }
  }
  sign('SECURITY',booth,2.99,gateZ+1.84,2.1,.42,'#122f45');

  // Main block. Ground-floor arcade connects the forecourt to the open rear.
  const windowTex=texture(256,224,c=>{
    let g=c.createLinearGradient(0,0,0,224);
    g.addColorStop(0,'#1e2b36');g.addColorStop(.5,'#527080');g.addColorStop(1,'#243635');
    c.fillStyle=g;c.fillRect(0,0,256,224);
    for(let i=0;i<280;i++){
      c.fillStyle=i%2?'#0c241813':'#d9e3cb0d';c.beginPath();c.arc(rng()*256,155+rng()*83,18*rng(),0,PI*2);c.fill();
    }
    for(let x=0;x<256;x+=16){c.fillStyle='#192832';c.fillRect(x,0,x%64?2:6,224)}
    for(let y=0;y<224;y+=16){c.fillStyle='#172826';c.fillRect(0,y,256,y%112?2:6)}
    c.strokeStyle='#243332';c.lineWidth=16;c.strokeRect(0,0,256,224);
  });
  const panels=[];
  function windowAt(x,y,z,ry){
    panels.push(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));
    box(0xe4cfac,x,y-.95,z,2.25,.125,.31,null,0,ry);
    const glint=z+.035*Math.cos(ry)
    for(let u of [-.95,-.48,0,.48,.95])box(0x263538,x+u,y,glint,.045,1.83,.06)
    for(let v of [-.86,0,.86])box(0x263538,x,y+v,glint,1.97,.054,.06)
  }
  for(let s of [-1,1]){
    // Column bays framing a genuinely walkable three-door hall.
    let edge=s<0?64.5:39.55, width=edge-22, cx=s*(edge+22)/2;
    box(ivory,cx,7.79,-3.18,width,15.58,17.96);obstacle(cx,-3.18,width,17.96)
    for(let side of [-1,1]){
      let z=side===1?5.8:-12.16
      for(let k=0;k<4;k++){
        let y=k*3.9
        let gap=k?0:3.33;box(trim,s*(edge+gap)/2,y+.15,z,edge-gap,.32,.23);box(white,s*edge/2,y+3.78,z,edge,.24,.43)
        let m=Math.round(edge/3.56)
        for(let i=0;i<m;i++){
          const u=(i+.5)*edge/m
          if(k===0&&u<4)continue
          windowAt(u*s,y+1.99,z+side*.08,side<0?PI:0)
          box(trim,s*i*edge/m,y+1.9,z,.21,3.8,.26)
        }
      }
      box(ivory,s*(edge+3.36)/2,1.94,z-side*.15,edge-3.36,3.88,.27)
      box(ivory,s*edge/2,9.81,z-side*.16,edge,11.84,.28)
      box(brick,s*edge/2,15.74,z,edge,.29,.66)
      obstacle(s*(22+3.35)/2,z,22-3.35,.22)
    }
    box(ivory,s*11,15.78,-3.18,22,.24,18.18)
    // Main portico columns, granite boots and two tiled pavilions.
    for(let x of [5.4,10.4,14,17.5])for(let z of [6.1,12.36]){
      obstacle(x*s,z,.6,.6);
      box(chalk,x*s,3.8,z,.56,7.6,.56);
      box(granite,x*s,1.53,z,.61,3.06,.61);
      for(let y of [.12,3.1])box(slate,x*s,y,z,.66,.2,.66);
      shadow(x*s,z,2.35,2.35);
    }
    roof(s*12.18,3.19,9.52,4.76,4.81,1.3);
    for(let q of [-1,1])for(let j of [-1,1]){
      const x=s*12.18+q*1.94,z=9.52+1.94*j;
      box(slate,x,1.58,z,.21,3.16,.21);obstacle(x,z,.21,.21)
    }
    box(brick,s*10.4,9.46,9.86,14.4,.38,.35);
    box(trim,s*10.4,9.73,9.86,14.54,.14,.46);
    for(let k=0;k<4;k++)box(brick,s*(3.46+k*4.64),8.65,9.86,.52,1.63,.35);
    // Deep tinted glazing behind the pillars
    box(slate,s*9.7,3.14,5.24,13.3,5.6,.31);
    for(let j=0;j<8;j++){
      let x=s*(3.9+j*1.65);
      box(0x314d51,x,1.59,5.42,1.56,2.77,.08);
      box(0x496975,x,5.06,5.42,1.56,1.86,.08);
      box(0x91a3a2,x-.46*s,1.22,5.5,.04,.48,.05);
    }
    box(granite,s*9.7,3.47,5.48,13.35,.96,.44);
    // Two rows of small terracotta pots border the entrance.
    box(plinth,s*10.82,.15,12.98,13.3,.3,1.35);obstacle(s*10.82,12.98,13.3,1.35);
    for(let i=0;i<23;i++){
      const x=s*(4.42+i*.58),z=13.22;
      cyl(0xb75835,x,.52,z,.39,.45,.39);cyl(0xe67b56,x,.7,z,.45,.09,.45);
      for(let j=0;j<4;j++)obj('l',j%2?0x4e813b:0x68852c,x+rng()*.36-.18,.83+rng()*.26,z+rng()*.36-.18,.36+rng()*.17,.46,.39,null,rng(),rng());
      for(let j=0;j<2;j++)obj('l',i%3?0xffbe23:0xe66b43,x+.25*rng()-.12,1.12+rng()*.15,z+.16,.135,.12,.17);
    }
  }
  const windows=new T.InstancedMesh(new T.PlaneGeometry(1.95,1.79),new T.MeshBasicMaterial({map:windowTex}),panels.length);
  panels.forEach((m,i)=>windows.setMatrixAt(i,m));scene.add(windows);
  box(ivory,0,3.65,5.76,6.84,.48,.29)
  box(ivory,0,3.65,-12.16,6.84,.48,.29)
  // Centre roof sign, separate from the smaller Main Block transom
  cyl(metal,0,17.94,5.4,.082,5.16,.082)
  for(let j=0;j<3;j++)box([0xfc9134,white,0x169353][j],.92,20.17-j*.38,5.38,1.83,.38,.044)
  ball(0x142f70,.94,19.79,5.416,.31,.31,.048)
  for(let x of [-3.29,3.29])box(metal,x,16.09,5.92,.09,1.39,.09)
  box(0x243d65,0,16.36,6.25,7.58,.91,.29);
  letters('COLLEGE OF ENGINEERING',0,16.36,6.42,7.32,.68,'#ffffff');
  letters('R V R & J C',0,17.52,6.42,7.52,1.59,'#dd342c');
  box(chalk,0,7.64,9,36,.42,8);
  box(brick,0,7.8,13,36,.86,.27);
  box(chalk,0,8.29,13,36.16,.13,.38);
  letters('R.V.R. & J.C. COLLEGE OF ENGINEERING',0,7.795,13.15,21,.78,'#fff9ec');
  for(let j=-8;j<=8;j++)box(0xe1d6c6,j*2.1,7.24,9,.21,.4,7.83);
  for(let j=0;j<4;j++)box(0xe1d6c6,0,7.24,5.7+j*2.14,35.86,.4,.19);
  lobbyDetails(letters)
  // Near-flush step treads keep the through route accessible at ground level.
  for(let i=0;i<4;i++)box(i%2?0xbb765b:0xcd8c72,0,.052+i*.018,13.52-.36*i,8.35,.058,.36);
  shadow(0,8.5,53,14);shadow(0,3,14,27);
  return pivots;
}
