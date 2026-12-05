// ===== ТІРІ МУЗЕЙ · қозғалтқыш: сахна, кейіпкер, камера, ұшатын кілем, экспонаттармен әрекет =====
(function () {
  const T = THREE, M = TM.M, MD = TM.MD, mesh = TM.mesh;
  const W = TM.W = { locs: {}, cur: null, mode: 'walk', fly: false, fp: false, stereo: false, frozen: false, camOv: null, t: 0, speak: null, hooks: {} };
  let renderer, scene, camera, rig, hemi, sun, amb, hero, carpet, clock, stereoCam, halo;
  const P = W.player = { pos: new T.Vector3(0, 0, 30), yaw: Math.PI, speed: 0, y: 0 };
  const C = W.cam = { yaw: 0, pitch: .32, dist: 6.5, tyaw: 0 };
  const keys = {}, joy = { x: 0, y: 0 }, vert = { v: 0 };
  W.keys = keys; W.joy = joy; W.vert = vert;
  const ray = new T.Raycaster(), v2 = new T.Vector2(), tmp = new T.Vector3(), tmp2 = new T.Vector3();

  W.init = function (canvas) {
    renderer = W.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, TM.LOW ? 1 : 1.75));
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = !TM.LOW; renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = W.scene = new T.Scene(); scene.environment = TM.makeEnv(renderer);
    camera = W.camera = new T.PerspectiveCamera(56, 1, .08, 2600); rig = W.rig = new T.Group(); rig.add(camera); scene.add(rig);
    hemi = new T.HemisphereLight('#ffffff', '#8a7a66', .75); scene.add(hemi);
    amb = new T.AmbientLight('#ffffff', .18); scene.add(amb);
    sun = new T.DirectionalLight('#fff4de', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; scene.add(sun); scene.add(sun.target);
    stereoCam = new T.StereoCamera(); stereoCam.eyeSep = .064;
    clock = new T.Clock();
    // дауыс шеңберлері (сөйлеп тұрған экспонаттың үстінде)
    halo = new T.Group(); halo.visible = false; scene.add(halo);
    for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.TorusGeometry(1, .018, 6, 48), new T.MeshBasicMaterial({ color: '#f2c14e', transparent: true, opacity: .8, depthWrite: false })); r.rotation.x = Math.PI / 2; halo.add(r); }
    const eq = new T.Group(); halo.add(eq); halo.userData.eq = eq;
    for (let i = 0; i < 7; i++) { const b = new T.Mesh(new T.BoxGeometry(.06, 1, .06), new T.MeshBasicMaterial({ color: i % 2 ? '#39c1dc' : '#f2c14e' })); b.position.x = (i - 3) * .1; eq.add(b); }
    bindInput(canvas); resize(); window.addEventListener('resize', resize);
    renderer.setAnimationLoop(frame);
  };
  function resize() { const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  W.resize = resize;

  // ---------- кейіпкер мен кілем ----------
  W.setHero = function (kind) { if (hero) scene.remove(hero); hero = W.hero = MD.hero(kind || 'boy'); hero.scale.setScalar(1.06); scene.add(hero); if (!carpet) { carpet = W.carpet = MD.carpet(); scene.add(carpet); carpet.visible = false; } };
  W.mount = function (on) {
    if (on === W.fly) return; W.fly = on; TM.Sfx.whoosh();
    if (on) { P.y = Math.max(P.y, 1.2); carpet.visible = true; C.dist = W.cur === 'out' ? 10 : 6.5; } else { C.dist = 6.5; }
    if (W.hooks.mount) W.hooks.mount(on);
  };

  // ---------- орындар (сырт және залдар) ----------
  W.def = function (id, o) { W.locs[id] = Object.assign({ id, group: null, built: false, its: [], ups: [], obs: [], shape: { type: 'open', r: 230 }, spawn: { x: 0, z: 0, yaw: 0 } }, o); };
  W.go = function (id, spawn) {
    const L = W.locs[id]; if (!L) return;
    if (!L.built) { L.group = new T.Group(); scene.add(L.group); L.build(L); L.built = true; }
    for (const k in W.locs) if (W.locs[k].group) W.locs[k].group.visible = (k === id);
    const prev = W.cur; W.cur = id; W.L = L; W.camOv = null; W.frozen = false;
    const s = (spawn && L.spawns && L.spawns[spawn]) || L.spawn;
    P.pos.set(s.x, 0, s.z); P.yaw = s.yaw || 0; P.y = 0; C.yaw = C.tyaw = (s.yaw || 0) + Math.PI; C.pitch = L.pitch || .3; C.dist = L.dist || 6.5;
    if (W.fly && id !== 'out') { W.fly = false; carpet.visible = false; if (W.hooks.mount) W.hooks.mount(false); }
    // жарық
    const li = L.light || {}; scene.background = L.bg ? new T.Color(L.bg) : null; scene.fog = L.fog || null;
    hemi.intensity = li.hemi == null ? .8 : li.hemi; hemi.color.set(li.sky || '#ffffff'); hemi.groundColor.set(li.ground || '#8a7a66'); amb.intensity = li.amb == null ? .2 : li.amb;
    sun.intensity = li.sun == null ? 1.2 : li.sun; sun.color.set(li.sunColor || '#fff4de');
    const sp = li.sunPos || [8, 22, 10]; sun.userData.off = new T.Vector3(sp[0], sp[1], sp[2]); const sr = li.shadowR || 26; const sc = sun.shadow.camera; sc.left = -sr; sc.right = sr; sc.top = sr; sc.bottom = -sr; sc.near = 1; sc.far = li.shadowFar || 120; sc.updateProjectionMatrix(); sun.userData.follow = !!li.follow;
    renderer.toneMappingExposure = li.exp || 1.02;
    W.near = null; W.snap = 2; if (W.hooks.prompt) W.hooks.prompt(null); if (W.hooks.enter) W.hooks.enter(id, prev);
  };
  // әрекет нүктесі / экспонат тіркеу
  const icoTex = {};
  function ico(kind) {
    if (icoTex[kind]) return icoTex[kind];
    return icoTex[kind] = TM.ctex(128, 128, (x) => {
      x.clearRect(0, 0, 128, 128); x.fillStyle = kind === 'done' ? '#0b8fb0' : kind === 'act' ? '#8c2f2b' : '#10283a'; x.beginPath(); x.arc(64, 64, 56, 0, 7); x.fill(); x.strokeStyle = '#f2c14e'; x.lineWidth = 7; x.stroke(); x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = 8; x.lineCap = 'round'; x.lineJoin = 'round';
      if (kind === 'done') { x.beginPath(); x.moveTo(38, 66); x.lineTo(57, 84); x.lineTo(92, 44); x.stroke(); }
      else if (kind === 'act') { x.beginPath(); x.moveTo(48, 40); x.lineTo(88, 64); x.lineTo(48, 88); x.closePath(); x.fill(); }
      else { x.beginPath(); x.moveTo(34, 54); x.lineTo(48, 54); x.lineTo(64, 40); x.lineTo(64, 88); x.lineTo(48, 74); x.lineTo(34, 74); x.closePath(); x.fill(); x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 18, -.8, .8); x.stroke(); x.beginPath(); x.arc(64, 64, 32, -.8, .8); x.stroke(); }
    });
  }
  W.addIt = function (L, obj, d) {
    const it = Object.assign({ r: 2.6, my: 2.2, kind: 'ex' }, d); it.obj = obj; it.L = L;
    if (obj) { obj.traverse(o => { o.userData.it = it; }); if (it.x == null) { obj.updateMatrixWorld(true); obj.getWorldPosition(tmp); it.x = tmp.x; it.z = tmp.z; } }
    if (it.marker !== false) {
      const sp = new T.Sprite(new T.SpriteMaterial({ map: ico(it.kind === 'ex' ? 'ex' : 'act'), transparent: true, depthWrite: false })); sp.scale.setScalar(it.ms || .55); sp.position.set(it.mx == null ? it.x : it.mx, it.my, it.mz == null ? it.z : it.mz); sp.renderOrder = 6; L.group.add(sp); it.sprite = sp; sp.userData.it = it;
      if (it.kind === 'ex' && it.id && TM.Store.has('seen', it.id)) sp.material.map = ico('done');
    }
    L.its.push(it); return it;
  };
  W.markSeen = function (it) { if (it && it.sprite) it.sprite.material.map = ico('done'); };
  W.refreshMarks = function () { for (const k in W.locs) W.locs[k].its.forEach(it => { if (it.sprite && it.kind === 'ex' && it.id) it.sprite.material.map = ico(TM.Store.has('seen', it.id) ? 'done' : 'ex'); }); };

  // ---------- басқару ----------
  function bindInput(canvas) {
    window.addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; keys[e.code] = true; if (e.code === 'KeyE' || e.code === 'Enter') { if (W.near && !W.frozen) { e.preventDefault(); W.near.act(W.near); } } if (e.code === 'KeyF' && W.hooks.keyF) W.hooks.keyF(); if (e.code === 'Space') e.preventDefault(); });
    window.addEventListener('keyup', e => { keys[e.code] = false; });
    window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId, moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch (er) { } TM.Sfx.init(); });
    canvas.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 7) drag.moved = true;
      if (W.hooks.drag && W.hooks.drag(dx, dy, e)) return;
      if (W.camOv && !W.camOv.free) return;
      C.tyaw -= dx * .0052; C.pitch = TM.clamp(C.pitch + dy * .004, W.fp ? -1.1 : -.25, W.fp ? 1.1 : 1.25);
    });
    const up = e => { if (!drag || drag.id !== e.pointerId) return; const moved = drag.moved; drag = null; if (!moved) click(e); if (W.hooks.dragEnd) W.hooks.dragEnd(); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { drag = null; });
    canvas.addEventListener('wheel', e => { e.preventDefault(); if (W.camOv) return; C.dist = TM.clamp(C.dist + e.deltaY * .01, 2.6, W.cur === 'out' ? 60 : 11); }, { passive: false });
  }
  W.pick = function (e, list) {
    const r = renderer.domElement.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (W.stereo) { v2.x = ((v2.x + 1) % 1) * 2 - 1; }
    ray.setFromCamera(v2, camera); return ray.intersectObjects(list, true);
  };
  function click(e) {
    if (!W.L || !W.L.group) return;
    if (W.hooks.click && W.hooks.click(e)) return;
    if (W.frozen) return;
    const hits = W.pick(e, [W.L.group]);
    for (const h of hits) { let o = h.object; if (o.material && o.material.opacity < .3 && !o.userData.it) continue; const it = o.userData.it; if (it) { if (it.act) it.act(it); return; } if (o.material && o.material.transparent) continue; break; }
  }

  // ---------- соқтығысу ----------
  function collide(L, p) {
    const s = L.shape, m = .55;
    if (s.type === 'oval') { const a = s.rx - m, b = s.rz - m, k = (p.x * p.x) / (a * a) + (p.z * p.z) / (b * b); if (k > 1) { const q = 1 / Math.sqrt(k); p.x *= q; p.z *= q; } }
    else if (s.type === 'rect') { p.x = TM.clamp(p.x, -s.rx + m, s.rx - m); p.z = TM.clamp(p.z, -s.rz + m, s.rz - m); }
    else { const d = Math.hypot(p.x, p.z); if (d > s.r) { p.x *= s.r / d; p.z *= s.r / d; } }
    for (const o of L.obs) {
      if (o.maxY != null && P.y > o.maxY) continue;
      if (o.rx) { const dx = p.x - o.x, dz = p.z - o.z, a = o.rx + .4, b = o.rz + .4, k = (dx * dx) / (a * a) + (dz * dz) / (b * b); if (k < 1) { const q = 1 / Math.sqrt(Math.max(k, 1e-4)); p.x = o.x + dx * q; p.z = o.z + dz * q; } }
      else { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), rr = o.r + .4; if (d < rr) { const q = rr / Math.max(d, 1e-3); p.x = o.x + dx * q; p.z = o.z + dz * q; } }
    }
  }
  function camInside(L, c) {
    const s = L.shape; if (s.type === 'open') { if (c.y < .4) c.y = .4; return; }
    const m = .4; if (s.type === 'oval') { const a = s.rx - m, b = s.rz - m, k = (c.x * c.x) / (a * a) + (c.z * c.z) / (b * b); if (k > 1) { const q = 1 / Math.sqrt(k); c.x *= q; c.z *= q; } } else { c.x = TM.clamp(c.x, -s.rx + m, s.rx - m); c.z = TM.clamp(c.z, -s.rz + m, s.rz - m); }
    c.y = TM.clamp(c.y, .35, s.h - .4);
  }

  // ---------- кадр ----------
  function frame() {
    const dt = Math.min(.05, clock.getDelta()); W.t += dt; const t = W.t, L = W.L;
    if (!L) { renderer.render(scene, camera); return; }
    // қозғалыс
    let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x, iz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + joy.y;
    if (W.frozen || W.xr) { ix = iz = 0; }
    const len = Math.hypot(ix, iz); let sp = 0;
    C.yaw += (C.tyaw - C.yaw) * Math.min(1, dt * 14);
    if (len > .05) {
      const n = Math.min(1, len); ix /= len; iz /= len; const fx = -Math.sin(C.yaw), fz = -Math.cos(C.yaw), rx = Math.cos(C.yaw), rz = -Math.sin(C.yaw);
      const dx = fx * iz + rx * ix, dz = fz * iz + rz * ix; sp = (W.fly ? (W.cur === 'out' ? 15 : 5) : (keys.ShiftLeft ? 6.2 : 4.3)) * n;
      P.pos.x += dx * sp * dt; P.pos.z += dz * sp * dt;
      let ty = Math.atan2(dx, dz), d = ty - P.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; P.yaw += d * Math.min(1, dt * 10);
    }
    P.speed = sp;
    if (W.fly) { const vy = ((keys.Space || keys.KeyR ? 1 : 0) - (keys.KeyC || keys.KeyQ ? 1 : 0) + vert.v); const maxY = L.shape.type === 'open' ? 190 : L.shape.h - 3.2; P.y = TM.clamp(P.y + vy * dt * (W.cur === 'out' ? 12 : 3), .9, maxY); }
    else if (P.y > 0) P.y = Math.max(0, P.y - dt * 9);
    collide(L, P.pos);
    // кейіпкер
    if (hero) {
      hero.visible = !W.fp && !W.hideHero; hero.position.set(P.pos.x, P.y + (W.fly ? .03 + Math.sin(t * 2) * .06 : 0), P.pos.z); hero.rotation.y = P.yaw; hero.userData.update(dt, W.fly ? 0 : sp, W.fly);
      if (carpet.visible) { carpet.position.set(P.pos.x, P.y + Math.sin(t * 2) * .06, P.pos.z); carpet.rotation.y = P.yaw + Math.PI / 2; carpet.userData.update(t, .6 + sp * .08); if (!W.fly && P.y <= .01) carpet.visible = false; carpet.rotation.z = 0; }
    }
    // камера
    if (W.xr) { rig.position.set(P.pos.x, 0, P.pos.z); }
    else if (W.camOv) { const o = W.camOv; camera.position.lerp(o.pos, Math.min(1, dt * (o.k || 3))); tmp.copy(o.cur || o.target); if (!o.cur) o.cur = o.target.clone(); o.cur.lerp(o.target, Math.min(1, dt * (o.k || 3))); camera.lookAt(o.cur); }
    else if (W.fp) { camera.position.set(P.pos.x, P.y + 1.5, P.pos.z); tmp.set(-Math.sin(C.yaw) * Math.cos(C.pitch), -Math.sin(C.pitch), -Math.cos(C.yaw) * Math.cos(C.pitch)).add(camera.position); camera.lookAt(tmp); P.yaw = C.yaw + Math.PI; }
    else {
      const tg = tmp.set(P.pos.x, P.y + 1.3, P.pos.z), cp = Math.cos(C.pitch), d = C.dist;
      tmp2.set(tg.x + Math.sin(C.yaw) * cp * d, tg.y + Math.sin(C.pitch) * d + .3, tg.z + Math.cos(C.yaw) * cp * d); camInside(L, tmp2);
      if (W.snap) { camera.position.copy(tmp2); W.snap--; } else camera.position.lerp(tmp2, Math.min(1, dt * 9)); camera.lookAt(tg);
    }
    // күн көлеңкесі кейіпкерге ілеседі (сыртта)
    if (sun.userData.off) { if (sun.userData.follow) { sun.target.position.set(P.pos.x, 0, P.pos.z); sun.position.copy(sun.target.position).add(sun.userData.off); } else { sun.target.position.set(0, 0, 0); sun.position.copy(sun.userData.off); } }
    // жаңартулар
    for (let i = 0; i < L.ups.length; i++) L.ups[i](dt, t);
    // жақын тұрған әрекет нүктесі
    if (!W.frozen) {
      let best = null, bd = 1e9; for (const it of L.its) { if (it.hidden) continue; const d = Math.hypot(it.x - P.pos.x, it.z - P.pos.z); if (d < it.r + 1.3 && d < bd) { bd = d; best = it; } }
      if (best !== W.near) { W.near = best; if (W.hooks.prompt) W.hooks.prompt(best); }
    } else if (W.near) { W.near = null; if (W.hooks.prompt) W.hooks.prompt(null); }
    for (const it of L.its) if (it.sprite) { it.sprite.position.y = it.my + Math.sin(t * 2 + it.x) * .06; const s = (it.ms || .55) * (it === W.near ? 1.25 : 1); it.sprite.scale.setScalar(s); it.sprite.visible = !it.hidden && !W.hideMarks; }
    // сөйлеп тұрған экспонат
    const sk = W.speak; if (sk && sk.obj && TM.Voice.playing) {
      halo.visible = true; halo.position.set(sk.mx == null ? sk.x : sk.mx, sk.my - .5, sk.mz == null ? sk.z : sk.mz);
      halo.children.forEach((r, i) => { if (r === halo.userData.eq) return; const k = ((t * .6 + i / 3) % 1); r.scale.setScalar(.3 + k * 1.3); r.material.opacity = (1 - k) * .8; r.position.y = k * .3; });
      halo.userData.eq.children.forEach((b, i) => { b.scale.y = .08 + Math.abs(Math.sin(t * (7 + i * 1.7) + i)) * .34; }); halo.userData.eq.position.y = .78; halo.userData.eq.quaternion.copy(camera.quaternion);
      if (sk.anim !== false && sk.obj) { const o = sk.animObj || sk.obj; if (o.userData.by0 == null) { o.userData.by0 = o.position.y; o.userData.ry0 = o.rotation.y; } o.position.y = o.userData.by0 + Math.abs(Math.sin(t * 3.2)) * .06; o.rotation.y = o.userData.ry0 + Math.sin(t * 1.6) * .1; }
    } else { halo.visible = false; if (sk && sk.obj) { const o = sk.animObj || sk.obj; if (o.userData.by0 != null) { o.position.y = o.userData.by0; o.rotation.y = o.userData.ry0; } } }
    if (W.hooks.frame) W.hooks.frame(dt, t);
    // сурет шығару
    if (W.stereo && !W.xr) {
      const w = renderer.domElement.width, h = renderer.domElement.height; camera.updateMatrixWorld(); stereoCam.aspect = 1; stereoCam.update(camera);
      renderer.setScissorTest(true); const pw = w / renderer.getPixelRatio(), ph = h / renderer.getPixelRatio();
      renderer.setScissor(0, 0, pw / 2, ph); renderer.setViewport(0, 0, pw / 2, ph); renderer.render(scene, stereoCam.cameraL);
      renderer.setScissor(pw / 2, 0, pw / 2, ph); renderer.setViewport(pw / 2, 0, pw / 2, ph); renderer.render(scene, stereoCam.cameraR);
      renderer.setScissorTest(false); renderer.setViewport(0, 0, pw, ph);
    } else renderer.render(scene, camera);
  }
  W.setStereo = function (on) { W.stereo = on; camera.aspect = (window.innerWidth / window.innerHeight) * (on ? .5 : 1); camera.updateProjectionMatrix(); if (!on) resize(); };
  // камераны нысанға бұру (ойын, кітап, шолу)
  W.focus = function (pos, target, k, free) { W.camOv = pos ? { pos: pos.clone(), target: target.clone(), k: k || 3, free: !!free } : null;  if (pos && document.body.classList.contains('notrans')) camera.position.copy(pos); };
})();
