import { sceneGraphSchema, type SceneGraph } from '../types/sceneGraph'

export function roomCsv(scene: SceneGraph) {
  const cell=(value:string)=>`"${(/^[\s]*[=+@-]/.test(value)?"'"+value:value).replaceAll('"','""')}"`
  return ['Room,Width (m),Depth (m),Area (m²)',...scene.rooms.map(({name,bounds:b})=>[cell(name),b.width,b.height,(b.width*b.height).toFixed(2)].join(','))].join('\r\n')
}

export function downloadScene(scene:SceneGraph, format:'json'|'csv') {
  const plan=sceneGraphSchema.parse(scene)
  const content=format==='json'?JSON.stringify(plan,null,2):roomCsv(plan)
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([content],{type:format==='json'?'application/json':'text/csv;charset=utf-8'}))
  link.download=`${plan.id.replace(/[^a-z0-9_-]/gi,'_')}.${format}`
  link.click()
  const url=link.href
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
