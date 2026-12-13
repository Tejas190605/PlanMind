import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { SceneGraph } from '../types/sceneGraph'
import { wallSegments } from '../geometry/walls'
const wallMaterial = '#345159'
function Wall({ position, length, vertical = false }: { position: [number, number, number]; length: number; vertical?: boolean }) { return <mesh position={position}><boxGeometry args={vertical ? [.1, 1.15, length] : [length, 1.15, .1]}/><meshStandardMaterial color={wallMaterial}/></mesh> }
function FurnitureBox({ item }: { item: SceneGraph['furniture'][number] }) { const b = item.bounds; return <mesh position={[b.x + b.width / 2, .18, b.y + b.height / 2]}><boxGeometry args={[b.width, .36, b.height]}/><meshStandardMaterial color="#887b68"/></mesh> }
export function Plan3D({ scene, selected, onSelect, finish = '#cbb08e' }: { scene: SceneGraph; selected?: string; onSelect?: (id:string)=>void; finish?: string }) {
  const {width,height} = scene.building
  const span = Math.max(width,height)
  return <div className="three"><Canvas frameloop="demand" dpr={[1,1.5]} fallback={<p>3D is unavailable. Switch to Plan to explore the rooms.</p>} camera={{ position:[width/2+span*.72,span*.85,height/2+span*.8], fov:42 }}>
    <color attach="background" args={['#eae3d7']}/><ambientLight intensity={1.15}/><directionalLight position={[-4,8,5]} intensity={2.2}/>
    {scene.rooms.map(room=>{const b=room.bounds; return <mesh key={room.id} onClick={event=>{event.stopPropagation();onSelect?.(room.id)}} position={[b.x+b.width/2,-.06,b.y+b.height/2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[b.width,b.height]}/><meshStandardMaterial color={room.id===selected?'#bc704d':finish}/></mesh>})}
    {wallSegments(scene).map(({vertical,at,center,length},index)=><Wall key={index} position={vertical?[at,.55,center]:[center,.55,at]} length={length} vertical={vertical}/>)}
    {scene.furniture.map(item=><FurnitureBox key={item.id} item={item}/>)}
    <OrbitControls makeDefault target={[width/2,0,height/2]} minDistance={span*.3} maxDistance={span*4}/>
  </Canvas></div>
}
