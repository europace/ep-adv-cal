let context, popBuffer, loading;

export function prepareSnackSound(){
 try{
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext)return Promise.resolve();
  context ||= new AudioContext();
  if(context.state==='suspended')context.resume().catch(()=>{});
  loading ||= fetch('assets/audio/sweet-pop.mp3').then(response=>{if(!response.ok)throw new Error('Sound unavailable');return response.arrayBuffer()}).then(data=>context.decodeAudioData(data)).then(buffer=>{popBuffer=buffer}).catch(()=>{});
  return loading;
 }catch{return Promise.resolve()}
}

export function playSnackTransition(count){
 if(!context || context.state!=='running')return;
 try{
  const start=context.currentTime;
  const noise=context.createBuffer(1,Math.ceil(context.sampleRate*.65),context.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  for(let i=0;i<count;i++){
   const time=start+i*.1;
   const rumble=context.createBufferSource(),filter=context.createBiquadFilter(),rumbleGain=context.createGain();
   rumble.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(240,time);
   rumbleGain.gain.setValueAtTime(.0001,time);rumbleGain.gain.exponentialRampToValueAtTime(.1,time+.04);rumbleGain.gain.exponentialRampToValueAtTime(.0001,time+.65);
   rumble.connect(filter);filter.connect(rumbleGain);rumbleGain.connect(context.destination);rumble.start(time);rumble.stop(time+.65);
   const popGain=context.createGain(),popTime=time+.65;
   if(popBuffer){
    const pop=context.createBufferSource();pop.buffer=popBuffer;popGain.gain.setValueAtTime(.3,popTime);
    pop.connect(popGain);popGain.connect(context.destination);pop.start(popTime,0,1);
   }else{
    const pop=context.createOscillator();pop.type='sine';pop.frequency.setValueAtTime(650,popTime);pop.frequency.exponentialRampToValueAtTime(120,popTime+.08);
    popGain.gain.setValueAtTime(.0001,popTime);popGain.gain.exponentialRampToValueAtTime(.3,popTime+.003);popGain.gain.exponentialRampToValueAtTime(.0001,popTime+.11);
    pop.connect(popGain);popGain.connect(context.destination);pop.start(popTime);pop.stop(popTime+.11);
   }
  }
 }catch{}
}
