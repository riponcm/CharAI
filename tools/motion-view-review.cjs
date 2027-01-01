const { launch } = require('./render.cjs');
const { bundle } = require('./cartoon-build.cjs');
const fs = require('node:fs'), path = require('node:path');

// Isolate the far arm's contribution by rendering the same frame twice.
// Only the diagnostic copy has a switch. Normal drawings use the torso,
// clothing and near arm as occluders without visibility thresholds.
async function review(dir,source) {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    const code = source ? fs.readFileSync(source,'utf8') : bundle();
    const mark = 'if (!top && !pipe) arm(A.armF);';
    if (!code.includes(mark)) throw Error('Far arm draw pass changed');
    await page.addScriptTag({content:code.replace(mark,'if (!window.skipFar && !top && !pipe) arm(A.armF);')});
    const rows = await page.evaluate(()=>{
      const canvas = Object.assign(document.createElement('canvas'),{width:340,height:440});
      const g = canvas.getContext('2d',{willReadFrequently:true});
      const rows = [];
      for (const character of Object.keys(CharCartoon.people())) {
        for (const flip of [false,true]) {
          const count = (clip,fraction)=>{
            const frame = skip=>{
              window.skipFar = skip;
              g.clearRect(0,0,340,440);
              const {p}=clip.draw(g,fraction*clip.duration,{follow:true,x:170,y:420,size:.39/clip.B.scale,shadow:0,flip});
              if(p.out.A.armF.top) throw Error('Probe requires a far arm behind the chest');
              return g.getImageData(0,0,340,440).data;
            };
            const on=frame(false),off=frame(true);
            let pixels=0;
            for(let i=0;i<on.length;i+=4) {
              if(Math.abs(on[i+3]-off[i+3])>12 || Math.abs(on[i]-off[i])>12 ||
                 Math.abs(on[i+1]-off[i+1])>12 || Math.abs(on[i+2]-off[i+2])>12) pixels++;
            }
            return pixels;
          };
          const clip=(view,action='walk')=>CharCartoon.motion.create({action,view,character,fps:30});
          const side=clip(1);
          const rest=[0,.25,.5,.75,1].map(view=>count(clip(view),0));
          const swing=Math.max(...[.28,.35,.42,.49,.56,.63].map(t=>count(side,t)));
          const speak=count(clip(1,'explain'),.45);
          const point=count(clip(1,'point'),.45);
          rows.push({character,flip,rest,swing,speak,point});
        }
      }
      return rows;
    });
    fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(path.join(dir,source?'visibility-before.json':'visibility.json'),JSON.stringify(rows,null,2));
    const avg=fn=>Math.round(rows.reduce((n,r)=>n+fn(r),0)/rows.length);
    console.log({samples:rows.length,rest:[0,1,2,3,4].map(i=>avg(r=>r.rest[i])),swing:avg(r=>r.swing),speak:avg(r=>r.speak),point:avg(r=>r.point)});
    if (!source) for (const {character,rest,swing,speak,point} of rows) {
      if (!(rest[4]<rest[0]*.25 && swing>rest[4]+100 && speak<rest[0]*.5 && point>rest[4]+100)) {
        throw Error(character+' has unexpected profile visibility');
      }
    }
  } finally { await browser.close(); }
}
review(process.argv[2] || 'motion-review',process.argv[3]).catch(e=>{console.error(e);process.exitCode=1;});
