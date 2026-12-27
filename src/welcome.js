let ready=false,studentMode=false,demoID='',sampleName='',still=0
const examples={'CV001':['2005-09-12','Upendra'],'CV002':['2006-01-16','Kavya Devi']}
function nicknameOk(name){name=name.trim().toLowerCase();return name.length>=2&&(!studentMode||sampleName.toLowerCase().split(' ').some(s=>name.includes(s)||s.includes(name)))}
function slide(i){
 still=(i+5)%5;let title=['Outer entrance','Security checkpoint','Main Block','Workshop lane','Cyber & Digital'][still]
 $('campusStill').src=photos[still];$('campusStill').alt='Approved concept · '+title
 $('photoNo').textContent='0'+(still+1)+' / 05';$('photoLabel').textContent=title
}
slide(0)
$('prevPhoto').onclick=()=>slide(still-1);$('nextPhoto').onclick=()=>slide(still+1)
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('msg').textContent='Fullscreen unavailable here. Try opening the file in your browser.'}}
$('example').onclick=()=>{$('reg').value='CV001';$('dob').value=examples.CV001[0];$('msg').textContent=''}
function identity(student){
 studentMode=student;$('msg').textContent='';$('identity').hidden=false;$('student').hidden=true
 $('who').textContent=student?'Demo ID · '+sampleName+' · Use part of this name in your nickname.':'Your visitor pass is ready. Choose the name other characters will see.'
 $('alias').value=student?sampleName:'Upendra';$('look').selectedIndex=data.style;$('outfit').selectedIndex=data.c
}
$('guest').onclick=()=>identity(false)
$('back').onclick=()=>{$('identity').hidden=true;$('student').hidden=false;$('msg').textContent=''}
$('student').onsubmit=e=>{e.preventDefault();let id=$('reg').value.trim().toUpperCase(),row=examples[id]
 if(!row||row[0]!==$('dob').value){$('msg').textContent='Demo ID and date do not match. Tap Fill demo ID or enter as a guest.';return}
 demoID=id;sampleName=row[1];identity(true)
}
$('identity').onsubmit=e=>{e.preventDefault();let n=$('alias').value.trim()
 if(!nicknameOk(n)){$('msg').textContent=studentMode?'Include part of '+sampleName+' in your nickname.':'Enter at least two characters.';return}
 data.name=n;data.style=$('look').selectedIndex;data.female=!!(data.style%2);data.c=$('outfit').selectedIndex;save();avatar()
 $('student').reset();$('intro').hidden=true;$('hud').hidden=false;ready=true;keys={};previous=performance.now()
}

