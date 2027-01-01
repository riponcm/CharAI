'use strict';
const $ = id => document.getElementById(id), M = CharCartoon.motion;
const canvas = $('stage'), g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
const hidden = document.createElement('canvas').getContext('2d'), video = $('video');
let clip, audit, t = 0, playing = true, then = 0, timer, objectURL;
const read = k => +$(k).value, on = k => $(k).checked;
const names = CharCartoon.people(), fingers = ['Thumb','Index','Middle','Ring','Little'];
const choices = (id, list, selected) => {
  $(id).replaceChildren();
  for (const item of list) $(id).add(new Option(Array.isArray(item) ? item[1] : item, Array.isArray(item) ? item[0] : item));
  $(id).value = selected;
};
choices('character',Object.entries(names),'juno');
choices('action',M.actions,'wave');
function chainChoices() {
  const alone = ['sitexplain','drink','give'], action = $('action').value;
  const allowed = alone.includes(action) ? [] : M.actions.filter(a=>!alone.includes(a) && a!==action);
  const next = $('thenAction').value;
  choices('thenAction',[['','Single action'],...allowed],allowed.includes(next)?next:'');
  $('thenAction').disabled = !allowed.length;
}
chainChoices();
choices('emotion',M.emotions,'happy');
choices('hand',[['','Automatic'],...M.hands],'');
choices('fps',M.rates.map(x=>[x,x+' fps']),30);
for (const id of ['handFPS','faceFPS']) choices(id,[['','Match body'],...M.rates],'');
function slider(group,id,title,min,max,step,value) {
  const label = document.createElement('label');
  label.className = 'slider';
  label.innerHTML = title+'<output id="'+id+'Value"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'">';
  $(group).append(label);
}
slider('sliders','intensity','Intensity',0,1,.01,.82);
slider('sliders','view','Front to profile',0,1,.01,.44);
slider('sliders','tempo','Action speed',.25,2,.05,1);
slider('sliders','distance','Travel distance',120,2400,20,1300);
slider('easing','easeIn','First control',0,1,.01,0);
slider('easing','easeOut','Second control',0,1,.01,1);
slider('handSliders','spread','Finger spread',0,2,.05,1);
fingers.forEach((name,i)=>slider('fingerSliders','curl'+i,name,0,1,.01,.1));
slider('targetSliders','tx','Target X',-350,700,5,380);
slider('targetSliders','ty','Target Y',-1000,0,5,-590);
for (const k of M.locks) $('locks').insertAdjacentHTML('beforeend','<label><input type="checkbox" id="lock'+k+'"> '+k+'</label>');
function options() {
  const action = $('action').value;
  const o = { character:$('character').value, action, emotion:$('emotion').value, intensity:read('intensity'),
    view:read('view'), speed:read('tempo'), fps:read('fps'), secondary:on('secondary'), correctives:on('correctives') };
  if (CharCartoon.kit.MotionStride.actions.includes(action)) o.distance = read('distance');
  else {
    o.locks = M.locks.filter(k=>on('lock'+k));
    o.spread = read('spread');
    if (read('easeIn') || read('easeOut') !== 1) o.curve = [read('easeIn'),read('easeOut')];
    if ($('hand').value) o.hand = $('hand').value;
    if (on('manual')) o.fingerCurl = fingers.map((_,i)=>read('curl'+i));
    if (on('target') && action === 'point') o.target = [read('tx'),read('ty')];
    for (const k of ['faceFPS','handFPS']) if (read(k)) o[k] = read(k);
  }
  return o;
}
function sequenceOptions() {
  const first = options(), action = $('thenAction').value;
  if (!action) return [first];
  const {character, emotion, intensity, speed, fps, secondary, correctives} = first;
  return [first, { character, action, emotion, intensity, speed, fps, secondary, correctives,
    view: CharCartoon.kit.MotionStride.actions.includes(action) ? .95 : .48 }];
}
function script() {
  const { character, action, hand, locks, curve, fingerCurl, target, ...params } = options();
  if (curve) [params.easeIn, params.easeOut] = curve;
  if (hand) params.shape = hand;
  if (target) [params.tx,params.ty] = target;
  if (locks?.length) params.lock = locks.join('+');
  if (fingerCurl) params.curl = fingerCurl.join('/');
  const args = Object.entries(params).map(([k,v])=>k+'='+(typeof v === 'boolean'?Number(v):v));
  const start = -clip.sample(clip.duration).x/2 * (on('mirror')?-1:1);
  const next = clip.clips?.[1], more = [];
  if (next) {
    const offset = Math.round(clip.clips[0].duration*100000)/100000;
    const q = next.options;
    more.push(offset+' A: motion('+q.action+', speed='+q.speed+', fps='+q.fps+', view='+q.view+
      ', emotion='+q.emotion+', intensity='+q.intensity+', secondary='+Number(q.secondary)+', correctives='+Number(q.correctives)+')');
  }
  return ['film "Motion study" '+(Math.ceil(1000*clip.duration)/1000)+'s','place grove day',
    'actor A = cartoon '+character+' at '+start+' facing '+(on('mirror')?'left':'right'),
    '0 camera: follow(A, zoom='+([action,next?.options.action].includes('jump')?.68:.84)+', cut=1)',
    '0 A: motion('+[action,...args].join(', ')+')',...more].join('\n')+'\n';
}
function save(name, data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], {type:'text/plain'})); a.download = name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function update(reset=false) {
  const f = clip ? t/clip.duration : 0;
  const list = sequenceOptions(), o = list[0];
  clip = list.length === 1 ? M.create(o) : M.sequence(list);
  $('transitionNote').hidden = !clip.clips;
  t = reset ? 0 : clip.duration*f;
  $('gesture').hidden = !!o.distance;
  $('distance').parentNode.hidden = !o.distance;
  $('fingerSliders').hidden = !on('manual');
  $('target').parentNode.hidden = o.action !== 'point';
  $('targetSliders').hidden = !o.target;
  for (const input of document.querySelectorAll('.slider input')) $(input.id+'Value').value = input.value;
  const cx = $('curve').getContext('2d'), ease = M.easing(o.curve || [0,1]);
  cx.clearRect(0,0,480,144);
  stroke(cx,Array.from({length:61},(_,i)=>[4+i*472/60,140-136*ease(i/60)]),'#00766e',5);
  const holder = $('keys'); holder.replaceChildren();
  let end = 0;
  for (const k of clip.keys) {
    const btn = document.createElement('button'), x = k.t/clip.duration, final = k===clip.keys.at(-1);
    const room = holder.clientWidth * x;
    if (!final && x && (room < end + 45 || holder.clientWidth-room < 96)) continue;
    btn.textContent = k.label; btn.title = k.t.toFixed(3)+' s'; btn.style.left = (100*x)+'%';
    btn.onclick = ()=>seek(k.t); holder.append(btn);
    end = room + btn.offsetWidth * (x ? .5 : 1);
  }
  audit = null; clearTimeout(timer);
  $('flags').textContent = 'Checking motion…'; $('export').disabled = true;
  timer = setTimeout(()=>{
    audit = MotionReview.scan(clip,hidden,Math.min(o.fps,60)); then = performance.now();
    $('flags').replaceChildren(); $('export').disabled = false;
    if (!audit.flags.length) $('flags').textContent = 'No review flags in '+audit.frames.length+' samples.';
    for (const f of audit.flags) {
      const b = document.createElement('button'); b.textContent = f.t.toFixed(2)+'s  '+f.side+' '+f.kind;
      b.onclick = ()=>seek(f.t); $('flags').append(b);
    }
    draw();
  },140);
  draw();
}
function stroke(ctx, points, color, width) {
  ctx.beginPath(); for (const p of points) ctx.lineTo(...p);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
const chains = [['head','neck','pelvis']];
for (const s of ['near','far']) chains.push(['neck',s+'Shoulder',s+'Elbow',s+'Wrist'],['pelvis',s+'Hip',s+'Knee',s+'Ankle',s+'Toe']);
function pane(left, width, before) {
  const B = clip.B, z = ((clip.clips || [clip]).some(c=>c.options.action==='jump') ? 550 : 660)/((-CharCartoon.kit.fit(clip.C,CharCartoon.kit.POSES[clip.rest]).neck[1] + 415*B.head)*B.scale);
  const x = left+width*.49, y = H-68, flip = on('mirror'), scale = B.scale*z, dir = flip ? -1 : 1;
  const opts = { x,y,flip,size:z,before,follow:true,shadow:0 };
  const project = p=>[x+dir*p[0]*scale,y+p[1]*scale];
  g.save(); g.beginPath(); g.rect(left,0,width,H); g.clip();
  g.fillStyle = before ? '#f1f4f8' : '#f0f9f6'; g.fillRect(left,0,width,H);
  g.font = '600 23px Segoe UI'; g.fillStyle = before ? '#536279' : '#007169';
  const title = clip.clips ? (before ? 'Separate' : 'Connected')+'   /   '+clip.clips.map(c=>c.options.action).join(' + ')
    : (before ? 'Original poses   /   '+clip.original : 'Motion   /   '+clip.options.action);
  g.fillText(title,left+28,42);
  stroke(g,[[left,y+1],[left+width,y+1]],'#bacdd0',2);

  g.fillStyle = '#14263412'; g.beginPath(); g.ellipse(x,y,170*scale,17*scale,0,0,Math.PI*2); g.fill();
  if (!before && on('onion')) for (const f of [-3,3]) {
    g.save(); g.globalAlpha=.14; clip.draw(g,t+f/clip.options.fps,opts); g.restore();
  }
  const frame = clip.draw(g,t,opts), j = frame.joints;
  if (clip.travel) {
    const dx = frame.x*dir*z;
    for (let i=-90; i<90; i++) {
      const px = x+i*110*z-dx;
      stroke(g,[[px,y+3],[px,y+12]],'#9ab1b3',2);
    }
  }
  if (!before) {
    if (on('paths') && audit) for (const [k,c] of [['nearWrist','#bc2788'],['farWrist','#087ecc'],['pelvis','#a0580c'],['nearAnkle','#bc2788'],['farAnkle','#087ecc']]) {
      stroke(g,audit.frames.map(q=>project(q.joints[k])),c,3);
    }
    if (on('bones')) {
      for (const chain of chains) stroke(g,chain.map(k=>project(j[k])),'#005bcc',4);
      for (const pt of Object.values(j)) {
        g.beginPath(); g.arc(...project(pt),7,0,Math.PI*2); g.fillStyle='#ef0076'; g.fill();
      }
    }
    const contact = frame.contact;
    $('contactInfo').hidden = !contact;
    if (contact) {
      const rim = contact.engaged ? Math.hypot(...contact.lip.map((n,i)=>n-contact.rim[i])) : null;
      $('contactInfo').textContent = contact.item+'   /   5 finger pads   /   max gap '+contact.gap.toFixed(2)+' px'+
        '   /   clearance '+contact.clearance.toFixed(1)+' px'+(rim == null ? '' : '   /   rim to lip '+rim.toFixed(2)+' px');
      if (on('bones')) for (const pt of [...contact.pads, contact.rim]) {
        g.beginPath(); g.arc(...project(pt),4.8,0,Math.PI*2);
        g.fillStyle='#ffca34';g.fill();g.strokeStyle='#674111';g.lineWidth=1.6;g.stroke();
      }
    }
    if (on('labels')) {
      g.font='600 19px Segoe UI';
      for (const k of ['head','nearElbow','farWrist','pelvis','nearKnee','farAnkle']) {
        const [a,b]=project(j[k]); g.lineWidth=5; g.strokeStyle='white'; g.fillStyle='#133a5e';
        g.strokeText(k,a+10,b); g.fillText(k,a+10,b);
      }
    }
    if (frame.contacts) {
      g.fillStyle='#306259';g.font='600 21px Segoe UI';
      g.fillText('Near  '+frame.contacts.near+'     Far  '+frame.contacts.far,left+30,H-18);
    }
    $('phase').textContent = frame.phase;
  }
  g.restore(); return frame;
}
function graph(frame) {
  const k = $('joint').value, a = MotionReview.measure(frame,null,0,clip.B.scale).angles[k];
  const {frames,drift,supports} = audit, pos = t/clip.duration;
  const i = Math.min(frames.length-1,Math.round(t / frames[1].t));
  const v = frames.map(f=>f.speeds[k]), peak = Math.max(...v,1);
  const c = $('graph').getContext('2d'); c.clearRect(0,0,1220,116);
  stroke(c,v.map((n,j)=>[j*1220/(v.length-1),112-n*108/peak]),'#00776e',3);
  stroke(c,[[pos*1220,0],[pos*1220,116]],'#c64170',3);
  const stats = [['Angle',Math.round(Math.abs(a))+'°'],['Speed',Math.round(v[i])+' px/s'],['Peak wrist',Math.round(audit.peak)+' px/s'],['Foot drift',supports?drift.toFixed(2)+' px':'N/A']];
  $('stats').innerHTML = stats.map(([name,n])=>'<div>'+name+'<b>'+n+'</b></div>').join('');
}
function draw() {
  const mode = $('mode').value, pair = mode !== 'new';
  if (mode==='compare') pane(0,W/2,true);
  if (mode==='ref' && video.readyState && !video.seeking) {
    const goal = Math.min(video.duration, t+read('offset'));
    if (Math.abs(video.currentTime-goal)>.017) video.currentTime = goal;
  }
  const f = pane(pair?W/2:0,pair?W/2:W,false);
  if (audit) graph(f);
  $('time').value = t.toFixed(2)+' / '+clip.duration.toFixed(2)+'s';
  $('scrub').value = t/clip.duration;
}
function seek(at) {
  playing = false; $('play').textContent='Play'; t = Math.min(clip.duration,Math.max(0,at)); draw();
}
function step(n) { seek((Math.round(t*clip.options.fps)+n)/clip.options.fps); }
function toggle() { playing = !playing; $('play').textContent = playing ? 'Pause' : 'Play'; }
function tick(now) {
  if (playing && then) { t = (t+Math.max(0,Math.min(.15,(now-then)/1000))*parseFloat($('speed').value))%clip.duration; draw(); }
  then = now; requestAnimationFrame(tick);
}
document.querySelector('aside').oninput = e=>{
  const id=e.target.id;
  if (id==='action') {
    chainChoices();
    const a=$('action').value;
    $('view').value=CharCartoon.kit.MotionStride.actions.includes(a)?.95:.44;
    $('distance').value=a==='jump'?360:1300;
  }
  update(id==='action' || id==='thenAction');
};
$('play').onclick=toggle; $('back').onclick=()=>step(-1); $('next').onclick=()=>step(1);
$('scrub').oninput=()=>seek(read('scrub')*clip.duration);
$('joint').onchange=draw;
for (const id of ['bones','onion','paths','labels','mirror']) $(id).onchange=draw;
$('mode').onchange=()=>{ video.hidden=$('file').hidden=$('mode').value!=='ref'; draw(); };
$('reference').onclick=()=>{ $('mode').value='ref'; $('mode').onchange(); $('videoFile').click(); };
$('videoFile').onchange=()=>{
  const file=$('videoFile').files[0]; if(!file) return;
  if(objectURL) URL.revokeObjectURL(objectURL);
  $('videoStatus').textContent=''; video.src=objectURL=URL.createObjectURL(file); video.onloadeddata=draw;
  video.onerror=()=>{ $('videoStatus').textContent='Cannot decode this video.'; };
};
video.onseeked=()=>{ if(!playing) draw(); };
$('offset').oninput=draw;
$('save').onclick=()=>save(clip.options.character+'-'+clip.options.action+'.char',script());
$('export').onclick=()=>{ if(audit) save('motion-report.json',JSON.stringify({options:options(), sequence:sequenceOptions(),...audit},null,2)); };
$('reset').onclick=()=>location.reload();
document.onkeydown=e=>{
  if (['INPUT','SELECT'].includes(e.target.tagName) || (e.target.tagName==='BUTTON' && e.key===' ')) return;
  if(e.key===' ') { e.preventDefault(); toggle(); }
  if(e.key==='ArrowLeft'||e.key==='ArrowRight') step(e.key==='ArrowLeft'?-1:1);
};
update(); requestAnimationFrame(tick);
