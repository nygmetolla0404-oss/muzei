// ===== ТІРІ МУЗЕЙ · өзек: көмекші функциялар, материалдар, текстуралар, дауыс, сақтау =====
(function () {
  const T = THREE;
  const TM = window.TM = {};
  TM.PAL = { ink: '#10283a', sky: '#00afca', teal: '#0b6e85', gold: '#c9972b', sun: '#f2c14e', ivory: '#f7f1e3', cream: '#efe4cc', walnut: '#5b3620', wood: '#c98f52', red: '#8c2f2b' };
  TM.SERIF = '"Noto Serif", Georgia, "Times New Roman", serif';
  TM.SANS = '"Noto Sans", "Segoe UI", Arial, sans-serif';
  TM.$ = s => document.querySelector(s);
  TM.$$ = s => Array.from(document.querySelectorAll(s));
  TM.el = function (tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style') e.style.cssText = v; else if (v !== false && v != null) e.setAttribute(k, v);
    }
    kids.flat().forEach(c => { if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  };
  TM.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  TM.lerp = (a, b, t) => a + (b - a) * t;
  TM.ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  TM.rnd = (a, b) => a + Math.random() * (b - a);
  TM.params = new URLSearchParams(location.search);
  TM.LOW = TM.params.has('low') || (navigator.hardwareConcurrency || 4) <= 2;

  // ---------- Сақтау: келушілер (тек осы құрылғыда) ----------
  const KEY = 'tiri_muzei_v1';
  const Store = TM.Store = {
    d: { profiles: [], cur: null },
    load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.profiles) this.d = s; } catch (e) { } },
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) { } },
    cur() { return this.d.profiles.find(p => p.id === this.d.cur) || null; },
    create(name, cls, hero) {
      const p = { id: 'p' + Date.now().toString(36), name, cls, hero, seen: {}, quiz: {}, stamps: {}, games: {}, score: 0, no: String(Math.floor(100000 + Math.random() * 899999)) };
      this.d.profiles.push(p); this.d.cur = p.id; this.save(); return p;
    },
    select(id) { this.d.cur = id; this.save(); },
    remove(id) { this.d.profiles = this.d.profiles.filter(p => p.id !== id); if (this.d.cur === id) this.d.cur = null; this.save(); },
    mark(kind, id, pts) { const p = this.cur(); if (!p) return false; if (p[kind][id]) return false; p[kind][id] = 1; p.score += pts || 0; this.save(); return true; },
    has(kind, id) { const p = this.cur(); return !!(p && p[kind][id]); }
  };
  Store.load();

  // ---------- Canvas текстуралары ----------
  TM.ctex = function (w, h, draw, opt) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    if (opt && opt.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(opt.repeat[0], opt.repeat[1]); }
    return t;
  };
  TM.wrap = function (x, text, maxW) {
    const out = []; let line = '';
    for (const w of String(text).split(' ')) { const t2 = line ? line + ' ' + w : w; if (x.measureText(t2).width > maxW && line) { out.push(line); line = w; } else line = t2; }
    if (line) out.push(line); return out;
  };
  TM.rr = function (x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };

  // «Қошқар мүйіз» өрнегі (cx,cy — ортасы, s — өлшемі)
  TM.horn = function (x, cx, cy, s, color, lw, rot) {
    x.save(); x.translate(cx, cy); if (rot) x.rotate(rot); x.strokeStyle = color; x.lineWidth = lw || s * .13; x.lineCap = 'round'; x.lineJoin = 'round';
    for (const m of [1, -1]) {
      x.beginPath(); x.moveTo(0, s * .95); x.lineTo(0, s * .15);
      x.bezierCurveTo(0, -s * .62, m * s * .95, -s * .72, m * s * .95, -s * .1);
      x.bezierCurveTo(m * s * .95, s * .36, m * s * .36, s * .36, m * s * .36, -s * .06);
      x.bezierCurveTo(m * s * .36, -s * .3, m * s * .66, -s * .3, m * s * .64, -s * .04);
      x.stroke();
    }
    x.restore();
  };
  // төрт жаққа қараған мүйізден құралған шаршы өрнек
  TM.rosette = function (x, cx, cy, s, color, lw) { for (let i = 0; i < 4; i++) { x.save(); x.translate(cx, cy); x.rotate(i * Math.PI / 2); TM.horn(x, 0, -s * .52, s * .46, color, lw); x.restore(); } x.fillStyle = color; x.beginPath(); x.arc(cx, cy, s * .09, 0, 7); x.fill(); };
  // өрнекті жолақ
  TM.bandTex = function (bg, fg, n, w, h) {
    return TM.ctex(w || 1024, h || 128, (x, W, H) => {
      x.fillStyle = bg; x.fillRect(0, 0, W, H); const st = W / (n || 8);
      for (let i = 0; i < (n || 8); i++) { TM.horn(x, st * (i + .5), H * .52, H * .36, fg, H * .07, i % 2 ? Math.PI : 0); }
      x.fillStyle = fg; x.fillRect(0, 0, W, H * .06); x.fillRect(0, H * .94, W, H * .06);
    }, { repeat: [1, 1] });
  };
  // ағаш талшығы
  TM.woodTex = function (base, dark, rep) {
    return TM.ctex(512, 512, (x, W, H) => {
      x.fillStyle = base; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) { x.strokeStyle = dark; x.globalAlpha = TM.rnd(.05, .22); x.lineWidth = TM.rnd(1, 4); x.beginPath(); let y = Math.random() * H; x.moveTo(0, y); for (let px = 0; px <= W; px += 64) { y += TM.rnd(-5, 5); x.lineTo(px, y); } x.stroke(); }
      x.globalAlpha = 1;
    }, { repeat: rep || [1, 1] });
  };
  // мәрмәр
  TM.marbleTex = function (base, vein, rep) {
    return TM.ctex(1024, 1024, (x, W, H) => {
      x.fillStyle = base; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) { x.strokeStyle = vein; x.globalAlpha = TM.rnd(.06, .2); x.lineWidth = TM.rnd(1, 5); x.beginPath(); let px = Math.random() * W, py = Math.random() * H; x.moveTo(px, py); for (let k = 0; k < 9; k++) { px += TM.rnd(-140, 140); py += TM.rnd(-140, 140); x.lineTo(px, py); } x.stroke(); }
      x.globalAlpha = 1;
    }, { repeat: rep || [1, 1] });
  };
  // кілем (ұшатын кілем мен еден кілемдері)
  TM.carpetTex = function (c1, c2, c3) {
    return TM.ctex(1024, 640, (x, W, H) => {
      x.fillStyle = c1; x.fillRect(0, 0, W, H);
      x.fillStyle = c2; x.fillRect(34, 34, W - 68, H - 68);
      x.fillStyle = c1; x.fillRect(96, 96, W - 192, H - 192);
      for (let i = 0; i < 13; i++) { TM.horn(x, 96 + (W - 192) / 13 * (i + .5), 66, 24, c3, 5, 0); TM.horn(x, 96 + (W - 192) / 13 * (i + .5), H - 66, 24, c3, 5, Math.PI); }
      for (let i = 0; i < 7; i++) { TM.horn(x, 66, 96 + (H - 192) / 7 * (i + .5), 24, c3, 5, -Math.PI / 2); TM.horn(x, W - 66, 96 + (H - 192) / 7 * (i + .5), 24, c3, 5, Math.PI / 2); }
      [[W / 2, H / 2, 150], [W / 2 - 290, H / 2, 96], [W / 2 + 290, H / 2, 96]].forEach(([cx, cy, s]) => {
        x.fillStyle = c2; x.beginPath(); x.moveTo(cx, cy - s * 1.15); x.lineTo(cx + s * 1.15, cy); x.lineTo(cx, cy + s * 1.15); x.lineTo(cx - s * 1.15, cy); x.closePath(); x.fill();
        x.strokeStyle = c3; x.lineWidth = 6; x.stroke(); TM.rosette(x, cx, cy, s * .95, c3, s * .075);
      });
      x.strokeStyle = c3; x.lineWidth = 8; x.strokeRect(34, 34, W - 68, H - 68); x.strokeRect(96, 96, W - 192, H - 192);
    });
  };

  // ---------- Материалдар ----------
  const mc = {};
  TM.M = {
    std(color, rough, metal, extra) { return new T.MeshStandardMaterial(Object.assign({ color, roughness: rough == null ? .6 : rough, metalness: metal || 0 }, extra || {})); },
    phys(color, extra) { return new T.MeshPhysicalMaterial(Object.assign({ color, roughness: .35, clearcoat: .6, clearcoatRoughness: .25 }, extra || {})); },
    get gold() { return mc.gold || (mc.gold = new T.MeshStandardMaterial({ color: '#e0b04a', roughness: .28, metalness: 1, envMapIntensity: 1.1 })); },
    get brass() { return mc.brass || (mc.brass = new T.MeshStandardMaterial({ color: '#b98a3c', roughness: .38, metalness: .9 })); },
    get silver() { return mc.silver || (mc.silver = new T.MeshStandardMaterial({ color: '#cfd6dc', roughness: .25, metalness: 1 })); },
    get dark() { return mc.dark || (mc.dark = new T.MeshStandardMaterial({ color: '#1b2630', roughness: .5, metalness: .4 })); },
    get glass() { return mc.glass || (mc.glass = new T.MeshPhysicalMaterial({ color: '#dff4fa', roughness: .04, metalness: 0, transparent: true, opacity: .07, clearcoat: 1, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1 })); },
    get walnut() { return mc.walnut || (mc.walnut = new T.MeshPhysicalMaterial({ color: '#ffffff', map: TM.woodTex('#5a3319', '#241006'), roughness: .5, clearcoat: .35, clearcoatRoughness: .35, envMapIntensity: .5 })); },
    get lightwood() { return mc.lw || (mc.lw = new T.MeshPhysicalMaterial({ color: '#ffffff', map: TM.woodTex('#d6a468', '#8a5a2a'), roughness: .45, clearcoat: .45, clearcoatRoughness: .3 })); },
    get ivory() { return mc.iv || (mc.iv = new T.MeshStandardMaterial({ color: '#f3ead7', roughness: .7 })); },
    get skin() { return mc.sk || (mc.sk = new T.MeshStandardMaterial({ color: '#f0c39a', roughness: .65 })); },
    glow(color, k) { return new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k == null ? 1.2 : k, roughness: .4 }); },
    basic(color, extra) { return new T.MeshBasicMaterial(Object.assign({ color }, extra || {})); }
  };
  TM.mesh = function (geo, mat, x, y, z, parent) { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; };

  // ---------- Фотолар (WebGL үшін base64: file:// арқылы да ашылады) ----------
  const ptex = {};
  TM.photoSrc = name => (window.PHOTOS && window.PHOTOS[name]) || ('assets/img/' + name + '.jpg');
  TM.hasPhoto = name => !!(window.PHOTOS && window.PHOTOS[name]);
  TM.photoTex = function (name, cb) {
    if (ptex[name]) { if (cb) { if (ptex[name].userData.ready) cb(ptex[name], ptex[name].userData.aspect); else ptex[name].userData.cbs.push(cb); } return ptex[name]; }
    const tex = new T.Texture(); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8; tex.userData = { ready: false, aspect: 1.4, cbs: cb ? [cb] : [] }; ptex[name] = tex;
    const im = new Image(); im.onload = () => { tex.image = im; tex.needsUpdate = true; tex.userData.ready = true; tex.userData.aspect = im.width / im.height; tex.userData.cbs.forEach(f => f(tex, tex.userData.aspect)); };
    im.src = TM.photoSrc(name); return tex;
  };

  // ---------- Жазулар ----------
  TM.label = function (text, o) {
    o = o || {}; const fs = o.fs || 44, pad = 26;
    const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = `700 ${fs}px ${TM.SANS}`;
    const w = Math.ceil(x.measureText(text).width) + pad * 2, h = fs + pad * 1.4; c.width = w; c.height = h;
    x.font = `700 ${fs}px ${TM.SANS}`; x.fillStyle = o.bg || 'rgba(16,40,58,.88)'; TM.rr(x, 0, 0, w, h, h / 2); x.fill();
    if (o.border !== false) { x.strokeStyle = o.bc || '#f2c14e'; x.lineWidth = 4; TM.rr(x, 3, 3, w - 6, h - 6, h / 2 - 3); x.stroke(); }
    x.fillStyle = o.color || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 2);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: o.depthTest !== false, depthWrite: false }));
    const k = (o.h || .55) / h; s.scale.set(w * k, h * k, 1); s.renderOrder = 5; return s;
  };
  // қабырғадағы тақта (тақырып + кіші жазу)
  TM.signTex = function (title, sub, o) {
    o = o || {}; const W = o.w || 1024, H = o.h || 256;
    return TM.ctex(W, H, (x) => {
      x.fillStyle = o.bg || '#10283a'; x.fillRect(0, 0, W, H);
      x.strokeStyle = o.fg || '#f2c14e'; x.lineWidth = 6; x.strokeRect(14, 14, W - 28, H - 28);
      TM.horn(x, 70, H / 2 + 6, 34, o.fg || '#f2c14e', 6); TM.horn(x, W - 70, H / 2 + 6, 34, o.fg || '#f2c14e', 6);
      x.fillStyle = o.tc || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      let fs = o.fs || 84; do { x.font = `700 ${fs}px ${TM.SERIF}`; fs -= 4; } while (x.measureText(title).width > W - 260 && fs > 30);
      x.fillText(title, W / 2, sub ? H * .4 : H / 2);
      if (sub) { x.fillStyle = o.fg || '#f2c14e'; let f2 = 40; do { x.font = `600 ${f2}px ${TM.SANS}`; f2 -= 2; } while (x.measureText(sub).width > W - 240 && f2 > 18); x.fillText(sub, W / 2, H * .74); }
    });
  };

  // ---------- Дауыс: аудиогид ----------
  const Voice = TM.Voice = {
    a: null, key: null, muted: false, listeners: [],
    emit(state) { this.listeners.forEach(f => f(state, this.key)); },
    play(key, o) {
      o = o || {}; this.stop(); this.key = key; if (this.muted) { this.emit('text'); if (o.onend) setTimeout(o.onend, 50); return; }
      const a = new Audio('assets/audio/' + key + '.mp3'); this.a = a; a.volume = 1;
      a.onplay = () => { this.emit('play'); if (o.onstart) o.onstart(); };
      a.onended = () => { if (this.a === a) { this.a = null; this.emit('end'); } if (o.onend) o.onend(); };
      a.onerror = () => { if (this.a === a) { this.a = null; this.emit('end'); } };
      a.play().catch(() => { if (this.a === a) { this.a = null; this.emit('end'); } });
    },
    stop() { if (this.a) { this.a.onended = null; this.a.pause(); this.a = null; this.emit('end'); } },
    get playing() { return !!(this.a && !this.a.paused); },
    text(key) { const n = window.NARR && NARR[key]; return n ? n.t : ''; }
  };

  // ---------- Дыбыс эффектілері (Web Audio) ----------
  const Sfx = TM.Sfx = {
    ctx: null, out: null, cache: {},
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      this.ctx = new C(); this.out = this.ctx.createGain(); this.out.gain.value = .9;
      const comp = this.ctx.createDynamicsCompressor(); this.out.connect(comp); comp.connect(this.ctx.destination);
    },
    // Карплус–Стронг: шертілген ішек үні
    pluckBuf(f) {
      const k = f.toFixed(1); if (this.cache[k]) return this.cache[k];
      const sr = this.ctx.sampleRate, len = Math.floor(sr * 2), b = this.ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
      const p = Math.max(2, Math.round(sr / f)), ring = new Float32Array(p);
      for (let i = 0; i < p; i++) ring[i] = (Math.random() * 2 - 1);
      for (let k2 = 0; k2 < 3; k2++) for (let i = 1; i < p; i++) ring[i] = .55 * ring[i] + .45 * ring[i - 1];
      let idx = 0; for (let i = 0; i < len; i++) { const a = ring[idx], nb = ring[(idx + 1) % p]; d[i] = a; ring[idx] = .9962 * .5 * (a + nb); idx = (idx + 1) % p; }
      for (let i = 0; i < 80; i++) d[i] *= i / 80; return (this.cache[k] = b);
    },
    pluck(f, vol, when) {
      this.init(); if (!this.ctx) return; const s = this.ctx.createBufferSource(); s.buffer = this.pluckBuf(f);
      const g = this.ctx.createGain(); g.gain.value = vol == null ? .5 : vol; const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
      s.connect(lp); lp.connect(g); g.connect(this.out); s.start(this.ctx.currentTime + (when || 0));
    },
    tone(f, dur, type, vol, when) {
      this.init(); if (!this.ctx) return; const t0 = this.ctx.currentTime + (when || 0);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol || .2, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(g); g.connect(this.out); o.start(t0); o.stop(t0 + dur + .05);
    },
    // қобыз: ысқышпен тартылған үн (тоқтату үшін объект қайтарады)
    bow(f) {
      this.init(); if (!this.ctx) return { stop() { }, set() { } }; const c = this.ctx, t0 = c.currentTime;
      const o1 = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), bp = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain();
      o1.type = 'sawtooth'; o2.type = 'sawtooth'; o1.frequency.value = f; o2.frequency.value = f * 1.004; bp.type = 'bandpass'; bp.frequency.value = f * 3.2; bp.Q.value = 1.6;
      lfo.frequency.value = 5.2; lg.gain.value = f * .012; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.22, t0 + .12);
      o1.connect(bp); o2.connect(bp); bp.connect(g); g.connect(this.out); o1.start(); o2.start(); lfo.start();
      return {
        set(nf) { o1.frequency.setTargetAtTime(nf, c.currentTime, .04); o2.frequency.setTargetAtTime(nf * 1.004, c.currentTime, .04); bp.frequency.setTargetAtTime(nf * 3.2, c.currentTime, .04); },
        stop() { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .08); o1.stop(t + .5); o2.stop(t + .5); lfo.stop(t + .5); }
      };
    },
    click() { this.tone(880, .08, 'triangle', .12); },
    ok() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .35, 'triangle', .16, i * .09)); },
    bad() { this.tone(196, .3, 'sawtooth', .1); this.tone(185, .35, 'sawtooth', .1, .12); },
    ding() { this.tone(1318, .9, 'sine', .2); this.tone(1976, .7, 'sine', .08, .02); },
    lift() { [146.8, 196, 293.7].forEach((f, i) => this.pluck(f, .45, i * .16)); },
    stamp() { this.tone(120, .18, 'square', .2); this.ok(); },
    whoosh() {
      this.init(); if (!this.ctx) return; const c = this.ctx, len = c.sampleRate * .7, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
      const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.frequency.linearRampToValueAtTime(2400, c.currentTime + .6); const g = c.createGain(); g.gain.value = .12;
      s.connect(f); f.connect(g); g.connect(this.out); s.start();
    }
  };

  // ---------- Қоршаған орта картасы (жылтыр материалдар үшін) ----------
  TM.makeEnv = function (renderer) {
    const sc = new T.Scene();
    const sky = new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.ShaderMaterial({
      side: T.BackSide, uniforms: {},
      vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 p; void main(){ float h=normalize(p).y; vec3 c=mix(vec3(.30,.26,.22), vec3(.36,.42,.48), smoothstep(-.2,.6,h)); c=mix(c, vec3(.12,.10,.08), smoothstep(-.1,-.7,h)); gl_FragColor=vec4(c,1.); }'
    })); sc.add(sky);
    [[0, 30, 0, 22, 22, '#ffffff', 2.2], [-30, 12, 10, 12, 18, '#fff1d6', 1.5], [30, 14, -8, 12, 18, '#d9f3ff', 1.5], [0, 10, -34, 26, 10, '#fff6e6', 1.2]].forEach(([x, y, z, w, h, c, k]) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
    });
    const pm = new T.PMREMGenerator(renderer); const env = pm.fromScene(sc, .03).texture; pm.dispose(); return env;
  };

  // текстті дауыстап оқу үшін сандарды сөзге айналдырудың қажеті жоқ — аудио алдын ала жазылған
  TM.toast = function (msg, kind) {
    const box = TM.$('#toasts'); if (!box) return; const t = TM.el('div', { class: 'toast ' + (kind || '') }, msg); box.append(t);
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3200);
  };
})();
