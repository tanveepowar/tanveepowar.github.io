// The two 3D models: the UAV chassis and the Cush-on-the-Go shells.
// Units are arbitrary for the chassis and inches for the headrest.
(function () {
  if (!window.THREE) return;
  const T = THREE;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BLUE = 0x86b4d0, GRAY = 0x9a9da1, NAVY = 0x2f58ad, DARK = 0x2c4252;
  const edge = new T.LineBasicMaterial({ color: 0x14202e });
  const mat = c => new T.MeshLambertMaterial({ color: c });

  // Add a mesh with CAD-style edge lines
  const put = (g, geo, m, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.add(new T.LineSegments(new T.EdgesGeometry(geo, 32), edge));
    g.add(o);
    return o;
  };
  const box = (g, m, w, h, d, x, y, z) => put(g, new T.BoxGeometry(w, h, d), m, x, y, z);
  const rr = (P, w, d, r) => {
    const p = new P(), a = w / 2, b = d / 2, q = Math.PI / 2;
    p.moveTo(-a + r, -b); p.lineTo(a - r, -b); p.absarc(a - r, -b + r, r, -q, 0);
    p.lineTo(a, b - r); p.absarc(a - r, b - r, r, 0, q);
    p.lineTo(-a + r, b); p.absarc(-a + r, b - r, r, q, 2 * q);
    p.lineTo(-a, -b + r); p.absarc(-a + r, -b + r, r, 2 * q, 3 * q);
    return p;
  };
  const extrude = (shape, depth) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 });

  // Shared renderer, drag to rotate, and a loop that only runs when needed
  function scene(host, opt) {
    const cv = host.querySelector('canvas');
    let rn;
    try { rn = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; }
    rn.setPixelRatio(Math.min(devicePixelRatio, 2));
    const s = { host, cv, scene: new T.Scene(), all: new T.Group(), cam: new T.PerspectiveCamera(28, 1, 1, 300), ry: opt.ry, rx: opt.rx, used: calm, w: 1, h: 1 };
    s.scene.add(s.all, new T.HemisphereLight(0xffffff, 0x6f8aa0, .75));
    const sun = new T.DirectionalLight(0xffffff, .65);
    sun.position.set(-6, 14, 9);
    s.scene.add(sun);
    let raf = 0, last = 0, seen = false, drag = null, moved = 0;
    const draw = t => {
      raf = 0;
      const dt = Math.min(50, t - last || 16);
      last = t;
      if (!s.used) s.ry += dt * .0002;
      s.all.rotation.y = s.ry;
      const busy = opt.frame(s, dt);
      rn.render(s.scene, s.cam);
      if (opt.after) opt.after(s);
      if (seen && (busy || !s.used)) s.ask();
    };
    s.ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const tilt = d => { s.rx = Math.max(-.2, Math.min(1.35, s.rx + d)); };
    cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; moved = 0; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved < 4) return;
      s.used = true; s.ry += dx * .009; tilt(dy * .006);
      drag = [e.clientX, e.clientY]; s.ask();
    });
    cv.addEventListener('pointerup', e => { if (drag && moved < 4 && opt.pick) opt.pick(s, e); drag = null; });
    cv.addEventListener('pointercancel', () => { drag = null; });
    cv.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] }[e.key];
      if (!d) return;
      e.preventDefault(); s.used = true; s.ry += d[0]; tilt(d[1]); s.ask();
    });
    new ResizeObserver(() => {
      s.w = host.clientWidth; s.h = host.clientHeight;
      if (!s.w || !s.h) return;
      rn.setSize(s.w, s.h, false);
      s.cam.aspect = s.w / s.h; s.cam.updateProjectionMatrix(); s.ask();
    }).observe(host);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) s.ask(); }).observe(host);
    host.classList.add('on');
    return s;
  }

  // ---------- UAV chassis ----------
  function chassis() {
    const slab = (w, d, r, h, hole) => {
      const p = rr(T.Shape, w, d, r);
      if (hole) p.holes.push(rr(T.Path, w - hole * 2, d - hole * 2, Math.max(r - hole, .02)));
      const g = extrude(p, h);
      g.rotateX(-Math.PI / 2);
      return g;
    };
    const parts = {}, mats = {};
    for (const [k, c] of [['body', BLUE], ['lid', GRAY], ['tray', NAVY]]) { parts[k] = new T.Group(); mats[k] = mat(c); }
    const { body, lid, tray } = parts, dark = mat(DARK);

    put(body, slab(10, 10, 1, .25), mats.body);
    put(body, slab(10, 10, 1, 2.75, .28), mats.body, 0, .25, 0);
    for (const [w, d, x, z] of [[3.2, 2, 1.6, -3], [2, 3, -3.4, -.6], [1.6, 1.6, 3.5, 2.6]]) put(body, slab(w, d, .03, 1.1, .16), mats.body, x, .25, z);
    for (const x of [-.9, .9]) for (const z of [.6, 2.4]) put(body, new T.CylinderGeometry(.24, .24, .55, 20), mats.body, x, .52, z);
    for (let q = 0; q < 4; q++) {
      const g = new T.Group();
      g.rotation.y = q * Math.PI / 2;
      body.add(g);
      for (const e of [-1, 1]) {
        const x = e * 3.2;
        box(g, mats.body, 1.7, 1.3, .1, x, 1.45, 5.05);
        box(g, mats.body, 1.7, .16, .45, x, 2.1, 5.2);
        box(g, mats.body, 1.7, .16, .45, x, .8, 5.2);
        box(g, mats.body, .16, 1.3, .3, x - e * .8, 1.45, 5.15);
        for (const h of [-.33, .38]) {
          const c = new T.CylinderGeometry(.17, .17, .06, 20);
          c.rotateX(Math.PI / 2);
          put(g, c, dark, x + h, 1.45, 5.1);
        }
      }
      if (q % 2) for (let i = 0; i < 6; i++) box(g, dark, .13, 1, .04, -1.25 + i * .5, 1.2, 5);
    }
    put(lid, slab(10, 10, 1, .3), mats.lid, 0, 3, 0);
    for (const e of [-1, 1]) {
      box(lid, mats.lid, .22, .5, 8.6, e * 1.75, 3.55, 0);
      box(lid, mats.lid, .45, .14, 8.6, e * 1.63, 3.82, 0);
    }
    for (const x of [-2.9, 2.9]) for (const z of [-4.2, 4.2]) put(lid, new T.CylinderGeometry(.15, .15, .02, 18), dark, x, 3.31, z);
    put(tray, slab(2.8, 8.4, .03, .2), mats.tray, 0, 3.34, 0);
    put(tray, slab(2.8, 8.4, .03, 1.75, .14), mats.tray, 0, 3.54, 0);
    box(tray, mats.tray, 1.2, .2, .7, 0, 3.44, 4.5);

    let to = 0, ap = 0, sel = null;
    const ray = new T.Raycaster(), api = { onpick: null };
    const s = scene(document.getElementById('uav3'), {
      ry: -.62, rx: .52,
      frame(s, dt) {
        const goal = sel ? Math.max(to, .8) : to;
        ap = calm ? goal : ap + (goal - ap) * Math.min(1, dt / 130);
        lid.position.y = ap * 3;
        tray.position.y = ap * 6;
        const z = 1 + ap * .38, D = 29 * z * Math.max(1, 1.02 / s.cam.aspect), cy = 2.1 + ap * 2.7;
        s.cam.position.set(0, cy + Math.sin(s.rx) * D, Math.cos(s.rx) * D);
        s.cam.lookAt(0, cy - .6 * z, 0);
        return Math.abs(goal - ap) > .002;
      },
      pick(s, e) {
        const r = s.cv.getBoundingClientRect();
        ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, s.cam);
        const hit = ray.intersectObjects(s.all.children, true).find(h => h.object.isMesh);
        const k = hit && Object.keys(parts).find(k => { let o = hit.object; while (o) { if (o === parts[k]) return true; o = o.parent; } return false; });
        if (api.onpick) api.onpick(k && k !== sel ? k : null);
      }
    });
    if (!s) return null;
    s.all.add(body, lid, tray);
    api.apart = v => { to = v; s.ask(); };
    api.select = k => {
      sel = k;
      for (const n in mats) {
        // Fade what isn't selected
        const off = k && n !== k;
        mats[n].transparent = !!off; mats[n].opacity = off ? .22 : 1; mats[n].needsUpdate = true;
      }
      s.ask();
    };
    return api;
  }

  // ---------- Headrest shells, in inches ----------
  function headrest() {
    const host = document.getElementById('cog3');
    const outer = new T.Group(), inner = new T.Group(), lines = new T.Group();
    const mo = mat(0x5b6f8e), mi = mat(BLUE);
    const o = rr(T.Shape, 12, 10, .5);
    o.holes.push(rr(T.Path, 6.5, 6.5, .02));
    put(outer, extrude(o, 2.5), mo, 0, 0, -1.25);
    // Raised side cushions bring the depth to 2.75
    for (const e of [-1, 1]) {
      const c = new T.Shape();
      c.moveTo(-.94, 0); c.quadraticCurveTo(-.5, .02, -.35, .18); c.quadraticCurveTo(0, .32, .35, .18); c.quadraticCurveTo(.5, .02, .94, 0);
      const g = extrude(c, 9.1);
      g.rotateX(Math.PI / 2);
      put(outer, g, mo, e * 4.56, 4.55, 1.25);
    }
    const front = rr(T.Shape, 6.46, 6.46, .02);
    front.holes.push(rr(T.Path, 2, 6, .999));
    put(inner, extrude(rr(T.Shape, 6.46, 6.46, .02), .75), mi, 0, 0, -1.25);
    put(inner, extrude(front, 1.75), mi, 0, 0, -.5);
    for (const e of [-1, 1]) box(inner, mi, 1, .12, 1, 0, e * 3.29, 0);

    // Dimension lines: [group, from, to, arrow axis, label]
    const dims = [
      [outer, [-6, -6.1, 1.25], [6, -6.1, 1.25], 'x', '12 in'],
      [outer, [-7.1, -5, 1.25], [-7.1, 5, 1.25], 'y', '10 in'],
      [outer, [6.9, 5.3, -1.25], [6.9, 5.3, 1.5], 'z', '2.75 in'],
      [inner, [-3.25, 4, 1.25], [3.25, 4, 1.25], 'x', '6.5 in'],
      [inner, [-1, 0, 1.3], [1, 0, 1.3], 'x', '2 in']
    ];
    const lm = new T.LineBasicMaterial({ color: 0x1b2a47 }), am = new T.MeshBasicMaterial({ color: 0x1b2a47 });
    const labels = dims.map(([g, a, b, ax, text]) => {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), k = new T.Group();
      k.add(new T.Line(new T.BufferGeometry().setFromPoints([A, B]), lm));
      for (const [p, d] of [[A, -1], [B, 1]]) {
        const c = new T.Mesh(new T.ConeGeometry(.12, .45, 10), am);
        if (ax === 'x') c.rotation.z = -d * Math.PI / 2;
        if (ax === 'y' && d < 0) c.rotation.z = Math.PI;
        if (ax === 'z') c.rotation.x = d * Math.PI / 2;
        c.position.copy(p); c.position[ax] -= d * .22;
        k.add(c);
      }
      g.add(k);
      const el = document.createElement('span');
      el.className = 'dl'; el.textContent = text; host.append(el);
      return { k, el, mid: A.clone().add(B).multiplyScalar(.5), w: .5 };
    });

    let to = 0, ap = 0, show = true;
    const v = new T.Vector3();
    const s = scene(host, {
      ry: -.55, rx: .3,
      frame(s, dt) {
        ap = calm ? to : ap + (to - ap) * Math.min(1, dt / 130);
        inner.position.z = ap * 7;
        s.all.position.z = -ap * 2.5;
        const D = 34 * Math.max(1, 1.25 / s.cam.aspect);
        s.cam.position.set(0, Math.sin(s.rx) * D, Math.cos(s.rx) * D);
        s.cam.lookAt(0, -.6, 0);
        return Math.abs(to - ap) > .002;
      },
      after(s) {
        for (const l of labels) {
          v.copy(l.mid); l.k.localToWorld(v); v.project(s.cam);
          l.el.style.transform = `translate(${(v.x + 1) / 2 * s.w}px,${(1 - v.y) / 2 * s.h}px) translate(-50%,-50%)`;
        }
      }
    });
    if (!s) return null;
    s.all.add(outer, inner);
    const api = {
      pull(on) { to = on ? 1 : 0; s.ask(); },
      dims(on) { for (const l of labels) { l.k.visible = on; l.el.hidden = !on; } s.ask(); }
    };
    return api;
  }

  window.Models = { chassis: chassis(), headrest: headrest() };
})();
