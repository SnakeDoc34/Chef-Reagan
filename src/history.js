import bank from './humanities.json'
import {mix} from './questions'
export function historyQuestion(d){
 const n=d.historyStep||0
 const missed=Object.values(d.practice||{}).find(e=>e.q.history && e.due<=d.count && !d.run?.asked?.includes(e.q.title))
 if(n%4===3&&missed)return {...missed.q,review:false,scheduled:true,choices:mix(missed.q.choices),advance:0}
 // Draw without replacement. A saved current question is resumed by show().
 const recent=d.historyRecent||[]
 const seen=new Set(d.historySeen||[])
 const remaining=bank.filter(([title])=>!seen.has(title))
 let pool=remaining.length?remaining:bank
 const fresh=pool.filter(([title])=>!recent.includes(title)&&!d.run?.asked?.includes(title))
 if(fresh.length)pool=fresh
 const other=pool.filter(row=>row[3]!==d.lastTopic)
 const [title,opts,hint,topic]=mix(other.length?other:pool)[0]
 return {type:'story',history:true,bible:topic>=10,skill:['Mayflower','Atlantic','Traditions','Squanto','Voyage goal','Harvest','1492','Religious freedom','Landing','Ships','Bible • Kings','Bible • Christmas','Bible • Psalm 100'][topic],title,say:title,answer:opts[0],choices:mix(opts),hint,advance:1}
}

export function recordHistory(d,q){
 const row=bank.find(([title])=>title===q.title)
 if(!row)return {}
 const seen=new Set(d.historySeen||[])
 if(q.advance){
  if(bank.every(([title])=>seen.has(title)))seen.clear()
  seen.add(q.title)
 }
 return {historySeen:[...seen],historyRecent:[...(d.historyRecent||[]),q.title].slice(-8),lastTopic:row[3]}
}
