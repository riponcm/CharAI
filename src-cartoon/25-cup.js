// A stationary support in actor coordinates for a standing drink cue.
// The cup changes parent only while the grip is at the support.
const MotionCup = (() => {
  function position(p,B,home,u,locks=[]) {
    const a=p.armF, c=a.contact, edge=Math.min(u,1-u);
    const ramp=(lo,hi)=>E.io(clamp((edge-lo)/(hi-lo)));
    const lift=ramp(.18,.265), close=ramp(.105,.14);
    const offset=37*B.arm;
    const dock=p.dock={x:home[0],y:home[1]+offset,held:edge>=.14};
    if (lift<1) {
      const shift=[(dock.x-c.center[0])*(1-lift),(dock.y-c.center[1])*(1-lift)];
      const move=v=>[v[0]+shift[0],v[1]+shift[1]];
      a.w=move(a.w);
      c.center=move(c.center);
      c.rim=move(c.rim);
      c.pads=c.pads.map(move);
    }
    if (!dock.held) {
      const reach=ramp(.01,.14);
      const s=p.rig.armF;
      const start=[s[0]+32*B.arm,s[1]+188*B.arm];
      a.w=mix(start,a.w,reach);
      const arc=Math.sin(Math.PI*reach);
      a.w[0]-=25*B.arm*arc;
      a.w[1]-=42*B.arm*arc;
      a.abs=lerp(76,a.abs,ramp(.012,.118));
      a.aw=1;
      // Open the same hand that will grip the cup. The independent cup
      // stays on the stand until the last pad has landed.
      c.hideItem=true;
      c.amount=close;
      c.gap=null;
      const tips=[[46,-24],[96,-9],[99,1],[91,10],[78,16]];
      c.chains=c.chains.map(([base,mid,tip],i)=>{
        const end=mix(tips[i],tip,close);
        const joint=mix(mix(base,end,.5),mid,close);
        return [base,[...joint,mid[2]],[...end,tip[2]]];
      });
    }
    if (close<1 && p.head.eye && !locks.includes('head')) {
      p.head.eye.px=lerp(.58,p.head.eye.px,close);
      p.head.eye.py=lerp(.58,p.head.eye.py,close);
    }
  }
  function paint(p,B) {
    const {x,y,held}=p.dock, top=y+4*B.hand;
    const scale=B.scale*(p.size||1);
    place(p.x,p.y,0,p.flip?-scale:scale,scale,()=>{
      const w=48*B.hand;
      fill(ell(x,0,w*1.35,11),'rgba(48,60,36,.22)');
      shape(poly([[x-18,top],[x+18,top],[x+25,-28],[x+44,-15],[x+44,0],
        [x-44,0],[x-44,-15],[x-25,-28]]),'#995534');
      shape(poly([[x-w*.55,top],[x+w,top],[x+w,top+19],[x-w*.55,top+19]]),'#d0904c');
      line(curve([[x-6,top+25],[x-10,-32]]),5,'#c88049');
      if (!held) place(x,y,0,B.hand,B.hand,()=>HELD.cup());
    });
  }
  return {position,paint};
})();
