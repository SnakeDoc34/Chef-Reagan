import React,{useEffect,useRef,useState} from 'react'
import {answerVoice,say,sound,unlock} from './engine/AudioEngine'
import {
  createMasteryAttempt,emptyMastery,lockMasteryAnswer,masteryCards,masteryOptions,
  masteryScore,masterySize,practiceCard,topicAdvice,
} from './humanitiesMastery'

export async function syncMasteryAttempt(update,attemptId) {
  if (!window.recordFamilyAnswer) return
  await update(state=>{
    const data = state.humanitiesMastery || emptyMastery
    const active = data.active?.id===attemptId
    const saved = active ? data.active : data.completed.find(attempt=>attempt.id===attemptId)
    if (!saved) return null
    let changed = false
    const answers = saved.answers.map((answer,i)=>{
      if (answer.reported || Date.now()-answer.at>31*86400000) return answer
      const card = masteryCards[saved.questions[i].id]
      const label = 'Exam '+attemptId.replaceAll('-','').slice(0,12)+' · '+card.prompt+' ⏐ '+card.options[answer.choice]
      const logged = window.recordFamilyAnswer('Humanities Exam · '+card.topic,label,answer.choice===0,
        false,false,answer.ms,{id:answer.id,at:answer.at})
      if (!logged) return answer
      changed = true
      return {...answer,reported:true}
    })
    if (!changed) return null
    const attempt = {...saved,answers}
    return {humanitiesMastery:active ? {...data,active:attempt}
      : {...data,completed:data.completed.map(item=>item.id===attemptId ? attempt : item)}}
  })
}

function Card({card,order,voice,buttonText,onSubmit}) {
  const [choice,setChoice] = useState(null)
  const [playing,setPlaying] = useState(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState(false)
  const start = useRef(performance.now())
  const heading = useRef(null)

  useEffect(()=>{
    heading.current?.focus({preventScroll:true})
  },[])
  useEffect(()=>{
    if (voice) say(card.prompt)
    return ()=>say()
  },[card,voice])

  function listen(text) {
    unlock()
    say(text,setPlaying)
  }

  async function submit() {
    setBusy(true)
    setError(false)
    say()
    try {
      await onSubmit(choice,Math.max(1,Math.round(performance.now()-start.current)))
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <h2 ref={heading} tabIndex={-1}>{card.prompt}</h2>
    {voice&&<div className="mastery-audio">
      <button className="listen" onClick={()=>listen(card.prompt)}>🔊 Read question</button>
      <button className="listen" onClick={()=>listen(order.map(index=>card.options[index]))}>🔊 Read choices</button>
    </div>}
    <div className="mastery-options">
      {order.map(index=><div key={index} className={playing===card.options[index]?'mastery-playing':''}>
        <button disabled={busy} aria-pressed={choice===index} onClick={()=>setChoice(index)}>{card.options[index]}</button>
        {voice&&<button className="listen mastery-hear" aria-label={'Hear '+card.options[index]} onClick={()=>listen(card.options[index])}>🔊</button>}
      </div>)}
    </div>
    <button className="gold" disabled={choice===null||busy} onClick={submit}>{buttonText}</button>
    {error&&<p role="alert">Your answer could not be saved. Please try again.</p>}
  </>
}

function ReviewAnswer({card,choice,voice}) {
  return <>
    <p>Your answer: {card.options[choice]}</p>
    <p><strong>Correct answer: {card.options[0]}</strong></p>
    <p>{card.explanation}</p>
    {voice&&<button className="listen" onClick={()=>say([card.prompt,card.options[0],card.explanation])}>🔊 Hear the explanation</button>}
  </>
}

function Practice({missed,voice,close,onRetake}) {
  const [index,setIndex] = useState(0)
  const [choice,setChoice] = useState(null)
  const [cards] = useState(()=>missed.map(({card})=>{
    const related = practiceCard(card)
    return {card:related,order:masteryOptions(related)}
  }))
  const current = cards[index]
  const {card,order} = current || {}
  function submit(answer,ms) {
    setChoice(answer)
    if (!voice) sound(answer===0?'ding':'oops')
    window.recordFamilyAnswer?.('Humanities Practice · '+card.topic,card.prompt,answer===0,false,false,ms)
  }
  useEffect(()=>{
    if (!card || choice===null || !voice) return
    if (choice===0) say([answerVoice.correct,card.explanation])
    else say([answerVoice.wrong,card.options[0],card.explanation])
  },[choice,voice,card])
  if (!current) return <>
    <h2>Review complete!</h2>
    <button className="gold" onClick={onRetake}>Retake the exam</button>
    <button onClick={close}>Back to results</button>
  </>
  return <>
    <small>Practice {index+1} of {cards.length}</small>
    {choice===null?<Card key={index} {...{card,order,voice}} onSubmit={submit} buttonText="Check my answer"/>:<>
      <h2>{choice===0?'That’s right!':'Let’s look together.'}</h2>
      <ReviewAnswer {...{card,choice,voice}}/>
      <button className="gold" onClick={()=>{say();setChoice(null);setIndex(index+1)}}>Next ➜</button>
    </>}
  </>
}

function Results({attempt,completed,voice,onRetake,busy}) {
  const [practicing,setPracticing] = useState(false)
  const correct = masteryScore(attempt)
  const best = Math.max(...completed.map(masteryScore))
  const results = Object.fromEntries(Object.keys(topicAdvice).map(topic=>[topic,{right:0,total:0}]))
  const missed = attempt.questions.flatMap((entry,i)=>{
    const card = masteryCards[entry.id]
    const choice = attempt.answers[i].choice
    results[card.topic].total++
    if (choice===0) {
      results[card.topic].right++
      return []
    }
    return [{card,choice}]
  })
  if (practicing) return <Practice {...{missed,voice,onRetake}} close={()=>setPracticing(false)}/>
  const priority = Object.entries(results).filter(([,scores])=>scores.right<scores.total)
    .sort(([,a],[,b])=>a.right/a.total-b.right/b.total)
  return <>
    {correct===masterySize&&<div className="mastery-medal" aria-hidden="true">✦ ⭐ ✦</div>}
    <h2>{correct===masterySize?'Perfect score, Chef Reagan!':'Humanities exam results'}</h2>
    <div className="mastery-score" role="status">
      <strong>{correct}/{masterySize} · {correct*5}%</strong>
      <p>+{attempt.xp} XP ({attempt.xp} Bistro stars)</p>
      <p>Personal best {best}/{masterySize}</p>
    </div>
    <div className="mastery-actions">
      {!!missed.length&&<button className="gold" onClick={()=>setPracticing(true)}>Practice missed concepts</button>}
      <button className={!missed.length?'gold':''} disabled={busy} onClick={onRetake}>Retake the exam</button>
    </div>
    <h3>By topic</h3>
    <ul className="mastery-topics">
      {Object.entries(results).map(([topic,{right,total}])=><li key={topic}><span>{topic}</span> <strong>{right}/{total}</strong></li>)}
    </ul>
    {!!missed.length&&<>
      <h3>What to practice next</h3>
      <ul className="mastery-advice">
        {priority.map(([topic])=><li key={topic}><strong>{topic}</strong><p>{topicAdvice[topic]}</p></li>)}
      </ul>
      <h3>Missed questions</h3>
      {missed.map(({card,choice})=><details className="mastery-review" key={card.id}>
        <summary>{card.prompt}</summary>
        <ReviewAnswer {...{card,choice,voice}}/>
      </details>)}
    </>}
  </>
}

export default function HumanitiesMastery({progress=emptyMastery,voice,update}) {
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState(false)
  const {active,completed} = progress
  const previous = completed.at(-1)

  useEffect(()=>{
    const attempts = active ? [...completed,active] : completed
    for (const attempt of attempts) void syncMasteryAttempt(update,attempt.id).catch(()=>{})
    return ()=>say()
  },[update])

  async function begin() {
    setBusy(true)
    setError(false)
    say()
    try {
      await update(state=>{
        const data = state.humanitiesMastery || emptyMastery
        if (data.active) return null
        return {humanitiesMastery:{...data,active:createMasteryAttempt()}}
      })
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  async function lock(choice,ms) {
    const index = active.answers.length
    const changed = await update(state=>lockMasteryAnswer(state,active.id,index,choice,ms))
    if (!changed) return
    const finished = changed.humanitiesMastery.completed.at(-1)
    if (finished?.id===active.id && finished.xp===500) {
      sound('harp')
    } else {
      sound(finished?.id===active.id?'bell':'spark')
    }
    void syncMasteryAttempt(update,active.id).catch(()=>{})
  }

  if (active) {
    const index = active.answers.length
    const entry = active.questions[index]
    const card = masteryCards[entry.id]
    return <>
      <small>{card.topic} · Question {index+1} of {masterySize}</small>
      <progress max={masterySize} value={index} aria-label="Answers locked"/>
      <Card key={active.id+'-'+index} card={card} order={entry.order} voice={voice}
        buttonText={index+1===masterySize?'Lock answer & see results':'Lock my answer'} onSubmit={lock}/>
    </>
  }
  return <>
    {previous?<Results key={previous.id} {...{completed,voice,busy}} attempt={previous} onRetake={begin}/>:<>
      <h2>Humanities Mastery Exam</h2>
      <p>20 questions on history, Bible, and traditions. Tap the speaker to hear the question and choices.</p>
      <p>Lock each answer. You can see the right answers when you finish.</p>
      <p>17–19 right earns 100 XP. A perfect score earns 500 XP.</p>
      <button className="gold" disabled={busy} onClick={begin}>Start exam ➜</button>
    </>}
    {error&&<p role="alert">The exam could not be saved. Please try again.</p>}
  </>
}
