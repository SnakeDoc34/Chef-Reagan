const {buildSync}=require('esbuild'),assert=require('node:assert')
buildSync({stdin:{contents:"export * from './src/questions';export * from './src/coach';export * from './src/science';export * from './src/stories';export * from './src/order'",resolveDir:process.cwd()},bundle:true,platform:'node',outfile:'/tmp/bistro-check.cjs'})
const {question,coach,retry,stories,science,gradeOrder,newOrder,nextRetry,readyForDecoration}=require('/tmp/bistro-check.cjs')
let d={count:0,used:[],stats:{},due:{},cursor:{math:0,science:0},offset:0}
let seen={science:new Set(),math:new Set()}
for(let i=0;i<120;i++){
 d.count=i;d.run={asked:[]}
 for(let k=0;k<4;k++){
 const q=question(d,k),r=retry(q)
 assert.equal(q.type,k===3?'math':'science')
 assert(!d.run.asked.includes(q.title))
 assert.equal(new Set(q.choices).size,q.type==='science'?3:4)
 assert(q.choices.includes(q.answer)&&r.choices.indexOf(q.answer)!==q.choices.indexOf(q.answer))
 assert(!coach(q).includes('undefined'))
 d.cursor[q.type]++;d.run.asked.push(q.title);seen[q.type].add(q.title)
 }
}
assert.equal(seen.science.size,58)
assert.equal(seen.math.size,120)
for(let q of stories){
 const [l,r]=q.eq.replace('−','-').split('=')
 assert.equal(Function('return '+l)(),Number(r));assert(+q.answer>=0&&+q.answer<=20)
}
for(let q of science)assert(q.lesson&&q.action&&q.icons.length===3)
d.run={asked:[]}
d.practice={a:{q:science[5],due:1}}
assert.equal(question(d,1).title,science[5].title)
for(let i=0;i<180;i++)for(let k=0;k<4;k++){
 d.offset=i;const q=question(d,k,'words');assert(!coach(q).includes('undefined'))
}
const rotated=Array.from({length:58},(_,i)=>question({count:0,cursor:{science:i}},i%3))
assert.equal(new Set(rotated.map(q=>q.title)).size,58)
assert.equal(new Set(rotated.slice(0,29).map(q=>q.number)).size,29)
assert.equal(rotated.filter(q=>q.scenario).length,29)
assert(rotated.filter(q=>q.scenario).every(q=>!q.build))
const track=Array.from({length:8},(_,labStep)=>question({count:0,labStep},labStep%2).type)
assert.deepEqual(track,['science','science','science','math','science','science','science','math'])
for(let wordsStep=0;wordsStep<8;wordsStep++){
 const q=question({...d,wordsStep,used:[]},wordsStep%2,'words')
 assert.equal(q.type,['heart','heart','phonics','story'][wordsStep%4])
}
let run=gradeOrder(newOrder,rotated[0],false)
assert.equal(nextRetry(run),undefined)
assert.equal(run.score,0)
run=gradeOrder(run,rotated[1],true)
assert.equal(run.score,1)
assert.equal(nextRetry(run).title,rotated[0].title)
assert(!readyForDecoration(run))
const recovered=gradeOrder(run,nextRetry(run),true)
assert.equal(recovered.score,2)
assert(readyForDecoration(recovered))
const stillMissed=gradeOrder(run,nextRetry(run),false)
assert.equal(stillMissed.score,1)
assert.equal(stillMissed.queue.length,0)
assert(!readyForDecoration(stillMissed))
const reworded=rotated.find(q=>q.number===rotated[1].number&&q.title!==rotated[1].title)
assert.equal(gradeOrder(stillMissed,reworded,true).score,1)
assert(readyForDecoration(gradeOrder(stillMissed,rotated[2],true)))
console.log('All 58 science and 120 math prompts, science and literacy rotation, retry spacing and the two-answer reward passed')
;(async()=>{
 const {pairs,pairCorrect}=await import('./src/pairs.js')
 assert.equal(pairs.length,science.length)
 for(const [i,row] of pairs.entries()){
 assert.equal(new Set(row.map(x=>x.text)).size,4)
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)
 assert.equal(pairCorrect(i+1,[row[a].text,row[b].text]),a!==b&&a<2&&b<2)
 }
 const tally=Array(29).fill(0)
 for(let i=0;i<174;i++){
 const q=question({count:0,cursor:{science:i}},i%3)
 if(!q.scenario&&q.build)tally[q.number-1]++
 assert.equal(q.build,!q.scenario&&i%3!==2)
 assert.equal(retry(q).build,q.build)
 }
 assert(tally.every(n=>n===2))
 console.log('Pair combinations, retries and rotation passed')
})()
