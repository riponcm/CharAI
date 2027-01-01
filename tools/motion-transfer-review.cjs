// Check both the world-space handoff and the orange visible in the rendered
// film. Run with a local output folder. No reference media is needed.
const { launch } = require('./render.cjs');
const { bundle } = require('./cartoon-build.cjs');
const fs = require('node:fs'), path = require('node:path');
async function review(dir) {
  const browser=await launch();
  try {
    const page=await browser.newPage();
    await page.addScriptTag({content:bundle()});
    const result=await page.evaluate(script=>{
      const movie=CharCartoon.film(script,{width:1280,height:720});
      if(movie.problems.length) throw Error(movie.problems.join('\n'));
      const canvas=document.createElement('canvas'), g=canvas.getContext('2d',{willReadFrequently:true});
      let draws=0, maxStep=0, maxGap=0, shared=0;
      const held=CharCartoon.kit.HELD, orange=held.orange;
      held.orange=(...args)=>{ draws++; orange(...args); };
      // Sample the actual arm after IK, at the same point as the sleeve.
      const {MotionCloth,CAST}=CharCartoon.kit, solve=MotionCloth.solve;
      let spare;
      MotionCloth.solve=R=>{
        if(R.C===CAST.krishna) {
          const a=R.A.armF;
          spare={elbow:a.e,wrist:a.w,angle:a.abs,roll:a.roll,curl:a.hand.f[0][1]};
        }
        return solve(R);
      };
      const frames=[],changes=[], stills=new Map();
      const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
      for(let i=0;i<movie.duration*30;i++) {
        const t=i/30, q=movie.transfers(t)[0], camera=movie.camera(t);
        draws=0; spare=null; movie.draw(canvas,t);
        if(!spare) throw Error('Missing arm solve on frame '+i);
        if(draws!==1) throw Error('Frame '+i+' drew '+draws+' oranges');
        const z=camera.z*canvas.width/1920;
        const x=canvas.width/2+(q.center[0]-camera.x)*z, y=canvas.height/2+(q.center[1]-camera.y)*z;
        const r=Math.round(31*z), data=g.getImageData(Math.round(x)-r,Math.round(y)-r,2*r,2*r).data;
        let pixels=0;
        // Count the fruit's bright midtone, excluding the darker edge and leaf.
        for(let n=0;n<data.length;n+=4) if(Math.abs(data[n]-249)<6 &&
          Math.abs(data[n+1]-153)<6 && Math.abs(data[n+2]-35)<6) pixels++;
        if(pixels<.15*r*r) throw Error('Orange obscured at frame '+i);
        for (const hand of [q.from,q.to]) if(hand.grip===1) maxGap=Math.max(maxGap,dist(hand.center,q.center));
        if(q.from.grip===1 && q.to.grip===1) shared++;
        if(i) {
          const prev=frames[i-1];
          if(dist(prev.spare.wrist,spare.wrist)>7) throw Error('Free wrist jump at frame '+i);
          if(prev.owner!==q.owner) changes.push({frame:i,time:t,owner:q.owner});
          maxStep=Math.max(maxStep,dist(prev.center,q.center));
        }
        frames.push({i,t,owner:q.owner,phase:q.phase,center:q.center,draws,pixels,spare});
        if([0,88,97,98,110,165].includes(i)) stills.set(i,canvas.toDataURL());
      }
      for(const [i,image] of [...stills].reverse()){
        movie.draw(canvas,i/30);
        if(canvas.toDataURL()!==image) throw Error('Seeking changed frame '+i);
      }
      const span=fn=>{
        const samples=frames.map(f=>fn(f.spare));
        return Math.max(...samples)-Math.min(...samples);
      };
      const lift=span(a=>a.wrist[1]), turn=span(a=>a.angle), curl=span(a=>a.curl);
      // In profile a relaxed arm swings mainly along the floor. Check
      // travel and articulation without demanding a high backward lift.
      const travel=Math.hypot(span(a=>a.wrist[0]),lift), roll=span(a=>a.roll);
      if(travel<20 || turn<12 || curl<5 || roll<5) throw Error('Free hand lost its follow-through');
      return {summary:{count:frames.length,changes,shared,maxStep,maxGap,lift,travel,turn,roll,curl,seekChecks:stills.size},frames};
    },fs.readFileSync(path.resolve(__dirname,'../src-cartoon/orange.char'),'utf8'));
    fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(path.join(dir,'transfer.json'),JSON.stringify(result,null,2));
    console.log(result.summary);
  } finally { await browser.close(); }
}
review(process.argv[2] || 'motion-review').catch(e=>{console.error(e);process.exitCode=1;});
