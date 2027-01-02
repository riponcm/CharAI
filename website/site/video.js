// Saves a film as MP4 or WebM in the browser, 1920 x 1080, 30 pictures a second. Used by the playground.
// encodeFrames(p, format, frames, job, progress) and recordFrames(...): p = { canvas, draw(i) }, job = { stop }.
const VIDEO = (function () {
  const W = 1920, H = 1080, FPS = 30, TICKS = 1000, KEY_EVERY = 60;   // MP4 time scale = FPS * TICKS
  const BACKGROUNDS = { paper: { bg: '#f7f4ee', ink: '#1f1b16' }, dark: { bg: '#161513', ink: '#efe9de' } };
  const ascii = s => Uint8Array.from(s, c => c.charCodeAt(0));
  function concat(parts) {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let at = 0; for (const p of parts) { out.set(p, at); at += p.length; }
    return out;
  }
  // n as a big-endian number of the given number of bytes
  function be(n, bytes) { const o = new Uint8Array(bytes); for (let i = bytes - 1; i >= 0; i--) { o[i] = ((n % 256) + 256) % 256; n = Math.floor(n / 256); } return o; }
  const u16 = n => be(n, 2), u32 = n => be(n, 4);

  function fileName(title, ext) {
    let s = String(title || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>:"\/\\|?*\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().replace(/\s+/g, '-');
    s = Array.from(s).slice(0, 60).join('').replace(/^[.-]+|[.-]+$/g, '');
    if (!s) s = 'charai-film';
    if (/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(s)) s = 'film-' + s;
    return s + '.' + ext;
  }

  /* MP4 with one H.264 track: ftyp, moov (first, so it streams), mdat.
     samples: in the order the encoder gave them, { data, key, index (frame number) }. avcC: the decoder configuration record. */
  function mp4(o) {
    const S = o.samples, n = S.length, scale = FPS * TICKS;
    const box = (type, ...parts) => { const body = concat(parts); return concat([u32(body.length + 8), ascii(type), body]); };
    const full = (type, version, flags, ...parts) => box(type, be(version, 1), be(flags, 3), ...parts);
    const matrix = concat([u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000)]);
    const dur = n * TICKS, zero = k => new Uint8Array(k);
    const offsets = S.map((s, i) => (s.index - i) * TICKS);   // not zero only if the encoder reorders frames
    const table = (type, list) => full(type, 0, 0, u32(list.length), ...list.map(u32));
    const keys = []; S.forEach((s, i) => { if (s.key) keys.push(i + 1); });
    const col = o.color, code = (map, v) => map[v] || 1;
    const colr = col && col.primaries ? [box('colr', ascii('nclx'),
      u16(code({ bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9 }, col.primaries)),
      u16(code({ bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 }, col.transfer)),
      u16(code({ rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 }, col.matrix)),
      be(col.fullRange ? 128 : 0, 1))] : [];
    const avc1 = box('avc1', zero(6), u16(1), zero(16), u16(o.width), u16(o.height), u32(0x480000), u32(0x480000), u32(0), u16(1), zero(32), u16(24), u16(0xffff),
      box('avcC', o.avcC), ...colr);
    const stbl = at => box('stbl',
      full('stsd', 0, 0, u32(1), avc1),
      full('stts', 0, 0, u32(1), u32(n), u32(TICKS)),
      ...(offsets.some(v => v) ? [full('ctts', 1, 0, u32(n), ...offsets.map(v => concat([u32(1), be(v, 4)])))] : []),
      table('stss', keys),
      full('stsc', 0, 0, u32(1), u32(1), u32(n), u32(1)),
      full('stsz', 0, 0, u32(0), u32(n), ...S.map(s => u32(s.data.length))),
      full('stco', 0, 0, u32(1), u32(at)));
    const moov = at => box('moov',
      full('mvhd', 0, 0, u32(0), u32(0), u32(scale), u32(dur), u32(0x10000), u16(0x100), zero(10), matrix, zero(24), u32(2)),
      box('trak',
        full('tkhd', 0, 3, u32(0), u32(0), u32(1), u32(0), u32(dur), zero(8), u16(0), u16(0), u16(0), u16(0), matrix, u32(o.width * 65536), u32(o.height * 65536)),
        box('mdia',
          full('mdhd', 0, 0, u32(0), u32(0), u32(scale), u32(dur), u16(0x55c4), u16(0)),
          full('hdlr', 0, 0, u32(0), ascii('vide'), zero(12), ascii('CharAI video\u0000')),
          box('minf',
            full('vmhd', 0, 1, zero(8)),
            box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))),
            stbl(at)))));
    const ftyp = box('ftyp', ascii('isom'), u32(512), ascii('isomiso2avc1mp41'));
    const size = S.reduce((k, s) => k + s.data.length, 0);
    const head = moov(ftyp.length + moov(0).length + 8);
    return concat([ftyp, head, u32(size + 8), ascii('mdat'), ...S.map(s => s.data)]);
  }

  /* WebM with one VP9 or VP8 track: header, then a segment of Info, Tracks, Cues and one cluster per key frame. */
  const idBytes = id => be(id, id > 0xffffff ? 4 : id > 0xffff ? 3 : id > 0xff ? 2 : 1);
  const el = (id, ...parts) => { const body = concat(parts); return concat([idBytes(id), be(1, 1), be(body.length, 7), body]); };
  const num = (id, v, bytes) => el(id, be(v, bytes || (v > 0xffffff ? 4 : v > 0xffff ? 3 : v > 0xff ? 2 : 1)));
  const str = (id, v) => el(id, ascii(v));
  const float = (id, v) => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, v); return el(id, b); };
  function webm(o) {
    const S = o.samples, ms = i => Math.round(i * 1000 / FPS);
    const head = el(0x1a45dfa3, num(0x4286, 1), num(0x42f7, 1), num(0x42f2, 4), num(0x42f3, 8), str(0x4282, 'webm'), num(0x4287, 4), num(0x4285, 2));
    const info = el(0x1549a966, num(0x2ad7b1, 1000000), float(0x4489, S.length * 1000 / FPS), str(0x4d80, 'CharAI'), str(0x5741, 'CharAI'));
    const tracks = el(0x1654ae6b, el(0xae, num(0xd7, 1), num(0x73c5, 1), num(0x83, 1), num(0x9c, 0), str(0x86, o.codec === 'vp8' ? 'V_VP8' : 'V_VP9'),
      num(0x23e383, Math.round(1e9 / FPS)), el(0xe0, num(0xb0, o.width), num(0xba, o.height))));
    const groups = [];
    S.forEach(s => { const g = groups[groups.length - 1]; if (!g || s.key) groups.push([s]); else g.push(s); });
    const clusters = groups.map(g => el(0x1f43b675, num(0xe7, ms(g[0].index), 4),
      ...g.map(s => el(0xa3, be(0x81, 1), be(ms(s.index) - ms(g[0].index), 2), be(s.key ? 0x80 : 0, 1), s.data))));
    const cues = base => { let at = base; return el(0x1c53bb6b, ...groups.map((g, i) => { const c = el(0xbb, num(0xb3, ms(g[0].index), 4), el(0xb7, num(0xf7, 1), num(0xf1, at, 8))); at += clusters[i].length; return c; })); };
    const before = info.length + tracks.length;
    return concat([head, el(0x18538067, info, tracks, cues(before + cues(0).length), ...clusters)]);
  }

  /* MediaRecorder's WebM may have no length, or one that stops short when the last frames did not change: set it to the
     film's own. An existing Duration is overwritten in place. A missing one is added to Info only when the segment's size is
     unknown, where no byte position depends on what comes before it. Anything else is returned unchanged. */
  function webmDuration(bytes, millis) {
    const find = (sig, from, to) => { for (let i = from; i + sig.length <= to; i++) if (sig.every((b, k) => bytes[i + k] === b)) return i; return -1; };
    const limit = Math.min(bytes.length, 4096);
    const seg = find([0x18, 0x53, 0x80, 0x67], 0, limit), cluster = find([0x1f, 0x43, 0xb6, 0x75], 0, limit);
    if (seg < 0) return bytes;
    // where the body of the element whose id is at `at` starts and ends
    const span = (at, idLength) => {
      const s = at + idLength;
      let len = 1, mask = 0x80; while (len <= 8 && !(bytes[s] & mask)) { len++; mask >>= 1; }
      let size = bytes[s] & (mask - 1); for (let i = 1; i < len; i++) size = size * 256 + bytes[s + i];
      return len <= 8 && s + len + size <= bytes.length ? [s + len, s + len + size] : null;
    };
    // the Info element itself: a seek index names its id too, but is not followed by a time scale
    let info = -1, body = null;
    for (let at = seg + 4; (at = find([0x15, 0x49, 0xa9, 0x66], at, cluster < 0 ? limit : cluster)) >= 0; at++) {
      body = span(at, 4);
      if (body && find([0x2a, 0xd7, 0xb1], body[0], body[1]) >= 0) { info = at; break; }
    }
    if (info < 0) return bytes;
    const [start, end] = body, d = find([0x44, 0x89], start, end);
    if (d >= 0) {
      const at = span(d, 2), out = bytes.slice(), view = new DataView(out.buffer);
      if (at && at[1] - at[0] === 8) view.setFloat64(at[0], millis); else if (at && at[1] - at[0] === 4) view.setFloat32(at[0], millis);
      return out;
    }
    if (find([0x01, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff], seg + 4, seg + 12) !== seg + 4) return bytes;
    return concat([bytes.subarray(0, info), el(0x1549a966, bytes.subarray(start, end), float(0x4489, millis)), bytes.subarray(end)]);
  }

  return { W, H, FPS, KEY_EVERY, BACKGROUNDS, fileName, mp4, webm, webmDuration, frameCount: secs => Math.max(1, Math.round(secs * FPS)) };
})();
const CANCELLED = 'cancelled';
// The formats this browser can make, best first
async function videoFormats() {
  const list = [];
  if (window.VideoEncoder && window.VideoFrame) {
    for (const [codec, ext] of [['avc1.640028', 'mp4'], ['avc1.4d0028', 'mp4'], ['avc1.420028', 'mp4'], ['vp09.00.40.08', 'webm'], ['vp8', 'webm']]) {
      if (ext === 'mp4' && list.some(f => f.ext === 'mp4')) continue;
      // the software encoder is asked for first: it is quick enough for flat drawings, and asking about hardware can take many seconds
      for (const hardwareAcceleration of ['prefer-software', 'no-preference']) {
        const config = { codec, width: VIDEO.W, height: VIDEO.H, framerate: VIDEO.FPS, bitrate: 12000000, hardwareAcceleration };
        if (ext === 'mp4') config.avc = { format: 'avc' };
        try { if ((await VideoEncoder.isConfigSupported(config)).supported) { list.push({ ext, config }); break; } } catch (e) { /* not this one */ }
      }
    }
  }
  if (window.MediaRecorder && window.createImageBitmap && HTMLCanvasElement.prototype.captureStream) {
    // VP8 before VP9: it keeps up in real time where VP9 can come out empty
    for (const type of ['video/mp4;codecs=avc1.4d401f', 'video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm', 'video/mp4'])
      if (MediaRecorder.isTypeSupported(type)) list.push({ ext: type.indexOf('mp4') > 0 ? 'mp4' : 'webm', recorder: type });
  }
  return list;
}

// WebCodecs: every frame gets its own time stamp, so the timing does not depend on how long drawing takes
async function encodeFrames(p, format, frames, job, progress) {
  const samples = []; let failed = null, avcC = null, color = null;
  const enc = new VideoEncoder({
    output: (chunk, meta) => {
      const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data);
      samples.push({ data, key: chunk.type === 'key', index: Math.round(chunk.timestamp * VIDEO.FPS / 1e6) });
      const d = meta && meta.decoderConfig;
      if (d && d.description) { const b = d.description; avcC = new Uint8Array(ArrayBuffer.isView(b) ? b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) : b.slice(0)); }
      if (d && d.colorSpace) color = d.colorSpace;
    },
    error: e => { failed = e; },
  });
  const check = () => { if (job.stop) throw new Error(CANCELLED); if (failed) throw failed; };
  try {
    enc.configure(format.config);
    for (let i = 0; i < frames; i++) {
      check();
      await p.draw(i);
      check();
      const frame = new VideoFrame(p.canvas, { timestamp: Math.round(i * 1e6 / VIDEO.FPS), duration: Math.round(1e6 / VIDEO.FPS) });
      try { enc.encode(frame, { keyFrame: i % VIDEO.KEY_EVERY === 0 }); } finally { frame.close(); }
      while (enc.encodeQueueSize > 4) {   // do not pile up raw frames on a long film
        await new Promise(res => { const done = () => { clearTimeout(timer); enc.removeEventListener('dequeue', done); res(); }; const timer = setTimeout(done, 50); enc.addEventListener('dequeue', done); });
        check();
      }
      progress((i + 1) / frames);
    }
    await enc.flush();
    check();
  } finally { if (enc.state !== 'closed') enc.close(); }
  if (samples.length !== frames) throw new Error('the encoder returned ' + samples.length + ' of ' + frames + ' frames');
  const o = { width: VIDEO.W, height: VIDEO.H, samples, avcC, color, codec: format.config.codec };
  if (format.ext === 'mp4' && !avcC) throw new Error('the encoder gave no H.264 configuration');
  return new Blob([format.ext === 'mp4' ? VIDEO.mp4(o) : VIDEO.webm(o)], { type: 'video/' + format.ext });
}

// MediaRecorder records in real time: draw all frames first (kept compressed), then play them to the recorder on the clock
async function recordFrames(p, format, frames, job, progress) {
  const check = () => { if (job.stop) throw new Error(CANCELLED); };
  const pictures = [];
  for (let i = 0; i < frames; i++) {
    check();
    await p.draw(i);
    pictures.push(await new Promise((res, rej) => p.canvas.toBlob(b => b ? res(b) : rej(new Error('the canvas could not be read')), 'image/jpeg', 0.95)));
    progress((i + 1) / frames / 2);
  }
  const g = p.canvas.getContext('2d'), sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
  // A recorder that has only just started can lose its first moments: run a throwaway one first, so the encoder is warm
  const warmStream = p.canvas.captureStream(VIDEO.FPS), warm = new MediaRecorder(warmStream, { mimeType: format.recorder });
  try {
    warm.start();
    for (let i = 0; i < 15; i++) { g.fillStyle = i % 2 ? '#808080' : '#909090'; g.fillRect(0, 0, 1, 1); await sleep(1000 / VIDEO.FPS); check(); }
  } finally { if (warm.state !== 'inactive') warm.stop(); warmStream.getTracks().forEach(t => t.stop()); }
  const stream = p.canvas.captureStream(0), track = stream.getVideoTracks()[0];
  // one corner pixel changes every time, so a still passage is not taken for "nothing new" and cut off the end
  let beat = 0;
  const push = () => { g.fillStyle = beat++ % 2 ? '#808080' : '#909090'; g.fillRect(0, 0, 1, 1); if (track.requestFrame) track.requestFrame(); else if (stream.requestFrame) stream.requestFrame(); };
  const rec = new MediaRecorder(stream, { mimeType: format.recorder, videoBitsPerSecond: 12000000 });
  const parts = []; let failed = null;
  rec.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
  rec.onerror = e => { failed = e.error || new Error('recording failed'); };
  const stopped = new Promise(res => { rec.onstop = res; });
  try {
    let next = await createImageBitmap(pictures[0]), start = 0;
    for (let i = 0; i < frames; i++) {
      check(); if (failed) throw failed;
      if (document.hidden) {   // timers slow down in a hidden tab: wait rather than record wrong timing
        const since = performance.now();
        if (rec.state === 'recording') rec.pause();
        while (document.hidden) { await sleep(200); check(); }
        if (rec.state === 'paused') rec.resume();
        start += performance.now() - since;
      }
      if (i) await sleep(start + i * 1000 / VIDEO.FPS - performance.now());
      g.drawImage(next, 0, 0); next.close();
      if (!i) { rec.start(); start = performance.now(); }
      push();
      if (i + 1 < frames) next = await createImageBitmap(pictures[i + 1]);
      progress(0.5 + (i + 1) / frames / 2);
    }
    await sleep(start + frames * 1000 / VIDEO.FPS - performance.now());
    g.drawImage(p.canvas, 0, 0); push();   // closes the last frame's time
    await sleep(200);   // let the recorder take that frame in before stopping
    rec.stop(); await stopped;
  } finally { if (rec.state !== 'inactive') rec.stop(); track.stop(); }
  if (failed) throw failed;
  if (parts.reduce((n, b) => n + b.size, 0) < 1000) throw new Error('the recorder returned an empty video');
  const type = 'video/' + format.ext;
  if (format.ext !== 'webm') return new Blob(parts, { type });
  return new Blob([VIDEO.webmDuration(new Uint8Array(await new Blob(parts).arrayBuffer()), frames * 1000 / VIDEO.FPS)], { type });
}

function saveFile(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
