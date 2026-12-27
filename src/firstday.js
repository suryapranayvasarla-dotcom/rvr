// First Day: login memory, phone calls, NCC/NSS/staff, salute, daily tasks, fun
{
const css=document.createElement('style');css.textContent=`#call{position:fixed;z-index:8;left:50%;top:90px;transform:translateX(-50%);width:min(330px,92vw);padding:18px;border-radius:26px;background:#071a20f5;border:1px solid #cbfa8766;text-align:center;pointer-events:auto;max-height:70dvh;overflow:auto}#call[hidden]{display:none}#call h2{margin:4px 0;font-size:24px}#call p{line-height:1.45;margin:10px 0}#call button{margin:4px;padding:11px 16px;border:0;border-radius:22px;background:#24424a;color:#fff}#call .yes{background:#2f9e55}#call .no{background:#c9473f}#interact{bottom:23%!important}#tools{flex-wrap:wrap;justify-content:flex-end;max-width:min(640px,62vw)}#chase{position:fixed;z-index:6;top:96px;left:50%;transform:translateX(-50%);background:#b23a32;padding:9px 18px;border-radius:20px;font-weight:bold;white-space:nowrap}#chase[hidden]{display:none}.task{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #ffffff1c}`;document.head.append(css)
data.done??={};data.pid??=Math.random().toString(36).slice(2,10)
const track=(event,detail='')=>{if(location.protocol.startsWith('http'))fetch('/api/event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({player:data.pid,name:data.name,student:studentMode?demoID:'guest',day:data.day||1,event,detail}),keepalive:true}).catch(()=>{})}
const el=(tag,id,parent,html='')=>{let e=document.createElement(tag);e.id=id;e.innerHTML=html;parent.append(e);return e}
const tasks={gate:'Clear the security gate',staff:'Meet a staff member',friend:'Make a friend',ncc:'Salute the NCC cadets',nss:'Join the NSS volunteers',call:'Answer a phone call'}
function done(k){if(data.done[k])return;data.done[k]=1;track('mission',k);data.coins+=20;save();toast('Mission complete: '+tasks[k]+' · +₹20')}
// phone
const box2=el('div','call',document.body);box2.hidden=true
const phone=new T.Mesh(new T.BoxGeometry(.035,.15,.075),new T.MeshBasicMaterial({color:0x111111}))
let ringer=0,clock=0,audio
function beep(){try{audio??=new AudioContext();audio.resume();for(let t of[0,.25]){let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.value=.06;o.connect(g).connect(audio.destination);o.start(audio.currentTime+t);o.stop(audio.currentTime+t+.18)}navigator.vibrate?.([200,100,200])}catch{}}
const calls={
 Amma:['Did you reach college safely?',[['Yes, I am inside','Good. Eat something and make friends.'],['Just arriving','Show your ID at the gate, then call me.']]],
 Ravi:['Macha, where are you? Come to the canteen.',[['Coming now','Super. I will save you a seat.'],['After class','Fine. Find the NCC cadets on the way.']]],
 'NSS Coordinator':['We have a tree plantation drive today. Will you join?',[['Count me in','Great. Meet our volunteer on the college road.'],['Tell me more','Community service, camps and drives. Talk to our volunteer.']]]}
function buttons(list){for(let [label,fn,cls]of list){let b=el('button','',box2);b.textContent=label;b.className=cls||'';b.onclick=fn}}
function show(who,text,list){box2.hidden=false;box2.innerHTML='<small></small><h2></h2><p></p>';box2.children[1].textContent=who;box2.children[2].textContent=text;buttons(list)}
function say(t){try{speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(t))}catch{}}
function end(){clearInterval(ringer);clearInterval(clock);box2.hidden=true;phone.removeFromParent();if(gesture==='call')pose=0;try{speechSynthesis.cancel()}catch{}}
function ring(who,outgoing){end();if(!outgoing){beep();ringer=setInterval(beep,1800);show(who,'Incoming call…',[['Accept',()=>answer(who),'yes'],['Decline',end,'no']])}else{show(who,'Calling…',[['Cancel',end,'no']]);ringer=setTimeout(()=>answer(who),1600)}}
function answer(who){clearInterval(ringer);done('call');mark('call');gesture='call';pose=1e6;phone.position.set(-.15,1.57,.07);hero.root.add(phone)
 let [line,replies]=calls[who],s=0;show(who,line,replies.map(([r,a])=>[r,()=>{box2.children[2].textContent=a;say(a);box2.querySelectorAll('button:not(.no)').forEach(b=>b.remove())}]).concat([['End call',end,'no']]));say(line)
 clock=setInterval(()=>{s++;box2.children[0].textContent='On call · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},1000)}
const contacts=()=>panel('Phone','<p>Choose who to call.</p>',Object.keys(calls).map(n=>[n,()=>{hide();ring(n,true)}]))
// campus people
function member(name,x,dz,role,i,line,task){let p=addNPC(name,x,gateZ-dz,x,gateZ-dz,role,i);p.task=task;p.onUse=()=>panel(name,'<p>“'+line+'”</p>',task==='ncc'?[['Salute',()=>{hide();salute()}]]:[[task==='nss'?'Join NSS':task==='friend'?'Be friends':'Good morning',()=>{done(task);hide()}]]);return p}
const crew=[member('NCC Cadet Kiran',3.4,9,'ncc',0,'Cadets stand for discipline. Greet us properly.','ncc'),member('NCC Cadet Divya',4.6,9,'ncc',1,'Jai Hind, fresher!','ncc'),member('NSS Volunteer Sneha',-3.5,14,'student',5,'Not me but you. Join our service drive?','nss'),member('Prof. Lakshmi',3,18,'faculty',3,'Welcome to your first day. Attend orientation.','staff'),member('Ravi',-2.8,7,'student',2,'First day too? Stick with me.','friend')]
function salute(){if(gesture==='call')return;gesture='salute';pose=1.8;if(crew.some(p=>p.task==='ncc'&&D(p)<4.5)){done('ncc');mark('salute');setTimeout(()=>toast('Cadets return your salute. Jai Hind!'),900)}}
// dashboard
const pool={bunk:'Bunk the class',hod:'Escape the HOD chase',sleep:'Sleep on the last bench',gather:'Gather your gang of friends',fight:'Section showdown: CSE A vs CSE B',lab:'Finish a lab experiment',mingle:'Make new friends around campus',fest:'Dance at the college fest',call:'Answer a phone call',treat:'Canteen treat with Ravi',class:'Attend a class',proxy:'Give proxy attendance',salute:'Salute the NCC cadets'}
const plans=[['bunk','call'],['hod','salute'],['sleep','proxy'],['gather','fight'],['lab','class'],['mingle','treat'],['fest','call']]
data.day??=1;data.today??={};data.att??=80
const plan=()=>plans[(data.day-1)%7]
function mark(k){if(menuOn)queued=2.5;if(!plan().includes(k)||data.today[k])return;data.today[k]=1;track('task',k);data.coins+=25;save();toast('Day task done: '+pool[k]+' · +₹25')}
function dashboard(){const n=plan().filter(k=>data.today[k]).length,row=(t,d)=>'<div class="task"><span>'+t+'</span><b>'+(d?'Done':'To do')+'</b></div>'
 panel('Day '+data.day+' · '+data.name,'<p>'+n+' of 2 tasks · ₹'+data.coins+' · Attendance '+data.att+'%'+(data.att<75?' (shortage!)':'')+'</p><progress max="2" value="'+n+'" style="width:100%"></progress>'+plan().map(k=>row(pool[k],data.today[k])).join('')+'<h3>Campus missions</h3>'+Object.keys(tasks).map(k=>row(tasks[k],data.done[k])).join(''),[['Continue',hide],['Fun activities',fun],...(n===2?[['Start next day',()=>{data.day++;data.today={};save();dashboard()}]]:[]),['Phone',contacts],['Bag',bag],['Map',showMap],['Edit avatar',profile]])}
// fun activities
let menuOn=false,queued=0,offered=0
const banner=el('div','chase',document.body);banner.hidden=true
const hod=addNPC('HOD',0,gateZ-30,0,gateZ-30,'faculty',4);hod.a.root.visible=false;people.splice(people.indexOf(hod),1)
let chase=0,game=null
function escape(why){if(wing!==null)leaveWing();if(!passed)return toast('Enter the college first');if(room)return toast('Step outside to run');hide();chase=20;hod.x=X-Math.sin(yaw)*7;hod.z=Z+Math.cos(yaw)*7;if(!valid(hod.x,hod.z)){hod.x=X+5;hod.z=Z}toast(why+' Run! Hold Shift or tap Run.')}
function endChase(won){chase=0;banner.hidden=true;hod.a.root.visible=false
 if(won){mark('hod');toast('You escaped the HOD!')}else panel('Caught by the HOD','<p>“Which class are you supposed to be in?”</p>',[['Sorry, sir',hide],['Try to run again',()=>escape('Off you go!')]])}
function quiz(){panel('Class in session','<p>Lecturer: “What is 101 in binary as a decimal number?”</p>',[['5',()=>{hide();mark('class');data.att=Math.min(100,data.att+3);save()}],['3',()=>toast('Think again')],['101',()=>toast('That is the binary form')]])}
function sleep(){let z=0,looking=false,flip=2,asleep=false,caught=0
 panel('Last bench','<p id="teacher"></p><progress id="zz" max="6" value="0" style="width:100%"></progress>',[['Close eyes',()=>{asleep=!asleep}],['Sit up and leave',hide]])
 gesture='sit';pose=1e6
 game=dt=>{if((flip-=dt)<0){looking=!looking;flip=1.2+Math.random()*2}
  $('teacher').textContent=(looking?'Sir is looking at you!':'Sir is writing on the board.')+(asleep?' Zzz…':' You are awake.')
  $('actions').firstChild.textContent=asleep?'Wake up':'Close eyes'
  if(asleep&&!looking)z+=dt;caught=asleep&&looking?caught+dt:0;$('zz').value=z
  if(z>=6){game=null;hide();mark('sleep');toast('Best nap of the semester')}else if(caught>.8){game=null;hide();pose=0;escape('Sir caught you sleeping.')}}}
function proxy(){let roll=20,wait=1
 panel('Attendance','<p>Ravi is roll number 27. Answer only for him.</p><h2 id="roll"></h2>',[['Present, sir!',()=>{if(roll===27){game=null;hide();mark('proxy');toast('Proxy accepted')}else{game=null;escape('Wrong roll number.')}}]])
 $('roll').textContent='Roll 20';game=dt=>{if((wait-=dt)<0){wait=1.3;roll=roll>=30?20:roll+1;$('roll').textContent='Roll '+roll}}}
const treat=()=>panel('Canteen','<p>Ravi: “Macha, today is your treat.”</p>',[['Pay ₹30',()=>{if(data.coins<30)return toast('Not enough demo credits');data.coins-=30;save();hide();gesture='eat';pose=2;mark('treat')}],['Make Ravi pay',()=>{hide();toast('Ravi: “No chance!”')}]])
// story games
let gang=0,met=0
function gather(){const who=['Ravi','Imran','Joseph'];if(gang>=3){mark('gather');return toast('Your gang is ready')}
 panel('Gather the gang','<p>'+who[gang]+': “What is the plan, macha?”</p>',[['Join us',()=>{gang++;gather()}]])}
function tug(){if(gang<3&&!data.today.gather)return gather()
 let p=50;panel('Section showdown','<p>A tug of war against CSE B. Tap fast to pull.</p><progress id="rope" max="100" value="50" style="width:100%"></progress>',[['PULL!',()=>p+=6]])
 game=dt=>{p-=dt*17;$('rope').value=p;if(p>=100){game=null;hide();mark('fight');toast('Your section wins!')}else if(p<=0){game=null;hide();toast('CSE B wins. Try again.')}}}
function mingle(){const who=[['Ananya','I am from ECE. Coming to the fest?'],['Farhan','We need one more for cricket.'],['Keerthi','Can you share the DSP notes?']]
 const [n,l]=who[met%3];panel('Meet '+n,'<p>“'+l+'”</p>',[['Sure, happy to',()=>{if(++met>=3){mark('mingle');hide();toast('Three new friends')}else mingle()}],['Maybe later',hide]])}
function dance(){let seq=0,hit=0;const m=['Left','Right','Jump','Spin']
 const step=()=>{let w=m[Math.random()*4|0];panel('Fest night','<h2>'+w+'!</h2><p>'+hit+' of 6 moves</p>',m.map(k=>[k,()=>{if(k===w){hit++;gesture='wave';pose=1}if(hit>=6){hide();mark('fest');toast('The crowd loves you')}else step()}]))};step()}
function selfie(){hide();renderer.render(scene,cam);const u=renderer.domElement.toDataURL('image/jpeg',.9);panel('Campus selfie','<img style="width:100%" src="'+u+'">',[['Save photo',()=>{let a=document.createElement('a');a.href=u;a.download='campusverse.jpg';a.click()}]])}
// academic block: 4 floors x 10 walk-in rooms
const OX=600,floors=[],names=[['CSE-A Class','CSE-B Class','ECE Class','Seminar Hall','Staff Room','Physics Lab','Chemistry Lab','Library Annex','Office','Exam Cell'],['AI Class','IT Class','EEE Class','Mech Class','HOD Cabin','Programming Lab','Networks Lab','Faculty Room','Project Lab','Store'],['III CSE-A','III CSE-B','III ECE','Civil Class','Faculty Lounge','Electronics Lab','IoT Lab','Data Science Lab','Placement Cell','NSS Room'],['IV CSE','IV ECE','IV Mech','Tutorial Room','Dean Cabin','VLSI Lab','Robotics Lab','Language Lab','NCC Room','Music Room']]
let wing=null,walls=[],back
function build(n){const g=group(scene,OX,0,0),w=[],spots=[],folk=[];const person=(x,z,face,i,pose,role)=>{const a=createAvatar({style:i,role,color:palette[i%6],female:i%2===1});g.add(a.root);a.root.position.set(x,.02,z);a.root.rotation.y=face;a.update(.1,0,i,pose);folk.push({a,i,pose})};const b=(c,x,y,z,a,h,d)=>box(c,x,y,z,a,h,d,g),wall=(x,z,a,d)=>{b(0xe9dcc0,x,.7,z,a,1.4,d);b(0x8c3f35,x,1.43,z,a,.07,d+.02);w.push([OX+x,z,a/2+.28,d/2+.28])}
 b(0xb9a58a,0,-.06,0,50,.1,18.4);b(0x7d8f8a,0,.001,0,50,.02,4)
 wall(-25,0,.2,18);wall(25,0,.2,18)
 names[n].forEach((name,i)=>{const s=i<5?-1:1,x=-20+10*(i%5),z=s*5.5,lab=/Lab/.test(name),staff=/Staff|Faculty|Cabin|Office|Cell/.test(name)
  wall(x,s*9,10,.2);wall(x-5,z,.2,7);wall(x-2.95,s*2,4.1,.2);wall(x+2.95,s*2,4.1,.2)
  for(const e of[-1,1]){b(0x6b3f27,x+e*.95,1.05,s*2,.12,2.1,.26);b(0x3f6f8c,x+e*3.7,1.05,s*8.84,1.3,.9,.06);b(0xf3ecd8,x+e*3.7,1.05,s*8.8,.05,.9,.05);b(0xa9573c,x+e*4.4,.25,s*8.3,.4,.5,.4);ball(0x3f7d45,x+e*4.4,.78,s*8.3,.7,.7,.7,g)}
  for(let k=-4;k<=4;k++)b(0x9d8a70,x+k*1.1,-.004,z,.025,.02,7)
  b(0x8a5a33,x+2.9,.45,s*7.8,1.5,.9,.7);b(0xc9473f,x+2.6,.96,s*7.8,.4,.1,.3);ball(0x3b82a8,x+3.3,1.05,s*7.8,.28,.28,.28,g)
  for(let k=0;k<5;k++)b(0xf7f4e4,x-1.6+k*.7,1.25+(k%2)*.18,s*8.77,.5,.04,.01)
  person(x-1.2,s*8,s>0?PI:0,i,'',staff?'faculty':lab?'faculty':'faculty')
  for(const[c,r]of(staff?[[1,0]]:[[-1,0],[1,1],[0,0]]))person(x+c*2.7,s*(3.9+r*1.5-.5),s>0?0:PI,(i+c+r+6)%6,'sit','student')
  b(0x173f36,x,1.25,s*8.82,4.6,1.1,.08);sign(name,OX+x,2.1,s*2,2.3,.42,'#103c50','#fffbeb',s>0?PI:0);g.attach(scene.children.at(-1))
  for(let r=0;r<(staff?1:3);r++)for(let c=-1;c<=1;c++){const dx=x+c*2.7,dz=s*(3.9+r*1.5);b(lab?0x6d8394:0xa9713c,dx,.74,dz,1.6,.08,.65);for(let l of[-.7,.7])b(0x34424c,dx+l,.36,dz,.07,.72,.55);b(0x2c5d86,dx,.45,dz-s*.55,.55,.08,.45);b(0x2c5d86,dx,.75,dz-s*.77,.55,.55,.07);if(lab){b(0x17232b,dx,1.03,dz,.65,.45,.07);b(0x79d9c0,dx,1.03,dz-s*.045,.55,.35,.01)}else if(staff){b(0xf3ecd8,dx,.81,dz,.4,.06,.3)}}
  spots.push({x:OX+x,z:s*3.1,kind:'hotspot',name:name,onUse:()=>lab?panel(name,'<p>Record the reading: 12 V across 4 Ω. Current?</p>',[['3 A',()=>{hide();mark('lab')}],['48 A',()=>toast('Check Ohm’s law')]]):staff?panel(name,'<p>“Yes? Knock before you come in.”</p>',[['Good morning',hide]]):panel(name,'<p>Class is about to start.</p>',[['Attend class',quiz],['Sleep on last bench',sleep],['Bunk',()=>{leaveWing();mark('bunk');data.att=Math.max(0,data.att-4);save();escape('You slipped out.')}]])})})
 for(const x of[-15,5]){b(0x8a5a33,x,.42,-1.65,1.8,.1,.4);for(const e of[-.8,.8])b(0x34424c,x+e,.2,-1.65,.08,.4,.35)}
 b(0xd9e6ea,22,.6,1.6,.6,1.2,.5);ball(0x64b5d9,22,1.42,1.6,.45,.5,.45,g);b(0x2f6b4f,-10,.35,1.7,.45,.7,.45)
 return{g,w,spots,folk}}
function goFloor(n){floors[n]??=build(n);floors.forEach((f,i)=>f&&(f.g.visible=i===n));if(wing===null)back=[X,Z];wing=n;walls=floors[n].w;warp(OX-22,0);yaw=PI/2;hero.root.rotation.y=PI/2;hide()}
function leaveWing(){if(wing===null)return;floors[wing].g.visible=false;wing=null;warp(...back);hide()}
function floorMenu(){if(room)return toast('Go outside first');if(chase)return toast('Shake off the HOD first');panel('Academic block','<p>Four floors, ten rooms on each.</p>',[0,1,2,3].map(n=>[['Ground','First','Second','Third'][n]+' floor',()=>goFloor(n)]).concat(wing===null?[]:[['Exit to campus',leaveWing]]))}
const oldValid=valid;valid=(x,z)=>wing===null?oldValid(x,z):Math.abs(x-OX)<25&&Math.abs(z)<9&&!walls.some(([a,b,c,d])=>Math.abs(x-a)<c&&Math.abs(z-b)<d)
const oldFrame=frameState;frameState=dt=>{oldFrame(dt);if(wing===null)return
 const s=floors[wing].spots.find(q=>D(q)<2.2);near=s||null;$('pin').hidden=true;$('interact').hidden=!s;if(s)$('interact').textContent='Use '+s.name
 $('loc').textContent='Floor '+wing;$('step').textContent='ACADEMIC BLOCK';$('quest').textContent=s?s.name:'Walk into any room'}
for(let [label,fn]of[['Rooms',floorMenu]]){let b=el('button','',$('tools'));b.className='glass';b.textContent=label;b.onclick=fn}
function offer(){queued=0
 const list=[['Bunk the class','bunk',()=>{mark('bunk');data.att=Math.max(0,data.att-4);save();escape('The HOD saw you bunking.')}],['Escape the HOD','hod',()=>escape('The HOD spotted you.')],['Sleep on the last bench','sleep',sleep],['Give proxy attendance','proxy',proxy],['Gather your gang','gather',gather],['Section showdown','fight',tug],['Make new friends','mingle',mingle],['Canteen treat','treat',treat],['Dance at the fest','fest',dance],['Attend a class','class',quiz],['Take a selfie','selfie',selfie]]
 const todo=list.filter(q=>plan().includes(q[1])&&!data.today[q[1]])
 panel('Want some fun, '+data.name+'?','<p>'+(todo.length?'Next for day '+data.day+': '+todo[0][0]:'Pick anything you like.')+'</p>',[...todo,...list.filter(q=>!todo.includes(q))].map(([t,k,f])=>[(data.today[k]?'✓ ':'')+t,()=>{menuOn=true;hide();f()}]).concat([['No, not now',()=>{menuOn=false;hide()}]]))
 $('actions').style.cssText='display:flex;flex-wrap:wrap;gap:6px'}
function fun(){panel('Fun activities','<p>Pick your mischief.</p>',[['Attend class',quiz],['Bunk class',()=>{if(!passed)return toast('Enter the college first');mark('bunk');data.att=Math.max(0,data.att-4);save();escape('The HOD saw you bunking.')}],['Sleep on last bench',sleep],['Proxy attendance',proxy],['Canteen treat',treat],['Escape the HOD',()=>escape('The HOD spotted you.')],['Gather friends',gather],['Section showdown',tug],['Make new friends',mingle],['Fest dance',dance],['Selfie',selfie],['Academic block rooms',()=>floorMenu()]])}
for(let [label,fn]of[['Today',dashboard],['Phone',contacts],['Salute',salute],['Fun',fun]]){let b=el('button','',$('tools'));b.className='glass';b.textContent=label;b.onclick=fn}
$('profile').onclick=dashboard
addEventListener('keydown',e=>{if(!ready||!$('veil').hidden||e.repeat||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code==='KeyG')salute()})
// returning login on this device
const enterCampus=$('identity').onsubmit
$('identity').onsubmit=e=>{enterCampus(e);if(ready){data.login=1;save();track('login')}}
if(data.login){let b=document.createElement('button');b.type='button';b.className='cta';b.textContent='Continue as '+data.name;$('student').children[0].after(b);b.onclick=()=>{avatar();$('intro').hidden=true;$('hud').hidden=false;ready=true;keys={};previous=performance.now();track('return')}}
let last=performance.now(),t=0,next=30,turn=0
setInterval(()=>{let now=performance.now(),dt=Math.min(1,(now-last)/1000);last=now;if(!ready||document.hidden)return;t+=dt
 for(let p of crew){p.a.root.visible=!room&&D(p)<50;if(p.a.root.visible){p.a.root.rotation.y=Math.atan2(X-p.x,Z-p.z);p.a.update(dt,0,t+p.i,p.task==='ncc'&&gesture==='salute'&&D(p)<4.5?'salute':'')}}
 if(game){if($('veil').hidden||!$('panel').querySelector('#teacher,#roll')){game=null;pose=0}else game(dt)}
 if(chase>0){if(room){endChase(true)}else if($('veil').hidden){chase-=dt;let dx=X-hod.x,dz=Z-hod.z,d=Math.hypot(dx,dz),m=3.7*dt/(d||1);if(valid(hod.x+dx*m,hod.z))hod.x+=dx*m;if(valid(hod.x,hod.z+dz*m))hod.z+=dz*m
   hod.a.root.visible=true;hod.a.root.position.set(hod.x,.055,hod.z);hod.a.root.rotation.y=Math.atan2(dx,dz);hod.a.update(dt,3.7,t,'');banner.hidden=false;banner.textContent='HOD is '+Math.round(d)+' m behind · '+Math.ceil(chase)+' s'
   if(d<1.1)endChase(false);else if(chase<=0||d>25)endChase(true)}}
 if(passed&&wing===null&&!room&&!chase&&offered!==data.day&&Math.abs(X)<22&&Z<-9&&Z>-45&&box2.hidden&&$('veil').hidden){offered=data.day;offer()}
 if(queued&&$('veil').hidden&&!chase&&!game&&box2.hidden&&(queued-=dt)<=0)offer()
 for(let p of floors[wing]?.folk??[])if(Math.hypot(X-p.a.root.position.x,Z-p.a.root.position.z)<14)p.a.update(dt,0,t+p.i,p.pose)
 if(passed){done('gate');if(box2.hidden&&$('veil').hidden&&!chase&&(next-=dt)<=0){ring(Object.keys(calls)[turn++%3]);next=150}}
},33)
}
