// Render the same Cartoon film using a saved local bundle and the working tree.
// node tools/motion-compare.cjs old.js src-cartoon/snack.char output-directory [--video]
const fs = require('node:fs'), path = require('node:path');
const { spawn } = require('node:child_process'), { once } = require('node:events');
const { launch } = require('./render.cjs'), { bundle } = require('./cartoon-build.cjs');
const [old, script, dir, option] = process.argv.slice(2);
async function main() {
  fs.mkdirSync(dir,{recursive:true});
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.addScriptTag({content:fs.readFileSync(old,'utf8')});
    await page.evaluate(()=>{ window.previous = CharCartoon; });
    await page.addScriptTag({content:bundle()});
    const {duration,problems} = await page.evaluate(text=>{
      const engines = [previous, CharCartoon], films = engines.map(c=>c.film(text,{width:960,height:540,captions:false}));
      const canvas = (w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
      const pair = canvas(1920,638), g = pair.getContext('2d'), buffer = canvas(960,540);
      const credit = 'Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)';
      const title = (c, str, x, y, size=22, color='#14343b')=>{
        c.font='600 '+size+'px Segoe UI'; c.fillStyle=color; c.fillText(str,x,y);
      };
      window.renderPair = t=>{
        g.fillStyle='#f1f6f6'; g.fillRect(0,0,1920,638);
        films.forEach((f,i)=>{
          title(g, i?'New motion':'Previous motion', 27+i*960,37,26,i?'#007169':'#536279');
          f.draw(buffer,t); g.drawImage(buffer,960*i,56);
        });
        title(g,credit,24,624,17); title(g,t.toFixed(2)+' s',1800,624,20);
        return pair.toDataURL('image/jpeg',.96).split(',')[1];
      };
      window.study = ()=>{
        const sheet = canvas(1360,1020), c=sheet.getContext('2d');
        c.fillStyle='#f3f6fa'; c.fillRect(0,0,1360,1020);
        const T=films[1].duration;
        if (films[1].transfers?.(T*.5).length) {
          const labels=['Offer','Both hands','Release','Receiver holds it'];
          for(let i=0;i<2;i++) {
            const y=44+i*464;
            if(i){ c.fillStyle='#e4f5ee'; c.fillRect(0,y,1360,466); }
            title(c,i?'New motion':'Previous motion',20,y+32,23,i?'#007169':'#536279');
            [.31,.53,.635,.83].forEach((u,k)=>{
              const t=T*u, f=films[i];
              f.draw(buffer,t);
              const {x,y:cy,z}=f.camera(t);
              const [px,py]=films[1].transfers(t)[0].center;
              const w=z*256, h=z*295;
              const sx=Math.max(0,Math.min(960-w,480+(px-x)*z/2-w/2));
              const sy=Math.max(0,Math.min(540-h,270+(py-cy)*z/2-h/2));
              c.drawImage(buffer,sx,sy,w,h,k*340+3,y+50,334,385);
              if (!i) title(c,labels[k],k*340+20,30,19);
            });
          }
          title(c,credit,22,1002,16);
          return sheet.toDataURL().split(',')[1];
        }
        const poses=[
          ['Profile','krishna','run',.43,.98,'confident'],
          ['Bent elbow','juno','wave',.4,.44,'happy'],
          ['Cup contact','juno','drink',.53,.54,'calm'],
          ['Offering','krishna','give',.53,.56,'happy']
        ];
        for(let i=0;i<2;i++) {
          const y = 46+i*470;
          if(i){c.fillStyle='#e4f5ee';c.fillRect(0,y-20,1360,470);}
          title(c,i?'New motion':'Previous motion',22,y+21,24,i?'#007169':'#536279');
          poses.forEach(([label,character,action,f,view,emotion],n)=>{
            const clip = engines[i].motion.create({character,action,view,emotion,fps:30});
            const x=n*340;
            c.save();c.beginPath();c.rect(x,y+44,340,375);c.clip();
            const z=(n===2?.64:n===3?.56:.52)/clip.B.scale;
            const p=clip.sample(f*clip.duration).p;
            clip.draw(c,clip.duration*f,{follow:true,x:x+(n===0?128:n===1?113:96),y:y+212-p.neck[1]*z*clip.B.scale,size:z,shadow:0});
            c.restore();
            if(!i) title(c,label,x+26,32,19);
          });
        }
        title(c,credit,22,1003,16);
        return sheet.toDataURL().split(',')[1];
      };
      window.poses = ()=>{
        const sheet=canvas(1024,1815), c=sheet.getContext('2d');
        c.fillStyle='#f3f6fa';c.fillRect(0,0,1024,1815);
        title(c,'Previous motion',22,30); title(c,'New motion',534,30);
        const ts=[.11,.26,.39,.53,.79,.97];
        ts.forEach((f,i)=>{
          window.renderPair(f*films[0].duration);
          c.drawImage(pair,0,56,1920,540,0,42+i*288,1024,288);
        });
        title(c,credit,25,1800,16);
        return sheet.toDataURL().split(',')[1];
      };
      return {duration:films[0].duration,problems:films.flatMap(f=>f.problems)};
    },fs.readFileSync(script,'utf8'));
    if(problems.length) throw Error(problems.join('\n'));
    const save = async (name,fn)=>fs.writeFileSync(path.join(dir,name),Buffer.from(await page.evaluate(fn),'base64'));
    await save('detail.png',()=>window.study());
    await save('comparison.png',()=>window.poses());
    if(option!=='--video') return;
    const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-',
      '-c:v','libx264','-threads','4','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',path.join(dir,'comparison.mp4')],{stdio:['pipe','inherit','inherit']});
    const done=once(ff,'close');
    try {
      for(let i=0;i<Math.round(duration*30);i++) {
        const frame = await page.evaluate(t=>window.renderPair(t),i/30);
        if(!ff.stdin.write(Buffer.from(frame,'base64'))) await once(ff.stdin,'drain');
      }
    } finally { ff.stdin.end(); }
    if((await done)[0]) throw Error('FFmpeg could not finish the comparison');
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
