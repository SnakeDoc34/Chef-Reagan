import bank from './humanities.json' with {type:'json'}

export const masterySize = 20
export const emptyMastery = {active:null, completed:[]}

const historyTopics = ['Pilgrims','Columbus','Traditions','Pilgrims','Columbus','Pilgrims','Columbus','Pilgrims','Columbus','Columbus','Kings of Israel','Christmas','Psalm 100']
export const topicAdvice = {
  'Pilgrims':'Review the Mayflower, why the Pilgrims sailed, how Squanto helped, and why they gave thanks.',
  'Columbus':'Name the three ships. Trace the Atlantic crossing and compare the place Columbus wanted to reach with where he landed.',
  'Traditions':'Name a custom your family does again and again. Explain why it matters to you.',
  'Kings of Israel':'Say Saul, David, and Solomon in order. Tell one thing each king is known for.',
  'Christmas':'Retell who heard the angels, where Jesus was born, and how the wise men found him.',
  'Psalm 100':'Say what the psalm teaches about joy, thanksgiving, and how God cares for his people.',
}

export const masteryCards = bank.map(([prompt, options, explanation, skill],id)=>({
  id, prompt, options, explanation, topic:historyTopics[skill], skill,
}))

const slots = [
  {count:4, groups:[[0],[3],[5],[7]]},
  {count:4, groups:[[1],[4],[6],[8],[9]]},
  {count:2, groups:[[2]]},
  {count:3, groups:[[/^Who was Israel’s first king/], [/shepherd|trusted|Goliath|Solomon’s father/i], [/Wisdom|Solomon.*Temple|king chose|What did Solomon ask|Who built/i]]},
  {count:4, groups:[[/born|birth/], [/manger/], [/angels|good news/i], [/wise men|worship Jesus and give/i]]},
  {count:3, groups:[[/gladness|joy|praise/], [/gates/], [/steadfast love|faithfulness|sheep|God’s people/]]},
]

function shuffled(items) {
  const copy = [...items]
  for (let i=copy.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]] = [copy[j],copy[i]]
  }
  return copy
}

const matches = (card,group)=>group.some(item=>typeof item==='number' ? card.skill===item : item.test(card.prompt))

export function createMasteryAttempt() {
  const topics = Object.keys(topicAdvice)
  const cards = slots.flatMap(({count,groups},i)=>{
    const pool = masteryCards.filter(card=>card.topic===topics[i])
    if (groups.length===1) return shuffled(pool).slice(0,count)
    return shuffled(groups).slice(0,count).map(group=>shuffled(pool.filter(card=>matches(card,group)))[0])
  })
  return {id:crypto.randomUUID(), questions:shuffled(cards).map(card=>({id:card.id,order:shuffled(card.options.keys())})), answers:[]}
}

export const masteryScore = attempt=>attempt.answers.reduce((score,answer)=>score+Number(answer.choice===0),0)
export const masteryReward = correct=>correct===masterySize ? 500 : correct>=17 ? 100 : 0

export function lockMasteryAnswer(state,id,index,choice,ms) {
  const progress = state.humanitiesMastery
  const active = progress?.active
  if (active?.id!==id || active.answers.length!==index ||
      !active.questions[index]?.order.includes(choice)) return null
  const attempt = {...active, answers:[...active.answers,{choice,ms,at:Date.now(),id:crypto.randomUUID()}]}
  if (attempt.answers.length<masterySize) return {humanitiesMastery:{...progress,active:attempt}}
  attempt.xp = masteryReward(masteryScore(attempt))
  return {
    stars:state.stars+attempt.xp,
    humanitiesMastery:{active:null,completed:[...progress.completed,attempt]},
  }
}

export function practiceCard(card) {
  const {groups} = slots[Object.keys(topicAdvice).indexOf(card.topic)]
  const concept = groups.find(group=>matches(card,group))
  return shuffled(masteryCards.filter(other=>other.id!==card.id && other.topic===card.topic &&
    concept && matches(other,concept)))[0] || card
}

export const masteryOptions = card=>shuffled(card.options.keys())
