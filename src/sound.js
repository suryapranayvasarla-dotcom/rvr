// Original, synthesized movement and environmental effects. No audio assets.
let showerGain,ac,vol,noiseBuf,stepTime=0,nextBird=0
function toggleSound(){
 if(!window.AudioContext)return toast('Sound unavailable')
 if(!ac){
 ac=new AudioContext();vol=ac.createGain();vol.gain.value=0;vol.connect(ac.destination)
 noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1
 let breeze=ac.createBufferSource(),f=ac.createBiquadFilter(),amp=ac.createGain()
 breeze.buffer=noiseBuf;breeze.loop=true;f.frequency.value=590;amp.gain.value=.032;breeze.connect(f).connect(amp).connect(vol);breeze.start()
 showerGain=ac.createGain();showerGain.gain.value=0
 let rainFilter=ac.createBiquadFilter();rainFilter.type='bandpass';rainFilter.frequency.value=2250;rainFilter.Q.value=.42
 breeze.connect(rainFilter).connect(showerGain).connect(vol)
 }
 ac.resume();let on=vol.gain.value===0;vol.gain.value=on?.48:0;$('sound').textContent=on?'Mute':'Sound'
}
$('sound').onclick=toggleSound
function fx(sp){
 if(!ac||!vol.gain.value||document.hidden||!$('veil').hidden)return
 let now=ac.currentTime
 if(!air&&sp>.6&&now>=stepTime){
 let b=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain();b.buffer=noiseBuf;f.frequency.value=room?630:390;f.Q.value=1.6;a.gain.setValueAtTime(.42,now);a.gain.exponentialRampToValueAtTime(.001,now+.135);b.connect(f).connect(a).connect(vol);b.start(now,Math.random(),.15);stepTime=now+(sp>5?.24:.36)
 }
 if(!room&&now>nextBird){
 let o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(2550+Math.random()*800,now);o.frequency.exponentialRampToValueAtTime(4120,now+.085);o.frequency.linearRampToValueAtTime(2650,now+.17);a.gain.setValueAtTime(0,now);a.gain.linearRampToValueAtTime(.018,now+.05);a.gain.linearRampToValueAtTime(0,now+.17);o.connect(a).connect(vol);o.start();o.stop(now+.18);nextBird=now+3+Math.random()*8
 }
}
