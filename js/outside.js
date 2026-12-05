// ===== ТІРІ МУЗЕЙ · сырт: дала, алаң, домбыра-ғимарат, ауыл, алтыбақан, ұшатын кілем аялдамасы =====
(function () {
  const T = THREE, M = TM.M, MD = TM.MD, mesh = TM.mesh, W = TM.W;
  // GLB модельдер (base64 → file:// арқылы да ашылады)
  let glbP = null;
  TM.loadGLB = function () {
    if (glbP) return glbP; const out = {}, src = window.GLB || {};
    if (!T.GLTFLoader) return (glbP = Promise.resolve(out));
    const L = new T.GLTFLoader();
    return (glbP = Promise.all(Object.keys(src).map(n => new Promise(res => { try { const bin = atob(src[n]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); L.parse(u.buffer, '', g => { out[n] = g; res(); }, () => res()); } catch (e) { res(); } }))).then(() => out));
  };

  W.def('out', {
    shape: { type: 'open', r: 235 }, spawn: { x: 0, z: 52, yaw: Math.PI }, spawns: { door: { x: 0, z: 9, yaw: 0 } }, dist: 8, pitch: .2,
    light: { hemi: .3, sky: '#cfeaff', ground: '#8f8560', amb: .04, sun: 1.02, sunColor: '#fff1d6', sunPos: [70, 130, 90], shadowR: 70, shadowFar: 420, follow: true, exp: 1.08 },
    fog: new T.Fog('#e4f1f4', 260, 1700),
    build(L) {
      const g = L.group;
      // аспан
      const sky = new T.Mesh(new T.SphereGeometry(2200, 32, 20), new T.ShaderMaterial({
        side: T.BackSide, depthWrite: false, fog: false,
        vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'varying vec3 p; void main(){ vec3 d=normalize(p); float h=d.y; vec3 top=vec3(.10,.53,.80), mid=vec3(.55,.83,.93), hor=vec3(.97,.93,.84); vec3 c=mix(hor,mid,smoothstep(0.,.28,h)); c=mix(c,top,smoothstep(.25,.95,h)); vec3 sd=normalize(vec3(.42,.5,.55)); float s=max(dot(d,sd),0.); c+=vec3(1.,.9,.6)*pow(s,220.)*1.2+vec3(1.,.85,.6)*pow(s,10.)*.18; if(h<0.) c=mix(hor,vec3(.72,.78,.62),smoothstep(0.,-.2,h)); gl_FragColor=vec4(c,1.); }'
      })); g.add(sky);
      // дала
      const steppe = TM.ctex(1024, 1024, (x, Wd, H) => { x.fillStyle = '#8fae55'; x.fillRect(0, 0, Wd, H); for (let i = 0; i < 2600; i++) { x.fillStyle = ['rgba(120,150,70,.35)', 'rgba(196,190,110,.3)', 'rgba(90,130,60,.28)', 'rgba(220,206,140,.22)'][i % 4]; const s = TM.rnd(4, 26); x.beginPath(); x.ellipse(Math.random() * Wd, Math.random() * H, s, s * .5, Math.random() * 3, 0, 7); x.fill(); } }, { repeat: [34, 34] });
      const ground = new T.Mesh(new T.CircleGeometry(1900, 72), new T.MeshStandardMaterial({ map: steppe, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
      // алаң (өрнекті тас төсеніш)
      const plazaT = TM.ctex(2048, 2048, (x, Wd, H) => {
        x.fillStyle = '#b39a72'; x.fillRect(0, 0, Wd, H); const c = Wd / 2; for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${i % 2 ? 70 : 255},${i % 2 ? 50 : 240},${i % 2 ? 30 : 210},.05)`; x.fillRect(Math.random() * Wd, Math.random() * H, 30 + Math.random() * 40, 14 + Math.random() * 20); }
        for (let r = 60; r < c; r += 60) { x.strokeStyle = 'rgba(80,58,30,.3)'; x.lineWidth = 3; x.beginPath(); x.arc(c, c, r, 0, 7); x.stroke(); }
        for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283; x.strokeStyle = 'rgba(80,58,30,.22)'; x.beginPath(); x.moveTo(c + Math.cos(a) * 120, c + Math.sin(a) * 120); x.lineTo(c + Math.cos(a) * c, c + Math.sin(a) * c); x.stroke(); }
        x.strokeStyle = '#0b8fb0'; x.lineWidth = 26; x.beginPath(); x.arc(c, c, c - 40, 0, 7); x.stroke(); x.strokeStyle = '#c9972b'; x.lineWidth = 8; x.beginPath(); x.arc(c, c, c - 66, 0, 7); x.stroke(); x.beginPath(); x.arc(c, c, c - 14, 0, 7); x.stroke();
        for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; TM.horn(x, c + Math.cos(a) * (c - 130), c + Math.sin(a) * (c - 130), 44, '#f2d58a', 9, a + Math.PI / 2); }
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; TM.rosette(x, c + Math.cos(a) * 520, c + Math.sin(a) * 520, 120, '#0a6f8a', 10); }
        TM.rosette(x, c, c, 330, '#f2d58a', 22);
      });
      const plaza = new T.Mesh(new T.CircleGeometry(74, 96), new T.MeshStandardMaterial({ map: plazaT, roughness: .55 })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .04, 12); plaza.receiveShadow = true; g.add(plaza);
      const path = new T.Mesh(new T.PlaneGeometry(13, 150), new T.MeshStandardMaterial({ color: '#e9dcc0', roughness: .7 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .03, 150); path.receiveShadow = true; g.add(path);
      // ғимарат-домбыра
      const B = MD.dombyraBuilding(); g.add(B); L.building = B;
      L.obs.push({ x: 0, z: -7.6, rx: 26, rz: 9.6, maxY: 61 }, { x: 0, z: -2.6, r: 6.4, maxY: 150 }, { x: -5, z: 2.6, r: .6, maxY: 9 }, { x: 5, z: 2.6, r: .6, maxY: 9 });
      const title = MD.sign('ТІРІ МУЗЕЙ', 'Тәуелсіздікке 35 жыл', 11, { fs: 96 }); title.position.set(0, 11.6, 3.1); g.add(title);
      L.ups.push((dt, t) => B.userData.strings.forEach((s, i) => { s.position.x = (i ? 1 : -1) * 1.0 + Math.sin(t * 30 + i * 2) * .035; }));
      // есік
      W.addIt(L, null, { kind: 'act', x: 0, z: 5.2, r: 3.4, my: 3.4, ms: .9, label: 'Музейге кіру', act: () => TM.UI.enterMuseum() });
      // тулар мен шамдар
      for (let i = 0; i < 6; i++) [-1, 1].forEach(s => {
        const f = MD.flag(3.2, 1.6, 9.5); f.position.set(s * 10.5, 8.6, 22 + i * 13); f.rotation.y = s > 0 ? 0 : 0; g.add(f); L.ups.push((dt, t) => f.userData.update(t + i * .7 + s)); L.obs.push({ x: s * 10.5, z: 22 + i * 13, r: .5 });
        if (i < 5) { const lp = MD.lamp(); lp.position.set(s * 8, 0, 28.5 + i * 13); g.add(lp); L.obs.push({ x: s * 8, z: 28.5 + i * 13, r: .3 }); }
      });
      // «35 жыл» қақпасы
      const gate = new T.Group(); [-1, 1].forEach(s => { mesh(MD.cyl(.45, .55, 9, 16), M.std('#f6efe0', .4), s * 8.4, 4.5, 0, gate); mesh(MD.sph(.7, 16, 12), M.gold, s * 8.4, 9.4, 0, gate); L.obs.push({ x: s * 8.4, z: 104, r: .8 }); });
      const gs = MD.sign('ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ', '1991 — 2026', 15.6, { bg: '#0b8fb0', fs: 80 }); gs.position.y = 8; gate.add(gs); const gs2 = gs.clone(); gs2.rotation.y = Math.PI; gate.add(gs2); gate.position.set(0, 0, 104); g.add(gate);
      // ауыл: киіз үйлер
      [[-58, 30, 5.2, .5], [-74, 10, 4.4, .9], [-50, 2, 4.4, .2]].forEach(([x, z, r, ry]) => { const y = MD.yurt(r); y.position.set(x, 0, z); y.rotation.y = ry; g.add(y); L.obs.push({ x, z, r: r + .3 }); });
      // алтыбақан
      const ab = MD.altybakan(true); ab.scale.setScalar(1.5); ab.position.set(52, 0, 26); ab.rotation.y = -.5; g.add(ab); L.ups.push((dt, t) => ab.userData.update(t)); L.obs.push({ x: 52, z: 26, r: 3.6 });
      W.addIt(L, ab, { kind: 'act', x: 52, z: 30, r: 4.5, my: 6.4, ms: .8, label: 'Алтыбақан — ойындар залына', act: () => TM.UI.goFloor('h5') });
      // ағаштар
      const rnd = (function (s) { return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; })(7);
      for (let i = 0; i < 70; i++) { const a = rnd() * 6.283, r = 84 + rnd() * 150, x = Math.cos(a) * r, z = Math.sin(a) * r + 12; if (Math.abs(x) < 12 && z > 0) continue; const tr = MD.tree(5 + rnd() * 5, rnd() < .35 ? 'poplar' : null); tr.position.set(x, 0, z); g.add(tr); L.obs.push({ x, z, r: .5 }); }
      // таулар мен бұлттар
      const mt = MD.mountains(1250, 46); g.add(mt);
      const clouds = []; for (let i = 0; i < 14; i++) { const c = MD.cloud(TM.rnd(18, 40)); c.position.set(TM.rnd(-900, 900), TM.rnd(190, 330), TM.rnd(-900, 900)); g.add(c); clouds.push(c); }
      L.ups.push((dt) => clouds.forEach(c => { c.position.x += dt * 4; if (c.position.x > 950) c.position.x = -950; }));
      // ұшатын кілем аялдамасы
      const st = new T.Group(); mesh(MD.cyl(2.6, 2.8, .3, 32), M.walnut, 0, .15, 0, st); mesh(MD.cyl(2.4, 2.4, .06, 32), new T.MeshStandardMaterial({ map: TM.bandTex('#10283a', '#f2c14e', 6, 512, 512), roughness: .6 }), 0, .32, 0, st);
      const pc = MD.carpet(); pc.position.y = 1.2; st.add(pc); st.position.set(17, 0, 16); g.add(st); L.obs.push({ x: 17, z: 16, r: 2.4, maxY: .4 });
      L.ups.push((dt, t) => { pc.visible = !W.fly; pc.position.y = 1.2 + Math.sin(t * 2) * .12; pc.rotation.y = t * .3; pc.userData.update(t, .7); });
      W.addIt(L, st, { kind: 'act', x: 17, z: 16, r: 4.6, my: 3.1, ms: .8, label: 'Ұшатын кілемге міну', act: () => { if (!W.fly) { W.mount(true); TM.Voice.play('g_carpet'); } } });
      // жылқылар мен құстар
      TM.loadGLB().then(G => {
        const mixers = [];
        if (G.horse) for (let i = 0; i < 3; i++) { const h = G.horse.scene.clone(true); h.scale.setScalar(.022 + i * .002); h.traverse(o => { if (o.isMesh) { o.castShadow = true; o.material = o.material.clone(); o.material.color.multiplyScalar([1, .72, 1.25][i]); } }); g.add(h); const mx = new T.AnimationMixer(h); mx.clipAction(G.horse.animations[0]).play(); mx.timeScale = 1.1 + i * .08; mixers.push(mx); const ph = i * .32; L.ups.push((dt, t) => { const a = -t * .16 + ph, R = 150 + i * 5; h.position.set(Math.cos(a) * R, 0, Math.sin(a) * R * .8 + 20); h.rotation.y = -a + Math.PI; }); }
        ['stork', 'parrot'].forEach((n, k) => { if (!G[n]) return; for (let i = 0; i < 2; i++) { const b = G[n].scene.clone(true); b.scale.setScalar(n === 'stork' ? .05 : .04); g.add(b); const mx = new T.AnimationMixer(b); mx.clipAction(G[n].animations[0]).play(); mixers.push(mx); const ph = i * 3 + k; L.ups.push((dt, t) => { const a = t * (.18 + k * .05) + ph, R = 46 + k * 26 + i * 12; b.position.set(Math.cos(a) * R, 70 + k * 40 + Math.sin(t * .4 + ph) * 8 + i * 14, Math.sin(a) * R - 4); b.rotation.y = -a; }); } });
        L.ups.push(dt => mixers.forEach(m => m.update(dt)));
      });
    }
  });
})();
