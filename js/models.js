// ===== ТІРІ МУЗЕЙ · 3D модельдер (1): ғимарат-домбыра, кейіпкерлер, кілем, музей жиһазы, экспонаттар =====
(function () {
  const T = THREE, M = TM.M, mesh = TM.mesh, PAL = TM.PAL;
  const MD = TM.MD = {};
  const G = () => new T.Group();
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const cyl = (rt, rb, h, s) => new T.CylinderGeometry(rt, rb, h, s || 24);
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const sph = (r, a, b) => new T.SphereGeometry(r, a || 24, b || 16);
  MD.G = G; MD.cyl = cyl; MD.box = box; MD.sph = sph;

  // ---------- алмұрт пішін (домбыра шанағы): профиль [y, жарты ені] ----------
  function profile(ctrl, n) { return new T.CatmullRomCurve3(ctrl.map(([y, w]) => V(w, y, 0)), false, 'catmullrom', .5).getPoints(n || 48).map(p => [p.y, Math.max(.001, p.x)]); }
  function pearShell(P, dk, NT) {
    const pos = [], uv = [], idx = [], NY = P.length - 1;
    for (let i = 0; i <= NY; i++) { const [y, w] = P[i], d = w * dk; for (let j = 0; j <= NT; j++) { const th = j / NT * Math.PI; pos.push(w * Math.cos(th), y, -d * Math.sin(th)); uv.push(j / NT, i / NY); } }
    for (let i = 0; i < NY; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + 1, c = a + NT + 1, d2 = c + 1; idx.push(a, b, c, b, d2, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function pearFace(P, W, H) {
    const s = new T.Shape(); s.moveTo(P[0][1], P[0][0]); P.forEach(([y, w]) => s.lineTo(w, y)); for (let i = P.length - 1; i >= 0; i--) s.lineTo(-P[i][1], P[i][0]);
    const g = new T.ShapeGeometry(s, 8), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W) / (2 * W), p.getY(i) / H); return g;
  }
  MD.profile = profile; MD.pearShell = pearShell; MD.pearFace = pearFace;

  // ---------- ҒИМАРАТ-ДОМБЫРА ----------
  const BW = 25, BH = 62;
  const BCTRL = [[0, 15], [4, 20.5], [10, 23.6], [18, 25], [27, 23.4], [36, 19], [44, 13.4], [51, 8.6], [57, 5.7], [62, 4.7]];
  MD.dombyraBuilding = function () {
    const g = G(), P = profile(BCTRL, 60);
    const halfW = y => { for (let i = 1; i < P.length; i++) if (P[i][0] >= y) { const a = P[i - 1], b = P[i]; return TM.lerp(a[1], b[1], (y - a[0]) / (b[0] - a[0] || 1)); } return 4.7; };
    const X = x => (x + BW) / (2 * BW), Y = y => 1 - y / BH;
    const rows = [10.5, 17.5, 24.5, 40.5, 47.5], hole = { y: 32.5, r: 5.2 };
    function facade(x, W, H, em) {
      if (em) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); }
      else {
        const gr = x.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#e2c186'); gr.addColorStop(.5, '#f6e6bf'); gr.addColorStop(1, '#e2c186'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 260; i++) { x.strokeStyle = 'rgba(140,96,40,' + TM.rnd(.03, .12) + ')'; x.lineWidth = TM.rnd(1, 3); const px = Math.random() * W; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + TM.rnd(-6, 6), H); x.stroke(); }
        // қабат белдеулері
        rows.concat([32.5]).forEach(y => { x.fillStyle = 'rgba(120,80,30,.16)'; x.fillRect(0, Y(y - 3.4) * H, W, 5); });
      }
      const sx = W / (2 * BW), sy = H / BH;
      rows.forEach(y => {
        const hw = halfW(y) - 2.6; const n = Math.floor(hw / 2.9);
        for (let k = -n; k <= n; k++) {
          const cx = k * 2.9; if (Math.abs(cx) < 3.2 && y < 14) continue; // есік
          const px = X(cx) * W, py = Y(y) * H, w = 1.5 * sx, h = 4.2 * sy;
          if (em) { x.fillStyle = '#fff'; TM.rr(x, px - w / 2, py - h / 2, w, h, w / 2); x.fill(); }
          else { x.fillStyle = '#7a5226'; TM.rr(x, px - w / 2 - 4, py - h / 2 - 4, w + 8, h + 8, w / 2 + 4); x.fill(); const g2 = x.createLinearGradient(0, py - h / 2, 0, py + h / 2); g2.addColorStop(0, '#bff3ff'); g2.addColorStop(.55, '#2bb7d6'); g2.addColorStop(1, '#0c6f8c'); x.fillStyle = g2; TM.rr(x, px - w / 2, py - h / 2, w, h, w / 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(px - w * .28, py - h * .34, w * .16, h * .5); }
        }
      });
      // дыбыс ойығы — дөңгелек витраж
      const hx = X(0) * W, hy = Y(hole.y) * H, hr = hole.r * sx;
      if (em) { x.fillStyle = '#fff'; x.beginPath(); x.arc(hx, hy, hr, 0, 7); x.fill(); }
      else {
        x.fillStyle = '#7a5226'; x.beginPath(); x.arc(hx, hy, hr * 1.18, 0, 7); x.fill();
        const g3 = x.createRadialGradient(hx, hy, 4, hx, hy, hr); g3.addColorStop(0, '#e9fbff'); g3.addColorStop(.6, '#35bfdc'); g3.addColorStop(1, '#0a6885'); x.fillStyle = g3; x.beginPath(); x.arc(hx, hy, hr, 0, 7); x.fill();
        x.save(); x.beginPath(); x.arc(hx, hy, hr, 0, 7); x.clip(); TM.rosette(x, hx, hy, hr * 1.5, 'rgba(255,255,255,.75)', 7); x.restore();
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; TM.horn(x, hx + Math.cos(a) * hr * 1.62, hy + Math.sin(a) * hr * 1.62, hr * .2, '#b57a1c', 5, a + Math.PI / 2); }
        // шанақ шетіндегі өрнектер
        [[-13, 21], [13, 21], [-9.5, 44], [9.5, 44]].forEach(([ox, oy]) => TM.rosette(x, X(ox) * W, Y(oy) * H, 56, '#b57a1c', 6));
      }
      // есік аркасы
      const dw = 4.2 * sx, dh = 7.4 * sy, dx = X(0) * W, dy = H;
      x.fillStyle = em ? '#fff' : '#5b3620'; x.beginPath(); x.moveTo(dx - dw - (em ? 0 : 10), dy); x.lineTo(dx - dw - (em ? 0 : 10), dy - dh + dw); x.arc(dx, dy - dh + dw, dw + (em ? 0 : 10), Math.PI, 0); x.lineTo(dx + dw + (em ? 0 : 10), dy); x.fill();
      if (!em) { const g4 = x.createLinearGradient(0, dy - dh, 0, dy); g4.addColorStop(0, '#fff4c9'); g4.addColorStop(1, '#f0b84a'); x.fillStyle = g4; x.beginPath(); x.moveTo(dx - dw, dy); x.lineTo(dx - dw, dy - dh + dw); x.arc(dx, dy - dh + dw, dw, Math.PI, 0); x.lineTo(dx + dw, dy); x.fill(); x.strokeStyle = '#5b3620'; x.lineWidth = 5; x.beginPath(); x.moveTo(dx, dy); x.lineTo(dx, dy - dh); x.stroke(); }
    }
    const fMap = TM.ctex(1024, 1280, (x, W, H) => facade(x, W, H, false)), fEm = TM.ctex(512, 640, (x, W, H) => facade(x, W, H, true));
    const face = new T.Mesh(pearFace(P, BW, BH), new T.MeshPhysicalMaterial({ map: fMap, emissiveMap: fEm, emissive: '#ffe2a0', emissiveIntensity: .55, roughness: .5, clearcoat: .35, clearcoatRoughness: .4 }));
    face.position.z = .02; face.receiveShadow = true; g.add(face);
    // арқа жағы: қиықтардан құрастырылған шанақ
    function back(x, W, H, em) {
      const n = 13;
      for (let i = 0; i < n; i++) { x.fillStyle = em ? '#000' : ['#7d4b25', '#93602f', '#6b3d1c', '#8a5529'][i % 4]; x.fillRect(i * W / n, 0, W / n + 1, H); if (!em) { x.fillStyle = 'rgba(30,14,4,.55)'; x.fillRect(i * W / n, 0, 3, H); x.fillStyle = 'rgba(255,220,160,.12)'; x.fillRect(i * W / n + 5, 0, 6, H); } }
      rows.concat([32.5]).forEach(y => { const py = (1 - y / BH) * H; for (let k = 0; k < 40; k++) { const px = (k + .5) * W / 40; x.fillStyle = em ? '#fff' : '#39c1dc'; TM.rr(x, px - 6, py - 24, 12, 48, 6); x.fill(); } });
    }
    const shell = new T.Mesh(pearShell(P, .64, 40), new T.MeshPhysicalMaterial({ map: TM.ctex(1024, 1024, (x, W, H) => back(x, W, H, false)), emissiveMap: TM.ctex(512, 512, (x, W, H) => back(x, W, H, true)), emissive: '#ffe2a0', emissiveIntensity: .5, roughness: .32, clearcoat: .8, clearcoatRoughness: .2 }));
    shell.castShadow = true; g.add(shell);
    // жиек (қақпақ пен шанақ қосылған жер) — алтын жолақ
    const rimPts = P.map(([y, w]) => V(w, y, 0)); const rimR = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rimPts), 80, .32, 8), M.gold); g.add(rimR);
    const rimL = rimR.clone(); rimL.scale.x = -1; g.add(rimL);
    // тиек (кіреберіс үстіндегі қалқа)
    mesh(box(12, .9, 3), M.walnut, 0, 8.6, 1.5, g); mesh(box(10, .5, 2.4), M.gold, 0, 9.3, 1.4, g);
    [-5, 5].forEach(x => mesh(cyl(.35, .45, 8.4, 14), M.walnut, x, 4.2, 2.6, g));
    // түйме (төменгі ілгек)
    mesh(sph(1.3, 20, 14), M.gold, 0, .6, -15.6, g);
    // мойын
    const NY0 = 60, NY1 = 132;
    const neckG = box(1, 1, 1); { const p = neckG.attributes.position; for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0; p.setX(i, p.getX(i) * (top ? 7 : 9.4)); p.setZ(i, p.getZ(i) * (top ? 4 : 5.2) - (top ? 2 : 2.6)); p.setY(i, top ? NY1 : NY0); } neckG.computeVertexNormals(); }
    const neckTex = TM.ctex(256, 2048, (x, W, H) => { x.fillStyle = '#4a2a14'; x.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(20,8,2,' + TM.rnd(.1, .3) + ')'; x.lineWidth = TM.rnd(1, 4); const px = Math.random() * W; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + TM.rnd(-8, 8), H); x.stroke(); } for (let r = 0; r < 20; r++) for (let c = 0; c < 3; c++) { x.fillStyle = '#39c1dc'; TM.rr(x, 44 + c * 64, 40 + r * 100, 40, 64, 14); x.fill(); } });
    const neckEm = TM.ctex(128, 1024, (x, W, H) => { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; for (let r = 0; r < 20; r++) for (let c = 0; c < 3; c++) x.fillRect(22 + c * 32, 20 + r * 50, 20, 32); });
    const neck = new T.Mesh(neckG, new T.MeshPhysicalMaterial({ map: neckTex, emissiveMap: neckEm, emissive: '#ffe2a0', emissiveIntensity: .5, roughness: .35, clearcoat: .7 })); neck.castShadow = true; g.add(neck);
    // пернелер — алтын балкондар
    const L = NY1 - 14;
    for (let n = 1; n <= 12; n++) { const y = NY1 - L * (1 - Math.pow(2, -n / 12)); if (y < NY0 + 2) continue; const k = (y - NY0) / (NY1 - NY0), w = TM.lerp(9.4, 7, k); mesh(box(w + .7, .5, .9), M.gold, 0, y, .25, g); }
    // бас
    const HY = NY1, HH = 16;
    const headS = new T.Shape(); headS.moveTo(-3.5, 0); headS.lineTo(3.5, 0); headS.lineTo(5.6, HH * .45); headS.lineTo(5.2, HH - 1.5); headS.quadraticCurveTo(0, HH + 2.6, -5.2, HH - 1.5); headS.lineTo(-5.6, HH * .45); headS.closePath();
    const head = new T.Mesh(new T.ExtrudeGeometry(headS, { depth: 3.4, bevelEnabled: true, bevelSize: .35, bevelThickness: .35, bevelSegments: 3 }), M.walnut); head.position.set(0, HY, -3.9); head.castShadow = true; g.add(head);
    // бақылау алаңының әйнегі
    const deck = new T.Mesh(box(9.6, 3.6, 4.6), new T.MeshPhysicalMaterial({ color: '#8fe3f5', emissive: '#bff3ff', emissiveIntensity: .5, roughness: .08, metalness: .2, transparent: true, opacity: .82, clearcoat: 1 })); deck.position.set(0, HY + 7.2, -2.2); g.add(deck);
    mesh(box(10.2, .4, 5), M.gold, 0, HY + 5.3, -2.2, g); mesh(box(10.2, .4, 5), M.gold, 0, HY + 9.1, -2.2, g);
    // құлақтар
    [[-1, HY + 4.2], [1, HY + 11.6]].forEach(([s, y]) => { const pg = G(); mesh(cyl(.5, .5, 6, 14), M.gold, 0, 0, 0, pg).rotation.z = Math.PI / 2; const kn = mesh(new T.SphereGeometry(1.5, 20, 14), M.lightwood, s * 3.4, 0, 0, pg); kn.scale.set(.55, 1.25, 1); pg.position.set(s * 5, y, -2.2); g.add(pg); });
    // екі ішек
    const strM = new T.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#f2c14e', emissiveIntensity: 1.1, metalness: .6, roughness: .3 });
    g.userData.strings = [];
    [-1, 1].forEach(s => { const a = V(s * 1.1, 9.5, 2.9), b = V(s * .8, NY1 + .2, .5); const len = a.distanceTo(b); const st = new T.Mesh(cyl(.13, .13, len, 8), strM); st.position.copy(a).lerp(b, .5); st.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); g.add(st); g.userData.strings.push(st); const c = V(s * 2.4, HY + (s < 0 ? 4.2 : 11.6), -.3); const l2 = b.distanceTo(c); const s2 = new T.Mesh(cyl(.13, .13, l2, 8), strM); s2.position.copy(b).lerp(c, .5); s2.quaternion.setFromUnitVectors(V(0, 1, 0), c.clone().sub(b).normalize()); g.add(s2); });
    mesh(box(7.4, .6, 1.2), M.ivory, 0, NY1 + .1, .3, g); // жоғарғы тиек
    // тұғыр: дөңгелек баспалдақтар
    const band = TM.bandTex('#10283a', '#f2c14e', 28, 2048, 96); band.repeat.set(1, 1);
    [[36, 0], [33, .7], [30, 1.4]].forEach(([r, y], i) => { const st = new T.Mesh(cyl(r, r + .4, .7, 72), i === 1 ? new T.MeshStandardMaterial({ map: band, roughness: .5 }) : new T.MeshStandardMaterial({ color: '#efe6d2', roughness: .55 })); st.position.set(0, y - 1.75, -6); st.receiveShadow = true; g.add(st); });
    g.userData.door = V(0, 0, 3.4); g.userData.top = HY + HH;
    return g;
  };

  // ---------- ДОМБЫРА (аспап), ұзындығы ≈ L ----------
  const DCTRL = [[0, .05], [.025, .5], [.09, .82], [.2, .97], [.34, 1], [.5, .9], [.66, .66], [.8, .42], [.92, .25], [1, .17]];
  MD.dombyra = function (L, tone) {
    L = L || 1.1; const g = G(), bh = L * .36, bw = L * .135, P = profile(DCTRL.map(([y, w]) => [y * bh, w * bw]), 36);
    const wood = tone === 'black' ? M.phys('#2a1a12', { roughness: .3, clearcoat: .9 }) : M.walnut;
    const shell = new T.Mesh(pearShell(P, .62, 24), wood); shell.castShadow = true; g.add(shell);
    const top = new T.Mesh(pearFace(P, bw, bh), new T.MeshPhysicalMaterial({ map: TM.ctex(256, 512, (x, W, H) => { x.fillStyle = '#e9c98f'; x.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { x.strokeStyle = 'rgba(140,90,30,' + TM.rnd(.05, .2) + ')'; x.beginPath(); const px = Math.random() * W; x.moveTo(px, 0); x.lineTo(px, H); x.stroke(); } x.fillStyle = '#2a160a'; x.beginPath(); x.arc(W / 2, H * .42, 9, 0, 7); x.fill(); TM.horn(x, W / 2, H * .7, 40, '#9a6418', 5); }), roughness: .45, clearcoat: .5 })); top.position.z = .001; g.add(top);
    mesh(box(bw * .5, L * .012, L * .016), M.ivory, 0, bh * .3, L * .012, g); // тиек
    const nl = L * .56, nw0 = bw * .34, nw1 = bw * .22;
    const neck = mesh(cyl(nw1 / 2 * 1.9, nw0 / 2 * 1.9, nl, 12), wood, 0, bh + nl / 2 - L * .01, -L * .018, g); neck.scale.z = .62;
    const fb = mesh(box(nw0 * .92, nl, L * .006), M.phys('#3a2012', { roughness: .4 }), 0, bh + nl / 2 - L * .01, L * .004, g); fb.scale.x = .9;
    const SL = bh * .7 + nl; for (let n = 1; n <= 12; n++) { const y = bh + nl - L * .01 - SL * (1 - Math.pow(2, -n / 12)); if (y > bh) mesh(box(nw0 * .95, L * .006, L * .012), M.ivory, 0, y, L * .006, g); }
    const hd = mesh(box(nw1 * 1.5, L * .1, L * .028), wood, 0, bh + nl + L * .04, -L * .02, g); hd.rotation.x = -.12;
    [[-1, .02], [1, .065]].forEach(([s, dy]) => { const pg = mesh(cyl(L * .008, L * .008, bw * .7, 8), M.ivory, s * bw * .2, bh + nl + dy * L / .1 * .1, -L * .02, g); pg.rotation.z = Math.PI / 2; mesh(sph(L * .017, 10, 8), M.ivory, s * bw * .52, bh + nl + dy * L / .1 * .1, -L * .02, g).scale.set(.6, 1.2, 1); });
    const sm = new T.MeshStandardMaterial({ color: '#fff3cf', emissive: '#f2c14e', emissiveIntensity: .25, roughness: .3 });
    g.userData.strings = [-1, 1].map(s => mesh(cyl(L * .0022, L * .0022, bh * .7 + nl, 5), sm, s * nw1 * .22, bh * .3 + (bh * .7 + nl) / 2, L * .013, g));
    mesh(sph(L * .012, 8, 6), M.ivory, 0, .01, -L * .03, g);
    return g;
  };

  // ---------- ҚЫЛҚОБЫЗ ----------
  MD.kobyz = function (H) {
    H = H || .75; const g = G(), w = M.phys('#5a2414', { roughness: .35, clearcoat: .7 }), k = H / .75;
    const bowl = new T.Mesh(new T.SphereGeometry(.13 * k, 28, 18, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), w); bowl.scale.set(1, 1.35, .95); bowl.position.y = .2 * k; g.add(bowl);
    const bowl2 = new T.Mesh(new T.SphereGeometry(.12 * k, 28, 18, 0, Math.PI * 2, 0, Math.PI * .5), w); bowl2.scale.set(1, .9, .95); bowl2.position.y = .2 * k; bowl2.material = M.phys('#5a2414', { roughness: .35, clearcoat: .7, side: T.DoubleSide }); g.add(bowl2);
    const skin = mesh(new T.CircleGeometry(.115 * k, 24, 0, Math.PI), M.std('#e6d2ac', .8), 0, .19 * k, .06 * k, g); skin.rotation.z = Math.PI; skin.scale.y = 1.3;
    // ойық (ашық бөлігі)
    const inner = mesh(new T.CircleGeometry(.1 * k, 24, 0, Math.PI), M.std('#1e0c06', .9), 0, .21 * k, .05 * k, g); inner.rotation.x = -.5;
    const pts = [V(0, .3, -.02), V(0, .45, -.06), V(0, .6, -.05), V(0, .72, .0), V(0, .76, .04)].map(p => p.multiplyScalar(k));
    const neck = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .022 * k, 10), w); neck.castShadow = true; g.add(neck);
    mesh(box(.05 * k, .09 * k, .04 * k), w, 0, .75 * k, .03 * k, g);
    [-1, 1].forEach(s => { const pg = mesh(cyl(.012 * k, .008 * k, .12 * k, 8), w, s * .06 * k, (.74 + s * .015) * k, .03 * k, g); pg.rotation.z = Math.PI / 2; });
    const hair = new T.MeshStandardMaterial({ color: '#1a1410', roughness: .5 });
    g.userData.strings = [-1, 1].map(s => { const a = V(s * .012 * k, .1 * k, .1 * k), b = V(s * .01 * k, .72 * k, .035 * k), l = a.distanceTo(b); const st = new T.Mesh(cyl(.003 * k, .003 * k, l, 5), hair); st.position.copy(a).lerp(b, .5); st.quaternion.setFromUnitVectors(V(0, 1, 0), b.sub(a).normalize()); g.add(st); return st; });
    mesh(box(.05 * k, .012 * k, .03 * k), M.ivory, 0, .16 * k, .09 * k, g);
    mesh(cyl(.012 * k, .004 * k, .1 * k, 8), w, 0, .0, 0, g).position.y = .03 * k;
    // ысқыш
    const bw = G(); const stick = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(V(-.3 * k, 0, 0), V(0, .09 * k, 0), V(.3 * k, 0, 0)), 16, .007 * k, 6), w); bw.add(stick);
    const hr = mesh(cyl(.003 * k, .003 * k, .6 * k, 4), M.std('#e8e0d0', .6), 0, 0, 0, bw); hr.rotation.z = Math.PI / 2;
    bw.position.set(.02 * k, .34 * k, .13 * k); bw.rotation.z = .12; g.add(bw); g.userData.bow = bw;
    return g;
  };

  // ---------- АЛТЫН АДАМ ----------
  MD.altynAdam = function (H) {
    H = H || 2; const g = G(), k = H / 2, gold = M.gold;
    const plq = TM.ctex(512, 512, (x, W, Hh) => { x.fillStyle = '#9c1f1c'; x.fillRect(0, 0, W, Hh); for (let r = 0; r < 12; r++) for (let c = 0; c < 12; c++) { const px = c * W / 12 + (r % 2 ? W / 24 : 0), py = r * Hh / 12; const gr = x.createLinearGradient(px, py, px + 30, py + 34); gr.addColorStop(0, '#fff0a8'); gr.addColorStop(1, '#c8901e'); x.fillStyle = gr; x.beginPath(); x.moveTo(px + 20, py + 4); x.lineTo(px + 38, py + 36); x.lineTo(px + 2, py + 36); x.closePath(); x.fill(); } }, { repeat: [2, 1.4] });
    const coat = new T.MeshStandardMaterial({ map: plq, roughness: .3, metalness: .75, envMapIntensity: 1.2 });
    [-1, 1].forEach(s => { mesh(cyl(.085, .075, .5, 14), coat, s * .11, .52, 0, g); mesh(cyl(.08, .09, .3, 14), gold, s * .11, .17, 0, g); const ft = mesh(sph(.09, 14, 10), gold, s * .11, .05, .04, g); ft.scale.set(.85, .55, 1.5); });
    const body = new T.Mesh(new T.LatheGeometry([[.24, .72], [.26, .8], [.2, 1.02], [.22, 1.25], [.25, 1.42], [.12, 1.5], [.07, 1.53]].map(([r, y]) => new T.Vector2(r, y)), 28), coat); body.castShadow = true; body.scale.z = .72; g.add(body);
    mesh(new T.TorusGeometry(.2, .028, 10, 28), gold, 0, 1.02, 0, g).rotation.x = Math.PI / 2;
    mesh(new T.TorusGeometry(.085, .02, 8, 20), gold, 0, 1.5, 0, g).rotation.x = Math.PI / 2; // алқа
    [-1, 1].forEach(s => { const a = G(); a.position.set(s * .25, 1.4, 0); mesh(cyl(.06, .05, .52, 12), coat, 0, -.26, 0, a); mesh(sph(.055, 12, 8), M.skin, 0, -.55, 0, a); a.rotation.z = s * .16; if (s > 0) { a.rotation.x = -.5; } g.add(a); });
    mesh(sph(.115, 22, 16), M.skin, 0, 1.63, 0, g).scale.set(.95, 1.1, 1);
    // шошақ бас киім
    const hat = new T.Mesh(new T.ConeGeometry(.135, .62, 24), coat); hat.position.y = 2.02; hat.castShadow = true; g.add(hat);
    mesh(cyl(.14, .145, .08, 24), gold, 0, 1.73, 0, g);
    [-1, 1].forEach(s => { const fl = mesh(sph(.06, 10, 8), coat, s * .12, 1.64, -.02, g); fl.scale.set(.5, 1.6, 1); });
    for (let i = 0; i < 4; i++) { const ar = mesh(cyl(.006, .006, .36, 5), gold, (i - 1.5) * .035, 2.08, .1, g); ar.rotation.x = .12; mesh(new T.ConeGeometry(.016, .05, 6), gold, (i - 1.5) * .035, 2.28, .123, g); }
    [-1, 1].forEach(s => { const wg = mesh(new T.ConeGeometry(.04, .14, 4), gold, s * .06, 1.86, .11, g); wg.rotation.z = -s * .9; wg.scale.z = .3; });
    mesh(sph(.028, 8, 6), gold, 0, 2.35, 0, g);
    // ақинақ (қысқа семсер)
    const sw = mesh(box(.035, .46, .012), gold, .27, .8, .05, g); sw.rotation.z = .25; mesh(box(.1, .025, .025), gold, .215, 1.0, .05, g).rotation.z = .25;
    g.scale.setScalar(k); return g;
  };

  // ---------- КЕЙІПКЕР: ұлттық киімдегі ұл / қыз ----------
  function faceTex(girl) {
    return TM.ctex(512, 256, (x, W, H) => {
      x.fillStyle = '#f0c39a'; x.fillRect(0, 0, W, H); const cx = W * .25, cy = H * .5;
      x.fillStyle = 'rgba(235,120,110,.35)'; [[-36, 22], [36, 22]].forEach(([dx, dy]) => { x.beginPath(); x.arc(cx + dx, cy + dy, 13, 0, 7); x.fill(); });
      [[-21, -2], [21, -2]].forEach(([dx, dy]) => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx + dx, cy + dy, 9.5, 11, 0, 0, 7); x.fill(); x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(cx + dx, cy + dy + 1, 7, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + dx + 2.5, cy + dy - 2, 2.4, 0, 7); x.fill(); x.strokeStyle = '#2a1a10'; x.lineWidth = girl ? 2.6 : 3.4; x.beginPath(); x.arc(cx + dx, cy + dy - 15, 14, Math.PI * 1.2, Math.PI * 1.8); x.stroke(); if (girl) { x.lineWidth = 2; x.beginPath(); x.moveTo(cx + dx + Math.sign(dx) * 9, cy + dy - 5); x.lineTo(cx + dx + Math.sign(dx) * 14, cy + dy - 9); x.stroke(); } });
      x.strokeStyle = '#b5524a'; x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy + 20, 13, Math.PI * .18, Math.PI * .82); x.stroke();
      x.fillStyle = 'rgba(190,120,90,.5)'; x.beginPath(); x.arc(cx, cy + 10, 3, 0, 7); x.fill();
    });
  }
  function clothTex(base, trim, girl) {
    return TM.ctex(512, 512, (x, W, H) => {
      x.fillStyle = base; x.fillRect(0, 0, W, H);
      x.fillStyle = trim; x.fillRect(0, H - 70, W, 70); for (let i = 0; i < 10; i++) TM.horn(x, (i + .5) * W / 10, H - 34, 22, base, 5);
      if (!girl) { x.fillStyle = trim; x.fillRect(W * .25 - 22, 0, 44, H); for (let i = 0; i < 7; i++) TM.horn(x, W * .25, 40 + i * 64, 15, base, 4); }
      else for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc((i + .5) * W / 12, H * .55, 5, 0, 7); x.fill(); }
    });
  }
  MD.hero = function (kind) {
    const girl = kind === 'girl', g = G(), rig = {};
    const cMain = girl ? '#f4f0ea' : '#14507a', cTrim = '#e0b04a', cVest = girl ? '#a8232a' : '#14507a';
    const coat = M.phys('#fff', { map: clothTex(cMain, cTrim, girl), roughness: .55, clearcoat: .15, side: T.DoubleSide });
    const vest = M.phys('#fff', { map: clothTex(cVest, cTrim, false), roughness: .45, clearcoat: .3 });
    const boot = M.phys(girl ? '#7a2a22' : '#3a2416', { roughness: .4 });
    const root = G(); g.add(root); rig.root = root;
    // аяқтар
    ['L', 'R'].forEach((n, i) => { const s = i ? 1 : -1, leg = G(), knee = G(), lm = girl ? M.std('#f4f0ea', .7) : M.std('#2a3a55', .7); leg.position.set(s * .1, .62, 0); leg.rotation.order = 'YXZ'; mesh(cyl(.07, .064, .31, 12), lm, 0, -.15, 0, leg); mesh(sph(.064, 10, 8), lm, 0, -.3, 0, leg); knee.position.y = -.3; leg.add(knee); mesh(cyl(.064, .062, .12, 12), lm, 0, -.06, 0, knee); mesh(cyl(.068, .075, .2, 12), boot, 0, -.2, 0, knee); const ft = mesh(sph(.08, 12, 8), boot, 0, -.3, .04, knee); ft.scale.set(.85, .5, 1.5); root.add(leg); rig['leg' + n] = leg; rig['knee' + n] = knee; });
    // дене
    const prof = girl ? [[.34, .16], [.33, .2], [.24, .5], [.17, .82], [.185, 1.0], [.2, 1.12], [.1, 1.2], [.07, 1.22]] : [[.25, .44], [.245, .5], [.2, .78], [.2, 1.0], [.22, 1.12], [.11, 1.2], [.07, 1.22]];
    const wy = girl ? .84 : .8, lo = prof.filter(p => p[1] < wy).concat([[girl ? .172 : .2, wy]]), up = [[girl ? .172 : .2, wy]].concat(prof.filter(p => p[1] > wy)), lathe = pr => new T.LatheGeometry(pr.map(([r, y]) => new T.Vector2(r, y)), 28);
    const body = new T.Mesh(lathe(up), coat); body.castShadow = true; body.scale.z = .8; root.add(body); rig.body = body;
    const skirt = G(); skirt.position.y = wy; root.add(skirt); rig.skirt = skirt; const sk = new T.Mesh(lathe(lo), coat); sk.castShadow = true; sk.position.y = -wy; sk.scale.z = .8; skirt.add(sk);
    if (girl) { const vs = new T.Mesh(new T.LatheGeometry([[.21, .7], [.185, .84], [.2, 1.0], [.215, 1.13], [.11, 1.21]].map(([r, y]) => new T.Vector2(r, y)), 28), vest); vs.scale.set(1.04, 1, .84); root.add(vs); for (let i = 0; i < 2; i++) { const fr = mesh(new T.TorusGeometry(.3 - i * .05, .028, 8, 28), M.std('#fff', .7), 0, .3 + i * .16 - wy, 0, skirt); fr.rotation.x = Math.PI / 2; fr.scale.y = .8; } }
    const belt = mesh(new T.TorusGeometry(girl ? .188 : .205, .026, 8, 26), M.gold, 0, girl ? .84 : .8, 0, root); belt.rotation.x = Math.PI / 2; belt.scale.y = .8;
    mesh(cyl(.04, .04, .012, 14), M.gold, 0, girl ? .84 : .8, girl ? .155 : .17, root).rotation.x = Math.PI / 2;
    // қолдар
    ['L', 'R'].forEach((n, i) => { const s = i ? 1 : -1, arm = G(); arm.position.set(s * .23, 1.1, 0); mesh(cyl(.058, .048, .4, 12), girl ? M.std('#f4f0ea', .7) : coat, 0, -.2, 0, arm); mesh(cyl(.052, .052, .05, 12), M.gold, 0, -.4, 0, arm); mesh(sph(.05, 12, 8), M.skin, 0, -.46, 0, arm); arm.rotation.z = s * .12; root.add(arm); rig['arm' + n] = arm; });
    // бас
    const head = G(); head.position.y = 1.36; root.add(head); rig.head = head;
    mesh(cyl(.05, .06, .08, 10), M.skin, 0, -.14, 0, head);
    const hm = new T.Mesh(sph(.17, 32, 24), new T.MeshStandardMaterial({ map: faceTex(girl), roughness: .6 })); hm.scale.set(1, 1.04, .98); hm.castShadow = true; head.add(hm);
    const hair = M.std('#1c120c', .55);
    const hc = new T.Mesh(new T.SphereGeometry(.178, 28, 18, 0, Math.PI * 2, 0, Math.PI * .52), hair); hc.rotation.x = -.42; head.add(hc);
    if (girl) {
      // тақия + үкі
      const tq = mesh(cyl(.125, .14, .1, 24), M.phys('#a8232a', { map: TM.bandTex('#a8232a', '#f2c14e', 8, 512, 64), roughness: .4 }), 0, .17, -.01, head);
      mesh(new T.SphereGeometry(.125, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.phys('#a8232a', { roughness: .4 }), 0, .22, -.01, head).scale.y = .35;
      for (let i = 0; i < 5; i++) { const f = mesh(new T.ConeGeometry(.022, .16, 6), M.std('#ffffff', .9), TM.rnd(-.02, .02), .33, -.01 + TM.rnd(-.02, .02), head); f.rotation.z = (i - 2) * .22; f.rotation.x = TM.rnd(-.2, .2); }
      [-1, 1].forEach(s => { const br = G(); br.position.set(s * .13, -.02, -.06); for (let i = 0; i < 7; i++) mesh(sph(.034 - i * .0015, 8, 6), hair, 0, -i * .058, 0, br); mesh(sph(.024, 8, 6), M.gold, 0, -.42, 0, br); br.rotation.z = s * .08; head.add(br); (rig.braids = rig.braids || []).push(br); });
      [-1, 1].forEach(s => mesh(sph(.018, 8, 6), M.gold, s * .168, -.04, .02, head));
    } else {
      // бөрік
      mesh(cyl(.185, .19, .085, 24), M.std('#5a3a22', 1), 0, .12, 0, head);
      mesh(new T.SphereGeometry(.165, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.phys('#14507a', { roughness: .45 }), 0, .15, 0, head).scale.y = .78;
      mesh(sph(.024, 8, 6), M.gold, 0, .285, 0, head);
    }
    g.userData.rig = rig; let ph = 0;
    g.userData.update = function (dt, speed, sit) {
      ph += dt * (4 + speed * 2.2); const a = Math.min(1, speed / 2.2), sw = Math.sin(ph) * .75 * a;
      if (sit === 'hold') { // алтыбақанда тік тұрып, арқанды ұстайды
        ['L', 'R'].forEach((n, i) => { rig['leg' + n].rotation.set(0, 0, 0); rig['knee' + n].rotation.set(.12, 0, 0); rig['arm' + n].rotation.set(-2.95, 0, (i ? 1 : -1) * .1); });
        rig.skirt.scale.set(1, 1, 1); root.position.y = 0;
      } else if (sit) { // кілемде малдас құрып отырады
        ['L', 'R'].forEach((n, i) => { const s = i ? 1 : -1; rig['leg' + n].rotation.set(-1.5, s * .62, 0); rig['knee' + n].rotation.set(i ? .12 : -.05, 0, -s * 2.45); rig['arm' + n].rotation.set(-.62, 0, s * .32); });
        rig.skirt.scale.set(girl ? 1.32 : 1.22, girl ? .28 : .42, girl ? 1.5 : 1.38); root.position.y = -.55;
      } else {
        rig.skirt.scale.set(1, 1, 1); rig.legL.rotation.set(sw, 0, 0); rig.legR.rotation.set(-sw, 0, 0); rig.kneeL.rotation.set(Math.max(0, sw) * .9, 0, 0); rig.kneeR.rotation.set(Math.max(0, -sw) * .9, 0, 0);
        rig.armL.rotation.set(-sw * .8, 0, -.12); rig.armR.rotation.set(sw * .8, 0, .12); root.position.y = Math.abs(Math.sin(ph)) * .035 * a;
      }
      rig.head.rotation.y = Math.sin(ph * .13) * .12; if (rig.braids) rig.braids.forEach((b, i) => b.rotation.x = Math.sin(ph + i) * .15 * a + .06);
    };
    return g;
  };

  // ---------- ҰШАТЫН КІЛЕМ ----------
  MD.carpet = function () {
    const g = G(), geo = new T.PlaneGeometry(3, 1.9, 30, 12); geo.rotateX(-Math.PI / 2);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: TM.carpetTex('#8c1f24', '#10283a', '#f2c14e'), roughness: .8, side: T.DoubleSide })); m.castShadow = true; g.add(m);
    const base = geo.attributes.position.array.slice(); const ts = [];
    for (let i = 0; i < 10; i++) [-1, 1].forEach(s => { const t = mesh(cyl(.012, .02, .16, 5), M.std('#f2c14e', .7), s * 1.56, 0, -.85 + i * .19, g); t.rotation.z = Math.PI / 2; ts.push(t); });
    const glow = new T.Mesh(new T.PlaneGeometry(3.6, 2.5), new T.MeshBasicMaterial({ map: TM.ctex(128, 128, (x) => { const gr = x.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,220,120,.7)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); glow.rotation.x = -Math.PI / 2; glow.position.y = -.12; g.add(glow);
    g.userData.update = function (t, amp) { const p = geo.attributes.position; amp = amp == null ? 1 : amp; for (let i = 0; i < p.count; i++) { const x0 = base[i * 3], z0 = base[i * 3 + 2]; p.setY(i, (Math.sin(x0 * 2.2 + t * 4) * .05 + Math.sin(z0 * 3 + t * 3) * .03) * amp * (.4 + Math.abs(x0) * .5)); } p.needsUpdate = true; geo.computeVertexNormals(); ts.forEach((tt, i) => tt.position.y = Math.sin(t * 4 + i) * .04 * amp); };
    return g;
  };

  // ---------- МУЗЕЙ ЖИҺАЗЫ ----------
  MD.pedestal = function (h, r, style) {
    const g = G(), top = style === 'dark' ? M.dark : M.std('#ddd2ba', .4); h = h || 1; r = r || .5;
    mesh(cyl(r * 1.12, r * 1.2, .1, 36), M.brass, 0, .05, 0, g); mesh(cyl(r, r * 1.05, h - .18, 36), top, 0, h / 2, 0, g);
    const band = mesh(cyl(r * 1.015, r * 1.015, .16, 36, 1, true), new T.MeshStandardMaterial({ map: TM.bandTex('#10283a', '#f2c14e', 10, 1024, 96), roughness: .5 }), 0, h - .3, 0, g);
    mesh(cyl(r * 1.1, r * 1.02, .08, 36), M.brass, 0, h - .04, 0, g); return g;
  };
  MD.blockPedestal = function (w, h, d) { const g = G(); mesh(box(w, h, d), M.std('#ddd2ba', .4), 0, h / 2, 0, g); mesh(box(w + .08, .06, d + .08), M.brass, 0, h + .03, 0, g); mesh(box(w + .1, .1, d + .1), M.brass, 0, .05, 0, g); return g; };
  MD.glassCase = function (w, h, d, y0) { const g = G(); const c = new T.Mesh(box(w, h, d), M.glass); c.position.y = (y0 || 0) + h / 2; c.renderOrder = 3; g.add(c); const e = new T.LineSegments(new T.EdgesGeometry(box(w, h, d)), new T.LineBasicMaterial({ color: '#c9972b' })); e.position.copy(c.position); g.add(e); return g; };
  // жақтаудағы фото: биіктігі h; ені фотоның пропорциясына қарай
  MD.frame = function (name, h, o) {
    o = o || {}; const g = G(), fr = o.frame == null ? .07 : o.frame;
    const pic = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ color: '#fff', roughness: .55, map: TM.photoTex(name) })); pic.position.z = .035; g.add(pic);
    const bk = mesh(box(1, 1, .06), o.dark ? M.dark : M.gold, 0, 0, 0, g);
    const fit = (asp) => { let w = h * asp; if (o.maxW && w > o.maxW) { w = o.maxW; } const hh = w / asp; pic.scale.set(w, hh, 1); bk.scale.set(w + fr * 2, hh + fr * 2, 1); g.userData.w = w + fr * 2; g.userData.h = hh + fr * 2; };
    fit(o.aspect || 1.4); TM.photoTex(name, (t, a) => fit(a)); return g;
  };
  MD.sign = function (title, sub, w, o) { const h = w / 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: TM.signTex(title, sub, o), roughness: .5 })); const g = G(); g.add(m); m.position.z = .03; mesh(box(w + .12, h + .12, .05), M.brass, 0, 0, 0, g); return g; };
  MD.stanchion = function () { const g = G(); mesh(cyl(.16, .18, .04, 18), M.brass, 0, .02, 0, g); mesh(cyl(.025, .025, .95, 10), M.brass, 0, .5, 0, g); mesh(sph(.05, 12, 8), M.brass, 0, 1, 0, g); return g; };
  MD.rope = function (a, b) { const mid = a.clone().lerp(b, .5); mid.y -= .22; return new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, mid, b), 14, .022, 6), M.std('#8c1f24', .8)); };
  MD.bench = function () { const g = G(); mesh(box(2, .12, .6), M.walnut, 0, .46, 0, g); const cu = mesh(box(1.9, .1, .52), M.std('#0b6e85', .9), 0, .56, 0, g); [-.85, .85].forEach(x => mesh(box(.1, .42, .5), M.brass, x, .21, 0, g)); return g; };
  MD.plant = function () { const g = G(); mesh(cyl(.26, .2, .5, 18), M.std('#f6efe0', .4), 0, .25, 0, g); mesh(cyl(.27, .27, .04, 18), M.brass, 0, .5, 0, g); const lf = M.std('#2f7d4a', .6, 0, { side: T.DoubleSide }); for (let i = 0; i < 9; i++) { const l = mesh(sph(.2, 8, 6), lf, 0, 0, 0, g); const a = i / 9 * 6.28, r = .12 + (i % 3) * .08; l.scale.set(.35, 1.7 + (i % 3) * .5, .12); l.position.set(Math.cos(a) * r, .85 + (i % 3) * .12, Math.sin(a) * r); l.rotation.set(Math.sin(a) * .5, -a, -Math.cos(a) * .5); } return g; };
  // жарық конусы (жалған көлемді жарық)
  MD.beam = function (h, r, color) { const m = new T.Mesh(new T.ConeGeometry(r, h, 24, 1, true), new T.MeshBasicMaterial({ color: color || '#fff2c8', transparent: true, opacity: .06, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })); m.position.y = h / 2; m.renderOrder = 4; return m; };
  MD.spot = function () { const g = G(); mesh(cyl(.07, .1, .18, 12), M.dark, 0, 0, 0, g); mesh(cyl(.085, .085, .02, 12), M.glow('#fff2c8', 2), 0, -.1, 0, g); return g; };

  // ---------- ЭКСПОНАТТАР ----------
  MD.banknote = function (name, w, aspect) {
    const g = G(); aspect = aspect || 2; const h = w / aspect;
    const f = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: TM.photoTex(name), roughness: .7 })); f.position.z = .006; g.add(f);
    const b = mesh(box(1, 1, .01), M.std('#e9e2cf', .8), 0, 0, 0, g);
    const fit = a => { let ww = w, hh = w / a; if (a < 1) { hh = w; ww = w * a; } f.scale.set(ww, hh, 1); b.scale.set(ww + .02, hh + .02, 1); g.userData.w = ww; g.userData.h = hh; };
    fit(aspect); TM.photoTex(name, (t, a) => fit(a)); return g;
  };
  function coinFace(txt, sub) { return TM.ctex(256, 256, (x) => { const gr = x.createRadialGradient(100, 90, 10, 128, 128, 128); gr.addColorStop(0, '#fff3b8'); gr.addColorStop(1, '#c08a1e'); x.fillStyle = gr; x.beginPath(); x.arc(128, 128, 128, 0, 7); x.fill(); x.strokeStyle = '#8a5f10'; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 108, 0, 7); x.stroke(); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; x.fillStyle = '#8a5f10'; x.beginPath(); x.arc(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118, 2.4, 0, 7); x.fill(); } x.fillStyle = '#6e4a08'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${sub ? 96 : 130}px ${TM.SERIF}`; x.fillText(txt, 128, sub ? 112 : 134); if (sub) { x.font = `700 28px ${TM.SANS}`; x.fillText(sub, 128, 186); } }); }
  MD.coin = function (r, txt, sub) { const g = G(), cf = coinFace(txt || '₸', sub); cf.center.set(.5, .5); cf.rotation = Math.PI / 2; const cf2 = cf.clone(); cf2.needsUpdate = true; cf2.rotation = -Math.PI / 2; const mats = [M.gold, new T.MeshStandardMaterial({ map: cf, metalness: .7, roughness: .35 }), new T.MeshStandardMaterial({ map: cf2, metalness: .7, roughness: .35 })]; const m = new T.Mesh(cyl(r, r, r * .13, 48), mats); m.rotation.x = Math.PI / 2; m.castShadow = true; g.add(m); return g; };
  MD.tengeSign = function (h, mat) { const g = G(); mat = mat || M.gold; const k = h; [[0, .44, .78, .13], [0, .2, .78, .13]].forEach(([x, y, w, hh]) => mesh(box(w * k, hh * k, .16 * k), mat, x, y * k, 0, g)); mesh(box(.16 * k, .62 * k, .16 * k), mat, 0, -.17 * k, 0, g); return g; };
  MD.passport = function (h) {
    const g = G(), w = h * .7; const cov = TM.ctex(512, 730, (x, W, H) => { const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0f8fb0'); gr.addColorStop(1, '#0a6885'); x.fillStyle = gr; x.fillRect(0, 0, W, H); x.fillStyle = '#f2c14e'; x.textAlign = 'center'; x.font = `700 40px ${TM.SERIF}`; x.fillText('ҚАЗАҚСТАН', W / 2, 110); x.fillText('РЕСПУБЛИКАСЫ', W / 2, 160); x.strokeStyle = '#f2c14e'; x.lineWidth = 7; x.beginPath(); x.arc(W / 2, 340, 104, 0, 7); x.stroke(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * 30, 340 + Math.sin(a) * 30); x.lineTo(W / 2 + Math.cos(a) * 96, 340 + Math.sin(a) * 96); x.lineWidth = 3; x.stroke(); } x.lineWidth = 7; x.beginPath(); x.arc(W / 2, 340, 30, 0, 7); x.stroke(); x.beginPath(); x.moveTo(W / 2 - 22, 340); x.lineTo(W / 2 + 22, 340); x.moveTo(W / 2, 318); x.lineTo(W / 2, 362); x.stroke(); x.font = `700 54px ${TM.SERIF}`; x.fillText('ТӨЛҚҰЖАТ', W / 2, 560); x.font = `600 34px ${TM.SANS}`; x.fillText('PASSPORT', W / 2, 612); x.strokeRect(W / 2 - 34, 648, 68, 40); x.beginPath(); x.arc(W / 2, 668, 11, 0, 7); x.stroke(); });
    const mats = [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new T.MeshPhysicalMaterial({ map: cov, roughness: .5, clearcoat: .4 }) : M.phys('#0a6885', { roughness: .5 }));
    const m = new T.Mesh(box(w, h, h * .06), mats); m.castShadow = true; g.add(m); mesh(box(w * .97, h * .97, h * .045), M.std('#f3ead7', .8), w * .012, 0, 0, g); return g;
  };
  MD.idcard = function (w) { const g = G(), h = w * .63; const tx = TM.ctex(640, 404, (x, W, H) => { const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#d7f3fa'); gr.addColorStop(1, '#8fd6e8'); x.fillStyle = gr; TM.rr(x, 0, 0, W, H, 30); x.fill(); TM.rosette(x, W - 110, H / 2 + 20, 120, 'rgba(10,104,133,.18)', 8); x.fillStyle = '#0a6885'; x.font = `700 30px ${TM.SANS}`; x.fillText('ҚАЗАҚСТАН РЕСПУБЛИКАСЫ', 34, 52); x.font = `700 26px ${TM.SANS}`; x.fillText('ЖЕКЕ КУӘЛІК', 34, 88); x.fillStyle = '#b9c9d0'; TM.rr(x, 34, 120, 170, 220, 12); x.fill(); x.fillStyle = '#8aa0aa'; x.beginPath(); x.arc(119, 200, 44, 0, 7); x.fill(); x.beginPath(); x.ellipse(119, 320, 70, 62, 0, Math.PI, 0); x.fill(); x.fillStyle = '#10283a'; x.font = `600 24px ${TM.SANS}`;['ТЕГІ', 'АТЫ', 'ТУҒАН КҮНІ', 'ЖСН · 12 таңба'].forEach((s, i) => { x.fillText(s, 230, 150 + i * 56); x.fillStyle = 'rgba(16,40,58,.35)'; x.fillRect(230, 162 + i * 56, 240, 12); x.fillStyle = '#10283a'; }); x.fillStyle = '#e0b04a'; TM.rr(x, 500, 260, 86, 66, 10); x.fill(); });
    const m = new T.Mesh(box(w, h, w * .012), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new T.MeshPhysicalMaterial({ map: tx, roughness: .3, clearcoat: .8 }) : M.std('#bfe7f1', .4))); g.add(m); return g; };
  // желбіреген ту (фото текстурасымен)
  MD.flag = function (w, h, pole) {
    const g = G(), geo = new T.PlaneGeometry(w, h, 26, 10); geo.translate(w / 2, 0, 0);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: TM.photoTex('x_flag'), roughness: .6, side: T.DoubleSide })); m.castShadow = true; g.add(m);
    const base = geo.attributes.position.array.slice();
    if (pole) { mesh(cyl(.04 * h, .05 * h, pole, 12), M.gold, 0, -pole / 2 + h / 2, 0, g); mesh(sph(.09 * h, 12, 8), M.gold, 0, h / 2 + .04 * h, 0, g); mesh(cyl(.3 * h, .36 * h, .1 * h, 20), M.brass, 0, -pole + h / 2, 0, g); }
    g.userData.update = function (t) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = base[i * 3]; const k = x0 / w; p.setZ(i, Math.sin(x0 * 3.2 / (w / 3) - t * 3.4) * .1 * h * k + Math.sin(x0 * 1.3 - t * 2) * .05 * h * k); } p.needsUpdate = true; geo.computeVertexNormals(); };
    g.userData.flagMesh = m; return g;
  };
  MD.medallion = function (name, r) { const g = G(); mesh(cyl(r * 1.1, r * 1.1, r * .08, 48), M.gold, 0, 0, 0, g).rotation.x = Math.PI / 2; const c = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshStandardMaterial({ map: TM.photoTex(name), roughness: .45 })); c.position.z = r * .045; g.add(c); TM.photoTex(name, (t, a) => { if (a > 1) { t.repeat.set(1 / a, 1); t.offset.set((1 - 1 / a) / 2, 0); } else { t.repeat.set(1, a); t.offset.set(0, (1 - a) / 2); } }); return g; };
  MD.bookClosed = function (color, title, h) {
    h = h || .34; const g = G(), w = h * .72, d = h * .16;
    const cov = TM.ctex(360, 500, (x, W, H) => { x.fillStyle = color; x.fillRect(0, 0, W, H); x.strokeStyle = '#f2c14e'; x.lineWidth = 6; x.strokeRect(18, 18, W - 36, H - 36); TM.rosette(x, W / 2, H * .68, 110, '#f2c14e', 7); x.fillStyle = '#fff'; x.textAlign = 'center'; let fs = 44; const words = title.split('\n'); do { x.font = `700 ${fs}px ${TM.SERIF}`; fs -= 2; } while (Math.max(...words.map(w2 => x.measureText(w2).width)) > W - 60 && fs > 16); words.forEach((w2, i) => x.fillText(w2, W / 2, 110 + i * (fs + 12))); });
    const cm = new T.MeshPhysicalMaterial({ map: cov, roughness: .45, clearcoat: .4 }), pm = M.std('#f3ead7', .9), sm = M.phys(color, { roughness: .45 });
    const m = new T.Mesh(box(w, h, d), [pm, sm, pm, pm, cm, sm]); m.castShadow = true; g.add(m); return g;
  };
  MD.scales = function (h) { const g = G(), gd = M.gold, k = h / 1.2; mesh(cyl(.04, .07, 1.2, 12), gd, 0, .6, 0, g); mesh(cyl(.25, .3, .08, 24), gd, 0, .04, 0, g); const beam = G(); beam.position.y = 1.15; g.add(beam); mesh(box(1.1, .04, .04), gd, 0, 0, 0, beam); [-.5, .5].forEach(x => { const pan = new T.Mesh(new T.SphereGeometry(.2, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.std('#e0b04a', .28, 1, { side: T.DoubleSide })); pan.position.set(x, -.37, 0); beam.add(pan); [-1, 1].forEach(z => { const ch = mesh(cyl(.006, .006, .4, 4), gd, x + z * .1, -.18, 0, beam); ch.rotation.z = z * .25; }); }); g.userData.update = t => { beam.rotation.z = Math.sin(t * 1.3) * .06; }; g.scale.setScalar(k); return g; };
  MD.ballot = function (h) { const g = G(), k = h; const bx = new T.Mesh(box(.8, .8, .6), new T.MeshPhysicalMaterial({ color: '#cfe8ff', transparent: true, opacity: .4, roughness: .05, clearcoat: 1, depthWrite: false })); bx.position.y = .4; g.add(bx); mesh(box(.84, .06, .64), M.std('#0b6e85', .5), 0, .83, 0, g); for (let i = 0; i < 6; i++) { const p = mesh(box(.3, .01, .22), M.std('#fff', .8), TM.rnd(-.2, .2), .05 + i * .04, TM.rnd(-.12, .12), g); p.rotation.y = TM.rnd(0, 3); } const card = mesh(box(.3, .2, .01), M.std('#f2c14e', .6), 0, 1, 0, g); g.userData.update = t => { card.position.y = 1.12 - ((t * .5) % 1) * .3; }; g.scale.setScalar(k); return g; };
  // лифт есігі
  MD.liftDoor = function () {
    const g = G(); mesh(box(3, 3.4, .3), M.brass, 0, 1.7, 0, g);
    const dm = new T.MeshStandardMaterial({ map: TM.ctex(256, 512, (x, W, H) => { const gr = x.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#b98a3c'); gr.addColorStop(.5, '#f0d48a'); gr.addColorStop(1, '#b98a3c'); x.fillStyle = gr; x.fillRect(0, 0, W, H); TM.rosette(x, W / 2, H / 2, 150, '#7a5418', 9); x.strokeStyle = '#7a5418'; x.lineWidth = 8; x.strokeRect(16, 16, W - 32, H - 32); }), metalness: .8, roughness: .32 });
    const dl = mesh(box(1.2, 2.9, .08), dm, -.61, 1.5, .16, g), dr = mesh(box(1.2, 2.9, .08), dm, .61, 1.5, .16, g);
    const lamp = mesh(box(.9, .26, .06), M.glow('#39c1dc', 1.4), 0, 3.15, .17, g);
    const lb = TM.label('ЛИФТ', { h: .34, fs: 40 }); lb.position.set(0, 3.75, .3); g.add(lb);
    g.userData.doors = [dl, dr]; g.userData.open = 0; g.userData.update = function (dt, want) { g.userData.open = TM.lerp(g.userData.open, want ? 1 : 0, Math.min(1, dt * 4)); dl.position.x = -.61 - g.userData.open * 1.1; dr.position.x = .61 + g.userData.open * 1.1; }; return g;
  };
  // екі алтын ішек өтетін шыны баған (барлық қабатты байланыстырады)
  MD.stringColumn = function (h) { const g = G(); const tube = new T.Mesh(cyl(.5, .5, h, 28, 1, true), M.glass); tube.position.y = h / 2; tube.renderOrder = 3; g.add(tube); const sm = new T.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#f2c14e', emissiveIntensity: 1.6, roughness: .3 }); g.userData.strings = [-1, 1].map(s => mesh(cyl(.035, .035, h, 8), sm, s * .16, h / 2, 0, g)); mesh(cyl(.6, .66, .12, 28), M.brass, 0, .06, 0, g); mesh(cyl(.66, .6, .12, 28), M.brass, 0, h - .06, 0, g); g.userData.update = t => { g.userData.strings.forEach((s, i) => { s.position.x = (i ? 1 : -1) * .16 + Math.sin(t * 38 + i * 2) * .008; }); }; return g; };
  // VR қолы
  MD.hand = function (side) {
    const g = G(), mc = (a, b, c) => { const t = TM.ctex(256, 256, (x, Wd, Hh) => { x.fillStyle = c; x.fillRect(0, 0, Wd, Hh); const gr = x.createRadialGradient(100, 88, 6, 128, 128, 132); gr.addColorStop(0, a); gr.addColorStop(.55, b); gr.addColorStop(1, c); x.fillStyle = gr; x.fillRect(0, 0, Wd, Hh); }); return new T.MeshMatcapMaterial({ matcap: t }); },
      sk = mc('#f3c9a6', '#d39b70', '#8f5b3c'), nail = mc('#fff1e6', '#f0cdb6', '#c99a80'), slv = mc('#2f9db8', '#0b6e85', '#06394a'), cuf = mc('#ffe59a', '#c9972b', '#6e4a10'), s = side === 'L' ? -1 : 1, fingers = [];
    const palm = mesh(new T.SphereGeometry(.05, 20, 14), sk, 0, 0, 0, g); palm.scale.set(.92, 1.08, .36);
    const heel = mesh(new T.SphereGeometry(.036, 16, 12), sk, 0, -.036, .002, g); heel.scale.set(1.05, .8, .42);
    const len = [.03, .036, .033, .025], rad = [.0092, .0098, .0094, .0082];
    for (let i = 0; i < 4; i++) {
      const f = G(); f.position.set((i - 1.5) * .0222, .044 - Math.abs(i - 1.4) * .004, 0); f.rotation.z = -(i - 1.5) * .05; const r = rad[i], l = len[i];
      mesh(new T.CapsuleGeometry(r, l, 5, 10), sk, 0, l / 2 + r * .4, 0, f);
      const f2 = G(); f2.position.y = l + r * .9; mesh(new T.CapsuleGeometry(r * .93, l * .62, 5, 10), sk, 0, l * .31 + r * .3, 0, f2);
      const f3 = G(); f3.position.y = l * .62 + r * .8; mesh(new T.CapsuleGeometry(r * .86, l * .46, 5, 10), sk, 0, l * .23 + r * .3, 0, f3);
      const n = mesh(new T.SphereGeometry(r * .8, 10, 8), nail, 0, l * .36 + r * .3, -r * .55, f3); n.scale.set(.95, 1.25, .35);
      f2.add(f3); f.add(f2); g.add(f); fingers.push([f, f2, f3]);
    }
    const th = G(); th.position.set(-s * .04, -.022, .008); th.rotation.z = s * .95; mesh(new T.CapsuleGeometry(.0112, .03, 5, 10), sk, 0, .024, 0, th);
    const th2 = G(); th2.position.y = .044; th2.rotation.z = -s * .25; mesh(new T.CapsuleGeometry(.0102, .022, 5, 10), sk, 0, .016, 0, th2); th.add(th2); g.add(th);
    // жең: шапан жеңі мен оюлы жиек
    const wr = mesh(cyl(.03, .034, .05, 16), sk, 0, -.075, 0, g); wr.scale.z = .72;
    const sl = mesh(cyl(.046, .058, .2, 20), slv, 0, -.2, 0, g); sl.scale.z = .8;
    const cf = mesh(cyl(.049, .049, .034, 20), cuf, 0, -.108, 0, g); cf.scale.z = .8;
    g.userData.grip = 0; g.userData.setGrip = k => { g.userData.grip = k; fingers.forEach(([a, b, c]) => { a.rotation.x = k * 1.0; b.rotation.x = k * 1.15; c.rotation.x = k * .8; }); th.rotation.x = k * .5; th2.rotation.z = -s * (.25 + k * .5); };
    g.userData.setGrip(.12);
    return g;
  };
})();
