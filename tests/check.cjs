// Run from the repository root with Node.js and Playwright installed.
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL('web/index.html').href;
(async()=>{
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage({offline:true,viewport:{width:1024,height:720}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.stack));
    page.on('requestfailed',r=>errors.push(r.url()));
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    page.setDefaultTimeout(4500);
    const open=(mode,lang='en')=>page.goto(url+'?mode='+mode+'&lang='+lang);
    const click=selector=>page.locator(selector).click();
    // The full habitat rendering pass below runs in season regardless of CI date.
    for(const [date,available] of [['2026-10-31',false],['2026-11-01',true],
      ['2026-12-31',true],['2027-01-01',false]]){
      await page.clock.setFixedTime(new Date(date+'T12:00:00'));
      await open('settings');
      assert.equal(await page.locator('[data-spot="12"]').count(),+available);
      await page.evaluate(()=>localStorage.setItem(keyName,JSON.stringify({...defaults,spots:[12],seasonal:false})));
      for(const mode of ['saver','preview']){
        await open(mode);
        assert.equal(await page.locator('.where span').textContent(),available?'Christmas Cove':'Coral reef');
      }
    }
    await page.evaluate(()=>localStorage.removeItem(keyName));
    await page.clock.setFixedTime(new Date('2026-11-01T12:00:00'));
    for(const [lang,width] of [['de',524],['en',1024]]){
      await page.setViewportSize({width,height:720});
      await open('settings',lang);
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await page.locator('article').count(),13);
      const centers=await page.evaluate(()=>['header img','h1'].map(s=>{
        const r=document.querySelector(s).getBoundingClientRect();return r.top+r.height/2;
      }));
      assert.ok(Math.abs(centers[0]-centers[1])<.1);
      for(const i of [1,2,3,0]){
        await click('[data-tab="'+i+'"]');
        assert.equal(await page.evaluate(()=>document.querySelector('section').scrollWidth<=document.querySelector('section').clientWidth),true);
      }
    }
    await click('#single');
    assert.ok(await page.locator('[data-spot="0"]').isDisabled());
    await click('[data-spot="10"]');
    await page.selectOption('[data-key="10"]','60');
    await click('[data-tab="1"]');
    await page.selectOption('[data-key=density]','1.45');
    await click('[data-key=randomOrder]');
    await click('[data-tab="3"]');
    await click('[data-key=eco]');
    await click('#save');
    await open('saver');
    assert.deepEqual(await page.evaluate(()=>[options.spots,options.times[10],atTime(181).place,atTime(241).place,options.eco]),[[0,10],60,10,0,true]);
    assert.deepEqual(await page.evaluate(()=>{
      const cfg={...options,spots:[0,1,12],monitors:'different'};
      return [itinerary(cfg,4,0,1)(0).place,itinerary(cfg,4,0,0)(360).place,itinerary(cfg,11,0,0)(360).place];
    }),[1,0,12]);
    assert.ok(await page.evaluate(()=>{
      const cfg={...options,monitors:'different'};
      const a=itinerary(cfg,3,7,0),b=itinerary(cfg,3,7,1);
      return [0,59,61,150,179,181,239,240,269].every(t=>a(t).place!==b(t).place);
    }));
    await page.setViewportSize({width:1920,height:1080});
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.water').evaluate(c=>c.width),1280);
    await page.setViewportSize({width:960,height:600});
    for(let i=0;i<13;i++){
      await page.evaluate(i=>localStorage.setItem(keyName,JSON.stringify({...options,spots:[i],seasonal:false})),i);
      await open('saver');
      await page.waitForTimeout(160);
      assert.equal(await page.evaluate(()=>firstPlace),i);
      assert.equal(await page.locator('#tank button:visible').count(),0);
      assert.equal(await page.locator('.water').evaluate(c=>c.toDataURL().length>15000),true);
    }
    await page.evaluate(()=>localStorage.removeItem(keyName));
    await open('desktop');
    await click('.bait');
    await click('.next');
    await click('.prev');
    await click('.lens');
    await click('.snap');
    await page.locator('.keep').click({timeout:20000});
    await page.waitForFunction(()=>document.querySelector('.keep').textContent.startsWith('Saved'));
    await page.reload();
    await click('.log');
    await click('.galleryOpen');
    await page.waitForSelector('.album img');
    assert.equal(await page.locator('.album img').count(),1);
    assert.deepEqual(errors,[]);
    console.log('Offline checks passed: languages, header, 13 habitats, display schedule, eco, desktop, camera and gallery.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
