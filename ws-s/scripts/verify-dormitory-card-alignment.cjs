const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'C:/Users/12778/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async () => {
 const browser = await chromium.launch({headless:true, executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
  const page = await browser.newPage();
  await page.addInitScript(() => sessionStorage.setItem('visitor-user', JSON.stringify({username:'test',role:'DORM_ADMIN'})));
  const numbers=[202,204,206,208,210,212,214,216,201,203,205,207,209,211,213,215,217,218];
  const rooms = numbers.map((number,i) => ({id:i+1,buildingId:1,roomNo:String(number),floorNo:2,roomType:i<8?'标间':'单间',enabled:number!==201,livable:true,beds:Array.from({length:i<8?2:1},(_,j)=>({id:i*2+j+1,roomId:i+1,label:'床位',bedCode:`B${i}-${j}`,enabled:true}))}));
  await page.route('**/api/visitor/**', route => {
   assert.equal(route.request().method(),'GET');
   const path = new URL(route.request().url()).pathname;
   return route.fulfill({json:path.endsWith('/resources/tree')?{buildings:[{building:{id:1,name:'盛心公寓',enabled:true},rooms}]}:path.endsWith('/statistics')?{summary:{},buildings:[],categories:[],statuses:[]}:[]});
  });
  await page.goto(process.env.SCOPE_URL || 'http://127.0.0.1:5173/visitor/dormitory');
  await page.locator('.dorm-nav button').filter({hasText:'可视化平面图'}).click();
  for(const width of [1663,1280,768]) {
   await page.setViewportSize({width,height:1000});
   const rows=await page.locator('.fp-row').evaluateAll(rows=>rows.map(row=>Array.from(row.children).map(el=>{const r=el.getBoundingClientRect();return {x:r.x,width:r.width,height:r.height};})));
   assert.equal(rows.length,2);
   assert.equal(await page.locator('.fp-row').first().locator('.fp-stair').count(),2,'Both ends have stairs');
   assert.equal(rows[0].length,rows[1].length,'Every south room has an opposite north card');
   assert.equal(await page.locator('.fp-row').last().locator('.fp-room strong').first().innerText(),'201');
   assert.equal(await page.locator('.fp-row').last().locator('.fp-room strong').last().innerText(),'218');
   assert.ok(await page.locator('.fp-row .fp-room').evaluateAll(cards=>cards.every(card=>Array.from(card.querySelectorAll('.fp-beds button')).every(b=>b.getBoundingClientRect().bottom<=card.getBoundingClientRect().bottom))), 'Every bed stays visible inside its card');
   for(let i=0;i<rows[0].length;i++) {
    assert.ok(Math.abs(rows[0][i].x-rows[1][i].x)<1,'North/south columns align');
    assert.ok(Math.abs(rows[0][i].width-rows[1][i].width)<1,'Stair and room widths match');
    assert.ok(Math.abs(rows[0][i].height-rows[1][i].height)<1,'Stair and room heights match');
   }
  }
  if(process.env.QA_OUTPUT_DIR){require('node:fs').mkdirSync(process.env.QA_OUTPUT_DIR,{recursive:true});await page.setViewportSize({width:1663,height:1000});await page.screenshot({path:process.env.QA_OUTPUT_DIR+'/aligned-cards.png',fullPage:true});}
  console.log('Floorplan stair, twin and single cards align at desktop and narrow widths');
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
