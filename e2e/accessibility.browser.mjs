import { expect,test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

for(const route of ['/','/projects','/studio/courtyard','/compare','/analyze','/case-study']){
  test(`axe critical and serious findings · ${route}`,async({page})=>{
    await page.goto('http://127.0.0.1:5173'+route)
    await page.locator('main').waitFor()
    const results=await new AxeBuilder({page}).analyze()
    expect(results.violations.filter(v=>['critical','serious'].includes(v.impact)).map(v=>({rule:v.id,targets:v.nodes.map(node=>node.target)}))).toEqual([])
  })
}
