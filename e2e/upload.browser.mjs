import { expect,test } from '@playwright/test'

const cases=[
  ['missing configuration',503,{success:false,error:{code:'AI_UNAVAILABLE',message:'Plan analysis is temporarily unavailable.'}},/temporarily unavailable/,2],
  ['bad request',400,{success:false,error:{message:'Choose another plan.'}},/Choose another plan/,1],
  ['rate limit',429,{success:false,error:{message:'Retry shortly.'}},/Retry shortly/,2],
  ['server fault',500,{success:false},/unavailable/,2],
  ['network interruption',0,null,/unreachable/,2],
  ['API timeout',408,{success:false},/timed out/,1],
  ['malformed JSON',200,'not JSON',/malformed or incomplete/,1],
  ['invalid scene',200,{success:true,plan:{}},/malformed or incomplete/,1],
]
for(const [label,status,body,message,retries] of cases){
  test(`mocked upload · ${label}`,async({page})=>{
    let calls=0
    await page.route('**/api/analyze',async route=>{
      calls++
      if(!status)await route.abort()
      else await route.fulfill({status,contentType:'application/json',body:typeof body==='string'?body:JSON.stringify(body)})
    })
    await page.goto('http://127.0.0.1:5173/analyze')
    await page.locator('input[type=file]').setInputFiles('docs/screenshots/phase3/measurement.png')
    await page.getByRole('button',{name:'Analyze floor plan'}).click()
    await expect(page.getByRole('status')).toContainText(message)
    await expect(page.getByRole('link',{name:'Open a synthetic guest project'})).toBeVisible()
    expect(calls).toBe(retries)
  })
}
