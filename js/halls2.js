// ===== ТІРІ МУЗЕЙ · залдар (2): ойындар, президенттер, кітапхана, VR зертхана, автор кабинеті =====
(function () {
  const T = THREE, M = TM.M, MD = TM.MD, mesh = TM.mesh, W = TM.W, D = TM.D, H = TM.H, ph = H.ph;
  const facing = (x, z) => Math.atan2(-x, -z);
  // мөр алу шарты: әр қабатта тыңдалуы керек экспонаттар саны
  D.need = {
    h0: { ids: ['e_altyn', 'e_idea', 'e_building'], n: 3 }, h1: { ids: ['e_tenge', 'e_t1993', 'e_tiyn', 'e_tfarabi', 'e_t2006', 'e_t2011', 'e_tsaka', 'e_coins', 'e_tsign', 'e_tdigital'], n: 6 },
    h2: { ids: ['e_flag', 'e_emblem', 'e_anthem', 'e_passport', 'e_idcard', 'e_days'], n: 4 }, h3: { ids: ['e_dombyra', 'e_dparts', 'e_dtypes', 'e_kurmangazy', 'e_dina', 'e_kobyz', 'e_korkyt'], n: 5 },
    h4: { ids: D.ach.map(a => a.id), n: 12 }, h5: { games: 1 }, h6: { ids: ['p_inst', 'p_naz', 'p_tok', 'p_term', 'p_symbols', 'p_akorda', 'p_reform', 'p_indep'], n: 5 },
    h7: { books: 1 }, h8: { vr: 1 }, h9: { ids: ['au_1', 'au_2'], n: 2 }
  };

  // ================= 5 · ОЙЫНДАР ЗАЛЫ =================
  W.def('h5', {
    build(L) {
      H.room(L, { type: 'rect', rx: 16, rz: 12.5, h: 9, name: 'АДАЛ АЗАМАТ ОЙЫНДАРЫ', sub: 'Алтыбақан · садақ ату · асық', accent: '#2f7d4a', wall: '#2c6a46', band: '#16402a', f1: '#b9b48c', f2: '#a3a074' }); const g = L.group, G = L.game = {};
      // алтыбақан
      const ab = MD.altybakan(true); ab.scale.setScalar(1.15); ab.position.set(-9, 0, 1); ab.rotation.y = Math.PI / 2; g.add(ab); G.ab = ab; ab.userData.amp = .16; L.ups.push((dt, t) => ab.userData.update(t)); L.obs.push({ x: -9, z: 1, r: 2.6 });
      W.addIt(L, ab, { kind: 'act', x: -5.6, z: 1, r: 2.4, my: 4.6, mx: -9, mz: 1, label: 'Алтыбақан ойыны', act: () => TM.Games.quiz('altybakan') });
      // садақ ату: үш нысана
      G.targets = [-1, 0, 1].map(i => { const t = new T.Group(); const tg = MD.target(.85); tg.position.y = 2.1; t.add(tg); mesh(MD.cyl(.05, .07, 2.1, 8), M.walnut, 0, 1.05, -.1, t); mesh(MD.cyl(.4, .5, .1, 16), M.walnut, 0, .05, -.1, t); t.position.set(9 + i * 2.4, 0, 10.6); t.rotation.y = Math.PI; g.add(t); const lb = TM.label('ABC'[i + 1], { h: .5, fs: 54 }); lb.position.set(9 + i * 2.4, 3.4, 10.4); g.add(lb); t.userData.tg = tg; t.userData.k = i + 1; return t; });
      const bowSt = new T.Group(); mesh(MD.cyl(.5, .6, .9, 20), M.walnut, 0, .45, 0, bowSt); const bw = MD.bowModel(1.5); bw.position.set(0, 1.75, 0); bw.rotation.y = Math.PI / 2; bowSt.add(bw); bowSt.position.set(9, 0, 1.5); g.add(bowSt); L.obs.push({ x: 9, z: 1.5, r: .7 }); G.bow = bw;
      G.arrow = MD.arrow(1.1); G.arrow.visible = false; g.add(G.arrow);
      W.addIt(L, bowSt, { kind: 'act', r: 2.2, my: 3, label: 'Садақ ату', act: () => TM.Games.quiz('sadaq') });
      // асық алаңы
      const ring = new T.Mesh(new T.RingGeometry(1.9, 2.05, 48), M.basic('#f2c14e')); ring.rotation.x = -Math.PI / 2; ring.position.set(0, .03, 6.5); g.add(ring);
      const fld = new T.Mesh(new T.CircleGeometry(1.9, 48), new T.MeshStandardMaterial({ color: '#8c5a3a', roughness: 1 })); fld.rotation.x = -Math.PI / 2; fld.position.set(0, .025, 6.5); g.add(fld);
      G.asyqs = [-1, 0, 1].map(i => { const a = MD.asyq(.36, ['#e8d9b8', '#d9a35a', '#c8102e'][i + 1]); a.position.set(i * 1.0, .03, 6.9); g.add(a); const lb = TM.label('ABC'[i + 1], { h: .32, fs: 44 }); lb.position.set(i * 1.0, .9, 6.9); g.add(lb); a.userData.home = a.position.clone(); a.userData.lb = lb; return a; });
      G.saqa = MD.asyq(.42, '#10283a'); G.saqa.position.set(0, .03, 3.6); g.add(G.saqa); G.saqa.userData.home = G.saqa.position.clone();
      W.addIt(L, G.saqa, { kind: 'act', x: 0, z: 3.4, r: 2, my: 1.6, label: 'Асық ату', act: () => TM.Games.quiz('asyq') });
      // тоғызқұмалақ үстелі
      const tb = new T.Group(); mesh(MD.cyl(1.2, 1.2, .1, 28), M.walnut, 0, .9, 0, tb); mesh(MD.cyl(.14, .5, .9, 14), M.walnut, 0, .45, 0, tb); const tq = MD.togyz(1.9); tq.position.y = .95; tb.add(tq); tb.position.set(-9.5, 0, -7); g.add(tb); L.obs.push({ x: -9.5, z: -7, r: 1.3 }); H.ex(L, 'e_togyz', tb, { r: 2.5, my: 2.3, anim: false });
      // құндылықтар қабырғасы
      const vals = ['Тәуелсіздік және отаншылдық', 'Бірлік және ынтымақ', 'Әділдік және жауапкершілік', 'Заң және тәртіп', 'Еңбекқорлық және кәсіби біліктілік', 'Жасампаздық және жаңашылдық'];
      const vt = TM.ctex(1400, 760, (x, Wd, Hh) => { x.fillStyle = '#f7f1e3'; x.fillRect(0, 0, Wd, Hh); x.fillStyle = '#2f7d4a'; x.fillRect(0, 0, Wd, 120); x.fillStyle = '#fff'; x.font = `700 62px ${TM.SERIF}`; x.textAlign = 'center'; x.fillText('АДАЛ АЗАМАТ ҚҰНДЫЛЫҚТАРЫ', Wd / 2, 82); vals.forEach((v, i) => { const X = 50 + (i % 2) * 660, Y = 160 + Math.floor(i / 2) * 190; x.fillStyle = ['#0b6e85', '#8c2f2b', '#a8791c', '#10283a', '#2f7d4a', '#7a3fc8'][i]; TM.rr(x, X, Y, 640, 160, 26); x.fill(); TM.rosette(x, X + 80, Y + 80, 90, 'rgba(255,255,255,.85)', 7); x.fillStyle = '#fff'; x.font = `700 36px ${TM.SANS}`; x.textAlign = 'left'; TM.wrap(x, v, 440).forEach((l, k, arr) => x.fillText(l, X + 160, Y + 92 + (k - (arr.length - 1) / 2) * 44)); x.textAlign = 'center'; }); });
      const vb = new T.Group(); mesh(MD.box(6.7, 3.7, .1), M.brass, 0, 0, 0, vb); const vm = new T.Mesh(new T.PlaneGeometry(6.5, 3.5), new T.MeshStandardMaterial({ map: vt, roughness: .6 })); vm.position.z = .06; vb.add(vm); const p = L.onSide(vb, 'R', -5, 3.7); H.ex(L, 'e_values', vb, { x: p.x - 2.6, z: p.z, r: 3.4, my: 6.2, mx: p.x - .5, mz: p.z, anim: false });
      [[-13.5, 9], [13.8, -9.5]].forEach(([x, z]) => { const y = MD.yurt(1.6); y.position.set(x, 0, z); g.add(y); L.obs.push({ x, z, r: 1.8 }); });
    }
  });

  // ================= 6 · ПРЕЗИДЕНТТЕР ЗАЛЫ =================
  function cardTex(id) {
    const d = D.ex[id], pn = (d.ph || []).map(n => H.ph(n)).find(Boolean); let img = null;
    const draw = (x, Wd, Hh) => {
      const gr = x.createLinearGradient(0, 0, Wd, Hh); gr.addColorStop(0, '#f7f1e3'); gr.addColorStop(1, '#e6dcc2'); x.fillStyle = gr; TM.rr(x, 0, 0, Wd, Hh, 36); x.fill(); x.strokeStyle = '#c9972b'; x.lineWidth = 10; TM.rr(x, 8, 8, Wd - 16, Hh - 16, 30); x.stroke();
      let cx = Wd / 2, tw = Wd - 70;
      if (img) { const bx = 34, by = 34, bw = 250, bh = Hh - 68, k = Math.max(bw / img.width, bh / img.height), sw = bw / k, sh = bh / k; x.save(); TM.rr(x, bx, by, bw, bh, 22); x.clip(); x.drawImage(img, (img.width - sw) / 2, Math.max(0, (img.height - sh) * .3), sw, sh, bx, by, bw, bh); x.restore(); x.strokeStyle = '#0b6e85'; x.lineWidth = 6; TM.rr(x, bx, by, bw, bh, 22); x.stroke(); cx = 300 + (Wd - 330) / 2; tw = Wd - 350; TM.rosette(x, cx, 120, 100, '#0b6e85', 8); }
      else TM.rosette(x, Wd / 2, 150, 150, '#0b6e85', 10);
      x.fillStyle = '#10283a'; x.textAlign = 'center'; let fs = 58, ls; do { x.font = `700 ${fs}px ${TM.SERIF}`; ls = img ? TM.wrap(x, d.t, tw) : [d.t]; fs -= 2; } while ((ls.length > 2 || ls.some(l => x.measureText(l).width > tw)) && fs > 24);
      const y0 = img ? 250 - (ls.length - 1) * fs * .55 : 300; ls.forEach((l, k) => x.fillText(l, cx, y0 + k * (fs + 8)));
      x.fillStyle = '#8c2f2b'; let f2 = 30; do { x.font = `600 ${f2}px ${TM.SANS}`; f2 -= 1; } while (x.measureText(d.tag).width > tw && f2 > 16); x.fillText(d.tag, cx, img ? y0 + ls.length * (fs + 8) + 6 : 356); x.textAlign = 'left';
    };
    const tex = TM.ctex(640, 420, draw);
    if (pn) { const im = new Image(); im.onload = () => { img = im; const cv = tex.image, x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); draw(x, cv.width, cv.height); tex.needsUpdate = true; }; im.src = TM.photoSrc(pn); }
    return tex;
  }
  W.def('h6', {
    build(L) {
      H.room(L, { type: 'rect', rx: 15, rz: 12.5, h: 10, name: 'ПРЕЗИДЕНТТЕР ЗАЛЫ', sub: 'Шар-әлем', accent: '#c9972b', wall: '#1b3f78', band: '#0d2247', f1: '#8a93a6', f2: '#737c92', glow: '#bcd4ff' }); const g = L.group;
      // Шар-әлем
      H.stand(L, 0, 0, { h: .9, r: 1.5 }); const C0 = new T.Vector3(0, 4.3, 0);
      const earth = TM.ctex(1024, 512, (x, Wd, Hh) => { x.fillStyle = '#1576a8'; x.fillRect(0, 0, Wd, Hh); x.fillStyle = '#3f9c62'; [[250, 170, 150, 80], [300, 330, 60, 100], [560, 150, 200, 90], [640, 300, 80, 70], [840, 360, 70, 44], [130, 130, 90, 44], [760, 150, 120, 70]].forEach(([a, b, c, d]) => { x.beginPath(); x.ellipse(a, b, c, d, .25, 0, 7); x.fill(); }); x.fillStyle = '#f2c14e'; x.beginPath(); x.ellipse(640, 150, 62, 30, -.1, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * Wd / 12, 0); x.lineTo(i * Wd / 12, Hh); x.stroke(); } for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, i * Hh / 6); x.lineTo(Wd, i * Hh / 6); x.stroke(); } });
      const globe = mesh(MD.sph(1.9, 48, 32), new T.MeshPhysicalMaterial({ map: earth, roughness: .35, clearcoat: .7 }), 0, 4.3, 0, g);
      const shell = new T.Mesh(MD.sph(2.5, 48, 32), new T.MeshPhysicalMaterial({ color: '#bfe9f7', roughness: .03, transparent: true, opacity: .14, clearcoat: 1, depthWrite: false })); shell.position.copy(C0); shell.renderOrder = 3; g.add(shell);
      const wire = new T.LineSegments(new T.WireframeGeometry(new T.SphereGeometry(2.52, 18, 12)), new T.LineBasicMaterial({ color: '#f2c14e', transparent: true, opacity: .55 })); wire.position.copy(C0); g.add(wire);
      const rg = mesh(new T.TorusGeometry(2.75, .05, 8, 80), M.gold, 0, 4.3, 0, g); rg.rotation.x = Math.PI / 2; mesh(MD.cyl(.12, .2, 1.1, 14), M.gold, 0, 1.4, 0, g);
      L.ups.push((dt, t) => { globe.rotation.y = t * .22; wire.rotation.y = -t * .08; });
      // айналып ұшатын тақтайшалар
      const ids = D.need.h6.ids, cards = []; let orb = 0;
      ids.forEach((id, i) => { const c = new T.Group(); const cm = new T.MeshStandardMaterial({ map: cardTex(id), roughness: .45, transparent: true }); const m = new T.Mesh(new T.PlaneGeometry(2, 1.31), cm); c.add(m); const m2 = new T.Mesh(new T.PlaneGeometry(2, 1.31), cm); m2.rotation.y = Math.PI; c.add(m2); g.add(c); const it = H.ex(L, id, c, { x: 0, z: 0, r: 2.2, my: 4, ms: .4, anim: false }); cards.push({ c, it, i }); });
      L.ups.push((dt, t) => { if (!(TM.Voice.playing && W.speak && cards.some(k => k.it === W.speak))) orb += dt * .13; cards.forEach(({ c, it, i }) => { const a = orb + i / ids.length * 6.283, R = 5.4, y = 2.5 + (i % 2) * 1.5 + Math.sin(t + i) * .1; c.position.set(Math.sin(a) * R, y, Math.cos(a) * R); c.rotation.y = a; it.x = c.position.x * 1.2; it.z = c.position.z * 1.2; it.my = y + 1; if (it.sprite) { it.sprite.position.x = c.position.x; it.sprite.position.z = c.position.z; } }); });
      // портреттер
      [['p_naz', 'x_nazarbayev', 'L', -1], ['p_tok', 'x_tokayev', 'R', -1]].forEach(([id, pn, side, u]) => { const n = ph(pn); if (!n) return; const f = MD.frame(n, 3.4, { maxW: 2.9 }); const p = L.onSide(f, side, u, 4.2, .12); const pl = MD.sign(D.ex[id].t, D.ex[id].tag, 3.4); L.onSide(pl, side, u, 1.75, .1); const s = side === 'L' ? 1 : -1; H.ex(L, id, f, { x: p.x + s * 2.4, z: p.z, r: 2.6, my: 6.5, mx: p.x + s * .5, mz: p.z, anim: false }); });
      // Ақорда макеті
      H.stand(L, 9.5, 7.5, { h: 1, r: 1.1, caseH: 2.2 }); const ak = MD.mini('akorda', 1.5, 1.7); ak.position.set(9.5, 1.05, 7.5); g.add(ak); H.spin(L, ak, .4); H.ex(L, 'p_akorda', ak, { x: 9.5, z: 7.5, r: 2.5, my: 3.7 });
      // ту мен елтаңба
      const fl = MD.flag(2.6, 1.3, 5); fl.position.set(-10.5, 4.4, 8.5); g.add(fl); L.ups.push((dt, t) => fl.userData.update(t)); L.obs.push({ x: -10.5, z: 8.5, r: .5 });
      const em = MD.medallion('x_emblem', 1.1); L.onSide(em, 'F', 0, 5.4, .14);
      // сұрақтар тұғыры
      const qs = new T.Group(); mesh(MD.cyl(.7, .8, 1.1, 20), M.walnut, 0, .55, 0, qs); const qm = mesh(MD.box(1.1, .1, .8), M.gold, 0, 1.2, 0, qs); qm.rotation.x = .4; qs.position.set(-9.5, 0, 7.5); g.add(qs); L.obs.push({ x: -9.5, z: 7.5, r: .9 });
      W.addIt(L, qs, { kind: 'act', r: 2.3, my: 2.4, label: 'Білімді тексеру', act: () => TM.UI.quizSet(D.presQuiz, 'Президенттер залы', 'pres') });
    }
  });

  // ================= 7 · ТІРІ КІТАПХАНА =================
  W.def('h7', {
    build(L) {
      H.room(L, { type: 'rect', rx: 14, rz: 12, h: 9, name: 'ТІРІ КІТАПХАНА', sub: '3D кітаптар', accent: '#8c2f2b', wall: '#5a3a2a', band: '#2c160a', f1: '#b89e78', f2: '#a0845c', glow: '#ffd9a0' }); const g = L.group;
      // кітап сөрелері
      const cols = ['#0b6e85', '#8c2f2b', '#a8791c', '#2f7d4a', '#10283a', '#7a3fc8', '#c8102e', '#e9dcc0'];
      const shelf = () => { const s = new T.Group(); mesh(MD.box(4, 5.4, .5), M.walnut, 0, 2.7, 0, s); for (let r = 0; r < 5; r++) { mesh(MD.box(3.8, .06, .5), M.lightwood, 0, .5 + r * 1, .02, s); let x = -1.8; while (x < 1.75) { const w = TM.rnd(.08, .2), hh = TM.rnd(.6, .88); const b = mesh(MD.box(w, hh, .34), M.std(cols[Math.floor(Math.random() * cols.length)], .6), x + w / 2, .53 + r * 1 + hh / 2, .1, s); b.castShadow = false; x += w + .012; } } return s; };
      [['L', -6], ['L', 0], ['L', 6], ['R', -6], ['R', 0], ['R', 6]].forEach(([sd, u]) => L.onSide(shelf(), sd, u, 0, .3));
      // оқу үстелі (ашық кітап осы жерде пайда болады)
      const tb = new T.Group(); mesh(MD.cyl(2.7, 2.7, .14, 40), M.walnut, 0, 1.0, 0, tb); mesh(MD.cyl(.3, .9, 1, 16), M.walnut, 0, .5, 0, tb); const tc = new T.Mesh(new T.CircleGeometry(2.4, 40), new T.MeshStandardMaterial({ map: TM.carpetTex('#0b6e85', '#10283a', '#f2c14e'), roughness: .9 })); tc.rotation.x = -Math.PI / 2; tc.position.y = 1.075; tb.add(tc); g.add(tb); L.obs.push({ x: 0, z: 0, r: 2.8 }); L.table = tb;
      const lampL = new T.PointLight('#ffe2b0', 0, 12, 1.5); lampL.position.set(0, 4.2, .5); g.add(lampL); L.readLamp = lampL;
      // алты кітап тұғырда, 45° еңкейтіліп
      L.lecterns = D.books.map((b, i) => {
        const a = (i - 2.5) * .5, x = Math.sin(a) * 8.6, z = 9.2 - Math.cos(a) * 3.4 - 2.2; const lc = new T.Group(); mesh(MD.cyl(.12, .4, 1.15, 12), M.walnut, 0, .58, 0, lc); const top = mesh(MD.box(1.25, .07, 1), M.walnut, 0, 1.3, 0, lc); top.rotation.x = Math.PI / 4;
        const bk = MD.bookClosed(b.c, b.t.replace(' ', '\n'), 1.15); bk.rotation.x = -Math.PI / 4; bk.position.set(0, 1.42, .08); lc.add(bk); lc.position.set(x, 0, z); lc.rotation.y = facing(x, z - 2); g.add(lc); L.obs.push({ x, z, r: .6 });
        const lb = TM.label(b.t, { h: .3, fs: 36 }); lb.position.set(x, 2.75, z); g.add(lb);
        W.addIt(L, lc, { kind: 'act', x, z, r: 1.6, my: 3.25, ms: .45, label: 'Кітапты ашу: «' + b.t + '»', act: () => TM.Books.open(b) }); return lc;
      });
      [[-11, 9], [11, 9]].forEach(([x, z]) => { const p = MD.plant(); p.scale.setScalar(1.6); p.position.set(x, 0, z); g.add(p); L.obs.push({ x, z, r: .5 }); });
    }
  });

  // ================= 8 · VR ЗЕРТХАНА =================
  W.def('h8', {
    build(L) {
      H.room(L, { type: 'rect', rx: 13, rz: 12, h: 9, name: 'VR ЗЕРТХАНА', sub: 'Тап · көрсет · жауап бер', accent: '#7a3fc8', wall: '#2e2a66', band: '#16143a', f1: '#7d79a6', f2: '#676392', glow: '#c9b8ff' }); const g = L.group;
      // ортадағы алаң
      const pf = mesh(MD.cyl(1.7, 1.9, .16, 40), M.dark, 0, .08, 1, g); const pr = new T.Mesh(new T.TorusGeometry(1.7, .06, 8, 60), M.glow('#b9a4ff', 1.6)); pr.rotation.x = Math.PI / 2; pr.position.set(0, .17, 1); g.add(pr);
      L.center = new T.Vector3(0, 0, 1);
      // сегіз зат шеңбер бойымен
      const mk = {
        tsign: () => MD.tengeSign(1), flag: () => { const f = MD.flag(1.3, .65, 1.5); f.position.y = 1.05; const w = new T.Group(); w.add(f); w.userData.update = t => f.userData.update(t); return w; }, dombyra: () => MD.dombyra(1.5), altyn: () => MD.altynAdam(1.5), kobyz: () => MD.kobyz(1.3),
        book: () => { const b = MD.bookClosed('#0b6e85', 'АТА\nЗАҢ', 1); b.position.y = .55; const w = new T.Group(); w.add(b); return w; }, passport: () => { const p = MD.passport(.95); p.position.y = .5; const w = new T.Group(); w.add(p); return w; },
        shanyrak: () => { const s = new T.Group(); const r = mesh(new T.TorusGeometry(.55, .05, 10, 40), M.lightwood, 0, .45, 0, s); r.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) for (const k of [-1, 1]) { const hb = new T.Group(); hb.position.y = .45; hb.rotation.y = i * Math.PI / 3; const arc = new T.Mesh(new T.TorusGeometry(.55, .022, 6, 24, Math.PI), M.lightwood); arc.scale.y = .55; arc.position.z = k * .07; hb.add(arc); s.add(hb); } return s; }
      };
      L.vrObjs = {}; const keys = Object.keys(mk);
      keys.forEach((k, i) => {
        const a = i / keys.length * 6.283 + .39, x = Math.sin(a) * 6.2, z = 1 + Math.cos(a) * 6.2; const ped = MD.pedestal(.9, .62, 'dark'); ped.position.set(x, 0, z); g.add(ped); L.obs.push({ x, z, r: .8 });
        const hold = new T.Group(); hold.position.set(x, 1.0, z); hold.rotation.y = Math.atan2(-x, 1 - z); const o = mk[k](); hold.add(o); g.add(hold); if (o.userData.update) L.ups.push((dt, t) => o.userData.update(t));
        const gl = new T.Mesh(new T.TorusGeometry(.7, .03, 6, 40), M.glow('#b9a4ff', 1.4)); gl.rotation.x = Math.PI / 2; gl.position.set(x, .93, z); g.add(gl);
        hold.traverse(c => { c.userData.vr = k; }); hold.userData.home = hold.position.clone(); hold.userData.ry = hold.rotation.y; hold.userData.ring = gl; L.vrObjs[k] = hold;
        L.ups.push((dt, t) => { if (!hold.userData.held) hold.position.y = 1.0 + Math.sin(t * 1.5 + i) * .06; });
      });
      W.addIt(L, pf, { kind: 'act', x: 0, z: 1, r: 1.6, my: 2.6, ms: .7, label: 'VR тапсырмаларын бастау', act: () => TM.VR.choose() });
      // жауап шарлары (сұрақ кезінде көрінеді)
      L.orbs = [-1, 0, 1].map(i => { const o = new T.Group(); mesh(MD.sph(.55, 28, 20), new T.MeshPhysicalMaterial({ color: ['#0b8fb0', '#c9972b', '#8c2f2b'][i + 1], roughness: .15, clearcoat: 1, emissive: ['#0b8fb0', '#c9972b', '#8c2f2b'][i + 1], emissiveIntensity: .25 }), 0, 0, 0, o); o.position.set(i * 1.9, 2.1, -3.2); o.visible = false; o.traverse(c => { c.userData.orb = i + 1; }); g.add(o); return o; });
    }
  });

  // ================= 9 · АВТОР КАБИНЕТІ =================
  W.def('h9', {
    build(L) {
      H.room(L, { type: 'rect', rx: 11, rz: 9.5, h: 8, name: 'АВТОР КАБИНЕТІ', sub: 'Домбыраның басы', accent: '#0b8fb0', wall: '#1d5568', band: '#10283a', f1: '#b89e78', f2: '#a88c64' }); const g = L.group;
      // панорамалық терезе
      const pano = TM.ctex(2048, 640, (x, Wd, Hh) => { const gr = x.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#2a8fd0'); gr.addColorStop(.62, '#bfe9f7'); gr.addColorStop(.66, '#f3ead7'); x.fillStyle = gr; x.fillRect(0, 0, Wd, Hh); x.fillStyle = '#dfeaf2'; for (let i = 0; i < 14; i++) { const cx = i * 160 + 40, h2 = 90 + (i * 53 % 120); x.beginPath(); x.moveTo(cx - 150, Hh * .68); x.lineTo(cx, Hh * .68 - h2); x.lineTo(cx + 150, Hh * .68); x.fill(); } x.fillStyle = '#8fae55'; x.fillRect(0, Hh * .68, Wd, Hh); x.fillStyle = '#9fbe66'; for (let i = 0; i < 200; i++) x.fillRect(Math.random() * Wd, Hh * .7 + Math.random() * Hh * .3, 40, 3); x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(i * 240 + 100, 110 + (i % 3) * 50, 90, 26, 0, 0, 7); x.fill(); } });
      const win = new T.Group(); const wm = new T.Mesh(new T.PlaneGeometry(15, 4.4), new T.MeshBasicMaterial({ map: pano })); win.add(wm); for (let i = 0; i <= 5; i++) mesh(MD.box(.14, 4.6, .14), M.walnut, -7.5 + i * 3, 0, .05, win);[-2.25, 2.25].forEach(y => mesh(MD.box(15.2, .16, .16), M.walnut, 0, y, .05, win)); L.onSide(win, 'F', 0, 3.6, .06);
      // автор портреті
      const fr = MD.frame('author', 4, { maxW: 3.2, frame: .12 }); const p = L.onSide(fr, 'L', 0, 4, .14);
      const pl = MD.sign(D.author.name, D.author.role, 4.6, { fs: 60 }); L.onSide(pl, 'L', 0, 1.25, .1);
      H.ex(L, 'au_1', fr, { x: p.x + 2.6, z: p.z, r: 2.8, my: 6.9, mx: p.x + .6, mz: p.z, anim: false });
      // жоба тақтасы
      const bt = TM.ctex(1200, 900, (x, Wd, Hh) => { x.fillStyle = '#f7f1e3'; x.fillRect(0, 0, Wd, Hh); x.fillStyle = '#10283a'; x.fillRect(0, 0, Wd, 130); x.fillStyle = '#f2c14e'; x.font = `700 50px ${TM.SERIF}`; x.fillText(D.plan.title, 40, 84); x.fillStyle = '#10283a'; x.font = `600 38px ${TM.SANS}`; TM.wrap(x, D.plan.text, Wd - 90).forEach((l, i) => x.fillText(l, 44, 210 + i * 54)); const Y = 560;[['Теңге', '#a8791c'], ['Домбыра', '#5b3620'], ['Төлқұжат', '#0b6e85'], ['Ту', '#0a86a8']].forEach(([s, c], i) => { x.fillStyle = c; TM.rr(x, 44 + i * 284, Y, 260, 120, 24); x.fill(); x.fillStyle = '#fff'; x.font = `700 42px ${TM.SANS}`; x.textAlign = 'center'; x.fillText(s, 174 + i * 284, Y + 74); x.textAlign = 'left'; }); x.fillStyle = '#8c2f2b'; x.font = `700 34px ${TM.SANS}`; x.fillText(D.author.event, 44, Hh - 110); x.fillStyle = '#5a6a74'; x.font = `600 30px ${TM.SANS}`; x.fillText(D.author.school, 44, Hh - 56); });
      const bd = new T.Group(); mesh(MD.box(5.5, 4.15, .1), M.walnut, 0, 0, 0, bd); const bm = new T.Mesh(new T.PlaneGeometry(5.3, 3.97), new T.MeshStandardMaterial({ map: bt, roughness: .6 })); bm.position.z = .06; bd.add(bm); const p2 = L.onSide(bd, 'R', 0, 3.6, .12); H.ex(L, 'au_2', bd, { x: p2.x - 2.6, z: p2.z, r: 2.8, my: 6.2, mx: p2.x - .6, mz: p2.z, anim: false });
      // жұмыс үстелі
      const dk = new T.Group(); mesh(MD.box(3.4, .1, 1.5), M.walnut, 0, 1, 0, dk);[[-1.5, -.6], [1.5, -.6], [-1.5, .6], [1.5, .6]].forEach(([x, z]) => mesh(MD.box(.1, 1, .1), M.brass, x, .5, z, dk));
      const lap = new T.Group(); mesh(MD.box(.9, .04, .6), M.silver, 0, 0, 0, lap); const scT = TM.ctex(512, 320, (x, Wd, Hh) => { x.fillStyle = '#10283a'; x.fillRect(0, 0, Wd, Hh); x.fillStyle = '#f2c14e'; x.font = `700 56px ${TM.SERIF}`; x.textAlign = 'center'; x.fillText('ТІРІ МУЗЕЙ', Wd / 2, 130); x.fillStyle = '#9fe6f5'; x.font = `600 30px ${TM.SANS}`; x.fillText('физика · информатика · ЖИ', Wd / 2, 190); TM.horn(x, Wd / 2, 250, 30, '#f2c14e', 6); }); const sc = new T.Mesh(new T.PlaneGeometry(.86, .54), new T.MeshStandardMaterial({ map: scT, emissiveMap: scT, emissive: '#fff', emissiveIntensity: .7 })); sc.position.set(0, .3, -.3); sc.rotation.x = -.2; lap.add(sc); mesh(MD.box(.9, .58, .03), M.silver, 0, .3, -.32, lap).rotation.x = -.2; lap.position.set(0, 1.07, 0); dk.add(lap);
      const gl = MD.mini('globe', .8); gl.position.set(1.2, 1.05, -.2); dk.add(gl); const at = MD.mini('atom', .6); at.position.set(-1.2, 1.05, -.2); dk.add(at); L.ups.push((dt, t) => { gl.userData.update && gl.userData.update(t); at.rotation.y = t; });
      dk.position.set(0, 0, 4.5); dk.rotation.y = Math.PI; g.add(dk); L.obs.push({ x: 0, z: 4.5, rx: 1.9, rz: 1 });
      const dm = MD.dombyra(1.9); dm.position.set(-8.5, 0, 7.6); dm.rotation.set(-.12, .6, .1); g.add(dm);
      [[8.8, 7.6], [-8.8, -7]].forEach(([x, z]) => { const pt = MD.plant(); pt.scale.setScalar(1.6); pt.position.set(x, 0, z); g.add(pt); L.obs.push({ x, z, r: .5 }); });
      const cp = new T.Mesh(new T.PlaneGeometry(8, 5), new T.MeshStandardMaterial({ map: TM.carpetTex('#0b6e85', '#10283a', '#f2c14e'), roughness: .9 })); cp.rotation.x = -Math.PI / 2; cp.position.set(0, .02, 0); cp.receiveShadow = true; g.add(cp);
    }
  });
})();
