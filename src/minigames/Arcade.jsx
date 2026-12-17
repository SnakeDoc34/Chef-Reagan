import React,{useEffect,useRef,useState} from 'react'
import {sound} from '../engine/AudioEngine'
export default function Arcade({game,done}){
 let ref=useRef(),tap=useRef(()=>{}),[score,update]=useState(0),[left,time]=useState(18)
 useEffect(()=>{
 let c=ref.current.getContext('2d'),start=performance.now(),points=0,x=300,tilt=0,last=0,flip=-1,pos=0,fruit=[],frame,spawn=0
 function add(){update(++points);sound('spark')}
 tap.current=v=>{
 if(game===1){if(last-flip<.38)return;flip=last;if(Math.abs(pos)<.33)add();else sound('oops')}
 if(game===2)x=v
 if(game===3)tilt+=(v<300?-.23:.23)
 }
 function draw(t){
 t=(t-start)/1000;let dt=Math.min(.06,t-last);last=t;time(Math.max(0,Math.ceil(18-t)))
 if(t>=18){done(points);return}
 c.clearRect(0,0,600,340);c.textAlign='center'
 function icon(s,x,y,n){c.font=n+'px sans-serif';c.fillText(s,x,y)}
 if(game===1){
 pos=Math.sin(t*3.4);c.fillStyle='#edb761';c.fillRect(60,45,480,9);c.fillStyle='#58bc83';c.fillRect(220,31,160,37);icon('🔘',300+pos*240,63,34)
 icon('🍳',300,301,115)
 for(let i=0;i<=Math.min(points,12);i++){c.fillStyle=i%2?'#d17b37':'#ffbc50';c.beginPath();c.ellipse(293+Math.sin(i+t*4)*4,242-i*9-(i===Math.min(points,12)?Math.max(0,1-(t-flip)*2.6)*60:0),61,10,0,0,7);c.fill()}
 }else if(game===2){
 if(t>=spawn){spawn=t+.74;fruit.push({x:40+520*Math.random(),y:0,s:['🍓','🍌','🫐','🦆','🥄','🍓','🍦'][Math.floor(Math.random()*7)]})}
 fruit=fruit.filter(a=>{a.y+=dt*166;icon(a.s,a.x,a.y,51);if(a.y>268&&Math.abs(a.x-x)<66){if(['🦆','🥄'].includes(a.s)){update(points=Math.max(0,points-1));sound('oops')}else add();return false}return a.y<360})
 icon('🥤',x,329,91)
 }else{
 tilt+=dt*(.54*Math.cos(t*1.6)+tilt*.6)
 if(Math.abs(tilt)>.65){tilt=0;sound('oops');update(points=Math.max(0,points-1))}
 if(t>spawn){spawn=t+1;if(Math.abs(tilt)<.35)add()}
 c.save();c.translate(300,195);c.rotate(tilt);c.fillStyle=Math.abs(tilt)<.35?'#38a681':'#ed6262';c.fillRect(-185,0,370,22);icon('🧁 🫖 ☕',0,-4,73);c.restore();icon('◀                        ▶',300,319,35)
 }
 frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw);return ()=>cancelAnimationFrame(frame)
 },[])
 return <><h2>{['','Tap in the green!','Catch fruit & cream!','Keep the tray level'][game]}</h2><p>⭐ {score}　 ⏱ {left}s</p><canvas width="600" height="340" ref={ref} onPointerDown={e=>{let r=e.target.getBoundingClientRect();tap.current((e.clientX-r.left)*600/r.width)}} onPointerMove={e=>{if(game===2){let r=e.target.getBoundingClientRect();tap.current((e.clientX-r.left)*600/r.width)}}}/><p>{['','Tap the pan to flip','Slide past ducks and spoons','Tap left or right to balance'][game]}</p></>
}
