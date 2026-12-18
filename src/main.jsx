import './report.js'
import React,{useEffect,useState,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {create} from 'zustand'
import {persist} from 'zustand/middleware'
import gsap from 'gsap'
import '@fontsource/fredoka/latin-600.css'
import '@fontsource/lilita-one/latin-400.css'
import './style.css'
import HumanitiesMastery from './HumanitiesMastery'
import WeeklyPlanModal from './WeeklyPlanModal'
import {science} from './science'
import BuildAnswer from './BuildAnswer'
import {pairs} from './pairs'
import {Lab,Counters} from './Lab'
import {answerVoice,sound,say,unlock} from './engine/AudioEngine'
import {coach} from './coach'
import {gradeOrder,newOrder,nextRetry,readyForDecoration,requiredCorrect} from './order'
import {historyQuestion,recordHistory} from './history'
import Studio from './minigames/FrostingStudio'
import Arcade from './minigames/Arcade'
const Kitchen=lazy(()=>import('./engine/KitchenScene'))
const useSave=create(persist(()=>({tickets:0,checks:0,offset:Math.floor(Math.random()*20),stars:0,gems:0,count:0,stats:{},due:{},stickers:[],owned:[],items:[],used:[],voice:true}),{name:'starlight-v1'}))
const save=useSave.setState
async function updateMastery(change){
 const apply=async()=>{
  await useSave.persist.rehydrate()
  const patch=change(useSave.getState())
  if(patch) save(patch)
  return patch
 }
 return navigator.locks?.request?navigator.locks.request('starlight-mastery',apply):apply()
}
if(useSave.getState().run && !useSave.getState().run.historyMode && !useSave.getState().run.deliverBy)save({pausedMixedOrder:useSave.getState().run,run:null})
const guests=['🐻','👸','🦦','🧑‍🚀'],names=['Maple','Princess Rose','Pip','Captain Nova'],foods=['🥞','🧁','🥤','🏰'],recipes=['Starlight Pancakes','Royal Cupcake','Berry Smoothie','Gingerbread Castle'],games=['','🥞 Pancake Flip','🍌 Smoothie Blitz','🫖 Royal Tray'],shop=['🌸 Rose walls','🏮 Big lanterns','🌷 Flower cloth','👑 Royal hat','🐰 Bunny helper','🦦 Otter helper']
class Safe extends React.Component{state={bad:false};static getDerivedStateFromError(){return {bad:true}}render(){return this.state.bad?null:this.props.children}}
function App(){
 const began=React.useRef(0)
 let d=useSave(),[page,set]=useState('home'),[q,Q]=useState({}),[k,K]=useState(0),[ok,O]=useState(false),[game,G]=useState(0),[art,A]=useState(''),[earn,E]=useState(0)
 let round=d.count-(d.started||0),id=round%4,n=round%3,mode=page==='quiz'?q.type:page,home=page==='home'
 function talk(s){say(d.voice?s:undefined)}
 function go(p){say();set(p);if(p==='order')talk('Hello Chef Reagan! Could I have a '+recipes[id]+', please? Get two right to decorate.')}
 const [locked,L]=useState(true),[tip,T]=useState(''),[prize,P]=useState(0)
 const run=d.run||newOrder
 const score=Math.min(run.score,requiredCorrect)
 const [feedback,setFeedback]=useState([])
 const [reveal,revealChoices]=useState(false)
 function restart(){
 if((d.run||n)&&!confirm('Start with the first guest again? Your prizes and progress will stay saved.'))return
 save({started:d.count,run:null,used:[]});say();set('order');talk('Welcome back, Chef Reagan. Let’s make Starlight Pancakes!')
 }
 function listen(){say(ok||tip?feedback:q.say)}
 const [speaking,highlight]=useState(null)
 function readOptions(){say(q.choices,highlight)}
 const [card,flip]=useState(0),[back,turn]=useState(false)
 const study=science[card]
 function flash(i){flip(i);turn(false);go('cards');talk(science[i].say)}


 useEffect(()=>{
 if(page!=='quiz')return
 L(true)
 const delay=ok?(d.voice?1400:0):tip?Math.min(6500,Math.max(3200,tip.length*55)):Math.min(3200,Math.max(1350,(q.say||'').length*41))
 const timer=setTimeout(()=>L(false),delay)
 return ()=>clearTimeout(timer)
 },[q,page,tip,ok,d.voice])
 useEffect(()=>{window.scrollTo(0,0)},[page,q,ok,tip,card])
 function order(){if(!d.run)save({used:[]});go('order')}
 function show(r){
  if(readyForDecoration(r)){
   save({run:{...r,deliverBy:r.deliverBy||Date.now()+30000}})
   go('plate');talk('Thirty seconds to decorate! I’ll serve it when the bell rings.');return
  }
  const a=r.current||nextRetry(r)||historyQuestion(useSave.getState())
  save({run:{...r,historyMode:true,current:a}})
  began.current=performance.now();revealChoices(!a.skill);Q(a);K(a.stage??r.index);O(false);T('');setFeedback([]);L(true);set('quiz');talk(a.say)
 }
 function next(){show(useSave.getState().run)}
 function answer(x){
  const d=useSave.getState(),run=d.run
  if(ok||locked||tip||!run?.current)return
  const good=x===q.answer,t=q.type,assisted=x===null
  const method=q.build?'Pair':'Choice'
  const group=q.history?(q.bible?"Bible":"Humanities"):q.type==='story'?(/Israel|Goliath|Solomon|Temple|Jesus|angels|wise men|Psalm|God|sheep/i.test(q.title)?'Bible':'Humanities'):({heart:'Heart Words',phonics:'Phonics',math:'Math',science:'Science'})[q.type]
  window.recordFamilyAnswer?.(q.number&&t==='science'?'Science · '+method+' · '+q.skill:q.skill?group+' · '+q.skill:group,q.word||q.cut||(q.type==='phonics'?q.say:q.title),good,assisted,!!q.review,performance.now()-began.current)

  const r=gradeOrder(run,q,good)
  const updates={run:r,checks:d.checks+Number(!!q.review&&good)}
  if(!q.review){
   updates.historyStep=(d.historyStep||0)+1;Object.assign(updates,recordHistory(d,q))
   const [correct,total]=d.stats[t]||[0,0]
   updates.stats={...d.stats,[t]:[correct+Number(good),total+1]}
   r.asked=[...(r.asked||[]),q.title]
   if(q.number)r.concepts=[...(r.concepts||[]),q.number]
   if(q.skill&&!q.scheduled)updates.cursor={...d.cursor,[t]:q.nextCursor??(d.cursor?.[t]||0)+1}
   if(run.track==='words')updates.wordsStep=(d.wordsStep??run.index)+1
   else if(run.track!=='math')updates.labStep=(d.labStep??run.index)+1
  }
  if(q.number&&!q.review){
   const [correct,total]=d.methods?.[method]||[0,0]
   updates.methods={...d.methods,[method]:[correct+Number(good),total+1]}
  }
  if(q.word){
   const due={...d.due}
   if(good)delete due[q.word];else due[q.word]=d.count+1
   updates.due=due
   if(!q.review)updates.used=[...d.used,q.word]
   if(good)updates.stickers=[...new Set([...d.stickers,q.word])]
  }else{
   const key=q.type+'|'+q.say
   const practice={...d.practice}
   if(!good)practice[key]={q,due:d.count+1,win:0}
   else if(practice[key]?.win===0)practice[key]={q,due:d.count+3,win:1}
   else delete practice[key]
   updates.practice=practice
  }
  save(updates)

  if(!good){
   const lesson=coach(q),words=[assisted?answerVoice.help:answerVoice.wrong,lesson]
   T(lesson);L(true);setFeedback(words)
   if(!d.voice)sound('oops')
   talk(words)
   gsap.fromTo('.puff',{scale:.4,opacity:1},{scale:2.3,opacity:0,duration:.8})
   return
  }
  const words=[answerVoice.correct]
  if(q.skill)words.push(q.hint)
  setFeedback(words);L(true);O(true)
  if(!d.voice)sound('ding')
  talk(words)
 }
 function finish(points){
 let stars=Math.max(1,points)
 save({stars:d.stars+stars,gems:d.gems+1});E(stars);go('reward');sound('harp')
 }
 function serve(url){
 A(url);sound('bell')
 go('served');talk('Thank you Chef Reagan! Delicious!')
 P(run.score+1);save({run:null,tickets:d.tickets+1,count:d.count+1,stars:d.stars+1+run.score,gems:d.gems+1})
 }
 function play(i){if(!d.tickets)return;save({tickets:d.tickets-1});G(i);go('arcade');talk(['','Tap when the dot is in the green.','Move your cup to catch fruit and cream. Avoid ducks and spoons.','Tap the high side to keep your tray level.'][i])}
 useEffect(()=>{gsap.fromTo('.panel',{y:16,opacity:0},{y:0,opacity:1,duration:.32})},[page,k])
 let canvas=React.useMemo(()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch{return false}},[])
 let old=(id+3)%4
 return <main className={home?'home':page==='plate'?'deliveryPage':page==='quiz'?'studying':page==='mastery'?'mastery-page':''} onPointerDown={unlock} onKeyDown={unlock}>
 {canvas&&!home&&page!=='mastery'&&<div className="scene"><Safe><Suspense fallback={null}><Kitchen mode={mode} items={d.items}/></Suspense></Safe></div>}
 {home&&<><div className="cover"/><div className="stars" aria-hidden="true">{Array.from({length:25},(_,i)=><i key={i} style={{top:(i*33%98)+'%',left:(i*17%99)+'%',animationDelay:i*.16+'s'}}>✦</i>)}</div></>}
 <header>{page!=='plate'&&<button aria-label={home?'Head chef report':'Home'} onClick={()=>go(home?'report':'home')}>{home?'📋 Report':'⌂ Home'}</button>}<div className="wallet">⭐ {d.stars}　💎 {d.gems}</div><button aria-label="Toggle narration" onClick={()=>{save({voice:!d.voice});say(d.voice?'':'Sound on')}}>{d.voice?'🔊':'🔇'}</button></header>
 {home?<section className="logo"><div className="chef">Chef Reagan’s</div><h1>Starlight<br/><em>Bistro</em></h1>
 <button className="gold start" onClick={order}>{d.run?'▶ Keep cooking':'▶ Start cooking'}</button>
 <button className="gold mastery-launch" onClick={()=>go('mastery')}>
 <strong>Humanities Mastery Exam</strong>
 <small>{d.humanitiesMastery?.active?'Resume exam · '+d.humanitiesMastery.active.answers.length+'/20':d.humanitiesMastery?.completed?.length?'View results or retake':'20 questions · Up to 500 XP'}</small>
 </button><WeeklyPlanModal voice={d.voice}/><div className="links">{['Test Kitchen','Boutique','My Book'].map((v,i)=><button key={i} onClick={()=>go(['test','shop','book'][i])}><span>{['🍳','🎁','📖'][i]}</span>{v}</button>)}</div>{(d.count>0||d.run)&&<button className="again" onClick={restart}>↻ Play again</button>}</section>:
 <>
 <aside>{d.items.includes(3)&&'👑'}{d.items.includes(4)&&'🐰'}{d.items.includes(5)&&'🦦'}</aside>
 <section className="panel">
 {page==='mastery'&&<HumanitiesMastery progress={d.humanitiesMastery} voice={d.voice} update={updateMastery}/>}
 {page==='cards'&&<><small>SCIENCE • {card+1} / 29</small><h2>{study.title}</h2>
 {back?<><Lab q={study}/><p className="explain">{study.lesson}</p><p>{study.action}</p></>:<><div className="mascot"/><p>Tell Bunny in your own words.</p></>}
 <button className="listen" onClick={()=>say(back?study.hint:study.say)}>🔊 Repeat</button>
 {!back?<button className="gold" onClick={()=>{turn(true);talk(study.hint)}}>Hear answer</button>:<button className="gold" onClick={()=>flash((card+1)%29)}>{card===28?'↻ Play again':'Next ➜'}</button>}
 <div className="jump">{science.map((c,i)=><button className={card===i?'active':''} key={i} onClick={()=>flash(i)}>{i+1}</button>)}</div></>}
 {page==='order'&&<><small>DINNER SERVICE　•　{n+1} / 3</small><div className="guest">{guests[id]}</div><h2>{names[id]}’s order</h2><div className="ticket">{foods[id]} {recipes[id]}</div><p>{'⛵ Humanities & Bible • History and stories'}</p><p>⭐ Get two right to decorate.</p><button className="gold" onClick={()=>show(run)}>{d.run?"Keep cooking!":"Let’s cook!"}　➜</button></>}
 {page==='quiz'&&<>
 <small>{foods[id]}　{q.review||q.scheduled?'Try it again':q.history?(q.bible?'Bible':'Humanities'):q.type==='science'?'Science':q.type==='math'?'Math story':['Spice rack','Heart mixer','Chopping board','Oven'][k%4]}　<span aria-label={score+' of '+requiredCorrect+' correct'}>{'★'.repeat(score)+'☆'.repeat(requiredCorrect-score)}</span></small>
 <div className="puff">💜💨</div>
 {tip?<div className="lesson"><h2>🐰 {feedback[0]}</h2><button className="listen" onClick={listen}>🔊 Repeat help</button><Lab q={q}/>
 <h3>{q.build?pairs[q.number-1].slice(0,2).map(t=>t.text).join(' + '):q.parts?<>{q.parts[0]}<mark>{q.parts[1]}</mark>{q.parts[2]}</>:q.cut?q.hint:q.type==='phonics'?q.title.replace('__',q.answer):q.answer}</h3>
 <p>{tip}</p><button className="gold" disabled={locked} onClick={next}>{locked?'Listen for help…':readyForDecoration(run)?'Decorate!':'Keep cooking'}</button></div>:<>
 <h2>{q.title}</h2>
 <button className="listen" onClick={listen}>🔊 {ok?'Hear feedback again':'Repeat question'}</button>
 {q.model&&!ok&&<Counters key={q.title} icon={q.icon}/>}
 {q.skill&&!reveal&&<div className="recall"><div className="mascot"/><p>{q.history?'Think first. Then pick your answer.' :q.type==='science'?'Think first. Tell Bunny if you like!':'What are we counting?'}</p><button className="gold" disabled={locked} onClick={()=>{revealChoices(true);if(d.voice&&!q.build)readOptions()}}>{q.build?'Build my answer':'Show choices'} ➜</button></div>}
 {q.build&&reveal&&!ok&&<BuildAnswer key={q.title} q={q} voice={d.voice} submit={answer} locked={locked}/>}
 {q.skill&&!q.build&&reveal&&!ok&&<button className="listen" onClick={readOptions}>🔊 Choices</button>}
 {q.skill&&ok&&<><Lab q={q}/><p className="explain">{q.hint}</p></>}
 {q.word&&!d.voice&&<p>{q.say}</p>}
 <fieldset hidden={q.build||!reveal||(ok&&!!q.skill)} disabled={locked||ok}>
 {q.cut?<div className="cut">{[...q.cut].map((l,i)=><React.Fragment key={i}>{i>0&&<button aria-label={'Slice after '+i} onClick={()=>answer(i)}>┊</button>}{l}</React.Fragment>)}</div>:
 <div className={q.line?'line':'answers'}>{q.choices.map(x=><div key={x} className={speaking===x?'speaking':''}><button aria-label={x} className={(ok&&x===q.answer?'selected ':'')+(q.word&&k===0?'jar':'')} onClick={()=>answer(x)}>{q.line?'🧁':x}</button>{['story','science','math'].includes(q.type)&&!q.line&&(q.history||isNaN(+x))&&<button aria-label={'Hear '+x} className="hear" onClick={()=>say(x,highlight)}>🔊</button>}</div>)}</div>}
 </fieldset>
 {!reveal||(q.build&&!ok)?null:ok?<button className="gold" disabled={locked} onClick={next}>{q.review?'💚 You remembered!': '⭐ Great work!'} {readyForDecoration(run)?'Decorate!':'Next'} ➜</button>:locked?<p>👂 Listen & think…</p>:<button className="hintBtn" onClick={()=>answer(null)}>💡 Help me</button>}
 </>}
 </>}
 {page==='plate'&&<Studio deadline={run.deliverBy} dish={id} recipe={recipes[id]} guest={names[id]} done={serve}/>}
 {page==='served'&&<><div className="guest">💗 {guests[old]} ⭐</div><h2>{n?'Delivered! Delicious!':'Dinner complete!'}</h2>{art&&<img src={art} alt="Your decorated treat"/>}<p>+{prize} ⭐　+1 💎　+1 🎟️</p>{n?<><button className="gold" onClick={order}>Next guest ➜</button><button onClick={()=>play(1+old%3)}>Play {games[1+old%3]}</button></>:<><button className="gold" onClick={()=>go('book')}>See my stickers</button></>}<button onClick={restart}>↻ Play again</button></>}
 {page==='test'&&<><h2>Test Kitchen</h2><p>🎟️ {d.tickets} · One arcade play per ticket</p><button className="gold" onClick={order}>🍓 Cook to decorate</button>{games.slice(1).map((v,i)=><button disabled={!d.tickets} key={v} onClick={()=>play(i+1)}>{v}</button>)}</>}
 {page==='arcade'&&<Arcade game={game} done={finish}/>}
 {page==='reward'&&<><h2>Chef bonus!</h2><p>+{earn} ⭐　+1 💎</p><button className="gold" onClick={()=>go('test')}>Test Kitchen</button><button onClick={restart}>↻ Play again</button></>}
 {page==='shop'&&<><h2>Bistro Boutique</h2>{shop.map((x,i)=>{
 let owned=d.owned.includes(i),on=d.items.includes(i),cost=i+2,key=i<3?'stars':'gems'
 return <button key={x} disabled={!owned&&d[key]<cost} onClick={()=>{sound('spark');save({owned:owned?d.owned:[...d.owned,i],[key]:d[key]-(owned?0:cost),items:on?d.items.filter(j=>j!==i):[...d.items,i]})}}>{x} {owned?on?'✓':'Wear':cost+(i<3?'⭐':'💎')}</button>})}</>}
 {page==='book'&&<><h2>My recipe book</h2>{recipes.map((v,i)=><p key={i}>{d.count>i?foods[i]+' '+v:'🔒 Serve '+(i+1)+' guests'}</p>)}<h3>Heart stickers　{d.stickers.length}/20</h3>{d.stickers.map(x=><button className="gold" key={x} onClick={()=>say(x)}>♥ {x}</button>)}<div><button onClick={order}>Cook again</button></div></>}
 {page==='report'&&<><h2>Head chef report</h2><p>Narrator · Supportive Mitten</p><button className="listen" onClick={()=>say('Which ship sailed with Pinta and Santa María?')}>Hear sample</button><p>{d.count} {d.count===1?"dish":"dishes"} served · First try</p>{['heart','phonics','science','story','math'].map((x,i)=>{let [a,b]=d.stats[x]||[0,0];return <p key={x}>{['Heart Words','Phonics','Science','Humanities & Bible','Math'][i]}　{b?Math.round(100*a/b)+'% ('+a+'/'+b+')':'—'}</p>})}<p>{d.checks} corrections recalled · Hints count as assisted.</p><div className="results"><h3>Science practice</h3>{['Pair','Choice'].map(m=>{const [hits,total]=d.methods?.[m]||[0,0];return <p key={m}>{m==='Pair'?'Two ideas together':'Single choice'} · {total?hits+' / '+total:'—'}</p>})}<small>First attempts since the update. Both use prompts. Spoken answers are ungraded.</small>
 </div><h3>Tomorrow’s Special</h3>{Object.keys(d.due).length?Object.keys(d.due).map(w=><button key={w} onClick={()=>say(w)}>{w} 🔊</button>):'No words waiting'}<p>Tap a word to hear it. Family sync is optional.</p></>}
 </section></>}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)
