import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const read=f=>fs.readFileSync(f,'utf8')
const names=JSON.parse(read('src/clips.json'))
const urls=Object.fromEntries(fs.readdirSync('dist/assets').filter(f=>/^history_\d{3}-.*\.mp3$/.test(f)).map(f=>['../narration/'+f.slice(0,11)+'.mp3',f]))
assert.equal(Object.keys(urls).length,229)
let player,fail=false
class Audio{constructor(){player=this}pause(){}play(){return fail?Promise.reject():Promise.resolve()}}
const ctx={Audio,clipNames:names,urls,setTimeout}
vm.runInNewContext(read('src/engine/AudioEngine.js').replace(/^import .*$/gm,'').replace(/const files=.*/,'const files=urls').replaceAll('export ',''),ctx)
for(const [text,id] of Object.entries(names)){
 ctx.say(text);assert(player.src.startsWith(id+'-'));player.onended()
}
for(const [q,choices,hint] of JSON.parse(read('src/humanities.json')))for(const t of [q,...choices,hint])assert(names[t])
const lines=Object.keys(names)
ctx.say(lines.slice(0,2));player.onended();ctx.say(lines[0])
await new Promise(r=>setTimeout(r,420))
assert(player.src.startsWith(names[lines[0]]+'-'))
fail=true;ctx.say(lines[1]);await new Promise(r=>setTimeout(r,10))
console.log('PASS mapping, question coverage, repeat interruption and playback failure')
