// Run a local browser smoke test and write review material outside the engine.
const { launch } = require('./render.cjs');
const { pathToFileURL } = require('node:url');
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert/strict');
async function review(dir) {
  fs.mkdirSync(dir, {recursive:true});
  const browser = await launch(), errors = [];
  try {
    const page = await browser.newPage();
    page.on('pageerror', e=>errors.push(e.message));
    await page.setViewport({width:1400,height:990});
    await page.goto(pathToFileURL(path.resolve(__dirname,'../motion-lab/index.html')).href);
    await page.waitForFunction('typeof audit !== "undefined" && audit !== null', {timeout:12000}).catch(e=>{throw Error(errors.join(' / ') || e.message);});
    await page.evaluate(()=>seek(1.25));
    await page.screenshot({path:path.join(dir,'inspector.png'),fullPage:true});
    await page.select('#thenAction','point');
    await page.waitForFunction('clip.clips && audit !== null');
    await page.evaluate(()=>seek(clip.clips[0].duration));
    assert.deepEqual(await page.evaluate(()=>CharCartoon.film(script()).problems),[]);
    assert.equal(await page.evaluate(()=>clip.sample(t).phase),'Transition');
    await page.screenshot({path:path.join(dir,'transition.png'),fullPage:true});
    await page.select('#thenAction','');
    await page.select('#action','drink');
    await page.waitForFunction('clip.options.action==="drink" && audit !== null');
    await page.evaluate(()=>seek(1.6));
    assert.ok(await page.evaluate(()=>!$('contactInfo').hidden && clip.sample(t).p.armF.contact.engaged));
    await page.click('#next'); await page.click('#bones'); await page.click('#paths');
    assert.ok(await page.evaluate(()=>t>1.25 && on('bones') && on('paths')));
    await page.screenshot({path:path.join(dir,'contact.png'),fullPage:true});
    await page.select('#action','run');
    await page.waitForFunction('clip.travel && audit !== null');
    await page.evaluate(()=>seek(clip.duration*.52));
    await page.screenshot({path:path.join(dir,'run.png'),fullPage:true});
    await page.select('#action','sitexplain'); await page.select('#character','shiva');
    await page.waitForFunction('clip.options.character==="shiva" && audit !== null');
    await page.evaluate(()=>seek(1.14));
    await page.screenshot({path:path.join(dir,'seated.png'),fullPage:true});
    const report = await page.evaluate(()=>{
      const results = [], castChecks = [], ctx = document.createElement('canvas').getContext('2d');
      const sheet = document.createElement('canvas'), c = sheet.getContext('2d');
      sheet.width=1480; sheet.height=1220;
      c.fillStyle='#f3f8f7'; c.fillRect(0,0,sheet.width,sheet.height);
      for (const [row,[character,action]] of [['juno','wave'],['shiva','sitexplain'],['krishna','run'],['radha','jump']].entries()) {
        const a = M.create({character,action,fps:30,emotion:'happy'});
        c.font='600 18px Segoe UI'; c.fillStyle='#13655a'; c.fillText(names[character]+'    /    '+action,22,row*298+27);
        const times = action==='run' ? [.41,.44,.47,.50,.53,.56] : action==='jump' ? [.07,.19,.36,.51,.78,.93] : [0,.13,.23,.5,.84,1];
        times.forEach((v,i)=>{
          const z = 225/((-CharCartoon.kit.fit(a.C,CharCartoon.kit.POSES[a.rest]).neck[1]+390*a.B.head)*a.B.scale);
          a.draw(c,v*a.duration,{x:120+245*i,y:row*298+275,size:z,follow:true});
        });
      }
      c.font='14px Segoe UI'; c.fillStyle='#334854';
      c.fillText('Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)',22,1204);
      // Check every exposure and paint five representative frames for each pairing.
      for (const action of M.actions) {

        for (const character of Object.keys(names)) {
          const b=M.create({character,action,fps:30});
          const {frames,flags,drift,peak,error,supports}=MotionReview.scan(b,ctx,30);
          const row = {character, action, samples:frames.length, flags, drift, peak, error, supports};
          castChecks.push(row);
          if (character === 'juno') results.push(row);
          for (const v of [0,.22,.48,.79,1]) {
            const pose=b.draw(ctx,b.duration*v);
            if(!Object.values(pose.joints).flat().every(Number.isFinite)) throw Error(character+' '+action);
          }
        }
        $('action').value=action; update(true);
        const film=CharCartoon.film(script());
        if(film.problems.length) throw Error(film.problems.join(', '));
      }
      return {results, castChecks, sheet:sheet.toDataURL(),cast:Object.keys(names).length};
    });
    fs.writeFileSync(path.join(dir,'poses.png'),Buffer.from(report.sheet.split(',')[1],'base64'));
    delete report.sheet;
    fs.writeFileSync(path.join(dir,'cast.json'),JSON.stringify(report.castChecks,null,2));
    console.log(report.castChecks.length, 'clips,', report.castChecks.reduce((n,c)=>n+c.samples,0), 'samples,',
      report.castChecks.filter(c=>c.flags.length).length, 'clips with review hints');
    delete report.castChecks;
    fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(report,null,2));
    console.log('Checked '+report.cast+' Cartoon people. Review hints for Juno:');
    for (const row of report.results) console.log(row.action, row.flags.length, row.flags.map(f=>f.kind).filter((v,i,a)=>a.indexOf(v)===i).join(', '));
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
}
review(process.argv[2] || 'motion-review').catch(e=>{console.error(e);process.exitCode=1;});
