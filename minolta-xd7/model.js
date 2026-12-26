// Modèle 3D simplifié du Minolta XD7. Unité : le centimètre.
// +x = côté rembobinage, +y = haut, +z = vers le sujet. Le plan du film est à z = -1.
function buildXD7(T) {
  const D = Math.PI / 180, AX = 0.7, AY = 3.1; // axe optique
  const root = new T.Group(), parts = {}, shell = [], edges = [];

  // --- Matières -------------------------------------------------------------
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const canvas = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    t.redraw = (...a) => { g.clearRect(0, 0, w, h); draw(g, w, h, ...a); t.needsUpdate = true; };
    t.redraw(); return t;
  };
  const grain = canvas(256, 256, (g, w, h) => {
    g.fillStyle = '#777'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) {
      const x = rnd() * w, y = rnd() * h, r = 2 + rnd() * 5, v = 60 + rnd() * 150 | 0;
      g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(x, y, r, r * .7, rnd() * 3, 0, 7); g.fill();
    }
  });
  grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.repeat.set(.55, .55); grain.colorSpace = T.NoColorSpace;
  const diamond = canvas(64, 64, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 4); g.lineTo(60, 32); g.lineTo(32, 60); g.lineTo(4, 32); g.fill();
  });
  diamond.wrapS = diamond.wrapT = T.RepeatWrapping; diamond.repeat.set(64, 4); diamond.colorSpace = T.NoColorSpace;

  const M = (o, inShell = true) => { const m = new T.MeshStandardMaterial(o); if (inShell) shell.push(m); return m; };
  const chrome = M({ color: 0xadafb3, metalness: .8, roughness: .43 });
  const bright = M({ color: 0xe2e3e4, metalness: .95, roughness: .2 });
  const black = M({ color: 0x141518, metalness: .3, roughness: .5 });
  const matte = M({ color: 0x0b0b0d, metalness: .1, roughness: .8 });
  const leather = M({ color: 0x1b1c1f, roughness: .72, bumpMap: grain, bumpScale: 1.6 });
  const rubber = M({ color: 0x141517, roughness: .62, bumpMap: diamond, bumpScale: 3 });
  const white = M({ color: 0xf3f3ee, roughness: .5 });
  const red = M({ color: 0xe02410, roughness: .35 });
  // pièces internes, jamais estompées
  const iBlack = M({ color: 0x1c1d22, metalness: .5, roughness: .45, side: T.DoubleSide }, false);
  const iSteel = M({ color: 0xaab0ba, metalness: .85, roughness: .35, side: T.DoubleSide }, false);
  const iWhite = M({ color: 0xf0efe8, roughness: .5 }, false);
  const mirrorM = M({ color: 0xffffff, metalness: 1, roughness: .06, envMapIntensity: 1.5 }, false);
  const glass = M({ color: 0x9fc4ff, metalness: 0, roughness: .06, transparent: true, opacity: .3, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.6 }, false);
  const gold = M({ color: 0xffb02e, metalness: .3, roughness: .4, emissive: 0xff9000, emissiveIntensity: .25 }, false);

  // --- Outils de forme ------------------------------------------------------
  const add = (geo, mat, parent = root, o = {}) => {
    const m = new T.Mesh(geo, mat);
    m.castShadow = o.cast !== false; m.receiveShadow = true;
    if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r);
    parent.add(m); return m;
  };
  const grp = (p = [0, 0, 0], parent = root) => { const g = new T.Group(); g.position.set(...p); parent.add(g); return g; };
  // polygone à coins arrondis : points [a, b, rayon]
  const poly = (pts, r0 = 0, Cls = T.Shape) => {
    const s = new Cls(), n = pts.length;
    pts.forEach((p, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], r = p[2] ?? r0;
      const to = (q, r) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, k = Math.min(r, l / 2) / l; return [p[0] + dx * k, p[1] + dy * k]; };
      const u = to(a, r), v = to(b, r);
      i ? s.lineTo(...u) : s.moveTo(...u);
      if (r) s.quadraticCurveTo(p[0], p[1], ...v);
    });
    s.closePath(); return s;
  };
  // forme vue de dessus (x, z), montée en y
  const plan = (pts, r) => poly(pts.map(p => [p[0], -p[1], p[2]]), r);
  const ext = (shape, d, b = 0) => new T.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 20 }).translate(0, 0, b);
  const extY = (shape, y0, h, b) => ext(shape, h, b).rotateX(-Math.PI / 2).translate(0, y0, 0);
  const extZ = (shape, z0, d, b) => ext(shape, d, b).translate(0, 0, z0);
  const cylY = (r, h, y = 0, r2 = r, seg = 56) => new T.CylinderGeometry(r2, r, h, seg).translate(0, y + h / 2, 0);
  const cylZ = (r, h, z = 0, r2 = r, open = false) => new T.CylinderGeometry(r2, r, h, 96, 1, open).rotateX(Math.PI / 2).translate(0, 0, z + h / 2);
  const cylX = (r, h, seg = 40) => new T.CylinderGeometry(r, r, h, seg).rotateZ(-Math.PI / 2);
  const rbox = (w, h, d, b = .06) => ext(poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], b), d, Math.min(b, d / 2.2)).translate(0, 0, -d / 2);
  const circ = (r, hole) => { const s = new T.Shape(); s.absarc(0, 0, r, 0, 2 * Math.PI); if (hole) { const h = new T.Path(); h.absarc(0, 0, hole, 0, 2 * Math.PI, true); s.holes.push(h); } return s; };
  const gear = (r, n, d = .05) => { const s = new T.Shape(); for (let i = 0; i < n * 4; i++) { const a = i / n / 4 * 2 * Math.PI, q = i % 4 < 2 ? r : r - d; s[i ? 'lineTo' : 'moveTo'](q * Math.cos(a), q * Math.sin(a)); } return s; };
  // enveloppe convexe aux arêtes adoucies (prisme, levier)
  const hull = (pts, r = .08) => {
    const P = [], dirs = [];
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) dirs.push(new T.Vector3(x, y, z).normalize());
    pts.forEach(p => dirs.forEach(d => P.push(new T.Vector3(p[0] + d.x * r + (rnd() - .5) * 1e-3, p[1] + d.y * r + (rnd() - .5) * 1e-3, p[2] + d.z * r + (rnd() - .5) * 1e-3))));
    const far = f => P.reduce((b, p, i) => { const v = f(p); return v > b[0] ? [v, i] : b; }, [-1, 0])[1];
    const a = 0, b = far(p => p.distanceTo(P[a])), ab = P[b].clone().sub(P[a]).normalize();
    const c = far(p => p.clone().sub(P[a]).cross(ab).length()), nn = ab.clone().cross(P[c].clone().sub(P[a])).normalize();
    const d = far(p => Math.abs(p.clone().sub(P[a]).dot(nn)));
    const cen = [a, b, c, d].reduce((v, i) => v.add(P[i]), new T.Vector3()).multiplyScalar(.25);
    const mk = (i, j, k) => {
      const n = P[j].clone().sub(P[i]).cross(P[k].clone().sub(P[i])), ar = n.length(); n.normalize();
      if (n.dot(cen) > n.dot(P[i])) { [j, k] = [k, j]; n.negate(); }
      return { v: [i, j, k], n, w: n.dot(P[i]), ar };
    };
    let F = [mk(a, b, c), mk(a, b, d), mk(a, c, d), mk(b, c, d)];
    P.forEach((p, i) => {
      const vis = new Set(F.filter(f => f.n.dot(p) - f.w > 1e-6)); if (!vis.size) return;
      const E = new Map();
      vis.forEach(({ v: [x, y, z] }) => [[x, y], [y, z], [z, x]].forEach(([s, t]) => E.has(t + '_' + s) ? E.delete(t + '_' + s) : E.set(s + '_' + t, [s, t])));
      F = F.filter(f => !vis.has(f)); E.forEach(([s, t]) => F.push(mk(s, t, i)));
    });
    const by = {}; F.forEach(f => f.v.forEach(i => (by[i] ??= []).push(f)));
    const pos = [], nor = [], uv = [];
    F.forEach(f => f.v.forEach(i => {
      const n = new T.Vector3(); by[i].forEach(q => q.n.dot(f.n) > .55 && n.addScaledVector(q.n, q.ar)); n.normalize();
      pos.push(P[i].x, P[i].y, P[i].z); nor.push(n.x, n.y, n.z); uv.push(P[i].x, P[i].y);
    }));
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return g;
  };
  // étiquettes imprimées
  const FONT = '500 %px Jost, Futura, "Century Gothic", sans-serif', font = n => FONT.replace('%', n);
  const decal = (w, h, tex, parent, o = {}) => {
    const m = new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: .85, envMapIntensity: .45, polygonOffset: true, polygonOffsetFactor: -2 }); shell.push(m); m.decal = true;
    const q = add(o.disc ? new T.CircleGeometry(w / 2, 64) : new T.PlaneGeometry(w, h), m, parent, { ...o, cast: false }); return q;
  };
  // plan posé sur le dessus, lisible depuis l'arrière de l'appareil
  const up = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(-1, 0, 0), new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0)));
  const topDecal = (w, h, tex, parent, p, o = {}) => { const m = decal(w, h, tex, parent, { ...o, p }); m.quaternion.copy(up); return m; };
  const tag = (k, o) => { parts[k] = (parts[k] || []).concat(o); return o; };
  const wire = g => edges.push(g);

  // --- Boîtier --------------------------------------------------------------
  const outline = [[-6.8, 1.4, .95], [6.8, 1.4, .95], [6.8, -1.75, .7], [-6.8, -1.75, .7]];
  const bottom = add(extY(plan(outline), 0, .62, .07), chrome); wire(bottom);
  const topP = add(extY(plan(outline), 4.9, 1.5, .13), chrome); wire(topP);
  add(extY(plan([[-6.78, 1.38, .95], [6.78, 1.38, .95], [6.78, -1.73, .7], [-6.78, -1.73, .7]]), 4.83, .1), black);

  // blocs gauche et droit, creusés pour la cartouche et la bobine
  const chamber = (s, cx, r, zc, back) => { s.lineTo(cx + r, -back); s.lineTo(cx + r, -zc); s.absarc(cx, -zc, r, 0, Math.PI, true); s.lineTo(cx - r, -back); };
  const blkL = new T.Shape(); blkL.moveTo(2.6, -1.36); blkL.lineTo(5.9, -1.36); blkL.quadraticCurveTo(6.76, -1.36, 6.76, -.5); blkL.lineTo(6.76, 1.2);
  chamber(blkL, 5.3, 1.3, -.2, -1.2); blkL.lineTo(4, 1.02); blkL.lineTo(2.6, 1.02); blkL.closePath();
  const blkR = new T.Shape(); blkR.moveTo(-1.2, -1.36); blkR.lineTo(-1.2, 1.02); blkR.lineTo(-1.9, 1.02);
  blkR.absarc(-2.35, .85, .45, 0, Math.PI, true); blkR.lineTo(-3.1, 1.02); blkR.lineTo(-3.15, .2); blkR.absarc(-4.3, .2, 1.15, 0, Math.PI, true); blkR.lineTo(-5.45, 1.2); blkR.lineTo(-6.76, 1.2); blkR.lineTo(-6.76, -.5); blkR.quadraticCurveTo(-6.76, -1.36, -5.9, -1.36); blkR.closePath();
  add(extY(blkL, .6, 4.3), matte); add(extY(blkR, .6, 4.3), matte);
  add(rbox(3.9, .56, 2.35, .02), matte, root, { p: [AX, 4.64, .2] }); add(rbox(3.9, 1.3, 2.35, .02), matte, root, { p: [AX, 1.22, .2] });
  // gainage avant
  const skin = s => extY(plan([[1.5 * s, 1.46], [6.86 * s, 1.46, .98], [6.86 * s, -1.18], [6.78 * s, -1.18], [6.78 * s, 1.38, .92], [1.5 * s, 1.38]]), .64, 4.2);
  const skL = plan([[3, 1.46], [6.86, 1.46, .98], [6.86, -1.18], [6.78, -1.18], [6.78, 1.38, .92], [3, 1.38]]);
  add(extY(skL, .64, 4.2), leather); add(skin(-1), leather);
  // chambre du miroir et platine de l'objectif
  const box = poly([[-2.3, .3, .9], [-2.6, 2.2, .9], [-2.6, 4.3, .7], [-1.95, 5.75, .5], [3.35, 5.75, .5], [4, 4.3, .7], [4, 2.2, .9], [3.7, .3, .9]]);
  const thr = new T.Path(); thr.absarc(AX, AY, 2.32, 0, 2 * Math.PI, true); box.holes.push(thr);
  const mbox = add(extZ(box, 1.3, 1.82, .14), black); wire(mbox);
  for (const x of [-1.24, 2.64]) add(new T.BoxGeometry(.05, 2.9, 3.9), matte, root, { p: [x, 3.1, 1.1] });
  add(new T.BoxGeometry(3.9, .05, 3.9), matte, root, { p: [AX, 1.86, 1.1] });
  const mount = circ(2.72, 2.28); add(extZ(mount, 3.08, .27, .03), bright, root, { p: [AX, AY, 0] });
  tag('repere', add(cylZ(.13, .06, 3.33), red, root, { p: [AX, AY + 2.52, 0] }));
  for (const a of [35, 145, 215, 325]) add(cylZ(.09, .03, 3.33), chrome, root, { p: [AX + 2.5 * Math.cos(a * D), AY + 2.5 * Math.sin(a * D), 0] });

  // capot du prisme
  const px = v => AX + v, prism = add(hull([
    [px(-2.25), 5.35, 2.85], [px(2.25), 5.35, 2.85], [px(-1.8), 6.95, 2.9], [px(1.8), 6.95, 2.9],
    [px(-.85), 8, .85], [px(.85), 8, .85], [px(-1), 8, -1.62], [px(1), 8, -1.62],
    [px(-2.05), 6.1, -1.62], [px(2.05), 6.1, -1.62]], .08), chrome); wire(prism);
  const lum = tag('eclairage', grp([px(-.75), 7.02, 2.76]));
  add(rbox(.5, .28, .14, .03), M({ color: 0x8fa3cf, roughness: .15 }), lum, { r: [-26 * D, 0, 0] });
  const shoe = tag('griffe', grp([AX, 8.08, -.62]));
  add(rbox(2.1, .16, 2.05, .03), black, shoe);
  for (const s of [-1, 1]) { add(rbox(.12, .34, 1.9, .03), bright, shoe, { p: [s * 1.02, .2, 0] }); add(rbox(.42, .08, 1.9, .03), bright, shoe, { p: [s * .86, .36, 0] }); }
  add(cylY(.24, .03, .08), bright, shoe, { p: [0, 0, .25] }); add(cylY(.1, .03, .08), bright, shoe, { p: [.15, 0, -.35] });

  // œillets, retardateur, commandes latérales
  tag('courroie', [-1, 1].map(s => { const g = grp([s * 6.75, 4.55, .55]); add(cylX(.2, .34), bright, g, { p: [s * .1, 0, 0] }); add(new T.TorusGeometry(.44, .045, 10, 3), bright, g, { p: [s * .3, -.42, 0], r: [0, 90 * D, 0] }).rotateZ(30 * D); return g; }));
  const timer = tag('retardateur', grp([-3.35, 1.95, 1.45]));
  add(cylZ(.47, .16), black, timer); add(cylZ(.3, .24), bright, timer);
  const timerArm = grp([0, 0, .06], timer);
  add(extZ(poly([[-.28, -.05], [.28, -.05], [.23, 1.05], [-.23, 1.05]], .15), 0, .17, .04), black, timerArm); add(rbox(.12, .36, .06, .02), white, timerArm, { p: [0, .78, .18] });
  const lensBtn = tag('deverrouillage', grp([3.98, 4.5, 2.25])); add(cylX(.42, .14), bright, lensBtn, { p: [.02, 0, 0] }); const lensBtnIn = add(cylX(.32, .3), chrome, lensBtn, { p: [.12, 0, 0] });
  const pc = tag('synchro', grp([4, 3.05, 2.2])); add(cylX(.27, .14), bright, pc, { p: [.05, 0, 0] }); add(cylX(.13, .16), matte, pc, { p: [.06, 0, 0] });
  const stop = tag('testeur', grp([3.95, 1.7, 2.2])); add(rbox(.12, .62, .62, .04), black, stop, { p: [.05, 0, 0] }); const stopIn = add(rbox(.44, .34, .46, .07), bright, stop, { p: [.2, 0, 0] });
  const xd = canvas(512, 192, (g, w, h) => { g.fillStyle = '#17181b'; g.font = '500 150px Jost, Futura, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('XD 7', w / 2, h / 2 + 8); });
  decal(1.9, .71, xd, root, { p: [-4.35, 5.62, 1.405] });

  // --- Dessus : sensibilité, correction, rembobinage --------------------------
  const asa = grp([5.3, 6.4, -.4]);
  const asaRing = tag('sensibilite', grp([0, 0, 0], asa));
  const ring = add(extY(gear(1.44, 44, .06), 0, .4, .02), chrome, asaRing); add(cylY(1.36, .05, .38), black, asaRing);
  const asaTex = canvas(640, 640, (g, w, h, val = '100') => {
    const c = w / 2; g.fillStyle = '#17181b'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f3f3ee';
    [['−2', 50], ['−1', 26], ['0', 2], ['+1', -22], ['+2', -46]].forEach(([t, a]) => { g.save(); g.translate(c + 258 * Math.cos(a * D), c - 258 * Math.sin(a * D)); g.rotate(-a * D); g.font = font(56); g.fillText(t, 0, 4); g.restore(); });
    g.save(); g.translate(c - 178, c + 196); g.rotate(40 * D); g.font = font(56); g.fillText('ASA', 0, 0); g.restore();
    g.fillStyle = '#2d2f35'; g.beginPath(); g.roundRect(c - 84, c + 226, 168, 74, 12); g.fill(); g.fillStyle = '#f3f3ee'; g.fillRect(c - 5, c + 208, 10, 26); g.font = font(58); g.fillText(val, 0 + c, c + 268);
  });
  topDecal(2.66, 2.66, asaTex, asa, [0, .435, 0], { disc: true });
  const comp = tag('correcteur', grp([0, .06, 0], asa)); // pivote autour du barillet
  const cT = add(rbox(.34, .3, .5, .05), black, comp, { p: [-1.62, .12, 0] }); add(rbox(.2, .04, .12, .01), white, comp, { p: [-1.62, .29, 0] });
  const asaBtn = tag('verrouSensibilite', grp([3.6, 6.4, -1.15])); add(cylY(.33, .08), black, asaBtn); const asaBtnIn = add(cylY(.23, .26), bright, asaBtn);
  const knob = tag('rembobinage', grp([5.3, 6.8, -.4]));
  const shaft = add(cylY(.2, 1.7, -1.6), iSteel, knob); const kn = add(cylY(.84, .42, .06, .8), chrome, knob); wire(kn);
  add(rbox(.5, .03, 1.62, .01), matte, knob, { p: [0, .49, 0] });
  const crank = grp([.62, .5, 0], knob);
  add(extY(plan([[-1.42, .22], [.1, .22], [.1, -.22], [-1.42, -.22]], .1), 0, .13, .03), bright, crank); const crankTip = add(cylY(.15, .3, .02), bright, crank, { p: [-1.22, 0, 0] });

  // --- Dessus : vitesses, mode, déclencheur, levier ---------------------------
  const DX = -3.16, DZ = -.15, SP = ['1000', '500', '250', '125', '60', '30', '15', '8', '4', '2', '1', 'X', 'B', 'O'];
  const pol = (a, r) => [-r * Math.cos(a * D), r * Math.sin(a * D)]; // angle « vu de l'arrière »
  const deckG = new T.Group(), deck = grp([DX, 6.4, DZ], deckG);
  const sect = (from, to) => { const p = []; for (let a = from; a <= to; a += 5) p.push([...pol(a, 1.92), 0]); for (let a = to; a >= from; a -= 5) p.push([...pol(a, 1.2), 0]); return plan(p); };
  const modeP = add(extY(sect(166, 246), 0, .3, .02), black, deck);
  const loneTab = tag('repereV', grp([0, 0, 0], deck)); add(extY(sect(167, 192), 0, .3, .02), black, loneTab); { const [x, z] = pol(179.5, 1.62); add(rbox(.34, .04, .17, .02), white, loneTab, { p: [x, .3, z] }); } loneTab.visible = false;
  const mTex = canvas(512, 512, (g, w) => {
    const k = w / 4, c = w / 2, put = (t, a, r, s, col, rot) => { g.save(); g.translate(c + r * k * Math.cos(a * D), c - r * k * Math.sin(a * D)); g.rotate(rot * D); g.font = font(s); g.fillStyle = col; g.fillText(t, 0, 3); g.restore(); };
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f3f3ee'; g.beginPath(); g.roundRect(c - 1.78 * k, c - 12, 44, 24, 11); g.fill();
    put('M', 199, 1.66, 42, '#f3f3ee', -19); put('A', 216, 1.68, 42, '#ffb032', -36); put('S', 235, 1.68, 42, '#45d36a', -55);
  });
  const modeD = topDecal(4, 4, mTex, deck, [0, .315, 0]);
  const modeL = tag('mode', grp([0, 0, 0], deck)); { const [x, z] = pol(180, 2.08); add(rbox(.5, .34, .44, .08), black, modeL, { p: [x, .18, z] }); add(cylY(.11, .03, .35), white, modeL, { p: [x, 0, z] }); }
  const dial = tag('vitesses', grp([0, .1, 0], deck)); const dg = add(extY(gear(1.34, 40, .06), 0, .48, .02), chrome, dial); add(cylY(1.27, .05, .46), black, dial);
  const dTex = canvas(768, 768, (g, w) => {
    const c = w / 2; g.fillStyle = '#17181b'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle';
    SP.forEach((t, i) => { const a = 180 + (i - 3) * 21; g.save(); g.translate(c + 296 * Math.cos(a * D), c - 296 * Math.sin(a * D)); g.rotate(-(a - 180) * D); g.font = font(t.length > 3 ? 74 : 82); g.scale(t.length > 2 ? .8 : 1, 1); g.fillStyle = t === '125' ? '#45d36a' : t === 'X' ? '#ff4a2e' : '#f3f3ee'; g.fillText(t, 0, 5); g.restore(); });
  });
  topDecal(2.5, 2.5, dTex, dial, [0, .515, 0], { disc: true });
  const rel = tag('declencheur', grp([0, .6, 0], deck)); add(cylY(.66, .1, -.02), bright, rel); const relIn = grp([0, 0, 0], rel); add(cylY(.46, .2, 0, .42), bright, relIn); add(cylY(.12, .02, .19), matte, relIn);

  const adv = grp([-5.37, 6.4, -.42]); const lever = tag('levier', grp([0, 0, 0], adv));
  add(cylY(.86, .1, .02), black, adv); const wk = add(cylY(.8, .5, .1, .77), chrome, lever); wire(wk);
  const L = p => plan(p.map(([x, z, r]) => [-x, z, r]));
  add(extY(L([[.55, -.55, .1], [-.5, -.45, .1], [-1.15, -1.02, .1], [-1.35, -1.55, .15], [-.55, -1.3, .3], [.3, -.8, .2]]), .14, .2, .03), chrome, lever);
  const tip = add(hull([[1.0, .2, -1.28], [1.05, .5, -1.3], [3.1, .2, -1.42], [3.05, .52, -1.45], [3.2, .22, -1.75], [2.9, .46, -1.86], [1.5, .22, -1.78], [1.55, .46, -1.7]], .09), black, lever); wire(tip);
  const cTex = canvas(256, 320, (g, w, h, n = 'S') => {
    g.fillStyle = '#17181b'; g.beginPath(); g.roundRect(0, 0, w, h, 26); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(150);
    g.fillStyle = n === 'S' ? '#ff4a2e' : '#f3f3ee'; g.fillText(n, w / 2 + 14, h / 2 + 8); g.fillStyle = '#ff4a2e'; g.beginPath(); g.moveTo(0, h / 2 - 26); g.lineTo(36, h / 2); g.lineTo(0, h / 2 + 26); g.fill();
  });
  tag('compteur', topDecal(.5, .62, cTex, root, [-6.42, 6.412, -.42]));
  const fTex = canvas(128, 128, (g, w) => { g.strokeStyle = '#17181b'; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 30, 0, 7); g.moveTo(8, 64); g.lineTo(120, 64); g.stroke(); });
  tag('planfilm', topDecal(.42, .42, fTex, root, [-4.42, 6.411, -1]));

  // --- Dos --------------------------------------------------------------------
  const eye = tag('oculaire', grp([AX, 5.95, -1.82]));
  const fr = poly([[-1.1, -.82], [1.1, -.82], [1.1, .82], [-1.1, .82]], .16); fr.holes.push(poly([[-.82, -.55], [-.82, .55], [.82, .55], [.82, -.55]], .05, T.Path));
  add(extZ(fr, -.2, .42, .06), black, eye); add(new T.PlaneGeometry(1.7, 1.16), M({ color: 0x20304e, metalness: .3, roughness: .08, side: T.DoubleSide }), eye, { p: [0, 0, 0], cast: false });
  const blind = grp([0, 0, -.05], eye); add(new T.PlaneGeometry(1.64, 1.1), matte, blind, { r: [0, Math.PI, 0], cast: false }); add(new T.CircleGeometry(.13, 24), white, blind, { p: [0, 0, -.01], r: [0, Math.PI, 0], cast: false });
  const blindL = tag('volet', grp([2.72, 5.55, -1.78])); add(cylZ(.38, .22, -.18), black, blindL); add(rbox(.34, .34, .2, .06), black, blindL, { p: [0, -.36, -.08] });
  const safe = tag('temoin', grp([-4.6, 5.72, -1.76])); add(rbox(1.06, .28, .04, .02), matte, safe); const safeBar = add(rbox(.15, .2, .04, .01), red, safe, { p: [.4, 0, -.015] });
  const door = grp([-6.76, 0, -1.22]); const dG = (g, m, o) => { const q = add(g.translate(6.76, 0, 1.22), m, door, o); return q; };
  const dr = dG(extY(plan([[-6.84, -1.2], [-6.84, -1.8, .62], [6.84, -1.8, .62], [6.84, -1.2], [6.7, -1.2], [6.7, -1.64, .5], [-6.7, -1.64, .5], [-6.7, -1.2]]), .64, 4.2), leather); wire(dr);
  dG(new T.BoxGeometry(13.2, 4.1, .04).translate(0, 2.74, -1.6), matte);
  const plate = dG(rbox(5.4, 3.7, .1, .05).translate(.3, 3.1, -1.4), iBlack); dG(new T.BoxGeometry(1.4, .9, .25).translate(.3, 3.1, -1.52), iSteel);
  const mfr = poly([[-1.9, -1.15], [1.9, -1.15], [1.9, 1.15], [-1.9, 1.15]], .14); mfr.holes.push(poly([[-1.62, -.88], [-1.62, .88], [1.62, .88], [1.62, -.88]], .06, T.Path));
  tag('dos', dr); tag('memo', dG(extZ(mfr, -1.94, .16, .03).translate(.4, 3.45, 0), black));
  const memoT = canvas(768, 420, (g, w, h) => {
    g.fillStyle = '#17181b'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e8e2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(46);
    g.fillText('DIN', 130, 56); g.fillText('ASA', 270, 56); g.fillRect(382, 34, 4, 348);
    [['12', '12'], ['15', '25'], ['18', '50'], ['21', '100']].forEach(([a, b], i) => { g.fillText(a, 130, 130 + i * 74); g.fillText('·', 200, 126 + i * 74); g.fillText(b, 280, 130 + i * 74); });
    [['24', '200'], ['27', '400'], ['30', '800'], ['33', '1600'], ['36', '3200']].forEach(([a, b], i) => { g.fillText(a, 470, 56 + i * 74); g.fillText('·', 545, 52 + i * 74); g.fillText(b, 640, 56 + i * 74); });
  });
  decal(3.24, 1.77, memoT, door, { p: [6.76 + .4, 3.45, 1.22 - 1.83], r: [0, Math.PI, 0] });

  // --- Dessous ------------------------------------------------------------------
  const down = { r: [Math.PI, 0, 0] };
  const batt = tag('piles', grp([2.7, 0, -.15])); const bCov = add(cylY(.82, .1, -.05), bright, batt); add(rbox(.95, .06, .12, .01), matte, batt, { p: [0, -.04, 0] });
  const cells = [0, 1].map(i => { const g = grp([0, .1 + i * .56, 0], batt); add(cylY(.57, .5), iSteel, g); add(cylY(.5, .03, -.03), iSteel, g); return g; });
  const tri = tag('trepied', grp([AX, 0, -.1])); add(cylY(.44, .06, -.04), bright, tri); add(cylY(.31, .02, -.05), matte, tri);
  const free = tag('debrayage', grp([-2.35, 0, -.2])); add(cylY(.36, .05, -.03), black, free); const freeIn = add(cylY(.23, .22, -.16), bright, free);
  const win = tag('moteur', grp([-4.3, 0, -.2])); add(cylY(.44, .05, -.03), bright, win); add(cylY(.32, .02, -.04), matte, win); add(rbox(.5, .06, .1, .01), bright, win, { p: [0, -.03, 0] }); add(cylY(.15, .02, -.02), matte, win, { p: [-1.25, 0, .1] });

  // --- Film -----------------------------------------------------------------------
  const cart = tag('cartouche', grp([5.3, .74, -.22]));
  const lab = canvas(1024, 512, (g, w, h) => {
    g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8391a'; g.fillRect(0, 0, w, 120); g.fillStyle = '#17181b'; g.fillRect(0, 392, w, 120);
    g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 3; i++) { const x = 170 + i * 341; g.fillStyle = '#17181b'; g.font = font(150); g.fillText('100', x, 262); g.fillStyle = '#fff'; g.font = font(64); g.fillText('ASA', x, 62); g.fillText('36 vues', x, 454); }
  });
  add(cylY(1.2, 3.86, .1), M({ map: lab, roughness: .45, metalness: .2 }, false), cart); for (const y of [.02, 3.94]) add(cylY(1.24, .1, y), iBlack, cart); add(cylY(.36, .5, -.35), iBlack, cart); add(rbox(.5, 3.8, .16, .04), iBlack, cart, { p: [-1.12, 2.05, -.72] });
  const spool = grp([-4.3, .75, -.2]); add(cylY(.7, 4), iWhite, spool); for (let i = 0; i < 4; i++) { const a = i * 90 * D; add(rbox(.12, 1.2, .1, .02), iBlack, spool, { p: [.68 * Math.sin(a), .9, .68 * Math.cos(a)], r: [0, a, 0] }); } add(cylY(.95, .1, -.05), iWhite, spool);
  const sprk = grp([-2.35, .75, -.75]); add(cylY(.22, 4), iBlack, sprk); for (const y of [.5, 3.7]) add(extY(gear(.36, 8, .12), y, .14), iSteel, sprk);
  // ruban : cartouche → fenêtre → bobine réceptrice
  const path = []; const seg = (a, b, n) => { for (let i = 0; i < n; i++) path.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
  seg([4.4, -1.02], [3.9, -1.09], 4); seg([3.9, -1.09], [-3.4, -1.09], 60); for (let i = 0; i <= 64; i++) { const a = (-70 - i * 6.5) * D, r = .9 + i * .0025; path.push([-4.3 + r * Math.cos(a), -.2 + r * Math.sin(a)]); }
  const rib = new T.BufferGeometry(); { const p = [], u = [], ix = []; let l = 0; path.forEach(([x, z], i) => { if (i) l += Math.hypot(x - path[i - 1][0], z - path[i - 1][1]); p.push(x, 1.36, z, x, 4.8, z); u.push(l / 3.8, 0, l / 3.8, 1); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k, k + 1, k - 1); } }); rib.setAttribute('position', new T.Float32BufferAttribute(p, 3)); rib.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); rib.setIndex(ix); rib.computeVertexNormals(); }
  const filmT = canvas(512, 472, (g, w, h) => {
    g.fillStyle = '#6d5148'; g.fillRect(0, 0, w, h); g.fillStyle = '#83655a'; g.fillRect(10, 74, w - 20, h - 148); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 8; i++) for (const y of [24, h - 62]) { g.beginPath(); g.roundRect(i * 64 + 18, y, 28, 38, 7); g.fill(); } g.globalCompositeOperation = 'source-over';
  });
  filmT.wrapS = T.RepeatWrapping;
  const film = tag('film', add(rib, M({ map: filmT, alphaTest: .5, side: T.DoubleSide, roughness: .35, metalness: .1 }, false)));

  // --- Mécanisme -------------------------------------------------------------------
  const mir = tag('miroir', grp([AX, 4.42, 0])); add(new T.BoxGeometry(3.5, .06, 3.25).translate(0, 0, 1.62), iBlack, mir, { p: [0, .05, 0] }); add(new T.BoxGeometry(3.4, .03, 3.18).translate(0, 0, 1.62), mirrorM, mir);
  mir.children[1].position.y = .095; // face réfléchissante côté sujet
  const scr = tag('verre', add(new T.BoxGeometry(3.7, .08, 2.6), M({ color: 0xf5f8ff, roughness: .9, emissive: 0x9fb4e8, emissiveIntensity: .35, transparent: true, opacity: .8 }, false), root, { p: [AX, 4.86, 1.32], cast: false }));
  const pa = 1.9, zA = 2.25, yA = 5, pz = (X, Y) => [zA - X, yA + Y];
  const penta = [[0, 0], [pa, 0], [pa, pa], [pa - .924 * 1.7, pa + .383 * 1.7], [-.383 * 2.35, .924 * 2.35]].map(([X, Y]) => pz(X, Y));
  const pg = new T.Shape(); penta.forEach(([z, y], i) => pg[i ? 'lineTo' : 'moveTo'](z, y));
  const pent = tag('pentaprisme', add(new T.ExtrudeGeometry(pg, { depth: 3, bevelEnabled: false }).rotateY(-Math.PI / 2), glass, root, { p: [AX + 1.5, 0, 0], cast: false }));
  const pentE = new T.LineSegments(new T.EdgesGeometry(pent.geometry, 20), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 })); pent.add(pentE);
  const cell = tag('cellule', add(rbox(.8, .5, .3, .06), gold, root, { p: [AX, 7.25, -.12], r: [.3, 0, 0], cast: false }));
  const sh = tag('obturateur', grp([AX, AY, -.84]));
  const sf = poly([[-2.3, -2.1], [2.3, -2.1], [2.3, 1.75], [-2.3, 1.75]], .1); sf.holes.push(poly([[-1.8, -1.2], [-1.8, 1.2], [1.8, 1.2], [1.8, -1.2]], 0, T.Path)); const shFrame = add(extZ(sf, -.05, .05), M({ color: 0x5a606c, metalness: .5, roughness: .45, side: T.DoubleSide }, false), sh);
  const glow = add(new T.PlaneGeometry(3.6, 2.4), new T.MeshBasicMaterial({ color: 0xffe27a }), sh, { p: [0, 0, -.12], cast: false });
  const blade = () => [0, 1, 2, 3].map(i => add(new T.BoxGeometry(3.75, .68, .02), iSteel, sh, { p: [0, 0, .02 + i * .022] })), c1 = blade(), c2 = blade(); c2.forEach(b => b.position.z += .1);
  const irisG = tag('diaphragme', grp([AX, AY, 0])); const iris = add(new T.BufferGeometry(), M({ color: 0x8b93a3, metalness: .7, roughness: .4, side: T.DoubleSide, polygonOffset: true }, false), irisG); let irisN = 0;
  const setIris = N => { N = Math.round(N * 50) / 50; if (N === irisN) return; irisN = N; const r = 1.72 * 1.4 / N, s = circ(2.3), h = new T.Path(); for (let i = 6; i >= 0; i--) { const a = i * 60 * D + N * .06; h[i < 6 ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } s.holes.push(h); iris.geometry.dispose(); iris.geometry = new T.ShapeGeometry(s, 40); };

  // --- Objectif 50 mm (origine : plan de la monture) ---------------------------------
  const AP = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16'], DI = [['∞', 1 / 0], ['10', 10], ['5', 5], ['3', 3], ['2', 2], ['1.5', 1.5], ['1.2', 1.2], ['1', 1], ['0.8', .8], ['0.6', .6], ['0.45', .45]];
  const lens = grp([AX, AY, 3.35]);
  const band = (r, h, z, draw, parent) => { const W = 4096, H = Math.round(W * h / (2 * Math.PI * r)); const t = canvas(W, H, g => { g.fillStyle = '#17181b'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, W, H, d => W / 2 + d / 360 * W); }); return add(cylZ(r, h, z, r, true), M({ map: t, roughness: .45, metalness: .25 }), parent); };
  const lensBack = add(cylZ(2.26, .5, -.5, 2.26), bright, lens); add(cylZ(1.5, .52, -.52), matte, lens); add(extZ(circ(2.8, 1.9), 0, .16, .02), bright, lens);
  const apR = tag('bagueDiaph', grp([0, 0, 0], lens)); const apB = add(extZ(gear(3.06, 90, .05), .16, .16, .02), black, apR); band(3.0, .5, .3, (g, W, H, at) => { AP.forEach((t, i) => { g.font = font(H * .62); g.fillStyle = t === '16' ? '#45d36a' : '#f3f3ee'; g.fillText(t, at((i - 7) * 8.2), H / 2 + 6); }); }, apR);
  const dofR = grp([0, 0, 0], lens); band(2.94, .66, .8, (g, W, H, at) => {
    g.fillStyle = '#f3f3ee'; g.fillRect(at(0) - 6, 0, 12, H * .62); g.font = font(H * .34);
    [['4', 3.7], ['8', 7.3], ['16', 14.7]].forEach(([t, d]) => { for (const s of [-1, 1]) { g.fillRect(at(s * d) - 3, 0, 6, H * .42); g.fillText(t, at(s * d), H * .68); } });
    g.fillStyle = '#ffb032'; g.font = font(H * .5); g.fillText('50', at(-42), H * .5); g.fillStyle = '#ff4a2e'; g.beginPath(); g.arc(at(-52), H * .5, H * .2, 0, 7); g.fill();
  }, dofR);
  const lensDot = tag('repere', add(new T.SphereGeometry(.14, 20, 16), red, lens, { p: [2.94 * Math.sin(52 * D), 2.94 * Math.cos(52 * D), 1.13] }));
  const foR = tag('bagueAP', grp([0, 0, 0], lens));
  band(2.94, .56, 1.46, (g, W, H, at) => { DI.forEach(([t, d]) => { g.font = font(H * .55); g.fillStyle = '#f3f3ee'; g.fillText(t, at(-.45 / d * 170), H * .5 + 6); }); g.fillStyle = '#ffb032'; g.font = font(H * .5); g.fillText('m', at(16), H * .5 + 4); }, foR);
  const grip = add(cylZ(3.08, 1.3, 2.02, 3.08, true), rubber, foR); wire(grip); add(extZ(circ(3.07, 2.7), 2.02, .02), black, foR); add(extZ(circ(3.07, 2.6), 3.3, .04), black, foR);
  const front = grp([0, 0, 0], foR); const barrel = add(cylZ(2.94, .7, 3.19, 2.84, true), black, front); wire(barrel); add(extZ(circ(2.86, 2.62), 3.84, .08, .02), black, front); add(cylZ(2.05, .5, 3.4, 2.62, true), M({ color: 0x0b0b0d, roughness: .7, side: T.DoubleSide }), front);
  const nTex = canvas(1024, 1024, (g, w) => { const c = w / 2, txt = 'MD ROKKOR  50mm  1:1.4', put = (s, a0) => [...s].forEach((ch, i) => { g.save(); g.translate(c, c); g.rotate((a0 + i * 7.4) * D); g.font = font(56); g.fillStyle = '#f3f3ee'; g.textAlign = 'center'; g.fillText(ch, 0, -418); g.restore(); }); put(txt, -78); put('ø55mm', 163); });
  decal(4.95, 4.95, nTex, front, { p: [0, 0, 3.8] }); add(extZ(circ(2.5, 1.95), 3.74, .03), matte, front);
  const lensEl = (r, z, c1, c2, t) => { const p = []; const n = 14; for (let i = 0; i <= n; i++) { const q = r * i / n; p.push(new T.Vector2(q, t / 2 + c1 * (1 - (q / r) ** 2))); } for (let i = n; i >= 0; i--) { const q = r * i / n; p.push(new T.Vector2(q, -t / 2 - c2 * (1 - (q / r) ** 2))); } return new T.LatheGeometry(p, 56).rotateX(Math.PI / 2).translate(0, 0, z); };
  add(cylZ(2.88, 3.2, .3, 2.88, true), M({ color: 0x0b0b0d, roughness: .8, side: T.DoubleSide }), lens); const inner = grp([0, 0, 0], lens); [[1.72, 3.02, .3, -.12, .22], [1.56, 2.62, .32, -.02, .24], [1.45, 2.32, .02, -.3, .14], [1.28, 1.02, -.3, .02, .14], [1.34, .74, -.02, .3, .24], [1.36, .3, .06, .26, .2], [1.3, -.1, .22, .1, .18]].forEach(a => add(lensEl(...a), glass, inner, { cast: false }));
  const coat = M({ color: 0x0e1026, metalness: .25, roughness: .03, envMapIntensity: 2.2, transparent: true, opacity: .82, depthWrite: false }, false); const frontEl = add(lensEl(1.94, 3.4, .3, -.1, .12), coat, front, { cast: false }); const tunnel = add(cylZ(1.2, 2.2, 1.2, 1.95, true), M({ color: 0x07070a, roughness: .6, side: T.DoubleSide }), lens);
  lens.add(irisG); irisG.position.set(0, 0, 1.55);
  tag('objectif', lens);

  // --- Rayons lumineux --------------------------------------------------------------------
  const rayT = canvas(128, 8, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#fff3'); q.addColorStop(.5, '#ffff'); q.addColorStop(1, '#fff3'); g.fillStyle = q; g.fillRect(0, 0, w, h); }); rayT.wrapS = T.RepeatWrapping;
  const rayMat = () => new T.MeshBasicMaterial({ map: rayT, color: 0xffd84a, transparent: true, depthWrite: false, depthTest: false });
  const rays = grp(), rV = grp([0, 0, 0], rays), rF = grp([0, 0, 0], rays), mV = rayMat(), mF = rayMat();
  const tube = (pts, mat, g) => pts.slice(1).forEach((b, i) => { const a = new T.Vector3(AX, ...pts[i]), e = new T.Vector3(AX, ...b); const geo = new T.TubeGeometry(new T.LineCurve3(a, e), 1, .045, 6); const n = a.distanceTo(e) / 1.6, uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) * n); const m = new T.Mesh(geo, mat); m.renderOrder = 9; g.add(m); });
  for (const d of [-.55, 0, .55]) {
    const X = zA - (1.32 - d), t = (pa - X) / .924, Y = pa + .383 * t, k = (X + .4142 * Y) / 1.4142;
    tube([[AY + d * 1.7, 13], [AY + d * 1.5, 6.6], [AY + d, 3.9], [AY + d, 1.32 - d], [yA + Y, 1.32 - d], [yA + Y - k, zA - X + k], [yA + Y - k, -6.5]], mV, rV);
    tube([[AY + d * 1.7, 13], [AY + d * 1.5, 6.6], [AY + d * .9, 3.9], [AY, -1.0]], mF, rF);
  }

  // --- Contours pour la vue transparente -----------------------------------------------------
  const lineM = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const lines = edges.map(m => { const l = new T.LineSegments(new T.EdgesGeometry(m.geometry, 32), lineM); l.visible = false; m.add(l); return l; });
  const inside = [pent, cell, rays];

  // --- État → pose ------------------------------------------------------------------------------
  const lerp = (a, b, t) => a + (b - a) * t, cl = t => Math.max(0, Math.min(1, t));
  const REST = { knob: 0, crank: 0, turn: 0, back: 0, cart: 0, leader: 0, lever: 0, spool: 0, safe: -1, free: 0, batt: 0, cells: 0, timer: 0, blind: 0, stopBtn: 0, lens: 0, lensBtn: 0, press: 0, speed: 3, mode: 1, ap: 5, focus: .225, comp: 0, asaBtn: 0, asaTurn: 0, mirror: 0, stop: 0, c1: 0, c2: 0, ghost: 0, bare: 0 };
  let ghostOn = null;
  function pose(P, time) {
    knob.position.y = 6.8 + P.knob * 1.35; knob.rotation.y = -P.turn; crank.rotation.z = -P.crank * 178 * D;
    door.rotation.y = P.back * 118 * D;
    cart.visible = P.cart > .02; cart.position.set(5.3, .74, -.22 - (1 - P.cart) * 6.5); cart.rotation.y = (1 - P.cart) * .5;
    film.visible = P.leader > .01; P.ghost > .5 ? rib.setDrawRange(11 * 6, 38 * 6) : rib.setDrawRange(0, Math.floor(P.leader * (path.length - 1)) * 6); spool.visible = sprk.visible = shaft.visible = P.ghost < .5; filmT.offset.x = -P.spool * .55;
    spool.rotation.y = -P.spool * 2.2; sprk.rotation.y = P.spool * 5;
    lever.rotation.y = P.lever * 160 * D; relIn.position.y = -P.press * .1;
    safeBar.visible = P.safe >= 0; safeBar.position.x = .4 - Math.max(0, P.safe) * .8;
    freeIn.position.y = P.free * .12; batt.position.y = -P.batt * 2.6; batt.rotation.y = -P.batt * 5; cells.forEach((c, i) => { c.position.y = .1 + i * .56 + P.cells * (.5 + i * .55); c.visible = P.batt > .03; });
    timerArm.rotation.z = P.timer * 115 * D; blind.visible = P.blind > .5; blindL.rotation.z = -P.blind * 70 * D;
    stopIn.position.x = .2 - P.stopBtn * .14; lensBtnIn.position.x = .12 - P.lensBtn * .1; asaBtnIn.position.y = -P.asaBtn * .12;
    lens.position.z = 3.35 + cl((P.lens - .35) / .65) * 5.5; lens.rotation.z = cl(P.lens / .35) * 54 * D;
    dial.rotation.y = -(P.speed - 3) * 21 * D; modeL.rotation.y = (19 + P.mode * 18) * D;
    apR.rotation.z = (7 - P.ap) * 8.2 * D; foR.rotation.z = P.focus * 170 * D; foR.position.z = 0; front.position.z = P.focus * .45;
    comp.rotation.y = -P.comp * 24 * D; asaRing.rotation.y = P.asaTurn;
    mir.rotation.x = lerp(45, 1, P.mirror) * D; setIris(lerp(1.4, 1.4 * 2 ** (P.ap / 2), P.stop));
    const home = i => .87 - i * .58, k = (c, i) => cl(c * 1.35 - (3 - i) * .115);
    c1.forEach((b, i) => { b.position.y = lerp(home(i), -1.62 - (i % 2) * .05, k(P.c1, i)); }); c2.forEach((b, i) => { b.position.y = lerp(1.62 + (i % 2) * .05, home(i), k(P.c2, i)); });
    const g = P.ghost; inside.forEach(o => o.visible = g > .04); film.renderOrder = 1; tunnel.visible = g < .5; coat.opacity = .82 - g * .62;
    glass.opacity = .3 * g + .02; lineM.opacity = g * .5; lines.forEach(l => l.visible = g > .02);
    shell.forEach(m => { m.opacity = 1 - g * (m.decal ? 1 : .94 + .05 * P.bare); m.transparent = m.decal || g > .01; m.depthWrite = g < .4 && !m.decal; });
    plate.visible = g < .3; glow.visible = P.bare > .5; shFrame.visible = true;
    inner.visible = irisG.visible = mir.visible = scr.visible = P.bare < .5; if (P.bare > .5) rays.visible = pent.visible = cell.visible = false; if (g > .5 && P.bare > .5) lines.forEach(l => l.visible = false);
    const on = P.mirror; mV.opacity = g * cl(1 - on * 3); mF.opacity = g * cl(on * 3 - 2) * (P.c1 > .5 && P.c2 < .5 ? 1 : .0); rayT.offset.x = -(time || 0) * .9;
    return g < .4;
  }
  const lone = on => { root.visible = !on; modeP.visible = modeD.visible = modeL.visible = !on; loneTab.visible = on; };
  return { root, deck: deckG, lone, parts, pose, REST, asaTex, cTex, dTex, SP, AP, textures: [asaTex, cTex, dTex, mTex, xd, nTex, memoT, lab], cell: gold };
}
