;(()=>{
 if(typeof window==='undefined'||!window.crypto?.randomUUID)return
 try{
 const game='chef',base='study-sync-'+game,url='https://mcnew-learning-backend-874241263219.us-east1.run.app/submit'
 const link=location.hash.match(/^#study=([\w-]{24})$/)
 let code=localStorage.getItem(base)
 if(link){code=link[1];history.replaceState(null,'',location.pathname+location.search);localStorage.setItem(base,code)}
 if(!code)return
 let sending=false
 const pending=()=>Object.keys(localStorage).filter(k=>k.startsWith(base+':'))
 const tag=document.createElement('button')
 tag.type='button';tag.style.cssText='position:fixed;z-index:99999;bottom:4px;left:5px;font:600 12px system-ui;color:white;background:#12484a;border:1px solid #adf9df;border-radius:12px;padding:5px 9px;min-height:0;margin:0;width:auto;height:auto;box-shadow:none'
 tag.onclick=()=>{if(confirm('Family reports are on for this game in this browser. Stop reporting and discard unsent results?')){localStorage.removeItem(base);pending().forEach(k=>localStorage.removeItem(k));location.reload()}}
 function mount(){document.body.append(tag);flush()}
 async function flush(){
 if(sending||localStorage.getItem(base)!==code)return
 sending=true
 try{
 const keys=pending().slice(0,12)
 tag.textContent='Syncing…'
 let r=await fetch(url,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({game,code,rows:keys.map(k=>JSON.parse(localStorage.getItem(k))).filter(Boolean)}),keepalive:true,signal:AbortSignal.timeout(12000)})
 if(!r.ok||await r.text()!=='saved')throw Error()
 for(let k of keys)localStorage.removeItem(k)
 tag.textContent='✓ Family sync'
 if(pending().length)setTimeout(flush,200)
 }catch{tag.textContent='Sync pending'}finally{sending=false}
 }
 window.recordFamilyAnswer=(subject,item,right,help=false,retry=false,ms=null,details={})=>{
 try{
 if(localStorage.getItem(base)!==code)return
 const id=details.id||crypto.randomUUID()
 localStorage.setItem(base+':'+id,JSON.stringify({id,at:details.at||Date.now(),subject:String(subject).slice(0,48),item:String(item).slice(0,details.id?350:160),result:retry?(right?'Recovered':'Retry miss'):help?'Help':right?'Correct':'Miss',ms:ms>0&&ms<=(details.id?3600000:119999)?Math.round(ms):null}))
 flush()
 return true
 }catch{return false}
 }
 if(document.body)mount();else addEventListener('DOMContentLoaded',mount,{once:true})
 addEventListener('online',flush);setInterval(()=>{if(pending().length)flush()},30000)
 }catch{}
})();
