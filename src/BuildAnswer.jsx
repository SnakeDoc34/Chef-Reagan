import React,{useState} from 'react'
import {say} from './engine/AudioEngine'
import {pairs,pairCorrect} from './pairs'
import {mix} from './questions'
export default function BuildAnswer({q,voice,submit,locked}){
 const [tiles]=useState(()=>mix(pairs[q.number-1]))
 const [picked,setPicked]=useState([])
 const [reading,mark]=useState(null)
 const code='Pick the two ideas that answer the question.'
 const read=()=>say([code,...tiles.map(t=>t.text)],mark)
 function toggle(text){
  if(voice)say(text,mark)
  setPicked(old=>old.includes(text)?old.filter(x=>x!==text):old.length<2?[...old,text]:old)
 }
 React.useEffect(()=>{if(voice)read()},[])
 return <div className="build">
 <p>Pick two ideas · {picked.length} / 2</p>
 <button className="listen" onClick={read}>🔊 Hear ideas</button>
 <div className="pieces">{tiles.map(({text,icon})=><button key={text} aria-pressed={picked.includes(text)} disabled={picked.length===2&&!picked.includes(text)} className={reading===text?'readingNow':''} onClick={()=>toggle(text)}><span>{picked.includes(text)?'✓ ':''}{icon}</span>{text}</button>)}</div>
 <button className="gold" disabled={locked||picked.length!==2} onClick={()=>submit(pairCorrect(q.number,picked)?q.answer:false)}>Check my pair</button>
 <button className="hintBtn" disabled={locked} onClick={()=>submit(null)}>💡 Help me</button>
 </div>
}
