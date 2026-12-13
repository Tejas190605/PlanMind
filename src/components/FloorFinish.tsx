import { useEffect, useState } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { useThree } from '@react-three/fiber'
import type { Room } from '../types/sceneGraph'

export function FloorFinish({room,selected}:{room:Room;selected:boolean}) {
  const value=room.metadata?.floorFinish
  const color=typeof value==='string'&&/^#[\da-f]{6}$/i.test(value)?value:'#cbb08e'
  const {width,height}=room.bounds
  const [map,setMap]=useState<CanvasTexture|null>(null)
  const invalidate=useThree(state=>state.invalidate)
  useEffect(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=128
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    ctx.fillStyle=color
    ctx.fillRect(0,0,128,128)
    const wood=['#cbb08e','#805d45'].includes(color)
    const stone=['#ddd8ce','#d9bf99'].includes(color)
    let seed=73
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    for(let i=0;i<(wood?100:stone?20:900);i++){
      const x=random()*128,y=random()*128
      ctx.fillStyle=ctx.strokeStyle=i%2?'#34251730':'#fff6df50'
      if(wood||stone){
        const amplitude=wood?3:14
        ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(34,y+amplitude,86,y-amplitude,128,y);ctx.stroke()
      }else{
        const size=color==='#d3aaa0'?1+random()*4:1
        ctx.fillRect(x,y,size,size)
      }
    }
    ctx.fillStyle='#33281e44'
    if(wood)for(let y=0;y<128;y+=32)ctx.fillRect(0,y,128,1)
    if(color==='#aab5a6'){ctx.fillStyle='#f0eadf';ctx.fillRect(0,0,128,2);ctx.fillRect(0,0,2,128)}
    const texture=new CanvasTexture(canvas)
    texture.colorSpace=SRGBColorSpace
    texture.wrapS=texture.wrapT=RepeatWrapping
    texture.repeat.set(width,height)
    setMap(texture)
    return ()=>texture.dispose()
  },[color,width,height])
  useEffect(()=>{invalidate()},[map,invalidate])
  return <meshStandardMaterial key={map?'textured':'plain'} map={map} color={map?'#ffffff':color} roughness={color==='#ddd8ce'?.58:.86} emissive={selected?'#705039':'#000000'} emissiveIntensity={.35}/>
}
