export const answerVoice={
 correct:'That’s right!',
 wrong:'Not quite. Let’s try it together.',
 help:'Let’s work it out together.',
}
import clipNames from '../clips.json'
const files=import.meta.glob('../narration/*.mp3',{eager:true,query:'?url',import:'default'})
const recordings=new Map(Object.entries(clipNames).map(([text,id])=>[text,files['../narration/'+id+'.mp3']]))
const dynamicRecordings=new Map()
export function registerDynamicClips(manifest){
 if(!manifest||typeof manifest!=='object')return
 for(const [text,url] of Object.entries(manifest)){
  if(typeof url==='string'&&url.startsWith('https://'))dynamicRecordings.set(text,url)
 }
}
export function hasAudioClip(text){
 return Boolean(recordings.get(text)||dynamicRecordings.get(text))
}
let player,epoch=0,cleanup
export function say(text,highlight){
 const generation=++epoch
 if(player){player.onended=player.onerror=null;player.pause()}
 cleanup?.()
 cleanup=highlight?()=>highlight(null):null
 const parts=Array.isArray(text)?text:[text]
 function read(index){
  if(epoch!==generation)return
  const t=parts[index]
  if(!t){cleanup?.();cleanup=null;return}
  highlight?.(t)
  let settled=false
  function next(){
   if(settled||epoch!==generation)return
   settled=true
   if(index+1<parts.length)setTimeout(()=>read(index+1),370);else read(index+1)
  }
  const url=recordings.get(t)||dynamicRecordings.get(t)
  if(!url||typeof Audio==='undefined'){next();return}
  try{
   player??=new Audio()
   player.src=url
   player.onended=next
   player.onerror=next
   player.play()?.catch(next)
  }catch{next()}
 }
 read(0)
}
let ctx
export function unlock(){
 try{ctx??=new AudioContext();ctx.resume()}catch{}
}
export function sound(kind){
 if(!ctx)return
 let notes=({bell:[880,1320,1760],harp:[392,494,587,784,988,1175,1568],oops:[300,210],chop:[110,85],ding:[1200,1600],spark:[660,880,1100]})[kind]||[520]
 notes.forEach((f,i)=>{
 let t=ctx.currentTime+i*.09,g=ctx.createGain(),o=ctx.createOscillator()
 if(['sizzle','whisk'].includes(kind)){
 let b=ctx.createBuffer(1,12000,ctx.sampleRate)
 b.getChannelData(0).forEach((_,j,a)=>a[j]=(Math.random()-.5)*(.5+.5*Math.sin(j/400)))
 o=ctx.createBufferSource();o.buffer=b
 }else o.frequency.value=f
 g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+(kind==='chop'?.08:.65))
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.7)
 })
}
