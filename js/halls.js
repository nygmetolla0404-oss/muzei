// ===== ТІРІ МУЗЕЙ · залдар (1): бөлме құрастырғыш, кіреберіс, теңге, рәміздер, саз, 35 жетістік =====
(function () {
  const T = THREE, M = TM.M, MD = TM.MD, mesh = TM.mesh, W = TM.W, D = TM.D;
  const H = TM.H = {};
  const LIGHT = { hemi: .28, sky: '#fff6e6', ground: '#6a5a48', amb: .05, sun: .42, sunColor: '#fff1dc', sunPos: [7, 20, 9], shadowR: 24, shadowFar: 60, exp: 1.08 };
  H.LIGHT = LIGHT;
  // бар фотоны таңдау (жоқ болса — келесісі)
  const ph = H.ph = (...n) => n.flat().find(x => x && TM.hasPhoto(x)) || null;

  function wallTex(base, accent) {
    return TM.ctex(512, 1024, (x, Wd, Hh) => {
      x.fillStyle = base; x.fillRect(0, 0, Wd, Hh);
      x.strokeStyle = 'rgba(242,193,78,.5)'; x.lineWidth = 4; TM.rr(x, 36, 150, Wd - 72, Hh * .58, 18); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 2; TM.rr(x, 52, 166, Wd - 104, Hh * .58 - 32, 12); x.stroke(); const vg = x.createLinearGradient(0, 114, 0, Hh * .78); vg.addColorStop(0, 'rgba(0,0,0,.22)'); vg.addColorStop(.3, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = vg; x.fillRect(0, 114, Wd, Hh * .66);
      x.fillStyle = accent; x.fillRect(0, 0, Wd, 104); for (let i = 0; i < 4; i++) TM.horn(x, (i + .5) * Wd / 4, 56, 32, '#f2c14e', 6, i % 2 ? Math.PI : 0); x.fillStyle = '#c9972b'; x.fillRect(0, 104, Wd, 10);
      const g = x.createLinearGradient(0, Hh * .78, 0, Hh); g.addColorStop(0, '#6a4024'); g.addColorStop(1, '#4a2a14'); x.fillStyle = g; x.fillRect(0, Hh * .78, Wd, Hh * .22); x.fillStyle = '#c9972b'; x.fillRect(0, Hh * .78, Wd, 8);
      x.strokeStyle = 'rgba(20,8,2,.35)'; x.lineWidth = 3; x.strokeRect(30, Hh * .8, Wd - 60, Hh * .17);
    });
  }
  function floorTex(c1, c2, accent, oval) {
    return TM.ctex(2048, 2048, (x, Wd, Hh) => {
      x.fillStyle = c1; x.fillRect(0, 0, Wd, Hh); const n = 16, s = Wd / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) { x.fillStyle = c2; x.fillRect(i * s, j * s, s, s); }
      for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = TM.rnd(1, 4); x.beginPath(); let px = Math.random() * Wd, py = Math.random() * Hh; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += TM.rnd(-200, 200); py += TM.rnd(-200, 200); x.lineTo(px, py); } x.stroke(); }
      const c = Wd / 2; x.fillStyle = c1; x.beginPath(); x.arc(c, c, 470, 0, 7); x.fill(); x.strokeStyle = accent; x.lineWidth = 16; x.stroke(); x.lineWidth = 6; x.beginPath(); x.arc(c, c, 430, 0, 7); x.stroke();
      TM.rosette(x, c, c, 340, accent, 20); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; TM.horn(x, c + Math.cos(a) * 560, c + Math.sin(a) * 560, 46, accent, 9, a + Math.PI / 2); }
      x.strokeStyle = accent; x.lineWidth = 22; if (oval) { x.beginPath(); x.arc(c, c, c - 30, 0, 7); x.stroke(); } else x.strokeRect(24, 24, Wd - 48, Hh - 48);
    });
  }
  // ---------- бөлме ----------
  H.room = function (L, o) {
    const g = L.group, rx = o.rx, rz = o.rz, h = o.h || 9, oval = o.type !== 'rect';
    L.shape = { type: oval ? 'oval' : 'rect', rx, rz, h }; L.light = Object.assign({}, LIGHT, o.light || {}); L.bg = '#17222c';
    L.spawn = { x: 0, z: -rz + 5, yaw: 0 }; L.pitch = .22; L.dist = 6;
    const fm = new T.MeshPhysicalMaterial({ map: floorTex(o.f1 || '#bfb08e', o.f2 || '#a89772', o.accent || '#0b8fb0', oval), roughness: .62, envMapIntensity: .25 });
    const floor = new T.Mesh(oval ? new T.CircleGeometry(1, 96) : new T.PlaneGeometry(2, 2), fm); floor.rotation.x = -Math.PI / 2; floor.scale.set(rx, rz, 1); floor.receiveShadow = true; g.add(floor);
    const wt = wallTex(o.wall || '#1d5568', o.band || '#10283a'); wt.wrapS = T.RepeatWrapping;
    if (oval) { wt.repeat.set(Math.round((rx + rz) * .9), 1); const wl = new T.Mesh(new T.CylinderGeometry(1, 1, h, 96, 1, true), new T.MeshStandardMaterial({ map: wt, roughness: .8, side: T.BackSide })); wl.scale.set(rx, 1, rz); wl.position.y = h / 2; wl.receiveShadow = true; g.add(wl); }
    else [[0, -rz, 0, rx], [0, rz, Math.PI, rx], [-rx, 0, Math.PI / 2, rz], [rx, 0, -Math.PI / 2, rz]].forEach(([x, z, ry, half]) => { const t2 = wt.clone(); t2.needsUpdate = true; t2.repeat.set(Math.round(half * .9), 1); const wl = new T.Mesh(new T.PlaneGeometry(half * 2, h), new T.MeshStandardMaterial({ map: t2, roughness: .8 })); wl.position.set(x, h / 2, z); wl.rotation.y = ry; wl.receiveShadow = true; g.add(wl); });
    const ceil = new T.Mesh(oval ? new T.CircleGeometry(1, 64) : new T.PlaneGeometry(2, 2), new T.MeshStandardMaterial({ color: '#cfc3aa', roughness: .9 })); ceil.rotation.x = Math.PI / 2; ceil.scale.set(rx, rz, 1); ceil.position.y = h; g.add(ceil);
    // төбедегі шаңырақ-шам
    const oc = new T.Group(); oc.position.y = h - .06; const R = Math.min(rx, rz) * .42;
    const disc = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshBasicMaterial({ color: '#fff4d8' })); disc.rotation.x = Math.PI / 2; oc.add(disc);
    const ring = mesh(new T.TorusGeometry(R, .16, 10, 64), M.gold, 0, 0, 0, oc); ring.rotation.x = Math.PI / 2; ring.castShadow = false;
    for (let i = 0; i < 4; i++) { const b = mesh(MD.box(R * 2, .1, .14), M.walnut, 0, -.04, 0, oc); b.rotation.y = i * Math.PI / 4; b.castShadow = false; }
    const r2 = mesh(new T.TorusGeometry(R * .32, .1, 8, 40), M.walnut, 0, -.04, 0, oc); r2.rotation.x = Math.PI / 2; r2.castShadow = false; g.add(oc);
    // үш жарық нүктесі
    [[0, h - 1.2, 0, '#fff0d0', .4], [-rx * .55, 4.5, rz * .3, o.glow || '#bfeaf5', .28], [rx * .55, 4.5, rz * .3, '#ffe2b0', .28]].forEach(([x, y, z, c, k]) => { const p = new T.PointLight(c, k, 46, 1.4); p.position.set(x, y, z); g.add(p); });
    // лифт
    const lift = MD.liftDoor(); lift.position.set(0, 0, -rz + (oval ? .5 : .2)); g.add(lift); L.lift = lift;
    L.ups.push((dt) => lift.userData.update(dt, Math.hypot(W.player.pos.x, W.player.pos.z - (-rz + 1)) < 4.2));
    W.addIt(L, lift, { kind: 'act', x: 0, z: -rz + 1.6, r: 2.2, my: 4.5, ms: .6, label: 'Лифт — қабат таңдау', act: () => TM.UI.liftPanel(true) });
    const col = MD.stringColumn(h); const cx = oval ? rx * .2 : 3.6; col.position.set(cx, 0, -rz + (oval ? 1.5 : 1.1)); g.add(col); L.obs.push({ x: cx, z: col.position.z, r: .6 }); L.ups.push((dt, t) => col.userData.update(t));
    const col2 = MD.stringColumn(h); col2.position.set(-cx, 0, col.position.z); g.add(col2); L.obs.push({ x: -cx, z: col.position.z, r: .6 }); L.ups.push((dt, t) => col2.userData.update(t + 1));
    if (o.name) { const sg = MD.sign(o.name, o.sub, 6.4); sg.position.set(0, 5.6, -rz + (oval ? .75 : .1)); g.add(sg); }
    // қабырғадағы орын: th=0 — лифт жақ, сағат тілімен
    L.wallAt = function (deg, inset) { const a = deg * Math.PI / 180; inset = inset == null ? .3 : inset; if (oval) { const x = (rx - inset) * Math.sin(a), z = -(rz - inset) * Math.cos(a); return { x, z, ry: Math.atan2(-x / (rx * rx), -z / (rz * rz)) }; } return { x: 0, z: 0, ry: 0 }; };
    L.place = function (obj, x, y, z, ry) { obj.position.set(x, y, z); if (ry != null) obj.rotation.y = ry; g.add(obj); return obj; };
    L.onWall = function (obj, deg, y, inset) { const p = L.wallAt(deg, inset); obj.position.set(p.x, y, p.z); obj.rotation.y = p.ry; g.add(obj); return p; };
    // тікбұрыш залдағы қабырға: side = 'L' | 'R' | 'F' (алдыңғы) | 'B' (лифт жақ)
    L.onSide = function (obj, side, u, y, inset) { inset = inset == null ? .08 : inset; const m = { L: [-rx + inset, u, Math.PI / 2], R: [rx - inset, u, -Math.PI / 2], F: [u, rz - inset, Math.PI], B: [u, -rz + inset, 0] }[side]; obj.position.set(m[0], y, m[1]); obj.rotation.y = m[2]; g.add(obj); return { x: m[0], z: m[1], ry: m[2] }; };
  };
  // экспонат тіркеу
  H.ex = function (L, id, obj, o) {
    o = o || {}; const d = D.ex[id] || {};
    return W.addIt(L, obj, Object.assign({ kind: 'ex', id, label: d.t, act: it => TM.UI.exhibit(id, it) }, o));
  };
  // тұғыр + (қаласа) шыны қақпақ
  H.stand = function (L, x, z, o) { o = o || {}; const h = o.h || 1, r = o.r || .6; const p = MD.pedestal(h, r, o.style); p.position.set(x, 0, z); L.group.add(p); L.obs.push({ x, z, r: r + .15 }); if (o.caseH) { const c = MD.glassCase(r * 1.7, o.caseH, r * 1.7, h); c.position.set(x, 0, z); L.group.add(c); } const b = MD.beam(L.shape.h - h - .2, r * 1.5); b.position.set(x, h, z); L.group.add(b); return p; };
  H.spin = (L, o, k) => L.ups.push((dt) => { if (W.speak && (W.speak.animObj || W.speak.obj) === o && TM.Voice.playing) return; o.rotation.y += dt * (k || .5); });
  const facing = (x, z) => Math.atan2(-x, -z); // ортаға қарату

  // ================= 0 · КІРЕБЕРІС =================
  W.def('h0', {
    build(L) {
      H.room(L, { rx: 17, rz: 14, h: 9, name: 'КІРЕБЕРІС', sub: 'Қош келдіңіз!', accent: '#b07f1c', wall: '#1d5568' }); const g = L.group;
      L.spawns = { door: { x: 0, z: 9.5, yaw: Math.PI }, lift: L.spawn };
      // шығатын есік
      const door = new T.Group(); mesh(MD.box(4.4, 4.6, .3), M.walnut, 0, 2.3, 0, door); const gl = new T.Mesh(new T.PlaneGeometry(3.6, 4), new T.MeshBasicMaterial({ color: '#bfe9f7' })); gl.position.set(0, 2.1, -.16); gl.rotation.y = Math.PI; door.add(gl); const dl = TM.label('ШЫҒУ', { h: .4 }); dl.position.set(0, 5, -.4); door.add(dl); door.position.set(0, 0, 13.6); g.add(door);
      W.addIt(L, door, { kind: 'act', x: 0, z: 12.3, r: 2.4, my: 3.4, ms: .6, label: 'Сыртқа шығу', act: () => TM.UI.exitMuseum() });
      // Алтын адам
      H.stand(L, 0, 0, { h: 1.1, r: 1.3 }); const aa = MD.altynAdam(2.9); aa.position.set(0, 1.1, 0); g.add(aa);
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5; const s = MD.stanchion(); s.position.set(Math.cos(a) * 2.5, 0, Math.sin(a) * 2.5); g.add(s); const a2 = (i + 1) / 6 * 6.283 + .5; if (i !== 1) g.add(MD.rope(new T.Vector3(Math.cos(a) * 2.5, .98, Math.sin(a) * 2.5), new T.Vector3(Math.cos(a2) * 2.5, .98, Math.sin(a2) * 2.5))); }
      L.obs.push({ x: 0, z: 0, r: 2.5 }); H.ex(L, 'e_altyn', aa, { x: 0, z: 0, r: 3.6, my: 5 });
      // жоба идеясы — стенд
      const st = new T.Group(); mesh(MD.box(3.4, 2.5, .16), M.walnut, 0, 1.9, 0, st); mesh(MD.box(.14, .7, .14), M.brass, -1.3, .35, 0, st); mesh(MD.box(.14, .7, .14), M.brass, 1.3, .35, 0, st);
      const pt = TM.ctex(1024, 720, (x, Wd, Hh) => { x.fillStyle = '#f7f1e3'; x.fillRect(0, 0, Wd, Hh); x.fillStyle = '#0b6e85'; x.fillRect(0, 0, Wd, 120); x.fillStyle = '#fff'; x.font = `700 54px ${TM.SERIF}`; x.fillText('«Тірі музей» жобасы', 40, 80); x.fillStyle = '#10283a'; x.font = `600 34px ${TM.SANS}`; TM.wrap(x, D.plan.text, Wd - 80).forEach((l, i) => x.fillText(l, 40, 190 + i * 48)); x.fillStyle = '#8c2f2b'; x.font = `700 32px ${TM.SANS}`; x.fillText('Авторы: ' + D.author.name, 40, Hh - 80); x.fillStyle = '#5a6a74'; x.font = `600 26px ${TM.SANS}`; x.fillText(D.author.school, 40, Hh - 36); });
      const scr = new T.Mesh(new T.PlaneGeometry(3.2, 2.25), new T.MeshStandardMaterial({ map: pt, roughness: .5 })); scr.position.set(0, 1.9, .09); st.add(scr); L.place(st, -9.5, 0, 2, facing(-9.5, 2)); L.obs.push({ x: -9.5, z: 2, r: 1.5 }); H.ex(L, 'e_idea', st, { r: 3, my: 3.7 });
      // ғимарат макеті
      H.stand(L, 9.5, 2, { h: .9, r: 1.2, caseH: 3.3 }); const bm = MD.dombyraBuilding(); bm.scale.setScalar(.02); bm.position.set(9.5, .95, 2.1); g.add(bm); H.spin(L, bm, .35); H.ex(L, 'e_building', bm, { x: 9.5, z: 2, r: 3, my: 4.7 });
      // қабылдау үстелі
      const desk = new T.Group(); mesh(MD.box(4.6, 1.05, 1), M.walnut, 0, .52, 0, desk); mesh(MD.box(4.8, .08, 1.2), M.brass, 0, 1.08, 0, desk); const dsg = MD.sign('БИЛЕТ КАССАСЫ', null, 3.2); dsg.position.set(0, .55, .52); desk.add(dsg); L.place(desk, -8.5, 0, -7.5, facing(-8.5, -7.5) * .6); L.obs.push({ x: -8.5, z: -7.5, r: 2.3 });
      W.addIt(L, desk, { kind: 'act', r: 3, my: 2.3, ms: .5, label: 'Менің билетім', act: () => TM.UI.ticket() });
      // қабаттар тақтасы
      const dir = TM.ctex(768, 1024, (x, Wd, Hh) => { x.fillStyle = '#10283a'; x.fillRect(0, 0, Wd, Hh); x.strokeStyle = '#f2c14e'; x.lineWidth = 6; x.strokeRect(14, 14, Wd - 28, Hh - 28); x.fillStyle = '#f2c14e'; x.font = `700 52px ${TM.SERIF}`; x.textAlign = 'center'; x.fillText('ҚАБАТТАР', Wd / 2, 84); x.textAlign = 'left'; D.floors.slice().reverse().forEach((f, i) => { const y = 150 + i * 84; x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(84, y, 30, 0, 7); x.fill(); x.fillStyle = '#10283a'; x.font = `700 36px ${TM.SANS}`; x.textAlign = 'center'; x.fillText(f.n, 84, y + 13); x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `700 34px ${TM.SANS}`; x.fillText(f.name, 140, y + 2); x.fillStyle = '#9fc6d4'; x.font = `500 22px ${TM.SANS}`; x.fillText(f.sub, 140, y + 30); }); });
      const db = new T.Group(); mesh(MD.box(3.3, 4.4, .12), M.brass, 0, 0, 0, db); const dp = new T.Mesh(new T.PlaneGeometry(3.15, 4.2), new T.MeshStandardMaterial({ map: dir, roughness: .5 })); dp.position.z = .07; db.add(dp); L.onWall(db, 28, 3.3, .35);
      [[-13, 6], [13, 6], [-12, -6], [12, -6]].forEach(([x, z]) => { const p = MD.plant(); p.scale.setScalar(1.7); p.position.set(x, 0, z); g.add(p); L.obs.push({ x, z, r: .5 }); });
      [[-5, 9.5, 0], [5, 9.5, 0]].forEach(([x, z]) => { const b = MD.bench(); b.position.set(x, 0, z); g.add(b); L.obs.push({ x, z, r: 1 }); });
      const cp = new T.Mesh(new T.PlaneGeometry(7, 4.4), new T.MeshStandardMaterial({ map: TM.carpetTex('#8c1f24', '#10283a', '#f2c14e'), roughness: .9 })); cp.rotation.x = -Math.PI / 2; cp.position.set(0, .02, 7.5); cp.receiveShadow = true; g.add(cp);
    }
  });

  // ================= 1 · ТЕҢГЕ ЗАЛЫ =================
  function noteFallback(txt) { return TM.ctex(512, 256, (x, Wd, Hh) => { const gr = x.createLinearGradient(0, 0, Wd, Hh); gr.addColorStop(0, '#cfe9d8'); gr.addColorStop(1, '#8fc9b4'); x.fillStyle = gr; x.fillRect(0, 0, Wd, Hh); TM.rosette(x, 110, Hh / 2, 130, 'rgba(11,110,133,.4)', 8); x.fillStyle = '#0b6e85'; x.font = `700 110px ${TM.SERIF}`; x.textAlign = 'right'; x.fillText(txt, Wd - 30, 160); x.font = `700 30px ${TM.SANS}`; x.fillText('ТЕҢГЕ', Wd - 34, 210); x.strokeStyle = '#0b6e85'; x.lineWidth = 6; x.strokeRect(10, 10, Wd - 20, Hh - 20); }); }
  H.note = function (names, w, txt) { const n = ph(names); if (n) return MD.banknote(n, w); const g = new T.Group(); const m = new T.Mesh(new T.PlaneGeometry(w, w / 2), new T.MeshStandardMaterial({ map: noteFallback(txt || '₸'), roughness: .7 })); m.position.z = .006; g.add(m); mesh(MD.box(w + .02, w / 2 + .02, .01), M.std('#e9e2cf', .8), 0, 0, 0, g); return g; };
  W.def('h1', {
    build(L) {
      H.room(L, { rx: 19, rz: 15, h: 9, name: 'ТЕҢГЕ ЗАЛЫ', sub: 'Ұлттық валюта · 1993 жылдан', accent: '#b07f1c', glow: '#ffe7a8', wall: '#27543f', band: '#143a2a' }); const g = L.group;
      H.stand(L, 0, 0, { h: 1, r: 1.4 }); const big = MD.coin(1.25, '₸'); big.position.set(0, 2.7, 0); g.add(big); H.spin(L, big, .7); H.ex(L, 'e_tenge', big, { x: 0, z: 0, r: 3.2, my: 4.6 });
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const c = MD.coin(.2); c.position.set(Math.cos(a) * 1.9, 2.7, Math.sin(a) * 1.9); g.add(c); L.ups.push((dt, t) => { const b = a + t * .4; c.position.set(Math.cos(b) * 1.9, 2.7 + Math.sin(t * 2 + i) * .25, Math.sin(b) * 1.9); c.rotation.y = t * 2 + i; }); }
      // 1993 жылғы жеті банкнот — сол қабырғада
      const vals = ['1', '3', '5', '10', '20', '50', '100'], frs = []; let it93 = null;
      vals.forEach((v, i) => { const n = H.note('t1993_' + v, 1.9, v); const fr = new T.Group(); mesh(MD.box(2.2, 1.4, .08), M.walnut, 0, 0, -.05, fr); fr.add(n); const lb = TM.label(v + ' теңге', { h: .3, fs: 36 }); lb.position.set(0, -.92, .1); fr.add(lb); L.onWall(fr, -128 + i * 13.5, 2.7 + (i % 2) * .5, .32); frs.push(fr); if (i === 3) it93 = H.ex(L, 'e_t1993', fr, { r: 6.5, my: 4.6, anim: false, mx: fr.position.x * .9, mz: fr.position.z * .9, x: fr.position.x * .84, z: fr.position.z * .84 }); });
      frs.forEach(f => f.traverse(o => { o.userData.it = it93; }));
      // жеке тұғырлардағы экспонаттар
      const items = [
        ['e_tiyn', () => H.note('tiyn1993', 1.3, 'тиын')], ['e_tfarabi', () => H.note('tfarabi', 1.5, '200')], ['e_t2006', () => H.note(['t2006', 't2006b'], 1.5, '2006')],
        ['e_t2011', () => H.note(['t2011', 't2011b'], 1.5, '2011')], ['e_tsaka', () => H.note('tsaka', 1.5, '5000')],
        ['e_coins', () => { const c = new T.Group();[['1', .14], ['5', .16], ['10', .18], ['20', .2], ['50', .22], ['100', .25], ['200', .27]].forEach(([v, r], i) => { const k = MD.coin(r, v); k.position.set(-.75 + i * .26 + (i > 3 ? .1 : 0), (i % 2) * .34 - .1, 0); c.add(k); }); return c; }],
        ['e_tsign', () => MD.tengeSign(1.3)],
        ['e_tdigital', () => { const p = new T.Group(); mesh(MD.box(.62, 1.2, .06), M.dark, 0, 0, 0, p); const sc = TM.ctex(256, 512, (x) => { const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0b6e85'); gr.addColorStop(1, '#10283a'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512); x.fillStyle = '#f2c14e'; x.font = `700 200px ${TM.SERIF}`; x.textAlign = 'center'; x.fillText('₸', 128, 290); x.fillStyle = '#9fe6f5'; x.font = `700 30px ${TM.SANS}`; x.fillText('ЦИФРЛЫҚ ТЕҢГЕ', 128, 400); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(159,230,245,.5)'; x.fillRect(30 + i * 22, 440, 12, 12 + (i * 37 % 40)); } }); const s = new T.Mesh(new T.PlaneGeometry(.56, 1.12), new T.MeshStandardMaterial({ map: sc, emissiveMap: sc, emissive: '#fff', emissiveIntensity: .8 })); s.position.z = .035; p.add(s); return p; }]
      ];
      items.forEach(([id, make], i) => {
        const a = (i / items.length) * 6.283 + .39, x = Math.sin(a) * 11.2, z = -Math.cos(a) * 8.3; H.stand(L, x, z, { h: 1, r: .95, caseH: 1.9 });
        const o = make(); o.position.set(x, 1.95, z); o.rotation.y = facing(x, z); o.rotation.x = 0; g.add(o); const base = o.rotation.y; L.ups.push((dt, t) => { if (!(W.speak && W.speak.obj === o && TM.Voice.playing)) o.rotation.y = base + Math.sin(t * .6 + i) * .35; }); H.ex(L, id, o, { x, z, r: 2.4, my: 3.4 });
      });
      [[-15, 5], [15, 5]].forEach(([x, z]) => { const b = MD.bench(); b.position.set(x * .8, 0, z + 5); b.rotation.y = facing(x, z + 5); g.add(b); L.obs.push({ x: x * .8, z: z + 5, r: 1 }); });
    }
  });

  // ================= 2 · РӘМІЗДЕР ЗАЛЫ =================
  W.def('h2', {
    build(L) {
      H.room(L, { rx: 19, rz: 15, h: 9.5, name: 'РӘМІЗДЕР ЗАЛЫ', sub: 'Ту · Елтаңба · Әнұран · төлқұжат', accent: '#0b8fb0', band: '#0a4f66', f1: '#b7bfb6', f2: '#9eb0b0', wall: '#1877a0' }); const g = L.group;
      // Ту
      H.stand(L, 0, 0, { h: .7, r: 1.5 }); const fl = MD.flag(4.6, 2.3, 6.6); fl.position.set(-1.6, 6.15, 0); g.add(fl); L.ups.push((dt, t) => fl.userData.update(t)); H.ex(L, 'e_flag', fl, { x: 0, z: 0, r: 3.4, my: 8, anim: false });
      // Елтаңба
      const em = MD.medallion(ph('x_emblem') || 'x_emblem', 1.7); const p1 = L.onWall(em, -48, 4.4, .5); const emb = MD.beam(4, 2.2, '#ffe7a8'); H.ex(L, 'e_emblem', em, { x: p1.x * .86, z: p1.z * .86, r: 3.4, my: 6.8, mx: p1.x * .93, mz: p1.z * .93, anim: false });
      // Әнұран: мәтін тақтасы + ұшқан ноталар
      const at = TM.ctex(900, 1200, (x, Wd, Hh) => { x.fillStyle = '#f7f1e3'; x.fillRect(0, 0, Wd, Hh); x.strokeStyle = '#c9972b'; x.lineWidth = 10; x.strokeRect(20, 20, Wd - 40, Hh - 40); x.fillStyle = '#0b6e85'; x.font = `700 58px ${TM.SERIF}`; x.textAlign = 'center'; x.fillText('МЕНІҢ ҚАЗАҚСТАНЫМ', Wd / 2, 110); x.fillStyle = '#8c2f2b'; x.font = `600 28px ${TM.SANS}`; x.fillText('Әні: Ш. Қалдаяқов · Сөзі: Ж. Нәжімеденов, Н. Назарбаев', Wd / 2, 160); x.fillStyle = '#10283a'; D.anthem.forEach((l, i) => { x.font = (l.endsWith(':') ? 'italic 600 ' : '600 ') + `44px ${TM.SERIF}`; x.fillText(l, Wd / 2, 250 + i * 64); }); TM.horn(x, 90, Hh - 90, 40, '#c9972b', 8); TM.horn(x, Wd - 90, Hh - 90, 40, '#c9972b', 8); });
      const ap = new T.Group(); mesh(MD.box(3.5, 4.6, .1), M.gold, 0, 0, 0, ap); const am = new T.Mesh(new T.PlaneGeometry(3.3, 4.4), new T.MeshStandardMaterial({ map: at, roughness: .6 })); am.position.z = .06; ap.add(am); const p2 = L.onWall(ap, 48, 3.9, .4);
      const notes = []; for (let i = 0; i < 7; i++) { const n = new T.Group(); const hd = mesh(MD.sph(.13, 12, 8), M.gold, 0, 0, 0, n); hd.scale.set(1.3, 1, .7); mesh(MD.cyl(.02, .02, .6, 6), M.gold, .14, .3, 0, n); if (i % 2) mesh(MD.box(.26, .06, .03), M.gold, .26, .58, 0, n); n.position.set(p2.x * .9 + TM.rnd(-1.6, 1.6), 2 + i * .5, p2.z * .9 + TM.rnd(-1, 1)); g.add(n); notes.push(n); }
      L.ups.push((dt, t) => notes.forEach((n, i) => { n.position.y = 2.2 + ((t * .35 + i * .6) % 4.2); n.rotation.y = t + i; }));
      H.ex(L, 'e_anthem', ap, { x: p2.x * .86, z: p2.z * .86, r: 3.4, my: 6.8, mx: p2.x * .93, mz: p2.z * .93, anim: false });
      // Төлқұжат
      H.stand(L, -8.5, 5.5, { h: 1, r: 1, caseH: 2.2 }); const ps = MD.passport(1.35); ps.position.set(-8.5, 2.1, 5.5); g.add(ps); H.spin(L, ps, .6); H.ex(L, 'e_passport', ps, { x: -8.5, z: 5.5, r: 2.6, my: 3.7 });
      // Жеке куәлік
      H.stand(L, 8.5, 5.5, { h: 1, r: 1, caseH: 2.2 }); const ic = MD.idcard(1.4); ic.position.set(8.5, 2.05, 5.5); g.add(ic); H.spin(L, ic, .6); H.ex(L, 'e_idcard', ic, { x: 8.5, z: 5.5, r: 2.6, my: 3.7 });
      // мерекелер күнтізбесі
      const days = [['16 желтоқсан', 'Тәуелсіздік күні'], ['25 қазан', 'Республика күні'], ['4 маусым', 'Рәміздер күні'], ['15 наурыз', 'Конституция күні'], ['1 мамыр', 'Халық бірлігі күні'], ['6 шілде', 'Астана күні']];
      const ct = TM.ctex(1200, 760, (x, Wd, Hh) => { x.fillStyle = '#10283a'; x.fillRect(0, 0, Wd, Hh); x.fillStyle = '#f2c14e'; x.font = `700 56px ${TM.SERIF}`; x.textAlign = 'center'; x.fillText('МЕМЛЕКЕТТІК МЕРЕКЕЛЕР', Wd / 2, 80); days.forEach((d, i) => { const X = 50 + (i % 3) * 375, Y = 130 + Math.floor(i / 3) * 300; x.fillStyle = '#f7f1e3'; TM.rr(x, X, Y, 350, 270, 22); x.fill(); x.fillStyle = '#c8102e'; TM.rr(x, X, Y, 350, 70, 22); x.fill(); x.fillStyle = '#fff'; x.font = `700 34px ${TM.SANS}`; x.fillText(d[0].split(' ')[1].toUpperCase(), X + 175, Y + 48); x.fillStyle = '#10283a'; x.font = `700 110px ${TM.SERIF}`; x.fillText(d[0].split(' ')[0], X + 175, Y + 180); x.fillStyle = '#0b6e85'; x.font = `700 30px ${TM.SANS}`; x.fillText(d[1], X + 175, Y + 240); }); });
      const cal = new T.Group(); mesh(MD.box(5.2, 3.3, .1), M.brass, 0, 0, 0, cal); const cm = new T.Mesh(new T.PlaneGeometry(5, 3.15), new T.MeshStandardMaterial({ map: ct, roughness: .5 })); cm.position.z = .06; cal.add(cm); const p3 = L.onWall(cal, 180, 3.6, .4); H.ex(L, 'e_days', cal, { x: p3.x * .84, z: p3.z * .84, r: 3.4, my: 5.9, mx: p3.x * .93, mz: p3.z * .93, anim: false });
      [[-13, -4], [13, -4]].forEach(([x, z]) => { const p = MD.plant(); p.scale.setScalar(1.7); p.position.set(x, 0, z); g.add(p); L.obs.push({ x, z, r: .5 }); });
    }
  });

  // ================= 3 · САЗ ЗАЛЫ =================
  W.def('h3', {
    build(L) {
      H.room(L, { rx: 19, rz: 15, h: 9.5, name: 'САЗ ЗАЛЫ', sub: 'Домбыраның жүрегі', accent: '#8c2f2b', band: '#4a1614', f1: '#bda982', f2: '#a48c62', glow: '#ffd9a0', wall: '#7a2a2c' }); const g = L.group;
      H.stand(L, 0, 0, { h: 1, r: 1.3, caseH: 3.4 }); const dm = MD.dombyra(2.9); dm.position.set(0, 1.12, 0); g.add(dm); H.spin(L, dm, .5); H.ex(L, 'e_dombyra', dm, { x: 0, z: 0, r: 3.2, my: 5.2 });
      // құрылысы: қабырғадағы үлкен домбыра мен жазулар
      const dp = new T.Group(); const d2 = MD.dombyra(4.4); d2.rotation.z = -Math.PI / 2; d2.position.set(-2.2, 0, .25); dp.add(d2);
      [['ШАНАҚ', -1.5, -1.1], ['ТИЕК', -1.75, 1.0], ['МОЙЫН', .6, .75], ['ПЕРНЕ', .1, -.75], ['ҚҰЛАҚ', 2.0, -.8], ['БАС', 2.1, .75], ['ІШЕК', -.6, 1.0]].forEach(([s, x, y]) => { const l = TM.label(s, { h: .34, fs: 38, bg: 'rgba(140,47,43,.92)' }); l.position.set(x, y, .5); dp.add(l); });
      mesh(MD.box(5.4, 2.8, .08), M.std('#f7f1e3', .7), 0, 0, 0, dp); const pp = L.onWall(dp, -52, 3.6, .4); H.ex(L, 'e_dparts', dp, { x: pp.x * .85, z: pp.z * .85, r: 3.6, my: 5.6, mx: pp.x * .93, mz: pp.z * .93, anim: false });
      // екі мектеп
      const two = new T.Group(); const w1 = MD.dombyra(1.9); w1.position.set(-.5, 0, 0); w1.rotation.z = .08; two.add(w1); const w2 = MD.dombyra(1.6); w2.scale.x = 1.35; w2.position.set(.55, 0, 0); w2.rotation.z = -.08; two.add(w2);
      const la = TM.label('ТӨКПЕ', { h: .26, fs: 34 }); la.position.set(-.5, 2.15, 0); two.add(la); const lb = TM.label('ШЕРТПЕ', { h: .26, fs: 34 }); lb.position.set(.6, 1.9, 0); two.add(lb);
      H.stand(L, -9, 6, { h: .8, r: 1.1 }); two.position.set(-9, .85, 6); two.rotation.y = facing(-9, 6); g.add(two); H.ex(L, 'e_dtypes', two, { x: -9, z: 6, r: 2.8, my: 3.6, anim: false });
      // портреттер
      [['e_kurmangazy', 'kurmangazy', 52], ['e_dina', 'dina', 80]].forEach(([id, pn, deg]) => { const n = ph(pn); const f = n ? MD.frame(n, 2.6, { maxW: 2.6 }) : MD.sign(D.ex[id].t, D.ex[id].tag, 3); const p = L.onWall(f, deg, 3.5, .35); const nm = TM.label(D.ex[id].t, { h: .34, fs: 36 }); nm.position.set(p.x * .975, 1.75, p.z * .975); g.add(nm); H.ex(L, id, f, { x: p.x * .85, z: p.z * .85, r: 2.6, my: 5.5, mx: p.x * .93, mz: p.z * .93, anim: false }); });
      // қобыз
      H.stand(L, 9, 6, { h: 1, r: 1, caseH: 2.5 }); const kb = MD.kobyz(2.1); kb.position.set(9, 1.06, 6); g.add(kb); H.spin(L, kb, .5); H.ex(L, 'e_kobyz', kb, { x: 9, z: 6, r: 2.7, my: 4 });
      { const n = ph('korkyt'); const f = n ? MD.frame(n, 2.3, { maxW: 3.4 }) : MD.sign('ҚОРҚЫТ АТА', 'қобыздың атасы', 3); const p = L.onWall(f, 118, 3.5, .35); H.ex(L, 'e_korkyt', f, { x: p.x * .85, z: p.z * .85, r: 2.6, my: 5.3, mx: p.x * .93, mz: p.z * .93, anim: false }); }
      // сахна: өзің тартып көр
      const stg = new T.Group(); mesh(MD.cyl(3.4, 3.6, .3, 40), M.walnut, 0, .15, 0, stg); const cpt = new T.Mesh(new T.CircleGeometry(3.1, 40), new T.MeshStandardMaterial({ map: TM.carpetTex('#8c1f24', '#10283a', '#f2c14e'), roughness: .9 })); cpt.rotation.x = -Math.PI / 2; cpt.position.y = .31; stg.add(cpt);
      const sd = MD.dombyra(1.7); sd.position.set(-1.1, .32, 0); sd.rotation.z = .2; stg.add(sd); const sk = MD.kobyz(1.5); sk.position.set(1.2, .32, 0); stg.add(sk); mesh(MD.cyl(.3, .34, .5, 16), M.std('#0b6e85', .8), 0, .56, .6, stg);
      stg.position.set(0, 0, 9.2); g.add(stg); L.obs.push({ x: 0, z: 9.2, r: 3.5 });
      W.addIt(L, sd, { kind: 'act', x: -2.2, z: 6.2, r: 2.3, my: 2.9, mx: -1.1, mz: 9.2, label: 'Домбырада күй тарту', act: () => TM.Games.dombyra() });
      W.addIt(L, sk, { kind: 'act', x: 2.2, z: 6.2, r: 2.3, my: 2.9, mx: 1.2, mz: 9.2, label: 'Қобыз тартып көру', act: () => TM.Games.kobyz() });
      const ss = MD.sign('ӨЗІҢ ТАРТЫП КӨР', 'домбыра · қобыз', 5); L.onWall(ss, 180, 5.6, .4);
    }
  });

  // ================= 4 · 35 ЖЕТІСТІК =================
  W.def('h4', {
    build(L) {
      H.room(L, { rx: 22, rz: 17, h: 10, name: '35 ЖЫЛ — 35 ЖЕТІСТІК', sub: '1991 — 2026', accent: '#0b8fb0', band: '#0b2233', glow: '#bfeaf5', wall: '#1c3d66' }); const g = L.group;
      // ортада «35»
      H.stand(L, 0, 0, { h: .8, r: 1.6 }); const j = MD.mini('jubilee', 3.2); j.position.set(0, .85, 0); g.add(j); H.spin(L, j, .4);
      const n = D.ach.length;
      D.ach.forEach((a, i) => {
        const t = i / (n - 1), ang = -2.5 + t * Math.PI * 3.72, rf = TM.lerp(.84, .3, Math.pow(t, 1.15));
        const x = Math.sin(ang) * 22 * rf, z = -Math.cos(ang) * 17 * rf; if (Math.hypot(x, z + 16) < 4.5) return void (a.skip = 1);
        const col = new T.Group(); mesh(MD.cyl(.5, .58, 1.0, 24), M.std('#d9ceb6', .4), 0, .5, 0, col); mesh(MD.cyl(.6, .6, .07, 24), M.brass, 0, 1.03, 0, col);
        const yr = mesh(MD.cyl(.515, .515, .3, 24), new T.MeshStandardMaterial({ map: TM.ctex(512, 96, (c, Wd, Hh) => { c.fillStyle = i % 2 ? '#0b6e85' : '#8c2f2b'; c.fillRect(0, 0, Wd, Hh); c.fillStyle = '#f2c14e'; c.font = `700 62px ${TM.SERIF}`; c.textAlign = 'center'; for (let k = 0; k < 3; k++) c.fillText(a.year, Wd / 6 + k * Wd / 3, 70); }), roughness: .5 }), 0, .72, 0, col);
        const m = MD.mini(a.mini, 1.25, 1.25); m.position.y = 1.08; col.add(m); if (m.userData.update) L.ups.push((dt, tt) => m.userData.update(tt));
        col.position.set(x, 0, z); col.rotation.y = facing(x, z); g.add(col); L.obs.push({ x, z, r: .62 });
        const lb = TM.label((i + 1) + ' · ' + a.year, { h: .3, fs: 34, bg: i % 2 ? 'rgba(11,110,133,.92)' : 'rgba(140,47,43,.92)' }); lb.position.set(x, 2.75, z); g.add(lb);
        W.addIt(L, col, { kind: 'ex', id: a.id, x, z, r: 1.7, my: 3.2, ms: .42, label: a.year + ' · ' + a.t, animObj: m, act: it => TM.UI.achievement(a, it) });
      });
    }
  });
})();
