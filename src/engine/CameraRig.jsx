import {useThree,useFrame} from '@react-three/fiber'
import {useEffect,useRef} from 'react'
import gsap from 'gsap'
export default function CameraRig({mode}){
 const cam=useThree(s=>s.camera),aim=useRef({x:0,y:1.3})
 useEffect(()=>{
 const [x,y,z,h]=({order:[0,2,4,1.45],heart:[-3,1.8,3.6,1.35],phonics:[-1.6,2.2,3,1],science:[3,1.6,3,1],math:[3,1.6,3,1],story:[0,2,4,1.4],plate:[0,2,2.6,1],served:[1,1.7,4,1.3]})[mode]||[0,2.3,5,1.4]
 let a=gsap.to(cam.position,{x,y,z,duration:.85,ease:'power2.inOut'}),b=gsap.to(aim.current,{x,y:h,duration:.85})
 return ()=>{a.kill();b.kill()}
 },[mode])
 useFrame(({clock})=>{let {x,y}=aim.current;if(mode==='home')cam.position.x=Math.sin(clock.elapsedTime*.4)*1.6;cam.lookAt(x,y,0)})
 return null
}
