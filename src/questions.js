import hearts from './data/heart_words.json'
import sounds from './data/phonics_reading.json'
import stories from './data/humanities_bible.json'
import {science} from './science'
import {sciencePractice} from './sciencePractice'
import {stories as problems} from './stories'
import math from './data/math_light.json'
export const mix=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
export function question(d,k,track='lab'){
 const phase=(d.labStep??k)%4
 if(track!=='words'){
  const type=track==='math'||phase===3?'math':'science'
  const run=d.run
  const tried=run?.asked||[]
  const concepts=run?.concepts||[]
  const due=Object.values(d.practice||{}).filter(e=>
   e.q.type===type && e.q.skill && e.due<=d.count && !tried.includes(e.q.title) && !concepts.includes(e.q.number)
  ).sort((a,b)=>a.due-b.due)[0]
  const cursor=d.cursor?.[type]||0
  const hasReviewSlot=type==='science'?phase===1:track==='math'?k%3===1:true
  const scheduled=!!due&&hasReviewSlot&&!run?.queue?.length
  let q=scheduled?due.q:null
  let nextCursor=cursor
  const poolSize=type==='science'?science.length:problems.length
  const fromDeck=position=>{
   if(type==='math')return problems[(position*7)%problems.length]
   const index=(position*11+3)%science.length
   const useScenario=(index+Math.floor(position/science.length))%2===0
   return (useScenario?sciencePractice:science)[index]
  }
  if(!q){
   for(let offset=0;offset<poolSize;offset++){
    const candidate=fromDeck(cursor+offset)
    if(tried.includes(candidate.title)||concepts.includes(candidate.number))continue
    q=candidate
    nextCursor=cursor+offset+1
    break
   }
   if(!q){
    q=fromDeck(cursor)
    nextCursor=cursor+1
   }
  }
  const build=type==='science'&&!q.scenario&&(phase!==2||scheduled)
  return {...q,build,scheduled,nextCursor,review:false,choices:mix(q.choices)}
 }
 const stage=(d.wordsStep??k)%4
 const type=['heart','heart','phonics','story'][stage]
 const scheduled=Object.values(d.practice||{}).filter(e=>e.q.type===type&&e.due<=d.count&&!d.run?.asked?.includes(e.q.title)).sort((a,b)=>a.due-b.due)[0]
 if(type!=='heart'&&scheduled){
  const q=scheduled.q
  return {...q,stage,review:false,choices:q.line?q.choices:mix(q.choices)}
 }
 const pick=a=>a[(d.offset+(d.stats[type]?.[1]||0)*({phonics:17,story:7,science:5,math:11}[type]||1))%a.length]
 if(type==='heart'){
 let w=Object.keys(d.due).find(w=>d.due[w]<=d.count&&!d.used.includes(w))
 let h=hearts.find(h=>h.word===w)||pick(hearts)
 if(d.used.includes(h.word))h=hearts.find(a=>!d.used.includes(a.word))||h
 const {word,heartPart:a,prefix,suffix,sentence,distractors}=h
 let options=({oul:'ool ul ow',ere:'are ear er',ey:'ay ee ea',a:'u o e',ve:'v vv fe',who:'hoo how woh',oo:'u ou o',ai:'e ay ae',as:'uz az is',ome:'um am ame',oe:'o u ou',ie:'e ei ee',ause:'ase uz aus'})[a]
 return {type,stage,word,title:stage?prefix+'___'+suffix:'Find the secret word',say:(stage?'Fill the missing letters in ':'Find ')+word+'. '+sentence,answer:stage?a:word,choices:mix(stage?[a,...options.split(' ')]:[word,...distractors]),hint:'Listen for '+word+'. Remember '+a.split('').join(', ')+'.',parts:[prefix,a,suffix]}
 }
 if(type==='phonics'){
 let [kind,w,a,opts]=pick(sounds)
 if(kind==='slice')return {type,stage,title:'Cut between the beats',say:'Tap between the two parts of '+w,cut:w,answer:a,choices:[],hint:w.slice(0,a)+' … '+w.slice(a)}
 if(kind==='plural')return {type,stage,title:'More than one '+a,say:'One '+a+'. Which word means more than one?',choices:mix([w,a+'s',a+'ies',a+'ez']),answer:w,hint:'Add e, s to '+a}
 return {type,stage,title:w.replace(a,'__'),say:'Finish the word '+w+'. '+w,answer:a,choices:mix(opts),hint:w+' uses '+a.split('').join(', ')}
 }
 let [title,answer,...rest]=pick({story:stories,math}[type])
 let line=rest[0]==='line'
 return {type,stage,title,answer,line,choices:line?Array.from({length:10},(_,i)=>String(i+1)):mix([answer,...rest]),say:title.replace('−',' minus ').replace('? =',' what equals '),hint:line?'Count from the left.':'Remember, '+answer+'.'}
}
