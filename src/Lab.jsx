import React from 'react'
export function Lab({q}){
 if(q.model){
 const row=(n,style='')=><div className="rack">{Array.from({length:n},(_,i)=><i className={style&&i>=q.a?style:''} key={i} style={{animationDelay:i*.1+'s'}}>{q.icon}</i>)}</div>
 return <div className="model">{row(q.total,({join:'extra',missing:'empty',take:'gone',two:'gone'})[q.model])}{q.model==='compare'&&row(q.a)}{q.model==='two'&&<div>+ {q.icon}</div>}<strong>{q.eq}</strong></div>
 }
 if(!q.scene)return null
 return <div className={'experiment '+q.scene} aria-hidden="true"><span>{q.icons[0]}</span><b>{q.icons[1]}</b><span>{q.icons[2]}</span></div>
}
export function Counters({icon}){
 const [dots,set]=React.useState({})
 return <details className="counter"><summary>🧮 Count it out</summary><p>Tap to add or take away.</p><div className="rack">{Array.from({length:20},(_,i)=><button key={i} aria-label={'Space '+(i+1)} aria-pressed={!!dots[i]} onClick={()=>set({...dots,[i]:!dots[i]})}>{dots[i]?icon:'·'}</button>)}</div><button className="optional" onClick={()=>set({})}>Clear</button></details>
}
