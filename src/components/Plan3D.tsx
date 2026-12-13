import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { OrbitControls } from '@react-three/drei'
import type { SceneGraph } from '../types/sceneGraph'
import { wallSegments } from '../geometry/walls'
const wallMaterial = '#345159'
function Wall({ position, length, vertical, cutaway }: { position: [number, number, number]; length: number; vertical: boolean; cutaway: boolean }) {
  const height = cutaway ? .68 : 1.65
  return <mesh position={[position[0],height/2,position[2]]}><boxGeometry args={vertical ? [.15,height,length] : [length,height,.15]}/><meshStandardMaterial color={wallMaterial}/></mesh>
}
function Block({ size, position, color }: { size:[number,number,number]; position:[number,number,number]; color:string }) {
  return <mesh position={position}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.82}/></mesh>
}
function FurnitureBox({ item }: { item: SceneGraph['furniture'][number] }) {
  const {x,y,width:w,height:d}=item.bounds
  return <group position={[x+w/2,0,y+d/2]}>
    {item.type==='Bed' ? <>
      <Block size={[w,.24,d]} position={[0,.12,0]} color="#755846"/>
      <Block size={[w*.96,.2,d*.97]} position={[0,.34,0]} color="#e9dbc5"/>
      <Block size={[w,.65,.09]} position={[0,.325,-d*.46]} color="#755846"/>
      {[-.24,.24].map(n=><Block key={n} size={[w*.38,.11,d*.24]} position={[w*n,.49,-d*.28]} color="#faf2df"/>)}
    </> : item.type==='Sofa' ? <>
      <Block size={[w,.3,d]} position={[0,.15,0]} color="#8e7358"/>
      <Block size={[w*.84,.14,d*.72]} position={[0,.37,d*.07]} color="#bb9c7c"/>
      <Block size={[w,.5,d*.2]} position={[0,.39,-d*.39]} color="#8e7358"/>
      {[-.45,.45].map(n=><Block key={n} size={[w*.1,.24,d*.78]} position={[w*n,.41,d*.06]} color="#8e7358"/>)}
    </> : <>
      <Block size={[w,.09,d]} position={[0,.73,0]} color="#8b6444"/>
      {[-.43,.43].flatMap(i=>[-.39,.39].map(j=><Block key={`${i}:${j}`} size={[.06,.69,.06]} position={[w*i,.345,d*j]} color="#424940"/>))}
    </>}
  </group>
}
export function Plan3D({ scene, selected, onSelect }: { scene: SceneGraph; selected?: string; onSelect?: (id:string)=>void; finish?: string }) {
  const {width,height} = scene.building
  const span = Math.max(width,height)
  const [view,setView]=useState('Isometric')
  const [revision,reset]=useState(0)
  const [cutaway,setCutaway]=useState(true)
  const [furniture,setFurniture]=useState(true)
  const room=scene.rooms.find(r=>r.id===selected)
  const bounds=view==='Room focus'?room?.bounds:undefined
  const cx=bounds?bounds.x+bounds.width/2:width/2, cz=bounds?bounds.y+bounds.height/2:height/2
  const distance=bounds?Math.max(bounds.width,bounds.height):span
  const position: [number,number,number]=view==='Top'?[cx,distance*1.8,cz+.001]:view==='Perspective'?[cx+distance*.68,distance*.48,cz+distance*1.12]:[cx+distance*.8,distance*.9,cz+distance*.8]
  return <div className="model-pane"><div className="model-tools"><label>Camera <select value={view} onChange={e=>setView(e.target.value)}>{['Isometric','Perspective','Top','Room focus'].map(name=><option key={name}>{name}</option>)}</select></label><button onClick={()=>{setView('Isometric');reset(n=>n+1)}}>Reset camera</button><label><input type="checkbox" checked={cutaway} onChange={e=>setCutaway(e.target.checked)}/> Cutaway</label><label><input type="checkbox" checked={furniture} onChange={e=>setFurniture(e.target.checked)}/> Furniture</label></div><div className="three"><Canvas key={`${view}:${revision}:${bounds?selected:''}`} frameloop="demand" dpr={[1,1.5]} fallback={<p>3D is unavailable. Switch to Plan to explore the rooms.</p>} camera={{ position, fov:42 }}>
    <color attach="background" args={['#eae3d7']}/><ambientLight intensity={1.15}/><directionalLight position={[-4,8,5]} intensity={2.2}/>
    {scene.rooms.map(room=>{const b=room.bounds; return <mesh key={room.id} onClick={event=>{event.stopPropagation();onSelect?.(room.id)}} position={[b.x+b.width/2,-.06,b.y+b.height/2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[b.width,b.height]}/><meshStandardMaterial color={typeof room.metadata?.floorFinish==='string' && /^#[\da-f]{6}$/i.test(room.metadata.floorFinish)?room.metadata.floorFinish:'#cbb08e'} emissive={room.id===selected?'#705039':'#000000'} emissiveIntensity={.35}/></mesh>})}
    {wallSegments(scene).map(({vertical,at,center,length},index)=><Wall key={index} position={vertical?[at,.55,center]:[center,.55,at]} length={length} vertical={vertical} cutaway={cutaway}/>)}
    {furniture&&scene.furniture.map(item=><FurnitureBox key={item.id} item={item}/>)}
    <OrbitControls makeDefault target={[cx,0,cz]} minDistance={distance*.28} maxDistance={span*4}/>
  </Canvas></div></div>
}
