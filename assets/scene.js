/* Clarity stage: a cutaway small business that wakes up when the AI is switched on.
   window.ClarityStage = { setOn(bool), setShot(0..7), fly(shot, seconds), start(), stop(), ok } */
{
  const canvas = document.getElementById('stage');
  const stage = { ok: false, setOn() {}, setShot() {}, fly() {}, start() {}, stop() {}, onLabels: null };
  window.ClarityStage = stage;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const boot = () => {
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(28, 1, 0.1, 120);

    // ---------- helpers ----------
    const mats = {};
    const mat = (c, o = {}) => {
      const k = c + JSON.stringify(o);
      return mats[k] || (mats[k] = new T.MeshStandardMaterial({ color: c, roughness: 0.82, ...o }));
    };
    const add = (geo, m, x, y, z, parent = scene, shadow = true) => {
      const o = new T.Mesh(geo, m);
      o.position.set(x, y, z);
      o.castShadow = shadow; o.receiveShadow = true;
      parent.add(o); return o;
    };
    const box = (w, h, d, c, x, y, z, parent, o) => add(new T.BoxGeometry(w, h, d), typeof c === 'object' ? c : mat(c, o), x, y, z, parent);
    const cyl = (r1, r2, h, c, x, y, z, parent, seg = 28, o) => add(new T.CylinderGeometry(r1, r2, h, seg), typeof c === 'object' ? c : mat(c, o), x, y, z, parent);
    const ball = (r, c, x, y, z, parent, o) => add(new T.SphereGeometry(r, 26, 18), typeof c === 'object' ? c : mat(c, o), x, y, z, parent);
    const round = (w, h, r, d, c, x, y, z, parent) => {
      const s = new T.Shape(), a = -w / 2, b = -h / 2;
      s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.quadraticCurveTo(a + w, b, a + w, b + r);
      s.lineTo(a + w, b + h - r); s.quadraticCurveTo(a + w, b + h, a + w - r, b + h);
      s.lineTo(a + r, b + h); s.quadraticCurveTo(a, b + h, a, b + h - r);
      s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b);
      const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
      return add(g, typeof c === 'object' ? c : mat(c), x, y, z, parent);
    };
    const texture = (w, h, draw) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
      // signs are drawn at once, then again in the brand font when it arrives
      if (document.fonts) Promise.all(['800 90px "Barlow Condensed"', '600 30px "Barlow Condensed"', '600 34px Montserrat'].map((f) => document.fonts.load(f))).then(() => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; draw(g, w, h); t.needsUpdate = true; }).catch(() => {});
      return t;
    };
    const V3 = (x, y, z) => new T.Vector3(x, y, z);
    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const ease = (t) => t * t * (3 - 2 * t);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const INK = '#1b1916', CREAM = '#f3ecdf', GOLD = '#e2b84f', RED = '#e2492f', TEAL = '#1f6f6b', WOOD = '#a8713f', CLAY = '#c96f4a';

    // ---------- lights ----------
    const hemi = new T.HemisphereLight('#fff3da', '#5b4a33', 1); scene.add(hemi);
    const sun = new T.DirectionalLight('#fff0cf', 2);
    sun.position.set(9, 17, 14); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 11, bottom: -9, near: 1, far: 46 });
    scene.add(sun);
    // rooms in the order the visitor meets them: desk, orders, cafe, studio, brand, leads
    const cells = [[-2, 0, '#e9c98b'], [-2, 2.8, '#cfd8cf'], [2, 0, '#a9cbc3'], [2, 2.8, '#d98f6b'], [-2, 5.6, '#e6b9a0'], [2, 5.6, '#b9cfc9']];
    const rooms = cells.map(([x, y]) => { const l = new T.PointLight('#ffd58a', 0, 7, 1.7); l.position.set(x, y + 2.2, 1.2); scene.add(l); return l; });

    const world = new T.Group(); scene.add(world);

    // ---------- ground ----------
    cyl(6.7, 6.9, 0.35, '#2d2a25', 0.3, -0.5, 1.0, world, 72);
    cyl(6.6, 6.6, 0.06, '#5a5145', 0.3, -0.3, 1.0, world, 72);
    box(9.6, 0.16, 5.6, '#d8cbb3', 0, -0.2, 0.6, world);
    for (let i = -4; i <= 4; i++) box(0.02, 0.005, 1.4, '#b9ab91', i * 1.06, -0.117, 2.65, world);
    for (let i = -3; i <= 3; i++) box(0.75, 0.01, 0.1, CREAM, i * 1.7, -0.262, 5.0, world);

    // ---------- shell: three floors, two rooms each, front open ----------
    const wallC = '#efe4d0', depth = 3.4;
    cells.forEach(([x, y, tint], i) => {
      box(3.9, 0.12, depth, i === 3 ? '#51483d' : WOOD, x, y - 0.02, 0, world, { roughness: 0.6 });
      box(3.9, 2.7, 0.1, tint, x, y + 1.4, -depth / 2, world);
      box(3.9, 0.12, 0.03, CREAM, x, y + 0.12, -depth / 2 + 0.07, world);
    });
    box(0.14, 8.5, depth + 0.1, wallC, -4.0, 4.18, 0, world);
    box(0.14, 8.5, depth + 0.1, wallC, 4.0, 4.18, 0, world);
    box(0.12, 8.3, depth, wallC, 0, 4.15, 0, world);
    box(8.2, 0.16, depth + 0.12, INK, 0, 2.7, 0, world); box(8.2, 0.16, depth + 0.12, INK, 0, 5.5, 0, world);
    const top = new T.Group(); top.position.y = 2.8; world.add(top);
    box(8.5, 0.2, depth + 0.4, INK, 0, 5.65, 0, top);
    box(8.1, 0.34, 0.1, wallC, 0, 5.9, -1.7, top);
    box(0.1, 0.34, 3.5, wallC, -4.0, 5.9, 0, top); box(0.1, 0.34, 3.5, wallC, 4.0, 5.9, 0, top);
    // roof
    box(1.1, 0.6, 0.9, '#b8b1a4', -2.6, 6.05, -0.5, top); cyl(0.32, 0.32, 0.06, INK, -2.6, 6.38, -0.5, top);
    const fan = new T.Group(); fan.position.set(-2.6, 6.43, -0.5); top.add(fan);
    [0, 1, 2].forEach((i) => { const b = box(0.52, 0.02, 0.1, CREAM, 0, 0, 0, fan); b.rotation.y = (i * Math.PI) / 3; });
    box(0.05, 1.4, 0.05, INK, 3.2, 6.4, -1.1, top); box(0.5, 0.03, 0.03, INK, 3.2, 6.9, -1.1, top); box(0.32, 0.03, 0.03, INK, 3.2, 6.7, -1.1, top);
    // awning
    const stripes = 14;
    for (let i = 0; i < stripes; i++) {
      const a = box(3.9 / stripes, 0.05, 0.75, i % 2 ? CREAM : RED, 0.2 + (i + 0.5) * (3.9 / stripes), 2.52, 2.05, world); a.rotation.x = 0.42;
    }
    // roof sign
    const paintSign = (c, w, h) => {
      c.fillStyle = '#1b1916'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(26, 26, w - 52, h - 52);
      c.fillStyle = '#fff'; c.font = '800 150px "Barlow Condensed", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('OPEN FOR BUSINESS', w / 2, h / 2 + 8, w - 110);
    };
    const signTex = texture(1024, 256, paintSign);
    const signMat = new T.MeshStandardMaterial({ map: signTex, emissive: '#ffdf94', emissiveMap: signTex, emissiveIntensity: 0, roughness: 0.6 });
    box(3.6, 0.9, 0.12, [mat(INK), mat(INK), mat(INK), mat(INK), signMat, mat(INK)], 0.6, 6.45, 1.2, top);
    box(0.06, 0.5, 0.06, INK, -0.8, 5.95, 1.2, top); box(0.06, 0.5, 0.06, INK, 2.0, 5.95, 1.2, top);

    // ---------- people ----------
    const people = [];
    const person = (x, y, z, top, skin, hair, turn, s = 1) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = turn; g.scale.setScalar(s); world.add(g);
      cyl(0.09, 0.08, 0.5, INK, -0.1, 0.25, 0, g, 14); cyl(0.09, 0.08, 0.5, INK, 0.1, 0.25, 0, g, 14);
      const up = new T.Group(); up.position.y = 0.5; g.add(up);
      add(new T.CapsuleGeometry(0.2, 0.36, 6, 18), mat(top), 0, 0.3, 0, up);
      [-0.1, 0.1].forEach((k) => { const s = ball(0.095, '#3b2a20', k, 0.06, 0.05, g); s.scale.set(0.9, 0.62, 1.45); });
      const head = new T.Group(); head.position.y = 0.78; up.add(head); ball(0.17, skin, 0, 0, 0, head);
      [-0.058, 0.058].forEach((k) => ball(0.02, INK, k, 0.012, 0.158, head)); ball(0.026, skin, 0, -0.025, 0.168, head); [-1, 1].forEach((k) => ball(0.035, skin, 0.168 * k, -0.005, 0, head));
      cyl(0.065, 0.075, 0.1, skin, 0, 0.62, 0, up, 14);
      const hr = add(new T.SphereGeometry(0.182, 22, 14, 0, 6.3, 0, 1.55), mat(hair), 0, 0.02, -0.015, head); hr.rotation.x = -0.25;
      const arms = [-1, 1].map((k) => { const a = new T.Group(); a.position.set(0.21 * k, 0.48, 0); up.add(a); add(new T.CapsuleGeometry(0.055, 0.32, 4, 10), mat(top), 0, -0.17, 0, a); ball(0.06, skin, 0, -0.38, 0, a); return a; });
      people.push({ g, up, head, arms, p: rnd() * 6 }); return people[people.length - 1];
    };

    // ---------- room 1: front desk, phone, booking wall ----------
    const r1 = new T.Group(); r1.position.set(-2, 0.05, 0); world.add(r1);
    box(2.1, 0.75, 0.62, '#7a4a2a', -0.15, 0.38, 0.35, r1); box(2.25, 0.07, 0.76, CREAM, -0.15, 0.79, 0.35, r1);
    for (let i = 0; i < 7; i++) box(0.03, 0.6, 0.02, '#5f371d', -1.05 + i * 0.3, 0.38, 0.67, r1);
    const phone = new T.Group(); phone.position.set(-0.75, 0.83, 0.42); r1.add(phone);
    box(0.44, 0.1, 0.36, INK, 0, 0.05, 0, phone).rotation.x = 0.18;
    const handset = new T.Group(); handset.position.set(0, 0.17, -0.04); phone.add(handset);
    box(0.46, 0.06, 0.09, RED, 0, 0.02, 0, handset); box(0.12, 0.09, 0.12, RED, -0.19, -0.02, 0, handset); box(0.12, 0.09, 0.12, RED, 0.19, -0.02, 0, handset);
    const ringMat = new T.MeshBasicMaterial({ color: RED, transparent: true, side: T.DoubleSide, depthWrite: false });
    const rings = [0, 1, 2].map(() => { const m = ringMat.clone(); const r = add(new T.TorusGeometry(0.3, 0.014, 8, 48), m, -0.75, 1.12, 0.45, r1, false); return r; });
    box(0.5, 0.34, 0.03, INK, 0.35, 1.08, 0.3, r1).rotation.y = -0.25; box(0.06, 0.14, 0.06, INK, 0.35, 0.88, 0.28, r1);
    const receptionist = person(-0.15 - 2, 0.05, -0.35, TEAL, '#b97a52', '#2a1a12', 0.1);
    // booking wall
    box(1.9, 1.35, 0.05, CREAM, 0.55, 1.75, -1.6, r1); box(1.9, 0.2, 0.06, RED, 0.55, 2.35, -1.595, r1);
    for (let i = 1; i < 5; i++) box(0.012, 1.1, 0.01, '#cbbda3', -0.4 + i * 0.38, 1.67, -1.565, r1);
    const slots = [];
    for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) {
      const b = box(0.31, 0.2, 0.05, [GOLD, TEAL, CLAY, GOLD][(c + r) % 4], -0.21 + c * 0.38, 2.12 - r * 0.27, -1.55, r1);
      slots.push({ b, early: (c === 0 && r === 1) || (c === 3 && r === 2), d: (c * 4 + r) / 20 });
    }
    // waiting chair and plant
    box(0.5, 0.08, 0.5, CLAY, 1.35, 0.42, 0.75, r1); box(0.5, 0.55, 0.07, CLAY, 1.35, 0.7, 0.52, r1);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cyl(0.02, 0.02, 0.4, INK, 1.35 + a * 0.2, 0.2, 0.75 + b * 0.2, r1, 8));
    const plant = (x, z, p, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
      cyl(0.16, 0.12, 0.28, CREAM, 0, 0.14, 0, g);
      for (let i = 0; i < 9; i++) { const l = ball(0.17, i % 2 ? '#3f7a4b' : '#5b9558', Math.cos(i * 2.4) * 0.15, 0.45 + i * 0.055, Math.sin(i * 2.4) * 0.15, g); l.scale.set(0.7, 1.15, 0.7); }
      return g;
    };
    plant(-1.6, -1.2, r1, 1.25);

    // ---------- room 2: operations, paper storm to filed stacks, orders on a belt ----------
    const r2 = new T.Group(); r2.position.set(-2, 2.85, 0); world.add(r2);
    box(1.7, 0.07, 0.75, '#8b5a33', -0.5, 0.76, -0.2, r2); [[-1.28, -0.5], [0.28, -0.5], [-1.28, 0.1], [0.28, 0.1]].forEach(([x, z]) => box(0.06, 0.74, 0.06, INK, x, 0.37, z, r2));
    round(0.75, 0.48, 0.03, 0.03, INK, -0.9, 1.2, -0.38, r2); box(0.08, 0.2, 0.05, INK, -0.9, 0.88, -0.38, r2);
    const billTex = texture(256, 160, (c, w, h) => { c.fillStyle = '#123c3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2b84f'; [40, 62, 54, 88, 104].forEach((v, i) => c.fillRect(22 + i * 45, h - 18 - v, 30, v)); });
    const billMat = new T.MeshStandardMaterial({ map: billTex, emissive: '#fff', emissiveMap: billTex, emissiveIntensity: 0 });
    add(new T.PlaneGeometry(0.68, 0.41), billMat, -0.9, 1.2, -0.33, r2, false);
    person(-2.12, 2.85, -0.75, GOLD, '#e3b18c', '#6b3d20', 0.0);
    box(1.0, 1.9, 0.45, '#5d564b', 1.3, 0.95, -1.35, r2);
    const trays = []; for (let i = 0; i < 4; i++) { box(0.9, 0.36, 0.05, '#7d7466', 1.3, 0.3 + i * 0.44, -1.1, r2); box(0.22, 0.04, 0.05, GOLD, 1.3, 0.36 + i * 0.44, -1.05, r2); }
    box(1.15, 0.05, 0.75, CREAM, 1.15, 0.55, 0.5, r2); [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]].forEach(([a, b]) => cyl(0.02, 0.02, 0.55, INK, 1.15 + a, 0.27, 0.5 + b, r2, 8));
    const N = 90, sheets = new T.InstancedMesh(new T.BoxGeometry(0.24, 0.006, 0.32), new T.MeshStandardMaterial({ roughness: 0.9 }), N);
    sheets.castShadow = sheets.receiveShadow = true; sheets.frustumCulled = false; r2.add(sheets);
    const paper = [];
    for (let i = 0; i < N; i++) {
      const pile = i % 3, k = Math.floor(i / 3);
      paper.push({
        a: [lerp(-1.6, 1.6, rnd()), i % 4 ? 0.06 + rnd() * 0.05 : 0.85 + rnd() * 1.1, lerp(-1.0, 0.85, rnd())], ar: [i % 4 ? (rnd() - 0.5) * 0.25 : rnd() * 2, rnd() * 6.2, i % 4 ? (rnd() - 0.5) * 0.25 : rnd() * 2],
        b: [0.8 + pile * 0.35, 0.585 + k * 0.0095, 0.5], br: [0, (rnd() - 0.5) * 0.06, 0], d: rnd() * 0.5, f: i % 4 === 0,
      });
      sheets.setColorAt(i, new T.Color(i % 9 === 0 ? RED : i % 5 === 0 ? '#f7dc9a' : '#fffaf0'));
    }
    // order belt: a slip goes in, a packed box comes out, then it gets its shipping label
    const BY = 0.36, BZ = 1.24; box(3.5, 0.06, 0.44, '#35302a', 0, BY, BZ, r2); [-0.24, 0.24].forEach((k) => box(3.56, 0.1, 0.04, GOLD, 0, BY + 0.01, BZ + k, r2)); [-1.6, -0.55, 0.55, 1.6].forEach((x) => [-0.2, 0.2].forEach((k) => box(0.05, BY, 0.05, INK, x, BY / 2, BZ + k, r2)));
    const cleats = Array.from({ length: 14 }, () => box(0.025, 0.012, 0.42, '#5d564b', 0, BY + 0.034, BZ, r2));
    const gates = [0, 1.1].map((x) => { [-0.29, 0.29].forEach((k) => box(0.07, 0.62, 0.05, INK, x, BY + 0.3, BZ + k, r2)); box(0.2, 0.09, 0.66, INK, x, BY + 0.62, BZ, r2); const m = new T.MeshStandardMaterial({ color: '#8d877c', emissive: '#ffb320', emissiveIntensity: 0, roughness: 0.4 }); add(new T.SphereGeometry(0.075, 18, 12), m, x, BY + 0.71, BZ + 0.2, r2); return { x, m }; });
    ['ORDER', 'PACK', 'SHIP'].forEach((s, i) => { const tx = texture(256, 88, (c, w, h) => { c.fillStyle = '#e2492f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fffdf8'; c.font = '800 70px "Barlow Condensed", Impact, sans-serif'; c.textAlign = 'center'; c.fillText(s, w / 2, 68, w - 24); }); add(new T.PlaneGeometry(0.58, 0.2), new T.MeshStandardMaterial({ map: tx, roughness: 0.8 }), -1.1 + i * 1.1, BY + 0.01, BZ + 0.33, r2, false); });
    const parcels = [0, 1, 2, 3].map((i) => {
      const g = new T.Group(); r2.add(g); const slipM = box(0.24, 0.015, 0.3, '#fffaf0', 0, 0.01, 0, g), pack = new T.Group(); g.add(pack);
      box(0.34, 0.27, 0.32, '#c98a45', 0, 0.135, 0, pack); box(0.345, 0.275, 0.06, '#e9cfa0', 0, 0.136, 0, pack);
      const tag = new T.Group(); pack.add(tag); box(0.2, 0.14, 0.01, '#fffdf8', 0.02, 0.15, 0.166, tag); box(0.13, 0.03, 0.012, INK, 0.02, 0.12, 0.167, tag); box(0.16, 0.01, 0.14, '#fffdf8', 0.04, 0.277, 0.05, tag);
      return { g, slipM, pack, tag, o: i / 4, jam: -1.5 + i * 0.13 };
    });
    // order board: every step ticked, and the one return waits for a person
    const ordTex = texture(640, 460, (c, w, h) => { c.fillStyle = '#1b1916'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2b84f'; c.font = '800 78px "Barlow Condensed", Impact, sans-serif'; c.fillText('ORDERS', 26, 82); c.font = '600 34px "Barlow Condensed", Arial Narrow, sans-serif'; c.fillStyle = '#f3ecdf'; ['Paid', 'Packed', 'Sent'].forEach((s, i) => { c.textAlign = 'center'; c.fillText(s, 300 + i * 130, 82); }); c.textAlign = 'left'; ['No. 214', 'No. 215', 'No. 216', 'Return'].forEach((s, i) => { c.fillStyle = '#3a352d'; c.fillRect(20, 108 + i * 86, w - 40, 74); c.fillStyle = i > 2 ? '#ff8a70' : '#f3ecdf'; c.font = '600 44px "Barlow Condensed", Arial Narrow, sans-serif'; c.fillText(s, 40, 160 + i * 86); }); });
    const OW = 1.22, OH = 0.877, ox = 0.12, oy = 1.95; box(OW + 0.05, OH + 0.05, 0.04, INK, ox, oy, -1.62, r2); add(new T.PlaneGeometry(OW, OH), new T.MeshStandardMaterial({ map: ordTex, roughness: 0.9 }), ox, oy, -1.595, r2, false);
    const at = (u, w) => [ox - OW / 2 + (u / 640) * OW, oy + OH / 2 - (w / 460) * OH];
    const ticks = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const [x, y] = at(300 + c * 130, 145 + r * 86), d = cyl(0.05, 0.05, 0.03, c === 2 ? GOLD : TEAL, x, y, -1.57, r2, 24); d.rotation.x = Math.PI / 2; ticks.push(d); }
    const okTex = texture(320, 74, (c, w, h) => { c.fillStyle = '#e2b84f'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1916'; c.font = '800 58px "Barlow Condensed", Impact, sans-serif'; c.textAlign = 'center'; c.fillText('NEEDS YOUR OK', w / 2, 57, w - 24); });
    const okMat = new T.MeshStandardMaterial({ map: okTex, emissive: '#fff', emissiveMap: okTex, emissiveIntensity: 0, roughness: 0.8 }), okChip = add(new T.PlaneGeometry(0.66, 0.141), okMat, at(430, 0)[0], at(0, 403)[1], -1.575, r2, false);
    // framed wall clock
    cyl(0.34, 0.34, 0.05, CREAM, -1.1, 2.05, -1.6, r2, 40).rotation.x = Math.PI / 2;
    const handM = new T.Group(), handH = new T.Group(); [handM, handH].forEach((g) => { g.position.set(-1.1, 2.05, -1.56); r2.add(g); });
    box(0.02, 0.26, 0.01, INK, 0, 0.13, 0, handM); box(0.03, 0.17, 0.01, RED, 0, 0.08, 0.005, handH);

    // ---------- room 3: content studio ----------
    const r3 = new T.Group(); r3.position.set(2, 2.85, 0); world.add(r3);
    // sweep backdrop
    const sweep = new T.Shape(); sweep.moveTo(0, 0); sweep.lineTo(0, 1.9); sweep.lineTo(0.04, 1.9); sweep.lineTo(0.04, 0.55); sweep.quadraticCurveTo(0.06, 0.05, 0.6, 0.04); sweep.lineTo(1.5, 0.04); sweep.lineTo(1.5, 0);
    const sw = add(new T.ExtrudeGeometry(sweep, { depth: 1.7, bevelEnabled: false, curveSegments: 14 }), mat(CREAM, { side: T.DoubleSide }), 1.65, 0.06, -1.45, r3); sw.rotation.y = -Math.PI / 2;
    const table = new T.Group(); table.position.set(0.8, 0.08, -0.55); r3.add(table);
    cyl(0.4, 0.42, 0.34, GOLD, 0, 0.17, 0, table, 44);
    cyl(0.13, 0.15, 0.42, TEAL, 0, 0.56, 0, table, 28, { roughness: 0.25, metalness: 0.1 }); cyl(0.05, 0.12, 0.1, TEAL, 0, 0.82, 0, table); cyl(0.06, 0.06, 0.12, INK, 0, 0.92, 0, table);
    box(0.02, 0.2, 0.18, CREAM, 0.145, 0.55, 0, table);
    // cinema camera on tripod
    const cam = new T.Group(); cam.position.set(-0.55, 0, 0.75); cam.rotation.y = -2.35; r3.add(cam);
    [0, 2.1, 4.2].forEach((a) => { const l = cyl(0.022, 0.03, 1.0, INK, Math.sin(a) * 0.2, 0.48, Math.cos(a) * 0.2, cam, 10); l.rotation.set(-Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4); });
    const rig = new T.Group(); rig.position.y = 1.08; cam.add(rig);
    box(0.24, 0.27, 0.46, INK, 0, 0.06, 0, rig); cyl(0.1, 0.1, 0.26, '#35302a', 0, 0.06, 0.35, rig).rotation.x = Math.PI / 2; cyl(0.13, 0.11, 0.09, INK, 0, 0.06, 0.52, rig).rotation.x = Math.PI / 2;
    const lens = cyl(0.095, 0.095, 0.02, new T.MeshStandardMaterial({ color: '#33586b', roughness: 0.1, metalness: 0.5 }), 0, 0.06, 0.565, rig); lens.rotation.x = Math.PI / 2;
    box(0.04, 0.05, 0.36, INK, 0, 0.27, 0, rig); box(0.16, 0.18, 0.2, '#35302a', 0, 0.06, -0.32, rig); box(0.02, 0.15, 0.24, '#35302a', -0.2, 0.18, 0.02, rig);
    const tally = ball(0.028, new T.MeshStandardMaterial({ color: RED, emissive: RED, emissiveIntensity: 0 }), 0.09, 0.23, 0.22, rig);
    person(1.15, 2.85, 1.15, '#3b3631', '#d9a47c', '#1b1916', 2.1);
    // softbox
    const soft = new T.Group(); soft.position.set(-1.35, 0, -0.75); soft.rotation.y = 0.95; r3.add(soft);
    cyl(0.02, 0.02, 1.75, INK, 0, 0.88, 0, soft, 8);
    const softMat = new T.MeshStandardMaterial({ color: '#fffaf0', emissive: '#fff0cf', emissiveIntensity: 0 });
    box(0.78, 0.78, 0.18, [mat(INK), mat(INK), mat(INK), mat(INK), softMat, mat(INK)], 0, 1.82, 0.05, soft).rotation.x = 0.22;
    // three finished vertical videos
    const clips = ['#c96f4a', '#1f6f6b', '#e2b84f'].map((c, i) => {
      const g = new T.Group(); r3.add(g);
      round(0.44, 0.78, 0.05, 0.03, INK, 0, 0, 0, g);
      const tex = texture(180, 320, (k, w, h) => {
        k.fillStyle = c; k.fillRect(0, 0, w, h); k.fillStyle = 'rgba(255,255,255,.9)';
        if (i === 0) { k.beginPath(); k.moveTo(20, 200); k.lineTo(90, 130); k.lineTo(160, 200); k.fill(); k.fillRect(40, 200, 100, 70); k.fillStyle = c; k.fillRect(78, 225, 26, 45); }
        if (i === 1) { k.beginPath(); k.arc(90, 125, 36, 0, 7); k.fill(); k.beginPath(); k.ellipse(90, 250, 62, 72, 0, Math.PI, 0); k.fill(); }
        if (i === 2) { k.fillStyle = '#1b1916'; k.fillRect(66, 110, 48, 130); k.fillRect(78, 84, 24, 30); k.fillStyle = '#fff'; k.fillRect(66, 150, 48, 46); }
        k.fillStyle = 'rgba(0,0,0,.45)'; k.fillRect(0, 288, w, 32); k.fillStyle = '#fff'; k.fillRect(12, 300, 110, 7);
      });
      add(new T.PlaneGeometry(0.39, 0.7), new T.MeshBasicMaterial({ map: tex }), 0, 0, 0.05, g, false);
      return g;
    });

    // ---------- room 4: lead room, city table ----------
    const r4 = new T.Group(); r4.position.set(2, 5.65, 0); world.add(r4);
    box(2.7, 0.1, 1.75, INK, 0.05, 0.62, 0.15, r4); box(2.6, 0.03, 1.65, '#d9ccb2', 0.05, 0.685, 0.15, r4);
    [[-1.15, -0.6], [1.25, -0.6], [-1.15, 0.9], [1.25, 0.9]].forEach(([x, z]) => box(0.09, 0.62, 0.09, INK, x, 0.31, z, r4));
    const blocks = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) {
      if (i === 4 || j === 2) continue;
      const h = 0.07 + rnd() * 0.22, x = -1.1 + i * 0.29, z = -0.5 + j * 0.325;
      box(0.2, h, 0.21, ['#fbf5e8', '#efe2c8', '#e6d3b0'][Math.floor(rnd() * 3)], x, 0.7 + h / 2, z, r4); blocks.push([x, h, z]);
    }
    box(0.05, 0.006, 1.6, '#fff', 0.06, 0.703, 0.15, r4); box(2.55, 0.006, 0.05, '#fff', 0.05, 0.703, 0.15, r4);
    const pins = [2, 5, 9, 12, 15, 18, 21, 24, 27, 30].map((k, i) => {
      const [x, h, z] = blocks[k % blocks.length], g = new T.Group(); g.position.set(x, 0.7 + h, z); r4.add(g);
      const m = i ? mat(i % 3 ? GOLD : TEAL, { roughness: 0.4 }) : mat(RED, { roughness: 0.4 });
      const cone = cyl(0.075, 0.004, 0.2, m, 0, 0.1, 0, g, 18); cone.castShadow = false; ball(0.085, m, 0, 0.24, 0, g); ball(0.035, '#fff', 0, 0.26, 0.065, g);
      return { g, y: 0.7 + h, d: i / 10, first: i === 0 };
    });
    person(3.55, 5.65, -0.95, CLAY, '#8a5534', '#1b1916', -0.35);
    box(1.5, 0.9, 0.05, INK, -0.75, 1.75, -1.6, r4);
    const listTex = texture(384, 230, (c, w, h) => { c.fillStyle = '#fbf5e8'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = ['#e2b84f', '#1f6f6b', '#c96f4a'][i % 3]; c.beginPath(); c.arc(30, 28 + i * 35, 10, 0, 7); c.fill(); c.fillStyle = '#4a4338'; c.fillRect(54, 23 + i * 35, 110 + ((i * 47) % 90), 10); c.fillStyle = '#e2b84f'; c.fillRect(320, 20 + i * 35, 42, 16); } });
    const listMat = new T.MeshStandardMaterial({ map: listTex, emissive: '#fff', emissiveMap: listTex, emissiveIntensity: 0 });
    add(new T.PlaneGeometry(1.42, 0.82), listMat, -0.75, 1.75, -1.565, r4, false);

    // ---------- cafe: get found, get reviewed ----------
    const r5 = new T.Group(); r5.position.set(2, 0.05, 0); world.add(r5);
    const menuTex = texture(512, 260, (c, w, h) => { c.fillStyle = '#1b1916'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3ecdf'; c.font = '800 52px "Barlow Condensed", Impact, sans-serif'; c.fillText('COFFEE', 28, 62); c.font = '600 30px "Barlow Condensed", Arial Narrow, sans-serif'; ['Espresso', 'Flat white', 'Cold brew', 'Pastries'].forEach((s, i) => { c.fillStyle = '#f3ecdf'; c.fillText(s, 28, 112 + i * 40); c.fillStyle = '#e2b84f'; c.fillRect(300, 104 + i * 40, 90 + ((i * 37) % 60), 6); }); });
    box(1.7, 0.88, 0.05, INK, -0.75, 1.8, -1.62, r5); add(new T.PlaneGeometry(1.6, 0.8), new T.MeshStandardMaterial({ map: menuTex, roughness: 0.9 }), -0.75, 1.8, -1.59, r5, false);
    box(2.1, 0.86, 0.55, '#7a4a2a', -0.7, 0.43, -0.3, r5); box(2.2, 0.07, 0.66, CREAM, -0.7, 0.89, -0.3, r5); box(2.1, 0.1, 0.02, GOLD, -0.7, 0.72, -0.015, r5);
    const steel = new T.MeshStandardMaterial({ color: '#c9c6be', roughness: 0.25, metalness: 0.7 });
    box(0.56, 0.4, 0.36, RED, -1.32, 1.16, -0.3, r5, { roughness: 0.35 }); box(0.6, 0.05, 0.4, steel, -1.32, 1.38, -0.3, r5); box(0.5, 0.03, 0.2, steel, -1.32, 0.95, -0.02, r5);
    [-0.13, 0.13].forEach((k) => { cyl(0.045, 0.045, 0.07, steel, -1.32 + k, 1.1, -0.08, r5, 16); cyl(0.05, 0.038, 0.09, CREAM, -1.32 + k, 1.01, -0.03, r5, 16); cyl(0.05, 0.04, 0.1, CREAM, -1.32 + k, 1.46, -0.3, r5, 16); });
    const glass = new T.MeshStandardMaterial({ color: '#dff1ef', transparent: true, opacity: 0.28, roughness: 0.05 });
    box(0.72, 0.36, 0.42, glass, -0.1, 1.1, -0.3, r5).castShadow = false; box(0.74, 0.03, 0.44, INK, -0.1, 1.29, -0.3, r5);
    for (let i = 0; i < 6; i++) { const p = ball(0.075, i % 2 ? '#c98a45' : '#e0b072', -0.34 + (i % 3) * 0.24, 0.98, -0.4 + Math.floor(i / 3) * 0.2, r5); p.scale.set(1.2, 0.7, 0.9); }
    const barista = person(1.35, 0.05, -0.98, CREAM, '#8a5534', '#2a1a12', 0.15); box(0.3, 0.42, 0.03, TEAL, 0, 0.2, 0.2, barista.up);
    cyl(0.44, 0.44, 0.05, CREAM, 1.05, 0.72, 0.6, r5, 40); cyl(0.035, 0.035, 0.7, INK, 1.05, 0.36, 0.6, r5, 12); cyl(0.24, 0.26, 0.04, INK, 1.05, 0.03, 0.6, r5, 30);
    // the table card carries a real, scannable code for the Clarity site
    const QR = '1fc5847f|104c5541|174f235d|1754b95d|1752d35d|104d0041|1fd5557f|a6700|18efba18|1fb6efb6|16f875b0|8364548|1fcd3261|1d3e7273|1650207c|e8d43d5|377c90c|17b27677|1d736739|113425e0|17dcedf7|16ef18|1fd8fb5c|105b7513|174f13fb|17462c8f|174c76fe|105462ad|1fd0cad4'.split('|');
    const qrTex = texture(592, 740, (c, w, h) => { c.fillStyle = '#fffdf8'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1916'; QR.forEach((r, y) => { const bits = parseInt(r, 16).toString(2).padStart(29, '0'); for (let x = 0; x < 29; x++) if (bits[x] === '1') c.fillRect(64 + x * 16, 64 + y * 16, 16, 16); }); c.fillStyle = '#e2492f'; c.fillRect(0, 600, w, 140); c.fillStyle = '#fffdf8'; c.font = '800 92px "Barlow Condensed", Impact, sans-serif'; c.textAlign = 'center'; c.fillText('SCAN ME', w / 2, 704, w - 60); });
    const card = new T.Group(); card.position.set(0.92, 1.17, 0.66); card.rotation.set(-0.08, -0.16, 0); r5.add(card);
    box(0.68, 0.84, 0.03, INK, 0, 0, -0.02, card); add(new T.PlaneGeometry(0.64, 0.8), new T.MeshBasicMaterial({ map: qrTex, toneMapped: false }), 0, 0, 0.002, card, false); box(0.36, 0.04, 0.2, INK, 0, -0.42, -0.02, card);
    const guest = person(3.62, 0.05, 0.05, GOLD, '#e3b18c', '#6b3d20', -0.75); guest.arms[0].rotation.x = guest.arms[1].rotation.x = -1.25; box(0.12, 0.2, 0.02, INK, 0, 0.42, 0.42, guest.up).rotation.x = -0.4;
    const starShape = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.062 : 0.14; starShape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    const starGeo = new T.ExtrudeGeometry(starShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
    const stars = [0, 1, 2, 3, 4].map((i) => add(starGeo, new T.MeshStandardMaterial({ color: '#8d877c', emissive: '#ffb320', emissiveIntensity: 0, roughness: 0.45 }), 0.3 + i * 0.29, 1.95, 0.35, r5));

    // ---------- strategy and marketing: one look, a full calendar, posts going out ----------
    const r6 = new T.Group(); r6.position.set(-2, 5.65, 0); world.add(r6);
    box(2.7, 1.5, 0.05, CREAM, 0.1, 1.62, -1.62, r6);
    const pop = [], mark = (r, p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); const d = cyl(r, r, 0.02, RED, 0, 0, 0, g, 40); d.rotation.x = Math.PI / 2; box(r * 0.8, r * 0.7, 0.02, CREAM, -r * 0.1, -r * 0.05, 0.012, g); const h = add(new T.TorusGeometry(r * 0.2, r * 0.07, 8, 20), mat(CREAM), r * 0.38, 0, 0.012, g); h.castShadow = false; pop.push(g); return g; };
    mark(0.3, r6, -0.83, 1.93, -1.57);
    const typeTex = texture(300, 260, (c, w, h) => { c.fillStyle = '#f3ecdf'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1916'; c.font = '800 210px "Barlow Condensed", Impact, sans-serif'; c.fillText('Aa', 20, 170, 260); c.fillRect(20, 206, 240, 9); c.fillRect(20, 232, 160, 9); });
    const type = add(new T.PlaneGeometry(0.58, 0.5), new T.MeshStandardMaterial({ map: typeTex, roughness: 0.9 }), -0.14, 1.95, -1.585, r6, false); pop.push(type);
    [RED, INK, GOLD, TEAL].forEach((c, i) => { const g = new T.Group(); g.position.set(-1.0 + i * 0.33, 1.42, -1.56); r6.add(g); box(0.29, 0.22, 0.04, c, 0, 0, 0, g); pop.push(g); });
    // posting calendar: each day fills with a finished post
    const planTex = texture(520, 460, (c, w, h) => { c.fillStyle = '#1b1916'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2b84f'; c.font = '800 66px "Barlow Condensed", Impact, sans-serif'; c.fillText('THIS WEEK', 24, 70); c.font = '600 32px "Barlow Condensed", Arial Narrow, sans-serif'; ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach((d, i) => { c.fillStyle = '#f3ecdf'; c.fillText(d, 28 + i * 98, 118); c.fillStyle = '#3a352d'; c.fillRect(24 + i * 98, 134, 84, 140); c.fillRect(24 + i * 98, 290, 84, 140); }); });
    const PW = 1.15, PH = 1.017, px = 0.86, py = 1.68; box(PW + 0.05, PH + 0.05, 0.04, INK, px, py, -1.59, r6); add(new T.PlaneGeometry(PW, PH), new T.MeshStandardMaterial({ map: planTex, roughness: 0.9 }), px, py, -1.565, r6, false);
    const planned = [[0, 0, RED], [1, 0, TEAL], [2, 0, GOLD], [3, 0, CLAY], [4, 0, RED], [0, 1, GOLD], [2, 1, TEAL], [4, 1, CLAY]].map(([d, r, c]) => { const g = new T.Group(); g.position.set(px - PW / 2 + ((66 + d * 98) / 520) * PW, py + PH / 2 - ((204 + r * 156) / 460) * PH, -1.55); r6.add(g); box(0.165, 0.28, 0.025, CREAM, 0, 0, 0, g); box(0.135, 0.15, 0.03, c, 0, 0.045, 0, g); box(0.1, 0.018, 0.03, INK, -0.015, -0.065, 0, g); return g; });
    box(2.7, 0.07, 0.8, '#8b5a33', 0.25, 0.78, 0.35, r6); [[-0.98, 0.04], [1.48, 0.04], [-0.98, 0.66], [1.48, 0.66]].forEach(([x, z]) => box(0.07, 0.76, 0.07, INK, x, 0.38, z, r6));
    const goods = [];
    const good = (o, from, to) => { o.material = new T.MeshStandardMaterial({ roughness: 0.75 }); goods.push({ m: o.material, a: new T.Color(from), b: new T.Color(to), d: goods.length * 0.07 }); return o; };
    good(cyl(0.15, 0.11, 0.38, CREAM, -0.72, 1.01, 0.4, r6), '#7fb3d9', CREAM); good(cyl(0.16, 0.16, 0.05, INK, -0.72, 1.22, 0.4, r6), '#b46fc0', INK); mark(0.075, r6, -0.72, 1.0, 0.545);
    good(box(0.42, 0.56, 0.24, CREAM, -0.2, 1.1, 0.3, r6), '#9ccf6a', RED); good(box(0.42, 0.06, 0.25, INK, -0.2, 1.4, 0.3, r6), '#f0d24a', INK); const bagMark = mark(0.12, r6, -0.2, 1.1, 0.435); bagMark.children[0].material = mat(CREAM); bagMark.children[1].material = bagMark.children[2].material = mat(RED);
    good(box(0.42, 0.18, 0.42, CREAM, 0.32, 0.91, 0.4, r6), '#e58fb0', CREAM); good(box(0.44, 0.05, 0.44, RED, 0.32, 1.02, 0.4, r6), '#5a78c9', RED);
    good(cyl(0.13, 0.13, 0.24, RED, 0.83, 0.94, 0.5, r6), '#d9a23b', TEAL); const mh = good(add(new T.TorusGeometry(0.075, 0.022, 10, 24), mat(RED), 0.7, 0.94, 0.5, r6), '#d9a23b', TEAL); mark(0.07, r6, 0.83, 0.95, 0.632); mh.castShadow = true;
// laptop: the outdated site gives way to the new one
    const lap = new T.Group(); lap.position.set(1.36, 0.82, 0.38); lap.rotation.y = -0.22; r6.add(lap);
    box(0.78, 0.03, 0.5, INK, 0, 0.015, 0.1, lap); box(0.66, 0.006, 0.24, '#4a443a', 0, 0.033, 0.06, lap);
    const lid = new T.Group(); lid.position.set(0, 0.03, -0.15); lid.rotation.x = -0.2; lap.add(lid); box(0.78, 0.52, 0.025, INK, 0, 0.26, 0, lid);
    const oldSite = texture(480, 310, (c, w, h) => { c.fillStyle = '#c8d4e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#3344aa'; c.fillRect(0, 0, w, 46); c.fillStyle = '#d23fb0'; c.fillRect(20, 66, 210, 26); c.fillStyle = '#5a6172'; for (let k = 0; k < 9; k++) c.fillRect(20, 112 + k * 20, 200 + ((k * 53) % 90), 7); c.fillStyle = '#f0d24a'; c.fillRect(340, 80, 118, 90); c.fillStyle = '#9ccf6a'; c.fillRect(340, 190, 118, 90); });
    const newSite = texture(480, 310, (c, w, h) => { c.fillStyle = '#f3ecdf'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2492f'; c.fillRect(255, 0, 225, h); c.fillStyle = '#f3ecdf'; c.beginPath(); c.arc(368, 165, 74, 0, 7); c.fill(); c.fillStyle = '#e2492f'; c.fillRect(326, 132, 66, 62); c.lineWidth = 12; c.strokeStyle = '#e2492f'; c.beginPath(); c.arc(394, 162, 18, 0, 7); c.stroke(); c.fillStyle = '#1b1916'; c.font = '800 66px "Barlow Condensed", Impact, sans-serif'; c.fillText('FRESH', 24, 112); c.fillText('DAILY', 24, 174); c.fillRect(24, 196, 180, 7); c.fillRect(24, 212, 140, 7); c.fillStyle = '#1f6f6b'; c.fillRect(24, 242, 124, 40); });
    const scr = [oldSite, newSite].map((map, k) => add(new T.PlaneGeometry(0.72, 0.465), new T.MeshBasicMaterial({ map, transparent: true, opacity: k ? 0 : 1 }), 0, 0.265, 0.015 + k * 0.003, lid, false));
    // finished posts leave the laptop and head out to the feeds
    const heart = new T.Shape(); heart.moveTo(0, -0.05); heart.bezierCurveTo(-0.1, 0.02, -0.055, 0.085, 0, 0.035); heart.bezierCurveTo(0.055, 0.085, 0.1, 0.02, 0, -0.05);
    const heartGeo = new T.ExtrudeGeometry(heart, { depth: 0.015, bevelEnabled: false });
    const flight = new T.CatmullRomCurve3([V3(1.36, 1.2, 0.35), V3(1.42, 1.65, 0.75), V3(1.15, 2.05, 1.05), V3(0.55, 2.3, 1.3), V3(-0.2, 2.42, 1.5)]);
    const posts = [RED, TEAL, GOLD, CLAY].map((c, i) => { const g = new T.Group(); r6.add(g); round(0.27, 0.35, 0.03, 0.02, '#fffdf8', 0, 0, 0, g); box(0.23, 0.19, 0.012, c, 0, 0.045, 0.03, g); const m = mark(0.05, g, 0, 0.045, 0.045); pop.pop(); m.children[0].material = mat(CREAM); m.children[1].material = m.children[2].material = mat(c); add(heartGeo, mat(RED), -0.075, -0.115, 0.03, g, false); box(0.1, 0.014, 0.01, '#8d877c', 0.045, -0.11, 0.032, g); g.userData.o = i / 4; g.traverse((o) => { o.receiveShadow = false; }); return g; });
    // cafe loyalty sign: each visit adds a stamp, a full card earns the reward
    const club = new T.Group(); club.position.set(-0.86, 0.02, 0.98); club.rotation.set(-0.1, 0.1, 0); r5.add(club);
    const clubTex = texture(470, 520, (c, w, h) => { c.fillStyle = '#1b1916'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#e2b84f'; c.font = '800 92px "Barlow Condensed", Impact, sans-serif'; c.fillText('COFFEE CLUB', w / 2, 96, w - 40); c.strokeStyle = '#8d877c'; c.lineWidth = 5; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(70 + (i % 4) * 110, 176 + Math.floor(i / 4) * 112, 43, 0, 7); c.stroke(); } c.fillStyle = '#e2492f'; c.fillRect(0, 362, w, 158); c.fillStyle = '#fffdf8'; c.font = '800 66px "Barlow Condensed", Impact, sans-serif'; c.fillText('SCAN TO JOIN', w / 2, 430, w - 40); c.fillText('8 VISITS, 1 FREE', w / 2, 498, w - 40); });
    box(1.04, 1.14, 0.04, INK, 0, 0.57, 0, club); add(new T.PlaneGeometry(0.96, 1.062), new T.MeshStandardMaterial({ map: clubTex, roughness: 0.85 }), 0, 0.57, 0.022, club, false); const prop = box(0.98, 1.1, 0.03, '#35302a', 0, 0.54, -0.2, club); prop.rotation.x = 0.34;
    const stamps = Array.from({ length: 8 }, (_, i) => { const g = mark(0.088, club, -0.48 + ((70 + (i % 4) * 110) / 470) * 0.96, 1.101 - ((176 + Math.floor(i / 4) * 112) / 520) * 1.062, 0.035); pop.pop(); return g; });
    const prize = new T.Group(); prize.position.set(0.9, 0.5, 0.14); club.add(prize); round(0.74, 0.3, 0.05, 0.02, GOLD, 0, 0, 0, prize);
    const prizeTex = texture(420, 160, (c, w, h) => { c.fillStyle = '#e2b84f'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1916'; c.font = '800 104px "Barlow Condensed", Impact, sans-serif'; c.textAlign = 'center'; c.fillText('FREE COFFEE', w / 2, 116, w - 30); }); add(new T.PlaneGeometry(0.68, 0.259), new T.MeshBasicMaterial({ map: prizeTex }), 0, 0, 0.036, prize, false);
    person(-3.45, 5.65, -0.3, INK, '#d9a47c', '#a23b22', 0.55); plant(1.65, -1.15, r6, 1.15);

    // ---------- street ----------
    const street = new T.Group(); world.add(street);
    const tree = (x, z, s) => { const g = new T.Group(); g.position.set(x, -0.15, z); g.scale.setScalar(s); street.add(g); cyl(0.07, 0.1, 1.0, '#6b4528', 0, 0.5, 0, g, 12); ball(0.52, '#4d8453', 0, 1.35, 0, g); ball(0.38, '#65a063', 0.3, 1.6, 0.12, g); ball(0.34, '#3f7146', -0.3, 1.55, -0.08, g); };
    tree(5.5, 0.6, 1.4); tree(5.2, -1.6, 1.0);
    const van = new T.Group(); van.position.set(-1.6, -0.2, 4.5); street.add(van);
    box(1.75, 0.8, 0.85, CREAM, 0, 0.62, 0, van); box(0.55, 0.5, 0.83, CREAM, 1.1, 0.47, 0, van); box(0.3, 0.32, 0.7, '#4a6b74', 0.98, 0.82, 0, van, { roughness: 0.2 }).rotation.z = 0.45;
    box(1.76, 0.14, 0.87, RED, 0, 0.45, 0, van); [[-0.55, 0.42], [0.85, 0.42], [-0.55, -0.42], [0.85, -0.42]].forEach(([x, z]) => { const w = cyl(0.2, 0.2, 0.12, INK, x, 0.2, z, van, 24); w.rotation.x = Math.PI / 2; });
    const lampMat = new T.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffd98f', emissiveIntensity: 0 });
    [[4.7, 3.2]].forEach(([x, z]) => { cyl(0.035, 0.05, 2.2, INK, x, 0.98, z, street, 12); add(new T.SphereGeometry(0.17, 20, 14), lampMat, x, 2.2, z, street, false); });

    // ---------- the wire: one line of light through every room ----------
    const V = (x, y, z) => new T.Vector3(x, y, z);
    const wire = new T.CatmullRomCurve3([V(-5.2, 0.1, 2.2), V(-3.8, 0.45, 1.95), V(-2.2, 0.4, 1.8), V(-0.5, 0.45, 1.85), V(1.2, 0.35, 1.9), V(3.0, 0.45, 1.9), V(4.25, 1.3, 1.95), V(4.25, 2.7, 1.95), V(3.2, 3.2, 1.85), V(1.6, 3.1, 1.85), V(-0.2, 3.02, 1.88), V(-2.0, 2.93, 1.85), V(-3.6, 3.0, 1.85), V(-4.25, 4.5, 1.95), V(-4.1, 5.7, 1.95), V(-2.6, 6.0, 1.85), V(-0.4, 5.95, 1.88), V(1.6, 5.95, 1.85), V(3.4, 6.2, 1.85), V(4.2, 7.3, 1.95), V(3.6, 8.5, 1.95), V(2.4, 9.1, 1.4)]);
    const wireGeo = new T.TubeGeometry(wire, 420, 0.022, 8); const wireCount = wireGeo.index.count;
    const wireMat = new T.MeshStandardMaterial({ color: '#fff4d2', emissive: '#ffc94a', emissiveIntensity: 1.7, roughness: 0.4 });
    const wireMesh = add(wireGeo, wireMat, 0, 0, 0, world, false);
    const pulses = Array.from({ length: 12 }, (_, i) => { const p = add(new T.SphereGeometry(0.06, 14, 10), new T.MeshBasicMaterial({ color: '#fffdf4' }), 0, 0, 0, world, false); p.userData.o = i / 12; return p; });

    // ---------- shots ----------
    // every room is framed the same way, so moving between them is one smooth crane move
    const room = (i) => { const [x, y] = cells[i]; return { p: V(x - 0.7, y + 2.25, 8.1), t: V(x, y + 1.2, 0) }; };
    const shots = [{ p: V(11.5, 9.2, 28), t: V(0.1, 4.2, 0) }, ...cells.map((_, i) => room(i)), { p: V(8, 11, 29), t: V(0, 4.2, 0) }];
    const LAST = shots.length - 1;
    let on = false, power = 0, target = 0, shot = 0, width = 0, height = 0, running = false, last = 0, raf = 0, clock = 0, belt = 0;
    const pos = shots[0].p.clone(), look = shots[0].t.clone(), wantP = V(0, 0, 0), wantL = V(0, 0, 0), mouse = { x: 0, y: 0 }, drift = { x: 0, y: 0 };
    addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; } }, { passive: true });

    const size = () => {
      width = canvas.clientWidth; height = canvas.clientHeight; if (!width || !height) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, width < 700 ? 1.5 : 1.75));
      renderer.setSize(width, height, false); camera.aspect = width / height;
    };
    // how much of the whole building is in view: 1 on the opening and closing shots, 0 inside a room
    const wideAt = (s) => 1 - clamp(Math.min(s, LAST - s));
    let move = null, wide = 1;
    const frame = () => {
      const narrow = width < 860, hero = wide;
      // narrow screens put the picture in the upper part; wide screens put it to the right of the words
      const fx = narrow ? 0 : lerp(-0.21, -0.215, hero), fy = narrow ? lerp(0.2, 0.2, hero) : 0.02;
      camera.setViewOffset(width, height, fx * width, fy * height, width, height);
      const portrait = clamp((1.35 - camera.aspect) / 0.9);
      camera.fov = lerp(narrow ? 34 : 30, narrow ? 34 : 31, hero) + portrait * lerp(13, 15, hero); camera.updateProjectionMatrix();
    };
    const gold = new T.Color('#ffc53d'), dummy = new T.Object3D(), v = V(0, 0, 0);
    const anchors = [V(-2.6, 1.8, 0.6), V(-1.9, 4.5, 0.6), V(2.5, 1.75, 0.6), V(2.8, 4.75, 0.4), V(-2.2, 7.55, 0.4), V(2.3, 7.3, 0.6)];

    const draw = (dt) => {
      clock += dt;
      power = calm ? target : power + (target - power) * (1 - Math.exp(-dt * 2.1));
      const P = clamp(power), t = clock;
      // light
      hemi.intensity = lerp(0.28, 1.35, P); hemi.color.set('#8fa3c4').lerp(new T.Color('#fff3da'), P);
      sun.intensity = lerp(0.35, 2.6, P); sun.color.set('#93a9d6').lerp(new T.Color('#fff0cf'), P);
      rooms.forEach((l, i) => { const k = clamp(P * 2 - i * 0.17); l.intensity = lerp(i === 1 ? 2.2 : 0.35, 8.5, ease(k)); });
      signMat.emissiveIntensity = lerp(0.02, 0.9, ease(clamp(P * 2 - 0.9))); softMat.emissiveIntensity = lerp(0, 1.5, P); lampMat.emissiveIntensity = lerp(2.4, 0.3, P);
      billMat.emissiveIntensity = lerp(0.12, 0.7, P); listMat.emissiveIntensity = lerp(0, 0.45, P);
      // wire
      wireGeo.setDrawRange(0, Math.floor((wireCount * ease(P)) / 3) * 3); wireMesh.visible = P > 0.02;
      pulses.forEach((p) => { const u = (p.userData.o + t * 0.045) % 1; p.visible = u < ease(P) && P > 0.3; if (p.visible) { wire.getPointAt(u, p.position); p.scale.setScalar(0.8 + Math.sin(t * 5 + p.userData.o * 20) * 0.25); } });
      // room 1
      const shake = 1 - P; handset.rotation.z = Math.sin(t * 42) * 0.09 * shake * (Math.sin(t * 2.2) > -0.2 ? 1 : 0); handset.position.y = 0.17 + Math.abs(handset.rotation.z) * 0.4 + P * 0.0;
      rings.forEach((r, i) => { const u = (t * 0.7 + i / 3) % 1; r.scale.setScalar(0.5 + u * 1.7); r.material.opacity = (1 - u) * lerp(0.95, 0, clamp(P * 1.6)); r.visible = r.material.opacity > 0.01; });
      slots.forEach((s) => { const k = s.early ? 1 : ease(clamp(P * 2.2 - 0.7 - s.d * 0.7)); s.b.scale.setScalar(Math.max(0.001, k)); });
      receptionist.arms[0].rotation.x = lerp(-0.4, -1.1, P) + Math.sin(t * 3) * 0.08; receptionist.arms[1].rotation.x = lerp(-2.6, -1.0, P);
      // room 2
      for (let i = 0; i < N; i++) {
        const s = paper[i], k = ease(clamp(P * 1.75 - s.d)), arc = Math.sin(k * Math.PI) * 0.9, fl = s.f ? (1 - k) * Math.sin(t * 1.1 + i) * 0.08 : 0;
        dummy.position.set(lerp(s.a[0], s.b[0], k), lerp(s.a[1], s.b[1], k) + arc + fl, lerp(s.a[2], s.b[2], k));
        dummy.rotation.set(lerp(s.ar[0] + fl * 3, 0, k), lerp(s.ar[1], s.br[1], k), lerp(s.ar[2], 0, k)); dummy.updateMatrix(); sheets.setMatrixAt(i, dummy.matrix);
      }
      sheets.instanceMatrix.needsUpdate = true;
      const run = ease(clamp(P * 2 - 0.8));
      cleats.forEach((c, i) => { c.position.x = -1.72 + ((i / 14 + (calm ? 0 : belt)) % 1) * 3.44; });
      belt += dt * 0.075 * run; gates.forEach((q) => { q.near = 0; });
      parcels.forEach((q) => { const u = (q.o + 0.1 + (calm ? 0 : belt)) % 1, x = lerp(q.jam, -1.62 + u * 3.24, run), end = lerp(1, Math.min(1, u * 14, (1 - u) * 14), run); q.g.position.set(x, BY + 0.035 + (1 - run) * q.o * 0.12, BZ); q.g.scale.setScalar(Math.max(0.001, end)); q.g.rotation.y = (1 - run) * (q.o - 0.4) * 1.4; const k = ease(clamp((x + 0.06) / 0.14)); q.pack.scale.setScalar(Math.max(0.001, k)); q.slipM.visible = k < 0.9; q.tag.visible = x > 1.1; gates.forEach((w) => { w.near = Math.max(w.near, 1 - Math.min(1, Math.abs(x - w.x) / 0.3)); }); });
      gates.forEach((q) => { q.m.emissiveIntensity = q.near * run * 2.2; q.m.color.set('#8d877c').lerp(gold, q.near * run); });
      ticks.forEach((d, i) => { const k = clamp(P * 2.6 - 1 - i * 0.09); d.scale.setScalar(Math.max(0.001, ease(k) * (1 + Math.sin(k * Math.PI) * 0.4))); });
      okChip.scale.setScalar(Math.max(0.001, ease(clamp(P * 3 - 1.9)))); okMat.emissiveIntensity = calm ? 0.3 : 0.25 + Math.sin(t * 3) * 0.2;
      handM.rotation.z = -t * lerp(2.6, 0.25, P); handH.rotation.z = -t * lerp(0.22, 0.02, P) - 1;
      // room 3
      table.rotation.y = t * 0.7 * P; rig.rotation.x = 0.08 + Math.sin(t * 0.7) * 0.03; tally.material.emissiveIntensity = P * (Math.sin(t * 4) > 0 ? 2.4 : 0.5);
      clips.forEach((g, i) => { const k = ease(clamp(P * 2.4 - 1.0 - i * 0.18)); g.scale.setScalar(Math.max(0.001, k)); g.position.set(-1.1 + i * 0.56, 1.62 + Math.sin(t * 1.3 + i) * 0.035 + (i === 1 ? 0.12 : 0), 0.95 - Math.abs(i - 1) * 0.08); g.rotation.y = (1 - i) * 0.16; });
      // room 4
      pins.forEach((p) => { const k = p.first ? 1 : clamp(P * 2.2 - 0.75 - p.d * 0.6), b = k < 1 ? 1 - Math.abs(Math.cos(k * 4.7)) * (1 - k) : 1; p.g.visible = k > 0.01; p.g.position.y = p.y + (1 - b) * 1.1; if (k >= 1 && !p.first) p.g.position.y += Math.max(0, Math.sin(t * 1.8 + p.d * 14)) * 0.03; });
      // cafe and brand room
      stars.forEach((s, i) => { const k = ease(clamp(P * 2.6 - 1 - i * 0.2)); s.material.color.set('#8d877c').lerp(gold, k); s.material.emissiveIntensity = k * 0.55; s.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.6); s.rotation.y = k * Math.PI * 2; s.position.y = 1.95 + Math.sin(t * 1.6 + i * 0.7) * 0.025 * k; });
      const lap8 = calm ? 6 : t % 8, open = ease(clamp(P * 2.4 - 1.1)), wipe = 1 - ease(clamp((lap8 - 7.4) / 0.4));
      stamps.forEach((g, i) => { const k = clamp((lap8 - 0.4 - i * 0.5) / 0.3); g.scale.setScalar(Math.max(0.001, ease(k) * (1 + Math.sin(k * Math.PI) * 0.5) * open * wipe)); });
      const won = clamp((lap8 - 4.6) / 0.45); prize.scale.setScalar(Math.max(0.001, ease(won) * (1 + Math.sin(won * Math.PI) * 0.35) * open * wipe)); prize.rotation.z = 0.09 + Math.sin(t * 2.4) * 0.04;
      scr[1].material.opacity = ease(clamp(P * 2.4 - 1.1)); scr[0].material.color.setScalar(lerp(0.45, 1, P));
      planned.forEach((g, i) => { const k = clamp(P * 2.6 - 1.1 - i * 0.12); g.scale.setScalar(Math.max(0.001, ease(k) * (1 + Math.sin(k * Math.PI) * 0.3))); });
      posts.forEach((g) => { const u = calm ? 0.22 + g.userData.o * 0.8 : (g.userData.o + t * 0.085) % 1, k = Math.min(1, u * 6, (1 - u) * 5) * ease(clamp(P * 3 - 2)); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.001, k)); flight.getPointAt(Math.min(1, u), g.position); g.rotation.set(-0.05, -0.1 + Math.sin(t * 1.2 + g.userData.o * 9) * 0.12, Math.sin(t * 1.5 + g.userData.o * 7) * 0.07); });
      goods.forEach((g) => g.m.color.copy(g.a).lerp(g.b, ease(clamp(P * 2.2 - 0.8 - g.d))));
      pop.forEach((g, i) => { const k = clamp(P * 2.4 - 0.9 - i * 0.05); g.scale.setScalar(Math.max(0.001, k < 1 ? ease(k) * (1 + Math.sin(k * Math.PI) * 0.25) : 1)); });
      // life
      fan.rotation.y = t * lerp(0.6, 5, P);
      people.forEach((q) => { q.up.rotation.z = Math.sin(t * 1.4 + q.p) * 0.025; q.head.rotation.y = Math.sin(t * 0.6 + q.p) * 0.4; q.up.position.y = 0.5 + Math.sin(t * 2 + q.p) * 0.008; });
      // camera: blend neighbouring shots, then follow with weight like an operated head
      const i = Math.min(shots.length - 2, Math.floor(shot)), f = ease(clamp(shot - i)), pull = Math.sin(f * Math.PI) * (i > 0 && i < LAST - 1 ? 1.4 : 0);
      wantP.lerpVectors(shots[i].p, shots[i + 1].p, f); wantP.z += pull; wantL.lerpVectors(shots[i].t, shots[i + 1].t, f);
      wide = wideAt(shot);
      if (move) {
        // menu move: one eased line from where the camera is to where it is going, skipping the rooms between
        move.t += dt; const u = clamp(move.t / move.d), k = u * u * u * (u * (u * 6 - 15) + 10);
        pos.lerpVectors(move.p, wantP, k); look.lerpVectors(move.l, wantL, k); wide = lerp(move.w, wide, k);
        if (u >= 1) move = null;
      } else { const follow = calm || dt === 0 ? 1 : 1 - Math.exp(-dt * 9); pos.lerp(wantP, follow); look.lerp(wantL, follow); }
      drift.x += (mouse.x - drift.x) * 0.05; drift.y += (mouse.y - drift.y) * 0.05;
      const sway = calm ? 0 : 1;
      camera.position.set(pos.x + sway * (drift.x * lerp(1.0, 6, wide) + Math.sin(t * 0.22) * lerp(0.12, 1.1, wide)), pos.y - sway * drift.y * lerp(0.5, 2.4, wide) + sway * Math.sin(t * 0.31) * 0.08, pos.z);
      frame(); camera.lookAt(look);
      const st = ease(clamp(wide * 1.6)); street.visible = st > 0.01; street.scale.setScalar(Math.max(0.01, st));
      renderer.render(scene, camera);
      if (stage.onLabels) stage.onLabels(anchors.map((a) => { v.copy(a).project(camera); return [(v.x * 0.5 + 0.5) * width, (-v.y * 0.5 + 0.5) * height]; }), wide, P);
    };
    const loop = (now) => { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); /* the first frame can be stamped before start() */ last = now; draw(dt); };
    const ro = new ResizeObserver(() => { size(); draw(0); }); ro.observe(canvas);

    stage.setOn = (v2, now) => { on = v2; target = on ? 1 : 0; if (now) power = target; if (!running) draw(0); };
    stage.setShot = (s) => { shot = Math.min(LAST - 0.001, Math.max(0, s)); if (!running) draw(0); };
    stage.start = () => { if (running || calm) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); };
    stage.stop = () => { running = false; cancelAnimationFrame(raf); };
    stage.fly = (s, sec) => { if (calm) return stage.setShot(s); stage.start(); move = { t: 0, d: sec, p: pos.clone(), l: look.clone(), w: wide }; shot = Math.min(LAST - 0.001, Math.max(0, s)); };
    stage.eye = () => [pos.x, pos.y, pos.z, look.x, look.y, wide];
    stage.last = LAST;
    stage.settle = (sec) => { for (let k = 0; k < sec * 30; k++) draw(1 / 30); };
    size(); draw(0); stage.ok = true;
  };

  try { boot(); } catch (err) { console.warn('3D stage unavailable, showing the still picture', err); }
  document.documentElement.classList.toggle('no3d', !stage.ok);
}
