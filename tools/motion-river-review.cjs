const {launch}=require('./render.cjs'),{bundle}=require('./cartoon-build.cjs');
const fs=require('node:fs'),path=require('node:path');
async function review(dir){
  const browser=await launch();
  try{
    const page=await browser.newPage();
    await page.addScriptTag({content:bundle()});
    const data=await page.evaluate(script=>{
      const film=CharCartoon.film(script,{width:1280,height:720});
      if(film.problems.length)throw Error(film.problems.join(' / '));
      const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
      const source=canvas(1280,720),sheet=canvas(1440,1490),g=sheet.getContext('2d');
      const times=[.78,2.42,3.33,4.56,4.9,5.1,5.58,6.47,7.59,8.23,8.85,10.53,11.86,12.85,14.31];
      const held=CharCartoon.kit.HELD;
      let cups=0,oranges=0;
      const cup=held.cup,orange=held.orange;
      held.cup=(...args)=>{
        cups++;cup(...args);
      };
      held.orange=(...args)=>{oranges++;orange(...args)};
      const frames=[], seek=new Map();
      const ctx=source.getContext('2d',{willReadFrequently:true});
      for(let i=0;i<450;i++){
        const t=i/30;
        cups=0;oranges=0;
        film.draw(source,t);
        if(cups!==Number(i>=135 && i<255) || oranges!==Number(i>=255))
          throw Error('Prop count at frame '+i+' cup '+cups+' orange '+oranges);
        const j=times.findIndex(v=>Math.round(v*30)===i);
        if(j>=0){
          const x=j%3*480,y=Math.floor(j/3)*298;
          g.drawImage(source,0,0,1280,720,x,y,480,270);
          g.fillStyle='#143c43';g.fillRect(x,y+270,480,28);
          g.fillStyle='white';g.font='15px Segoe UI';g.fillText(t.toFixed(2)+' s',x+12,y+289);
        }
        if (j>=0) seek.set(i,source.toDataURL());
        // Check the actual red clay fill during the lift and orange pulp
        // during the exchange. A draw call alone can be completely hidden.
        let pixels=0;
        if(cups || oranges) {
          const buf=ctx.getImageData(0,0,1280,720).data;
          const [r,g,b]=cups?[200,98,45]:[249,153,35];
          for(let k=0;k<buf.length;k+=4)
            if(Math.abs(buf[k]-r)<4 && Math.abs(buf[k+1]-g)<4 && Math.abs(buf[k+2]-b)<4) pixels++;
          if(pixels<35) throw Error('Prop obscured at frame '+i+' ('+pixels+' pixels)');
        }
        frames.push({i,cups,oranges,pixels});
      }
      for(const [i,image] of [...seek].reverse()){
        film.draw(source,i/30);
        if(source.toDataURL()!==image)throw Error('Frame changed after seeking to '+i);
      }
      return {frames,image:sheet.toDataURL().split(',')[1]};
    },fs.readFileSync(path.resolve(__dirname,'../src-cartoon/river.char'),'utf8'));
    fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(path.join(dir,'frames.png'),Buffer.from(data.image,'base64'));
    fs.writeFileSync(path.join(dir,'frames.json'),JSON.stringify(data.frames));
    console.log(data.frames.length+' frames verified');
  }finally{await browser.close()}
}
review(process.argv[2]||'motion-review').catch(e=>{console.error(e);process.exitCode=1});
