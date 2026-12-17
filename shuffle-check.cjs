const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const bank=require('./src/humanities.json')
const mix=fs.readFileSync('src/questions.js','utf8').split('\n').find(l=>l.startsWith('export const mix')).slice(7)
const ctx={bank}
vm.runInNewContext(mix+'\n'+fs.readFileSync('src/history.js','utf8').replace(/^import .*$/gm,'').replaceAll('export ',''),ctx)
let d={},last,first=new Set()
for(let cycle=0;cycle<100;cycle++){
 const titles=new Set()
 for(let i=0;i<bank.length;i++){
  const q=ctx.historyQuestion(d)
  if(!i){first.add(q.title);assert(!d.historyRecent?.includes(q.title))}
  assert(!titles.has(q.title));titles.add(q.title)
  d=JSON.parse(JSON.stringify(ctx.recordHistory(d,q)));last=q
 }
}
assert(first.size>1)
const missed=ctx.historyQuestion({...d,practice:{a:{q:last,due:0}},count:1,historyStep:3})
assert(missed.scheduled&&missed.title===last.title)
assert.equal(ctx.recordHistory(d,missed).historySeen.length,60)
console.log('100 cycles passed, distinct starters:',first.size)
