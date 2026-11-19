// ==========================================================================
// MO PHONG LAI XE SA HINH 3D (three.js) - 11 bai thi trong hinh
// Khoi tao luoi (lazy) khi mo tab "Sa hinh 3D" lan dau.
// ==========================================================================
(function () {
  const CFG = window.SAHINH_CONFIG;
  const DATA = window.SAHINH_DATA;
  const HAZ = window.SAHINH_HAZARD;
  const NOTES_KEY = 'b1_sahinh_bacha_notes';
  const VOICE_KEY = 'b1_sahinh_voice';
  const STEP = 0.5;
  const CAR = { len: 4.3, wid: 1.75, wb: 2.6, track: 1.5, maxSteer: 0.61 };

  // ------------------------------------------------------------------------
  // SA HINH: duong tam (centerline) dung bang "con rua" (thang + cung tron)
  // th tang = re phai; huong toi f = (cos th, sin th) tren mat phang x-z
  // ------------------------------------------------------------------------
  function buildCourse() {
    const pts = [];
    let x = 0, z = 0, th = 0, s = 0, w = 5;
    const push = () => pts.push({ x, z, th, s, w, h: 0 });
    const straight = (len) => {
      const n = Math.round(len / STEP);
      for (let i = 0; i < n; i++) { x += Math.cos(th) * STEP; z += Math.sin(th) * STEP; s += STEP; push(); }
    };
    const arc = (R, deg) => { // deg > 0: re phai
      const ang = Math.abs(deg) * Math.PI / 180;
      const n = Math.max(2, Math.round(ang * R / STEP));
      const dth = (deg * Math.PI / 180) / n, ds = ang * R / n;
      for (let i = 0; i < n; i++) {
        th += dth / 2; x += Math.cos(th) * ds; z += Math.sin(th) * ds; th += dth / 2; s += ds; push();
      }
    };

    const M = {};
    push();
    M.startLine = 6;
    M.walkStop = 24;
    M.zebra = [25, 29];
    M.slope = { up0: 41, up1: 55, top1: 59, down1: 71, H: 1.4 };
    M.hillStop = 51;
    straight(80);
    arc(10, 90); straight(8);
    M.strip = [s + 1, s + 13]; straight(14);
    w = 4.5; M.L = [s]; arc(5, 90); straight(5); arc(5, -90); M.L.push(s); w = 5;
    straight(10);
    M.lightStop = s + 8; straight(9);
    M.turn = { x, z, th };
    arc(7, 90); straight(6);
    straight(10);
    w = 4.5; M.S = [s]; arc(8, -90); arc(8, 90); M.S.push(s); w = 5;
    straight(12);
    M.bayDoc = s + 9; straight(26);
    arc(10, 90); straight(10);
    M.railStop = s + 6; M.rails = s + 8.5; straight(74);
    arc(10, 90); straight(6);
    M.gear0 = s; straight(56); straight(6);
    M.bayNgang = s + 11; straight(28);
    M.finish = s + 10; straight(16);

    const sl = M.slope;
    for (const p of pts) {
      if (p.s < sl.up0 || p.s > sl.down1) p.h = 0;
      else if (p.s < sl.up1) p.h = sl.H * (p.s - sl.up0) / (sl.up1 - sl.up0);
      else if (p.s < sl.top1) p.h = sl.H;
      else p.h = sl.H * (1 - (p.s - sl.top1) / (sl.down1 - sl.top1));
    }
    return { pts, M, length: s };
  }

  const course = buildCourse();
  const P = course.pts, M = course.M;

  function idxAtS(s) {
    let lo = 0, hi = P.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (P[mid].s <= s) lo = mid; else hi = mid - 1; }
    return lo;
  }
  function frameAt(s) {
    const i = Math.min(idxAtS(s), P.length - 2), a = P[i], b = P[i + 1];
    const t = Math.max(0, Math.min(1, (s - a.s) / ((b.s - a.s) || 1)));
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, th: a.th + (b.th - a.th) * t, h: a.h + (b.h - a.h) * t, w: a.w, s, i };
  }
  const fwd = (th) => ({ x: Math.cos(th), z: Math.sin(th) });
  const rgt = (th) => ({ x: -Math.sin(th), z: Math.cos(th) });
  const offset = (p, along, lat) => {
    const f = fwd(p.th), r = rgt(p.th);
    return { x: p.x + f.x * along + r.x * lat, z: p.z + f.z * along + r.z * lat };
  };
  function nearest(x, z, hint, win) {
    let best = hint, bd = Infinity;
    const a = Math.max(0, hint - win), b = Math.min(P.length - 1, hint + win);
    for (let i = a; i <= b; i++) {
      const dx = x - P[i].x, dz = z - P[i].z, d = dx * dx + dz * dz;
      if (d < bd) { bd = d; best = i; }
    }
    const p = P[best], dx = x - p.x, dz = z - p.z;
    return {
      i: best, p,
      lat: dx * -Math.sin(p.th) + dz * Math.cos(p.th),
      along: p.s + dx * Math.cos(p.th) + dz * Math.sin(p.th)
    };
  }
  function nearestGlobal(x, z) { return nearest(x, z, P.length >> 1, P.length); }

  // ------------------------------------------------------------------------
  // CHUONG XE (ghep doc / ghep ngang): hinh chu nhat + cac vach (tru mieng chuong)
  // ------------------------------------------------------------------------
  function makeBay(sCenter, type) {
    const p = frameAt(sCenter), f = fwd(p.th), r = rgt(p.th);
    let c, u, v, hl, hw;
    if (type === 'doc') { // chuong vuong goc voi duong, ben phai
      hl = 2.9; hw = 1.4;
      c = offset(p, 0, p.w / 2 + 0.2 + hl); u = r; v = f;
    } else { // chuong song song, ben phai
      hl = 3.5; hw = 1.3;
      c = offset(p, 0, p.w / 2 + 0.1 + hw); u = f; v = r;
    }
    const corner = (a, b) => ({ x: c.x + u.x * a + v.x * b, z: c.z + u.z * a + v.z * b });
    let segs;
    if (type === 'doc') { // mieng chuong o phia duong: a = -hl
      segs = [[corner(-hl, -hw), corner(hl, -hw)], [corner(-hl, hw), corner(hl, hw)], [corner(hl, -hw), corner(hl, hw)]];
    } else { // mieng chuong o phia duong: b = -hw
      segs = [[corner(-hl, hw), corner(hl, hw)], [corner(-hl, -hw), corner(-hl, hw)], [corner(hl, -hw), corner(hl, hw)]];
    }
    return {
      type, c, u, v, hl, hw, segs, roadDir: { x: -r.x, z: -r.z },
      inside(pt) {
        const dx = pt.x - c.x, dz = pt.z - c.z;
        return Math.abs(dx * u.x + dz * u.z) <= hl && Math.abs(dx * v.x + dz * v.z) <= hw;
      },
      corners: [corner(-hl, -hw), corner(hl, -hw), corner(hl, hw), corner(-hl, hw)]
    };
  }
  const bays = { doc: makeBay(M.bayDoc, 'doc'), ngang: makeBay(M.bayNgang, 'ngang') };

  function distToSeg(pt, a, b) {
    const abx = b.x - a.x, abz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((pt.x - a.x) * abx + (pt.z - a.z) * abz) / (abx * abx + abz * abz)));
    const dx = pt.x - (a.x + abx * t), dz = pt.z - (a.z + abz * t);
    return Math.sqrt(dx * dx + dz * dz);
  }

  // ------------------------------------------------------------------------
  // CAC BAI THI: vi tri (s) tren sa hinh
  // ------------------------------------------------------------------------
  const STATION_GEO = {
    xuatphat: { enter: 0, anchor: M.startLine - 2.4 },
    nguoidibo: { enter: M.walkStop - 14, anchor: M.walkStop - 2.4, line: M.walkStop },
    doc: { enter: M.hillStop - 10, anchor: M.hillStop - 2.4, line: M.hillStop },
    vetbanh: { enter: M.strip[0] - 10, anchor: M.strip[0] - 2 },
    ngatu: { enter: M.lightStop - 14, anchor: M.lightStop - 2.4, line: M.lightStop },
    cong: { enter: M.S[0] - 10, anchor: M.S[0] - 1 },
    ghepdoc: { enter: M.bayDoc - 14, anchor: M.bayDoc - 3, bay: bays.doc },
    duongsat: { enter: M.railStop - 14, anchor: M.railStop - 2.4, line: M.railStop },
    tangtoc: { enter: M.gear0 - 8, anchor: M.gear0 - 2 },
    ghepngang: { enter: M.bayNgang - 16, anchor: M.bayNgang - 5, bay: bays.ngang },
    ketthuc: { enter: M.finish - 14, anchor: M.finish - 3, line: M.finish }
  };
  const stations = DATA.map(d => Object.assign({}, d, STATION_GEO[d.id]));

  // ------------------------------------------------------------------------
  // ENGINE
  // ------------------------------------------------------------------------
  const Sim = {
    inited: false,
    visible: false,
    mode: 'idle',          // idle | drive | tour | done
    camMode: 'chase',
    keys: {},
    notes: {},
    voiceOn: true,

    show() {
      this.visible = true;
      if (!this.inited) this.setup();
      this.onResize();
      this.lastT = performance.now();
      if (!this.raf) this.raf = requestAnimationFrame(t => this.loop(t));
    },
    hide() {
      this.visible = false;
      if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      this.stopSiren();
    },

    setup() {
      this.inited = true;
      try { this.notes = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); } catch (e) { this.notes = {}; }
      this.voiceOn = localStorage.getItem(VOICE_KEY) !== 'off';

      this.stage = document.getElementById('sim-stage');
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.stage.insertBefore(renderer.domElement, this.stage.firstChild);
      this.renderer = renderer;
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0xbfdcf5);
      this.scene.fog = new THREE.Fog(0xbfdcf5, 80, 220);
      this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);

      this.scene.add(new THREE.HemisphereLight(0xffffff, 0x5d7a4a, 0.85));
      const sun = new THREE.DirectionalLight(0xffffff, 0.6);
      sun.position.set(40, 80, 20);
      this.scene.add(sun);

      this.buildWorld();
      this.buildCar();
      this.buildPanel();
      this.bindControls();
      this.minimap = document.getElementById('sim-minimap');
      this.prepMinimap();
      window.addEventListener('resize', () => this.visible && this.onResize());
      document.getElementById('sim-voice-toggle').checked = this.voiceOn;
      this.reset('idle');
    },

    onResize() {
      const w = this.stage.clientWidth, h = this.stage.clientHeight;
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    },

    // ---------------------------------------------------------------- WORLD
    buildWorld() {
      const S = this.scene;
      const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
      const basic = (c) => new THREE.MeshBasicMaterial({ color: c });
      const xs = P.map(p => p.x), zs = P.map(p => p.z);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat(0x86b36f));
      ground.rotation.x = -Math.PI / 2; ground.position.set(cx, 0, cz);
      S.add(ground);

      // Duong + vien trang
      const ribbon = (i0, i1, latA, latB, y, material) => {
        const pos = [], idx = [];
        for (let i = i0; i <= i1; i++) {
          const p = P[i], a = offset(p, 0, latA(p)), b = offset(p, 0, latB(p));
          pos.push(a.x, p.h + y, a.z, b.x, p.h + y, b.z);
          if (i > i0) { const k = (i - i0) * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, material); m.material.side = THREE.DoubleSide;
        S.add(m); return m;
      };
      const last = P.length - 1;
      ribbon(0, last, p => -p.w / 2, p => p.w / 2, 0.02, mat(0x5b6168));
      ribbon(0, last, p => -p.w / 2, p => -p.w / 2 + 0.15, 0.04, basic(0xffffff));
      ribbon(0, last, p => p.w / 2 - 0.15, p => p.w / 2, 0.04, basic(0xffffff));

      // Thanh doc hai ben doan doc
      const i0 = idxAtS(M.slope.up0), i1 = idxAtS(M.slope.down1);
      for (const side of [-1, 1]) {
        const pos = [], idx = [];
        for (let i = i0; i <= i1; i++) {
          const p = P[i], a = offset(p, 0, side * p.w / 2);
          pos.push(a.x, p.h + 0.02, a.z, a.x, 0, a.z);
          if (i > i0) { const k = (i - i0) * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setIndex(idx); g.computeVertexNormals();
        S.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x8a8f96, side: THREE.DoubleSide })));
      }

      // Hop dinh huong theo duong: dai doc theo "th", rong theo phuong ngang
      const box = (x, z, yBottom, th, len, wid, hgt, material) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(len, hgt, wid), material);
        m.position.set(x, yBottom + hgt / 2, z); m.rotation.y = -th; S.add(m); return m;
      };
      const crossLine = (s, color, depth = 0.4) => {
        const p = frameAt(s); box(p.x, p.z, p.h + 0.03, p.th, depth, p.w, 0.03, basic(color));
      };
      const segLine = (a, b, color = 0xffffff, wid = 0.15) => {
        const len = Math.hypot(b.x - a.x, b.z - a.z), th = Math.atan2(b.z - a.z, b.x - a.x);
        box((a.x + b.x) / 2, (a.z + b.z) / 2, 0.035, th, len + wid, wid, 0.02, basic(color));
      };

      // Bien bao (sprite chu)
      const label = (text, sub, color) => {
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160;
        const c = cv.getContext('2d');
        c.fillStyle = color || '#1d4ed8'; c.fillRect(0, 0, 512, 160);
        c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(6, 6, 500, 148);
        c.fillStyle = '#fff'; c.textAlign = 'center';
        c.font = 'bold 54px sans-serif'; c.fillText(text, 256, sub ? 70 : 98);
        if (sub) { c.font = '34px sans-serif'; c.fillText(sub, 256, 126); }
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv) }));
        sp.scale.set(2.8, 0.88, 1); return sp;
      };
      const sign = (s, text, sub, color, side = 1) => {
        const p = frameAt(s), o = offset(p, 0, side * (p.w / 2 + 1.6));
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6), mat(0x666666));
        post.position.set(o.x, p.h + 1.3, o.z); S.add(post);
        const l = label(text, sub, color); l.position.set(o.x, p.h + 2.9, o.z); S.add(l);
      };

      stations.forEach(st => sign(st.anchor, `Bài ${st.no}`, st.name.length > 22 ? st.name.slice(0, 21) + '…' : st.name));

      // 1. Xuat phat
      crossLine(M.startLine, 0xffffff, 0.5);
      // 2. Nguoi di bo
      crossLine(M.walkStop, 0xffffff);
      { // vach di bo (ngua van)
        const p = frameAt((M.zebra[0] + M.zebra[1]) / 2);
        for (let lat = -p.w / 2 + 0.5; lat < p.w / 2; lat += 1.0) {
          const o = offset(p, 0, lat); box(o.x, o.z, 0.03, p.th, 3.6, 0.5, 0.02, basic(0xffffff));
        }
      }
      // 3. Doc
      crossLine(M.hillStop, 0xffffff);
      // 4. Vet banh xe (ben phai)
      {
        const a = idxAtS(M.strip[0]), b = idxAtS(M.strip[1]);
        ribbon(a, b, () => 0.65, () => 1.05, 0.06, mat(0xe5892b));
      }
      // 5. Nga tu + den
      {
        const T = M.turn, f = fwd(T.th), r = rgt(T.th);
        const C = { x: T.x + f.x * 7, z: T.z + f.z * 7 };
        const roadMat = mat(0x5b6168);
        box(T.x + f.x * 12, T.z + f.z * 12, 0, T.th, 24, 10, 0.012, roadMat);         // truc doc
        box(C.x - r.x * 3, C.z - r.z * 3, 0, T.th + Math.PI / 2, 26, 10, 0.012, roadMat); // truc ngang
        crossLine(M.lightStop, 0xffffff);
        const lp = frameAt(M.lightStop), o = offset(lp, -0.6, lp.w / 2 + 0.9);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2), mat(0x333333));
        pole.position.set(o.x, 1.6, o.z); S.add(pole);
        const house = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.4, 0.5), mat(0x111111));
        house.position.set(o.x, 3.6, o.z); S.add(house);
        this.lamps = {};
        [['red', 0xff2a2a, 4.05], ['yellow', 0xffc400, 3.6], ['green', 0x18d860, 3.15]].forEach(([k, c, y]) => {
          const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), new THREE.MeshBasicMaterial({ color: 0x222222 }));
          m.position.set(o.x - f.x * 0.26, y, o.z - f.z * 0.26); m.userData.on = c; S.add(m); this.lamps[k] = m;
        });
      }
      // 6. Chu S: vien da co san
      // 7, 10. Chuong xe
      for (const bay of [bays.doc, bays.ngang]) {
        const th = Math.atan2(bay.u.z, bay.u.x);
        box(bay.c.x, bay.c.z, 0, th, bay.hl * 2, bay.hw * 2, 0.018, mat(0x6b7178));
        bay.segs.forEach(([a, b]) => segLine(a, b, 0xffffff, 0.15));
      }
      // 8. Duong sat
      {
        crossLine(M.railStop, 0xffffff);
        const p = frameAt(M.rails);
        for (const d of [-0.72, 0.72]) {
          const o = offset(p, d, 0); box(o.x, o.z, 0.03, p.th, 0.12, 16, 0.12, mat(0x9aa3ad));
        }
        for (let k = -7; k <= 7; k += 1) {
          const o = offset(p, 0, k); box(o.x, o.z, 0.025, p.th, 2.2, 0.25, 0.06, mat(0x6b4f33));
        }
        sign(M.railStop - 4, 'ĐƯỜNG SẮT', 'Dừng trước vạch', '#b91c1c', -1);
      }
      // 9. Tang toc: vach vang tai 0 / 25 / 50 m
      [[0, 'BẮT ĐẦU', 'Tăng tốc'], [25, '25 m', 'Giảm tốc'], [50, '50 m', 'Hết bài']].forEach(([d, t, sub]) => {
        crossLine(M.gear0 + d, 0xfacc15, 0.3); if (d) sign(M.gear0 + d, t, sub, '#a16207', -1);
      });
      // 11. Ket thuc
      crossLine(M.finish, 0xffffff, 0.6);
      sign(M.finish + 1, 'KẾT THÚC', 'Bật xi nhan phải', '#047857', -1);
    },

    buildCar() {
      const g = new THREE.Group();
      const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
      const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
      add(new THREE.BoxGeometry(CAR.len, 0.62, CAR.wid), mat(0xd62828), 0, 0.62, 0);
      add(new THREE.BoxGeometry(2.2, 0.62, CAR.wid - 0.12), mat(0x1e293b), -0.25, 1.23, 0);
      add(new THREE.BoxGeometry(1.0, 0.28, 0.5), mat(0xfacc15), -0.25, 1.68, 0); // bien "SAT HACH"
      const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16);
      wheelGeo.rotateX(Math.PI / 2);
      const wm = mat(0x111111);
      this.frontWheels = [];
      for (const [x, z] of [[CAR.wb / 2, -CAR.track / 2], [CAR.wb / 2, CAR.track / 2], [-CAR.wb / 2, -CAR.track / 2], [-CAR.wb / 2, CAR.track / 2]]) {
        const holder = new THREE.Group(); holder.position.set(x, 0.32, z);
        holder.add(new THREE.Mesh(wheelGeo, wm)); g.add(holder);
        if (x > 0) this.frontWheels.push(holder);
      }
      const lamp = (c, x, z) => add(new THREE.BoxGeometry(0.08, 0.16, 0.3), new THREE.MeshBasicMaterial({ color: c }), x, 0.72, z);
      this.lights = {
        fl: lamp(0x553300, CAR.len / 2 + 0.01, -0.72), fr: lamp(0x553300, CAR.len / 2 + 0.01, 0.72),
        rl: lamp(0x553300, -CAR.len / 2 - 0.01, -0.72), rr: lamp(0x553300, -CAR.len / 2 - 0.01, 0.72),
        brake: lamp(0x550000, -CAR.len / 2 - 0.01, 0), rev: lamp(0x444444, -CAR.len / 2 - 0.01, -0.35)
      };
      add(new THREE.BoxGeometry(0.06, 0.18, 0.4), new THREE.MeshBasicMaterial({ color: 0xffffee }), CAR.len / 2 + 0.01, 0.72, -0.4);
      add(new THREE.BoxGeometry(0.06, 0.18, 0.4), new THREE.MeshBasicMaterial({ color: 0xffffee }), CAR.len / 2 + 0.01, 0.72, 0.4);
      g.rotation.order = 'YZX';
      this.carMesh = g;
      this.scene.add(g);
    },

    // ---------------------------------------------------------------- STATE
    reset(mode) {
      const st0 = frameAt(2);
      this.car = { x: st0.x, z: st0.z, th: st0.th, v: 0, steer: 0, gear: 'P', idx: st0.i };
      this.sig = { left: false, right: false, hazard: false, belt: false };
      this.score = 100; this.disq = null; this.log = [];
      this.time = 0; this.maxS = 0; this.stIdx = -1;
      this.stState = {};
      stations.forEach(s => { this.stState[s.id] = {}; });
      this.lightOffset = Math.random() * 25;
      this.hazard = { at: M.railStop + 10 + Math.random() * 40, phase: 'wait', t: 0 };
      this.overT = 0;
      this.tour = { s: 2, pause: 0, next: 0 };
      this.mode = mode;
      this.hideToast(); this.stopSiren();
      document.getElementById('sim-hazard-banner').classList.remove('show');
      this.renderLog();
      this.updateOverlay();
      this.selectStation(0, false);
    },

    start(mode) {
      this.reset(mode);
      if (mode === 'drive') {
        this.toast('Có lệnh xuất phát!', 'Thắt dây an toàn (B) → Xi nhan trái (Q) → Về số D (Z) → Đi (↑)', 'info');
        this.speak('Có lệnh xuất phát. Thắt dây an toàn, bật xi nhan trái.');
      }
      this.stage.focus();
    },

    penalty(pts, msg) {
      if (this.mode !== 'drive') return;
      const st = stations[Math.max(0, this.stIdx)];
      this.score -= pts;
      this.log.push({ pts, msg, st: st ? st.no : '' });
      this.toast(`−${pts} điểm`, msg, 'bad');
      this.beep(220, 0.25);
      this.renderLog();
    },
    good(msg) {
      if (this.mode !== 'drive') return;
      this.log.push({ pts: 0, msg, st: stations[Math.max(0, this.stIdx)].no });
      this.toast('Tốt!', msg, 'good');
      this.renderLog();
    },
    disqualify(msg) {
      if (this.mode !== 'drive' || this.disq) return;
      this.disq = msg;
      this.log.push({ pts: 'TQ', msg: 'TRUẤT QUYỀN: ' + msg, st: stations[Math.max(0, this.stIdx)].no });
      this.toast('TRUẤT QUYỀN THI', msg + ' (bạn vẫn có thể lái tiếp để luyện)', 'bad');
      this.beep(160, 0.6);
      this.renderLog();
    },

    // ---------------------------------------------------------------- LOOP
    loop(t) {
      this.raf = requestAnimationFrame(tt => this.loop(tt));
      const dt = Math.min(0.05, (t - this.lastT) / 1000);
      this.lastT = t;
      this.blink = (t % 800) < 400;
      if (this.mode === 'drive') { this.physics(dt); this.time += dt; this.judge(dt); }
      else if (this.mode === 'tour') this.tourStep(dt);
      this.updateLight();
      this.updateCarMesh();
      this.updateCamera(dt);
      this.updateHud();
      this.drawMinimap();
      this.renderer.render(this.scene, this.camera);
    },

    heightAt(x, z) {
      const n = nearest(x, z, this.car.idx, 40);
      return Math.abs(n.lat) < n.p.w / 2 + 0.3 ? n.p.h : 0;
    },

    physics(dt) {
      const c = this.car, k = this.keys;
      // Lai
      if (k.left) c.steer = Math.max(-CAR.maxSteer, c.steer - 1.3 * dt);
      else if (k.right) c.steer = Math.min(CAR.maxSteer, c.steer + 1.3 * dt);
      else c.steer -= Math.sign(c.steer) * Math.min(Math.abs(c.steer), 1.1 * dt);

      const f = fwd(c.th);
      const hF = this.heightAt(c.x + f.x * CAR.wb / 2, c.z + f.z * CAR.wb / 2);
      const hR = this.heightAt(c.x - f.x * CAR.wb / 2, c.z - f.z * CAR.wb / 2);
      c.pitch = Math.atan2(hF - hR, CAR.wb);
      c.y = (hF + hR) / 2;

      const brake = k.brake;
      let a = -9.8 * Math.sin(c.pitch) - 0.15 * c.v;
      if (c.gear === 'D' || c.gear === 'R') {
        const dir = c.gear === 'D' ? 1 : -1, vmax = c.gear === 'D' ? 14 : 3;
        if (k.gas) a += dir * 3.2 * Math.max(0, 1 - (dir * c.v) / vmax);
        else if (!brake && dir * c.v < 1.4) a += dir * 0.8; // xe so tu dong tu bo
      }
      if (c.gear === 'P') { c.v = 0; a = 0; }
      if (brake) {
        const bd = 7 * dt;
        if (Math.abs(c.v) <= bd + Math.abs(a) * dt) { c.v = 0; a = 0; }
        else c.v -= Math.sign(c.v) * bd;
      }
      c.v += a * dt;
      c.th += c.v * Math.tan(c.steer) / CAR.wb * dt;
      const f2 = fwd(c.th);
      c.x += f2.x * c.v * dt; c.z += f2.z * c.v * dt;
      c.idx = nearest(c.x, c.z, c.idx, 30).i;
    },

    // Diem tren xe (along, lat) -> toa do the gioi
    carPt(along, lat) {
      const c = this.car, f = fwd(c.th), r = rgt(c.th);
      return { x: c.x + f.x * along + r.x * lat, z: c.z + f.z * along + r.z * lat };
    },
    wheels() {
      return [[1, -1], [1, 1], [-1, -1], [-1, 1]].map(([a, b]) => this.carPt(a * CAR.wb / 2, b * CAR.track / 2));
    },

    // ---------------------------------------------------------------- CHAM DIEM
    judge(dt) {
      const c = this.car;
      const cen = nearest(c.x, c.z, c.idx, 30);
      const fp = this.carPt(CAR.len / 2, 0);
      const front = nearest(fp.x, fp.z, c.idx, 30);
      const frontS = front.along;
      const prevFront = this.prevFront === undefined ? frontS : this.prevFront;
      this.prevFront = frontS;
      const crossed = (s) => prevFront < s && frontS >= s;
      const stopped = Math.abs(c.v) < 0.05;
      this.offRoad = Math.abs(cen.lat) > cen.p.w / 2 + 1.5;

      this.maxS = Math.max(this.maxS, cen.along);
      let k = -1;
      stations.forEach((st, i) => { if (this.maxS >= st.enter) k = i; });
      if (k !== this.stIdx) { this.stIdx = k; this.onEnterStation(stations[k]); }

      const S = this.stState;
      // Dung tai vach (bai 2, 3, 8)
      const stopLine = (id, onStop) => {
        const st = STATION_GEO[id], ss = S[id], d = st.line - frontS;
        if (!ss.state) {
          if (stopped && d > -1.5 && d < 2.5 && c.gear !== 'P') {
            ss.state = 'stopped'; ss.stopFront = frontS; ss.wait = 0;
            if (d < 0) this.penalty(5, 'Dừng xe vượt quá vạch dừng');
            else if (d > CFG.stopToleranceM) this.penalty(5, `Dừng chưa tới vạch (cách ${Math.round(d * 100)} cm > 50 cm)`);
            else this.good(`Dừng chuẩn: cách vạch ${Math.round(d * 100)} cm`);
          } else if (d < -1.5) { ss.state = 'done'; this.disqualify('Không dừng xe tại vạch dừng'); }
        } else if (ss.state === 'stopped') {
          if (onStop) onStop(ss, d);
          if (d < -2) ss.state = 'done';
        }
      };

      // 1. Xuat phat
      const s1 = S.xuatphat;
      if (crossed(M.startLine)) {
        if (!this.sig.belt) this.penalty(5, 'Không thắt dây an toàn');
        if (!this.sig.left) this.penalty(5, 'Không bật xi nhan trái khi xuất phát');
        s1.crossed = true;
      }
      if (!s1.crossed && !s1.late && this.time > 20) { s1.late = true; this.penalty(5, 'Quá 20 giây chưa xuất phát'); }
      if (crossed(M.startLine + 12) && this.sig.left) this.penalty(5, 'Không tắt xi nhan trái sau khi xuất phát');

      // 2. Nguoi di bo
      if (this.stIdx >= 1) stopLine('nguoidibo');
      // 3. Doc
      if (this.stIdx >= 2) stopLine('doc', (ss, d) => {
        if (d > -0.2) {
          ss.wait += dt;
          if (ss.wait > CFG.hillStartMaxSec && !ss.timeout) { ss.timeout = true; this.disqualify('Quá 30 giây chưa khởi hành ngang dốc'); }
        }
        if (frontS < ss.stopFront - CFG.rollbackMaxM && !ss.rolled) { ss.rolled = true; this.disqualify('Xe tụt dốc quá 50 cm'); }
      });
      // 4. Vet banh + duong vuong goc
      const s4 = S.vetbanh;
      const frw = this.carPt(CAR.wb / 2, CAR.track / 2), frn = nearest(frw.x, frw.z, c.idx, 30);
      for (const frac of [0.3, 0.7]) {
        const sCheck = M.strip[0] + (M.strip[1] - M.strip[0]) * frac;
        const key = 'chk' + frac;
        if (!s4[key] && frn.along >= sCheck && Math.abs(frn.along - sCheck) < 1) {
          s4[key] = true;
          if (Math.abs(frn.lat - 0.85) > 0.32 && !s4.failed) { s4.failed = true; this.penalty(5, 'Bánh xe bên phụ không đi qua vệt bánh xe'); }
          else if (frac === 0.7 && !s4.failed) this.good('Bánh xe đi đúng vệt');
        }
      }
      this.lineCheck('vetbanh', M.L[0], M.L[1]);
      // 5. Nga tu
      const s5 = S.ngatu, light = this.lightState();
      if (crossed(M.lightStop)) {
        if (light === 'red') this.penalty(10, 'Vượt đèn đỏ');
        if (!this.sig.right) this.penalty(5, 'Không bật xi nhan phải khi rẽ phải');
        s5.crossed = true;
      }
      if (!s5.crossed && !s5.stopChecked && stopped && light !== 'green') {
        const d = M.lightStop - frontS;
        if (d > -1.5 && d < 2.5) {
          s5.stopChecked = true;
          if (d < 0) this.penalty(5, 'Dừng xe vượt vạch khi đèn đỏ');
          else if (d > CFG.stopToleranceM) this.penalty(5, 'Dừng chưa tới vạch (cách > 50 cm)');
          else this.good('Dừng đèn đỏ đúng vị trí');
        }
      }
      // 6. Chu S
      this.lineCheck('cong', M.S[0], M.S[1]);
      // 7, 10. Ghep xe
      this.parkCheck('ghepdoc', bays.doc, cen.along, dt);
      this.parkCheck('ghepngang', bays.ngang, cen.along, dt);
      // 8. Duong sat
      if (this.stIdx >= 7) stopLine('duongsat');
      // 9. Tang toc
      const s9 = S.tangtoc, kmh = Math.abs(c.v) * 3.6;
      if (frontS >= M.gear0 && frontS < M.gear0 + 25) s9.max = Math.max(s9.max || 0, kmh);
      if (crossed(M.gear0 + 25)) {
        if ((s9.max || 0) < CFG.gearUpKmh) this.penalty(5, `Không tăng tốc trên ${CFG.gearUpKmh} km/h trong 25 m đầu`);
        else this.good(`Tăng tốc đạt ${Math.round(s9.max)} km/h`);
      }
      if (crossed(M.gear0 + 50)) {
        if (kmh >= CFG.gearDownKmh) this.penalty(5, `Không giảm tốc dưới ${CFG.gearDownKmh} km/h trong 25 m sau`);
        else this.good('Giảm tốc đúng quy định');
      }
      // 11. Ket thuc
      if (crossed(M.finish)) {
        if (!this.sig.right) this.penalty(5, 'Không bật xi nhan phải khi qua vạch kết thúc');
        this.finish();
      }

      // Qua toc do (tru bai thay doi so)
      const inGear = frontS > M.gear0 - 2 && frontS < M.gear0 + 56;
      if (kmh > CFG.speedLimitKmh + 0.5 && !inGear) {
        this.overT += dt;
        if (this.overT >= CFG.overSpeedEverySec) { this.overT = 0; this.penalty(1, `Quá tốc độ ${CFG.speedLimitKmh} km/h (mỗi 3 giây −1)`); }
      } else this.overT = 0;

      this.hazardStep(dt, cen.along);
    },

    lineCheck(id, s0, s1) {
      const ss = this.stState[id];
      let touching = false;
      for (const w of this.wheels()) {
        const n = nearest(w.x, w.z, this.car.idx, 30);
        if (n.along >= s0 && n.along <= s1 && Math.abs(n.lat) + 0.11 > n.p.w / 2) touching = true;
      }
      if (touching && !ss.touching) this.penalty(5, 'Bánh xe đè vạch giới hạn');
      ss.touching = touching;
    },

    parkCheck(id, bay, centerS, dt) {
      const st = STATION_GEO[id], ss = this.stState[id], idx = stations.findIndex(s => s.id === id);
      if (this.stIdx < idx || ss.done) return;
      if (ss.t0 === undefined) ss.t0 = this.time;
      // de vach chuong
      let touching = false;
      for (const w of this.wheels()) if (bay.segs.some(([a, b]) => distToSeg(w, a, b) < 0.18)) touching = true;
      if (touching && !ss.touching) this.penalty(5, 'Bánh xe đè vạch chuồng');
      ss.touching = touching;
      // vao chuong
      const corners = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => this.carPt(a * CAR.len / 2, b * CAR.wid / 2));
      const inside = corners.every(p => bay.inside(p));
      const f = fwd(this.car.th);
      const reversedIn = bay.type === 'ngang' || (f.x * bay.roadDir.x + f.z * bay.roadDir.z) > 0.7;
      if (inside && Math.abs(this.car.v) < 0.05) {
        ss.still = (ss.still || 0) + dt;
        if (ss.still > 0.8) {
          ss.done = true;
          if (!reversedIn) this.penalty(5, 'Phải LÙI xe vào chuồng (đầu xe hướng ra đường)');
          else this.good('Ghép xe vào chuồng thành công');
        }
      } else ss.still = 0;
      if (!ss.late && this.time - ss.t0 > CFG.parkingMaxSec) { ss.late = true; this.penalty(5, 'Quá 2 phút chưa ghép xong'); }
      if (!ss.done && centerS > st.anchor + 24) { ss.done = true; this.disqualify('Bỏ bài ghép xe / không ghép được xe vào chuồng'); }
    },

    hazardStep(dt, centerS) {
      const H = this.hazard, c = this.car;
      if (H.phase === 'wait' && centerS >= H.at) {
        H.phase = 'alarm'; H.t = 0; H.ok = false;
        document.getElementById('sim-hazard-banner').classList.add('show');
        this.startSiren();
      } else if (H.phase === 'alarm') {
        H.t += dt;
        if (!H.ok && this.sig.hazard && Math.abs(c.v) < 0.05) H.ok = true;
        if (H.t >= CFG.hazardReactSec && !H.judged) {
          H.judged = true;
          if (!H.ok) this.penalty(10, 'Không dừng xe + bật đèn cảnh báo trong 3 giây');
          else this.good('Xử lý tình huống nguy hiểm đúng');
        }
        if (H.t >= 6) {
          H.phase = 'after'; H.x = c.x; H.z = c.z;
          document.getElementById('sim-hazard-banner').classList.remove('show');
          this.stopSiren();
          this.toast('Hết tình huống', 'TẮT đèn cảnh báo (H) rồi mới đi tiếp', 'info');
        }
      } else if (H.phase === 'after') {
        if (!this.sig.hazard) H.phase = 'done';
        else if (Math.hypot(c.x - H.x, c.z - H.z) > 2) { H.phase = 'done'; this.penalty(10, 'Không tắt đèn cảnh báo nguy hiểm khi đi tiếp'); }
      }
    },

    finish() {
      this.mode = 'done';
      this.updateOverlay();
      const pass = !this.disq && this.score >= CFG.passScore;
      this.speak(pass ? `Đạt. ${this.score} điểm.` : 'Không đạt.');
    },

    onEnterStation(st) {
      this.selectStation(stations.indexOf(st), true);
      const note = (this.notes[st.id] || '').trim();
      this.toast(`Bài ${st.no}: ${st.name}`, note ? '📝 ' + note : st.yeuCau[0], 'info');
      this.speak(`Bài ${st.no}. ${st.name}. ${note || st.yeuCau[0]}`);
    },

    // ---------------------------------------------------------------- TOUR
    tourStep(dt) {
      const T = this.tour;
      if (T.pause > 0) { T.pause -= dt; if (T.pause <= 0) this.hideToast(); }
      else {
        T.s += 5 * dt;
        const st = stations[T.next];
        if (st && T.s >= st.anchor) { T.s = st.anchor; T.pause = 9; T.next++; this.onEnterStation(st); }
        if (T.s >= course.length - 3) { this.mode = 'idle'; this.updateOverlay(); return; }
      }
      const p = frameAt(T.s);
      Object.assign(this.car, { x: p.x, z: p.z, th: p.th, v: T.pause > 0 ? 0 : 5, steer: 0, idx: p.i, gear: 'D' });
      this.car.y = p.h;
      const ahead = frameAt(T.s + 1.3), behind = frameAt(Math.max(0, T.s - 1.3));
      this.car.pitch = Math.atan2(ahead.h - behind.h, 2.6);
    },
    tourNext() {
      if (this.mode !== 'tour') return;
      this.tour.pause = 0; this.hideToast();
    },
    tourJump(i) {
      if (this.mode !== 'tour') this.start('tour');
      this.tour.next = i; this.tour.s = Math.max(2, stations[i].anchor - 6); this.tour.pause = 0;
    },

    // ---------------------------------------------------------------- RENDER
    lightState() {
      const t = (performance.now() / 1000 + this.lightOffset) % 25;
      return t < 10 ? 'green' : t < 13 ? 'yellow' : 'red';
    },
    updateLight() {
      if (!this.lamps) return;
      const s = this.lightState();
      for (const k in this.lamps) this.lamps[k].material.color.setHex(k === s ? this.lamps[k].userData.on : 0x222222);
    },
    updateCarMesh() {
      const c = this.car, g = this.carMesh;
      g.position.set(c.x, c.y || 0, c.z);
      g.rotation.set(0, -c.th, c.pitch || 0);
      this.frontWheels.forEach(w => { w.rotation.y = -c.steer; });
      const on = this.blink, L = this.lights;
      const left = (this.sig.left || this.sig.hazard) && on, right = (this.sig.right || this.sig.hazard) && on;
      L.fl.material.color.setHex(left ? 0xffa500 : 0x553300); L.rl.material.color.setHex(left ? 0xffa500 : 0x553300);
      L.fr.material.color.setHex(right ? 0xffa500 : 0x553300); L.rr.material.color.setHex(right ? 0xffa500 : 0x553300);
      L.brake.material.color.setHex(this.keys.brake ? 0xff0000 : 0x550000);
      L.rev.material.color.setHex(c.gear === 'R' ? 0xffffff : 0x444444);
    },
    updateCamera(dt) {
      const c = this.car, f = fwd(c.th), y = c.y || 0, cam = this.camera;
      let pos, look;
      cam.up.set(0, 1, 0);
      if (this.camMode === 'top') {
        pos = new THREE.Vector3(c.x, y + 26, c.z); look = new THREE.Vector3(c.x, y, c.z);
        cam.up.set(f.x, 0, f.z);
      } else if (this.camMode === 'driver') {
        const r = rgt(c.th);
        pos = new THREE.Vector3(c.x + f.x * 0.1 - r.x * 0.38, y + 1.3, c.z + f.z * 0.1 - r.z * 0.38);
        look = new THREE.Vector3(c.x + f.x * 12, y + 0.6, c.z + f.z * 12);
      } else {
        pos = new THREE.Vector3(c.x - f.x * 7, y + 5.2, c.z - f.z * 7);
        look = new THREE.Vector3(c.x + f.x * 7, y, c.z + f.z * 7);
      }
      if (this.camMode === 'chase') cam.position.lerp(pos, Math.min(1, dt * 5)); else cam.position.copy(pos);
      cam.lookAt(look);
    },
    updateHud() {
      const c = this.car, kmh = Math.abs(c.v) * 3.6;
      const lim = CFG.speedLimitKmh;
      const sp = document.getElementById('sim-speed');
      sp.textContent = kmh.toFixed(0);
      sp.parentElement.classList.toggle('over', kmh > lim + 0.5);
      document.querySelectorAll('#sim-gear span').forEach(e => e.classList.toggle('on', e.dataset.g === c.gear));
      const on = this.blink;
      document.getElementById('sim-sig-left').classList.toggle('on', (this.sig.left || this.sig.hazard) && on);
      document.getElementById('sim-sig-right').classList.toggle('on', (this.sig.right || this.sig.hazard) && on);
      document.getElementById('sim-sig-hazard').classList.toggle('on', this.sig.hazard);
      document.getElementById('sim-sig-belt').classList.toggle('on', this.sig.belt);
      document.getElementById('sim-steer').style.transform = `rotate(${(c.steer / CAR.maxSteer) * 450}deg)`;
      const sc = document.getElementById('sim-score');
      sc.textContent = this.mode === 'tour' ? 'Xem lộ trình' : (this.disq ? 'TRUẤT QUYỀN' : `${this.score} điểm`);
      sc.classList.toggle('bad', !!this.disq || this.score < CFG.passScore);
      const st = this.mode === 'tour' ? stations[Math.max(0, this.tour.next - 1)] : stations[Math.max(0, this.stIdx)];
      document.getElementById('sim-cur-station').textContent = st ? `Bài ${st.no}: ${st.name}` : '';
      document.getElementById('sim-warn').textContent = this.mode === 'drive' && this.offRoad ? '⚠ Xe đang ra khỏi làn đường' : '';
    },

    prepMinimap() {
      const xs = P.map(p => p.x), zs = P.map(p => p.z);
      this.mm = { x0: Math.min(...xs) - 10, x1: Math.max(...xs) + 10, z0: Math.min(...zs) - 10, z1: Math.max(...zs) + 10 };
    },
    drawMinimap() {
      const cv = this.minimap, ctx = cv.getContext('2d'), m = this.mm;
      const W = cv.width, Hh = cv.height, sc = Math.min(W / (m.x1 - m.x0), Hh / (m.z1 - m.z0));
      const tx = (x) => (x - m.x0) * sc, tz = (z) => (z - m.z0) * sc;
      ctx.clearRect(0, 0, W, Hh);
      ctx.fillStyle = 'rgba(15,23,42,0.7)'; ctx.fillRect(0, 0, W, Hh);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 5 * sc; ctx.lineJoin = 'round';
      ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(tx(p.x), tz(p.z)) : ctx.moveTo(tx(p.x), tz(p.z))); ctx.stroke();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
      for (const b of [bays.doc, bays.ngang]) {
        ctx.beginPath(); b.corners.forEach((p, i) => i ? ctx.lineTo(tx(p.x), tz(p.z)) : ctx.moveTo(tx(p.x), tz(p.z))); ctx.closePath(); ctx.stroke();
      }
      const cur = this.mode === 'tour' ? this.tour.next - 1 : this.stIdx;
      ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      stations.forEach((st, i) => {
        const p = frameAt(st.anchor), o = offset(p, 0, -6);
        ctx.fillStyle = i === cur ? '#f59e0b' : '#2563eb';
        ctx.beginPath(); ctx.arc(tx(o.x), tz(o.z), 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillText(st.no, tx(o.x), tz(o.z) + 0.5);
      });
      const c = this.car, f = fwd(c.th), r = rgt(c.th), X = tx(c.x), Z = tz(c.z);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(X + f.x * 7, Z + f.z * 7);
      ctx.lineTo(X - f.x * 5 + r.x * 4, Z - f.z * 5 + r.z * 4);
      ctx.lineTo(X - f.x * 5 - r.x * 4, Z - f.z * 5 - r.z * 4);
      ctx.closePath(); ctx.fill();
    },

    // ---------------------------------------------------------------- UI
    buildPanel() {
      const list = document.getElementById('sim-station-list');
      list.innerHTML = stations.map((st, i) =>
        `<button class="sim-st-item" data-i="${i}"><span class="sim-st-no">${st.no}</span><span>${st.name}</span></button>`).join('');
      list.querySelectorAll('.sim-st-item').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.i;
        this.selectStation(i, false);
        if (this.mode === 'tour') this.tourJump(i);
      }));
    },
    selectStation(i, fromSim) {
      if (i < 0) return;
      const st = stations[i];
      this.shownStation = i;
      document.querySelectorAll('.sim-st-item').forEach(b => b.classList.toggle('active', +b.dataset.i === i));
      const ul = (arr) => '<ul>' + arr.map(x => `<li>${x}</li>`).join('') + '</ul>';
      const box = document.getElementById('sim-station-detail');
      box.innerHTML = `
        <h4>Bài ${st.no}: ${st.name}</h4>
        <div class="sim-sec"><b>Yêu cầu</b>${ul(st.yeuCau)}</div>
        <div class="sim-sec sim-sec-bad"><b>Lỗi trừ điểm</b>${ul(st.loi)}</div>
        <div class="sim-sec sim-sec-tip"><b>Mẹo / mốc căn</b>${ul(st.meo)}</div>
        <div class="sim-sec sim-sec-note"><b>📝 Ghi chú sân Bắc Hà của tôi</b>
          <textarea id="sim-note-input" rows="3" placeholder="VD: mốc dừng của xe sân Bắc Hà, đoạn hay bị trượt, lời thầy dặn... (tự lưu, sẽ được nhắc khi xe tới bài này)">${(this.notes[st.id] || '').replace(/</g, '&lt;')}</textarea>
        </div>`;
      document.getElementById('sim-note-input').addEventListener('input', (e) => {
        this.notes[st.id] = e.target.value;
        try { localStorage.setItem(NOTES_KEY, JSON.stringify(this.notes)); } catch (err) { /* bo qua */ }
      });
      if (fromSim) document.querySelector(`.sim-st-item[data-i="${i}"]`)?.scrollIntoView({ block: 'nearest' });
    },
    renderLog() {
      const el = document.getElementById('sim-log');
      if (!el) return;
      el.innerHTML = this.log.length
        ? this.log.slice().reverse().map(l => `<div class="sim-log-row ${l.pts === 0 ? 'ok' : 'bad'}"><span>B${l.st}</span><span>${l.msg}</span><b>${l.pts === 0 ? '✓' : (l.pts === 'TQ' ? 'TQ' : '−' + l.pts)}</b></div>`).join('')
        : '<p class="sim-muted">Chưa có lỗi nào. Lỗi và điểm trừ sẽ hiện ở đây khi bạn lái.</p>';
    },
    updateOverlay() {
      const ov = document.getElementById('sim-overlay');
      if (this.mode === 'drive' || this.mode === 'tour') { ov.classList.remove('show'); return; }
      ov.classList.add('show');
      let head = `<h3>Sa hình 11 bài thi — Hạng B</h3>
        <p>Chọn <b>Xem lộ trình</b> để xe tự chạy qua từng bài kèm lời nhắc, hoặc <b>Tự lái</b> để luyện và được chấm điểm.</p>`;
      if (this.mode === 'done') {
        const pass = !this.disq && this.score >= CFG.passScore;
        head = `<h3 class="${pass ? 'pass' : 'fail'}">${pass ? 'ĐẠT' : 'KHÔNG ĐẠT'} — ${this.disq ? 'Truất quyền' : this.score + ' / 100 điểm'}</h3>
          <p>${this.disq ? 'Lý do: ' + this.disq : `Điểm đạt: từ ${CFG.passScore} điểm. Xem chi tiết lỗi ở khung bên phải.`}</p>`;
      }
      ov.querySelector('.sim-ov-body').innerHTML = head;
    },

    toast(title, body, kind) {
      const t = document.getElementById('sim-toast');
      t.className = 'sim-toast show ' + (kind || 'info');
      t.innerHTML = `<b>${title}</b><span>${body}</span>`;
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => this.hideToast(), kind === 'info' ? 7000 : 3500);
    },
    hideToast() { const t = document.getElementById('sim-toast'); if (t) t.classList.remove('show'); },

    speak(text) {
      if (!this.voiceOn || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'vi-VN'; u.rate = 1.05;
      const v = window.speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith('vi'));
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    },
    audio() {
      if (!this.ac) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ac = new AC(); }
      return this.ac;
    },
    beep(freq, dur) {
      const ac = this.audio(); if (!ac) return;
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = freq; g.gain.value = 0.08;
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
    },
    startSiren() {
      const ac = this.audio(); if (!ac) return;
      this.stopSiren();
      const o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      o.type = 'square'; o.frequency.value = 750; g.gain.value = 0.05;
      lfo.frequency.value = 2; lg.gain.value = 250;
      lfo.connect(lg).connect(o.frequency); o.connect(g).connect(ac.destination);
      o.start(); lfo.start();
      this.siren = [o, lfo];
    },
    stopSiren() { if (this.siren) { this.siren.forEach(n => { try { n.stop(); } catch (e) { /* da dung */ } }); this.siren = null; } },

    bindControls() {
      const map = { ArrowUp: 'gas', w: 'gas', ArrowDown: 'brake', s: 'brake', ' ': 'brake', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right' };
      const active = (e) => window.App.currentView === 'sim' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
      window.addEventListener('keydown', (e) => {
        if (!active(e)) return;
        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (map[key]) { this.keys[map[key]] = true; e.preventDefault(); return; }
        if (this.mode === 'tour' && key === 'Enter') { this.tourNext(); return; }
        if (this.mode !== 'drive') return;
        const c = this.car, still = Math.abs(c.v) < 0.3;
        if (key === 'q') { this.sig.left = !this.sig.left; if (this.sig.left) this.sig.right = false; }
        else if (key === 'e') { this.sig.right = !this.sig.right; if (this.sig.right) this.sig.left = false; }
        else if (key === 'h') this.sig.hazard = !this.sig.hazard;
        else if (key === 'b') this.sig.belt = !this.sig.belt;
        else if (key === 'z' && still) c.gear = 'D';
        else if (key === 'x' && still) c.gear = 'R';
        else if (key === 'p' && still) c.gear = 'P';
        else if (key === 'c') this.cycleCam();
      });
      window.addEventListener('keyup', (e) => {
        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (map[key]) this.keys[map[key]] = false;
      });
      window.addEventListener('blur', () => { this.keys = {}; });

      document.getElementById('sim-btn-drive').addEventListener('click', () => this.start('drive'));
      document.getElementById('sim-btn-tour').addEventListener('click', () => this.start('tour'));
      document.getElementById('sim-btn-reset').addEventListener('click', () => this.start(this.mode === 'tour' ? 'tour' : 'drive'));
      document.getElementById('sim-btn-cam').addEventListener('click', () => this.cycleCam());
      document.getElementById('sim-ov-drive').addEventListener('click', () => this.start('drive'));
      document.getElementById('sim-ov-tour').addEventListener('click', () => this.start('tour'));
      document.getElementById('sim-voice-toggle').addEventListener('change', (e) => {
        this.voiceOn = e.target.checked;
        try { localStorage.setItem(VOICE_KEY, this.voiceOn ? 'on' : 'off'); } catch (err) { /* bo qua */ }
        if (!this.voiceOn && window.speechSynthesis) window.speechSynthesis.cancel();
      });
      document.getElementById('sim-hazard-card').innerHTML =
        `<b>⚠ ${HAZ.name}</b><ul>${HAZ.yeuCau.concat(HAZ.loi).map(x => `<li>${x}</li>`).join('')}</ul>`;
    },
    cycleCam() {
      const order = ['chase', 'driver', 'top'];
      this.camMode = order[(order.indexOf(this.camMode) + 1) % order.length];
      const names = { chase: 'Sau xe', driver: 'Ghế lái', top: 'Từ trên' };
      document.getElementById('sim-btn-cam').innerHTML = `<i class="fa-solid fa-video"></i> ${names[this.camMode]}`;
    }
  };

  window.SimEngine = Sim;
})();
