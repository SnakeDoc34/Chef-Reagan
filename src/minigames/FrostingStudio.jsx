import React, {useCallback,useLayoutEffect,useRef,useState} from 'react'
import {sound} from '../engine/AudioEngine'
import {flavors,height,icings,paintBase,paintTreat,toppings,width} from './frostingArt'
import './frostingStudio.css'

const duration = 30000
const initialFlavors = [0,1,1,0]
const defaultCursor = {x:width/2,y:height/2}
const clamp = (value,max)=>Math.max(12,Math.min(max-12,value))

export default function Studio({dish,recipe,guest,done,deadline}) {
  const canvas = useRef(null)
  const drawing = useRef({base:null,ctx:null,marks:[],pointer:null,sent:false})
  const onDone = useRef(done)
  const [end] = useState(()=>deadline||Date.now()+duration)
  const [seconds,setSeconds] = useState(()=>Math.max(0,Math.ceil((end-Date.now())/1000)))
  const [flavor,setFlavor] = useState(initialFlavors[dish])
  const [brush,setBrush] = useState({kind:'icing',color:0})
  const [canUndo,setCanUndo] = useState(false)
  const [cursor,setCursor] = useState(defaultCursor)

  useLayoutEffect(()=>{onDone.current=done},[done])

  const redraw = useCallback(()=>{
    const {base,ctx,marks}=drawing.current
    if(ctx) paintTreat(ctx,base,marks)
  },[])

  const deliver = useCallback(()=>{
    if(drawing.current.sent || !canvas.current) return
    drawing.current.sent=true
    drawing.current.pointer=null
    // The final preview and the delivered artwork use the same canvas.
    redraw()
    let art=''
    try {
      art=canvas.current.toDataURL('image/webp',.9)
    } catch {
      // Award the delivery even if the browser cannot export the canvas.
    }
    onDone.current(art)
  },[redraw])

  useLayoutEffect(()=>{
    const base=document.createElement('canvas')
    base.width=width
    base.height=height
    drawing.current.base=base
    drawing.current.ctx=canvas.current.getContext('2d')
    if (drawing.current.ctx) {
      paintBase(base.getContext('2d'),dish,initialFlavors[dish])
      redraw()
    }

    let timer
    function tick() {
      clearTimeout(timer)
      if(drawing.current.sent) return
      const left=end-Date.now()
      if(left<=0) {
        deliver()
        return
      }
      setSeconds(Math.ceil(left/1000))
      timer=setTimeout(tick,left%1000||1000)
    }
    tick()
    document.addEventListener('visibilitychange',tick)
    window.addEventListener('pageshow',tick)
    window.addEventListener('pagehide',deliver)
    return ()=>{
      clearTimeout(timer)
      document.removeEventListener('visibilitychange',tick)
      window.removeEventListener('pageshow',tick)
      window.removeEventListener('pagehide',deliver)
    }
  },[dish,end,deliver,redraw])

  function isOpen() {
    if(drawing.current.sent) return false
    if(Date.now()<end) return true
    deliver()
    return false
  }

  function chooseFlavor(index) {
    if(!isOpen()) return
    setFlavor(index)
    const base=drawing.current.base
    const ctx=base.getContext('2d')
    if(ctx) {
      paintBase(ctx,dish,index)
      redraw()
    }
  }

  function undo() {
    if(!isOpen()) return
    const art=drawing.current
    art.pointer=null
    art.marks.pop()
    setCanUndo(art.marks.length>0)
    redraw()
  }

  function point(e) {
    const bounds=e.currentTarget.getBoundingClientRect()
    return {
      x:clamp((e.clientX-bounds.left)*width/bounds.width,width),
      y:clamp((e.clientY-bounds.top)*height/bounds.height,height),
    }
  }

  function addMark(at) {
    const mark={...brush,points:[at]}
    drawing.current.marks.push(mark)
    setCanUndo(true)
    redraw()
    sound(brush.kind==='icing'?'whisk':'spark')
    return mark
  }

  function start(e) {
    if(!isOpen() || drawing.current.pointer || e.button!==0) return
    e.preventDefault()
    const mark=addMark(point(e))
    if(mark.kind==='icing') {
      e.currentTarget.setPointerCapture(e.pointerId)
      drawing.current.pointer={id:e.pointerId,mark}
    }
  }

  function move(e) {
    const pointer=drawing.current.pointer
    if(pointer?.id!==e.pointerId || !isOpen()) return
    const next=point(e)
    const last=pointer.mark.points.at(-1)
    if(Math.hypot(next.x-last.x,next.y-last.y)<2) return
    pointer.mark.points.push(next)
    redraw()
  }

  function stop(e) {
    if(drawing.current.pointer?.id===e.pointerId) drawing.current.pointer=null
  }

  function placeWithKeyboard(e) {
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!direction && e.key!==' ' && e.key!=='Enter') return
    e.preventDefault()
    if(!isOpen()) return
    if(direction) {
      setCursor(at=>({x:clamp(at.x+direction[0]*18,width),y:clamp(at.y+direction[1]*18,height)}))
    } else if(!e.repeat) {
      addMark(cursor)
    }
  }

  const tools=[
    {kind:'icing',name:'Icing',items:icings},
    {kind:'topping',name:'Toppings',items:toppings},
  ]

  return (
    <form id="delivery" className="frosting-studio" onSubmit={e=>{e.preventDefault();deliver()}}>
      <div className="studio-order">
        <div><h2>{recipe}</h2>{guest&&<p>For {guest}</p>}</div>
        <div className="studio-clock" data-soon={seconds<=5}>
          <strong role="timer" aria-label={`Serving in ${seconds} seconds`}><span aria-hidden="true">🛎</span> {seconds}s</strong>
          <progress value={seconds} max={duration/1000} aria-label="Time left"/>
        </div>
      </div>
      <div className="studio-workbench">
        <div className="studio-art">
          <canvas ref={canvas} width={width} height={height} tabIndex={0}
            aria-label={`Decorate ${recipe}`} aria-describedby="studio-directions studio-keys"
            onPointerDown={start} onPointerMove={move} onPointerUp={stop}
            onPointerCancel={stop} onLostPointerCapture={stop} onKeyDown={placeWithKeyboard}/>
          <span className="studio-cursor" aria-hidden="true"
            style={{left:`${100*cursor.x/width}%`,top:`${100*cursor.y/height}%`}}/>
        </div>
        <div className="studio-palette">
          <fieldset>
            <legend>Flavor</legend>
            <div className="studio-flavors">
              {flavors.map((item,index)=><button key={item.name} type="button"
                aria-pressed={flavor===index} style={{'--swatch':item.mid}}
                onClick={()=>chooseFlavor(index)}><i aria-hidden="true"/>{item.name}</button>)}
            </div>
          </fieldset>
          {tools.map(({kind,name,items})=><fieldset key={kind}>
            <legend>{name}</legend>
            <div className="studio-tools">
              {items.map((item,color)=><button key={item.name} type="button" aria-label={item.name}
                title={item.name} aria-pressed={brush.kind===kind&&brush.color===color}
                onClick={()=>{if(isOpen()) setBrush({kind,color})}}>
                {item.icon || <i aria-hidden="true" style={{'--light':item.light,'--swatch':item.mid,'--shade':item.dark}}/>}
              </button>)}
            </div>
          </fieldset>)}
        </div>
      </div>
      <div className="studio-actions">
        <p id="studio-directions">Drag icing. Tap toppings.</p>
        <p id="studio-keys" className="sr-only">With the treat focused, move with the arrow keys and place a mark with Enter or Space.</p>
        <button className="studio-undo" type="button" onClick={undo} disabled={!canUndo}>Undo</button>
        <button className="gold studio-serve" type="submit">Serve</button>
      </div>
    </form>
  )
}
