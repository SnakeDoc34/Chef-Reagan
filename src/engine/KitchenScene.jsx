import React,{useRef} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import {RoundedBox,Sparkles} from '@react-three/drei'
import {EffectComposer,Bloom,Vignette} from '@react-three/postprocessing'
import CameraRig from './CameraRig'
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function Box({p,s,c}){return <RoundedBox args={s} position={p} radius={.035} smoothness={1}><meshStandardMaterial color={c}/></RoundedBox>}
function Round({p,r,h,c,lit=false}){return <mesh position={p}>{h?<cylinderGeometry args={[r,r,h,24]}/>:<sphereGeometry args={[r,20,14]}/>}<meshStandardMaterial color={c} emissive={lit?'#ffac42':'black'} emissiveIntensity={lit?2:0}/></mesh>}
function Room({mode,items}){
 const plate=useRef(),steam=useRef()
 useFrame(({clock})=>{plate.current.rotation.y=clock.elapsedTime*.55;steam.current.children.forEach((a,i)=>{a.position.y=1.2+(clock.elapsedTime*.36+i*.13)%1;a.position.x=1.5+.16*Math.sin(clock.elapsedTime*2+i);a.scale.setScalar(2.3-a.position.y)})})
 const gold='#ffbb52',wood='#99412c',cream='#fff1cb'
 return <>
 <CameraRig mode={mode}/><hemisphereLight intensity={1.65} groundColor="#ffa472"/><directionalLight position={[2,5,4]} intensity={2.1} color="#ffe2cf"/>
 <Box p={[0,2,-1.3]} s={[14,7,.2]} c={items.includes(0)?'#bd638d':'#236073'}/>
 <Box p={[0,1.85,-1.12]} s={[2.5,2.6,.16]} c="#18245f"/>
 {[-1.3,0,1.3].map(x=><Box key={x} p={[x,1.85,-1]} s={[.09,2.7,.1]} c={gold}/>)}
 <Box p={[0,.4,0]} s={[13,.55,2.5]} c={items.includes(2)?'#f5839a':wood}/>
 <Box p={[0,.7,0]} s={[13,.1,2.5]} c="#ffbd80"/>
 {row(21,i=><Round key={i} p={[(i-10)*.54,2.66-.24*Math.cos(i*1.27),-.45]} r={items.includes(1)?.13:.065} c={gold} lit/>)}
 {[.8,1.58].map(y=><group key={y} position={[-3,y,-.55]}><Box p={[0,0,0]} s={[2.68,.12,.65]} c={wood}/>{row(5,i=><group key={i} position={[(i-2)*.51,0,0]}><Round p={[0,.32,0]} r={.205} h={.49} c={['#de5066','#f29837','#74c4a8','#bc8adb',cream][i]}/><Round p={[0,.59,0]} r={.22} h={.1} c={gold}/><Round p={[0,.32,.18]} r={.105} c={cream}/></group>)}</group>)}
 <Box p={[-1.65,.83,.48]} s={[1.5,.16,1]} c="#bd6a39"/>
 {row(3,i=><Round key={i} p={[-2+i*.34,1.02,.5]} r={.17} c="#ef4951"/>)}
 <Round p={[1.5,.99,0]} r={.45} h={.47} c="#c86b39"/><Round p={[1.5,1.22,0]} r={.47} h={.06} c={gold}/>
 <group ref={steam}>{row(7,i=><Round key={i} p={[0,0,0]} r={.065} c={cream}/>)}</group>
 <Box p={[3,1.41,0]} s={[1.65,1.34,1]} c="#413049"/><Box p={[3,1.32,.51]} s={[1.35,.81,.1]} c="#ec582b"/>
 {row(3,i=><Round key={i} p={[2.5+i*.5,1.9,.55]} r={.1} c={gold} lit/>)}
 <group ref={plate}><Round p={[0,.82,0]} r={.77} h={.11} c={cream}/>{row(3,i=><Round key={i} p={[0,.95+i*.13,0]} r={.54} h={.12} c={i%2?'#ffbd5b':'#cf7436'}/>)}<Box p={[0,1.32,0]} s={[.31,.1,.27]} c="#ffe961"/><Round p={[.33,1.35,.12]} r={.12} c="#ea3154"/></group>
 <Sparkles count={75} scale={[10,3,2]} position={[0,2,0]} size={4} color="#ffd376"/>
 <EffectComposer multisampling={0}><Bloom intensity={.65} luminanceThreshold={1} mipmapBlur/><Vignette darkness={.4}/></EffectComposer>
 </>
}
export default function Kitchen(props){return <Canvas dpr={[1,1.35]} camera={{position:[0,2,5],fov:39}}><Room {...props}/></Canvas>}
