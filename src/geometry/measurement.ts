export type PlanPoint={x:number;y:number}

export function distanceLabel(a:PlanPoint,b:PlanPoint,imperial=false){
  const meters=Math.hypot(b.x-a.x,b.y-a.y)
  return imperial?`${(meters/.3048).toFixed(2)} ft`:`${meters.toFixed(2)} m`
}
