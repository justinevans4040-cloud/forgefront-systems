function Bp({markers:i=[],arcs:t=[],dotCount:e=2600,color:n="#7d8a99",accent:s="#ff5b1f",accentHover:ac="#ff8a4c",autoRotate:r=8,showLabels:a=!0,maxLiveArcs:ml=9,reducedMotion:o,className:l,style:c}) {
  let u = zs(null), f = zs(null), d = no(o), p = io(u);
  return eo(() => {
    let onScreen = !0, g = u.current;
    let x = new As({ antialias: !0, alpha: !0, powerPreference: "high-performance" });
    x.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    g.prepend(x.domElement);
    Object.assign(x.domElement.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
    let m = new Cs, h = new _e(32, 1, .1, 50);
    h.position.set(0, 0, 4.4);
    let w = new mn;
    w.rotation.x = .32;
    m.add(w);
    let E = { value: 0 }, land = { value: 0 };
    let M = new Float32Array(e * 3), F = new Float32Array(e), T = Math.PI * (3 - Math.sqrt(5));
    for (let gt = 0; gt < e; gt++) {
      let ut = 1 - gt / (e - 1) * 2, zt = Math.sqrt(1 - ut * ut), A = T * gt;
      M.set([Math.cos(A) * zt, ut, Math.sin(A) * zt], gt * 3);
      F[gt] = Math.random();
    }
    let C = new Me;
    C.setAttribute("position", new ae(M, 3));
    C.setAttribute("rnd", new ae(F, 1));
    let U = new Ii(C, new xe({
      transparent: !0, depthWrite: !1,
      uniforms: { uColor: { value: new Ot(n) }, uTime: E, uPx: { value: x.getPixelRatio() } },
      vertexShader: `attribute float rnd; uniform float uTime, uPx; varying float vF, vR;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(mat3(modelViewMatrix)*position);
          vF = dot(n, normalize(-mv.xyz)); vR = rnd; gl_PointSize = (2.3 + rnd*1.3) * uPx * (vF>0.?1.:.7); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uTime; varying float vF, vR;
        void main(){ vec2 c = gl_PointCoord-.5; if(dot(c,c)>.25) discard;
          float a = vF>0. ? mix(.35,1.,pow(vF,.6)) : .07*(1.+vF); float tw = .8+.2*sin(uTime*1.5+vR*40.);
          gl_FragColor = vec4(uColor, a*tw); }`
    }));
    w.add(U);
    let S = new we(new Ds(1, 64, 64), new xe({
      transparent: !0, side: me, depthWrite: !1, blending: ai,
      uniforms: { uColor: { value: new Ot(s) } },
      vertexShader: "varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix*vec4(position*1.18,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",
      fragmentShader: "uniform vec3 uColor; varying vec3 vN, vV; void main(){ float a = abs(dot(vN,vV)); float g = smoothstep(0.,.5,a)*(1.-smoothstep(.48,.9,a)); gl_FragColor = vec4(uColor, g*g*.09); }"
    }));
    m.add(S);
    let y = new Float32Array(i.length * 3), R = new Float32Array(i.length * 3), X = new Float32Array(i.length), hub = new Float32Array(i.length);
    let z = i.map((gt, ut) => {
      let zt = Up(gt.lat, gt.lon, 1.005);
      y.set([zt.x, zt.y, zt.z], ut * 3);
      let col = gt.hub ? ac : (gt.color ?? s), A = new Ot(col);
      R.set([A.r, A.g, A.b], ut * 3);
      X[ut] = gt.hub ? 0 : ut * .37 + .11;
      hub[ut] = gt.hub ? 1 : 0;
      return zt;
    });
    let H = new Me;
    H.setAttribute("position", new ae(y, 3));
    H.setAttribute("col", new ae(R, 3));
    H.setAttribute("seed", new ae(X, 1));
    H.setAttribute("hub", new ae(hub, 1));
    let $ = new Ii(H, new xe({
      transparent: !0, depthWrite: !1, blending: ai,
      uniforms: { uTime: E, uLand: land, uPx: { value: x.getPixelRatio() } },
      vertexShader: `attribute vec3 col; attribute float seed; attribute float hub; uniform float uPx; varying vec3 vC; varying float vF, vS, vH;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vF = dot(normalize(mat3(modelViewMatrix)*position), normalize(-mv.xyz)); vC = col; vS = seed; vH = hub; gl_PointSize = (28. + hub*10.)*uPx; gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform float uTime; uniform float uLand; varying vec3 vC; varying float vF, vS, vH;
        void main(){ if(vF<0.05) discard; float d = length(gl_PointCoord-.5)*2.; float core = smoothstep(.22,.08,d);
          float ph = fract(uTime*.5+vS); float ring = smoothstep(.07,0.,abs(d-ph))*(1.-ph);
          float ping = smoothstep(.92,1.,ph)*smoothstep(1.,.85,ph);
          float land = uLand*exp(-d*6.)*1.2;
          float hubGlow = vH*(.35+.25*sin(uTime*1.1));
          float glow = exp(-d*4.5)*(.55+hubGlow);
          gl_FragColor = vec4(vC*(1.35+hubGlow*.35), (core+ring*.85+ping*.9+glow+land)*(smoothstep(.05,.35,vF))); }`
    }));
    w.add($);
    let Gstatic = new xe({
      transparent: !0, depthWrite: !1, blending: ai,
      uniforms: { uColor: { value: new Ot(s) } },
      vertexShader: "attribute float t; varying float vT; void main(){ vT = t; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "uniform vec3 uColor; varying float vT; void main(){ float edge = smoothstep(0.,.06,vT)*smoothstep(1.,.94,vT); gl_FragColor = vec4(uColor, .22*edge); }"
    });
    let Gmove = new xe({
      transparent: !0, depthWrite: !1, blending: ai,
      uniforms: { uTime: E, uColor: { value: new Ot(s) }, uColor2: { value: new Ot(ac) } },
      vertexShader: "attribute float t; attribute float off; varying float vT, vO; void main(){ vT = t; vO = off; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform vec3 uColor2; varying float vT, vO;
        void main(){ float spd = .22 + fract(vO*1.37)*.12; float h = fract(uTime*spd + vO);
          float head = smoothstep(.14,0.,h-vT)*step(vT,h);
          float t1 = smoothstep(.16,0.,h-.11-vT)*step(vT,h-.11)*.55;
          float t2 = smoothstep(.16,0.,h-.2-vT)*step(vT,h-.2)*.28;
          float trail = head + t1 + t2;
          float edge = smoothstep(0.,.07,vT)*smoothstep(1.,.9,vT);
          vec3 col = mix(uColor, uColor2, head);
          gl_FragColor = vec4(col, (.18 + trail*1.35)*edge); }`
    });
    let arcGroup = new mn;
    w.add(arcGroup);
    let arcEnds = [];
    const fract = (v) => v - Math.floor(v);
    const buildArc = (gt, ut, Aoff) => {
      let A = z[gt], he = z[ut];
      if (!A || !he) return;
      let ang = A.angleTo(he), Ft = A.clone().add(he).multiplyScalar(.5), Bt = 1 + ang * 1.15 + .08;
      Ft.normalize().multiplyScalar(Bt);
      let Yt = new Ls(A, Ft, he).getPoints(72), St = new Me().setFromPoints(Yt);
      St.setAttribute("t", new ae(new Float32Array(Yt.map((b, _) => _ / 72)), 1));
      St.setAttribute("off", new ae(new Float32Array(Yt.length).fill(Aoff), 1));
      arcGroup.add(new Ps(St, d ? Gstatic : Gmove));
      arcEnds.push([gt, ut, Aoff]);
    };
    let pool = t.length ? t.slice() : [], rotTimer = 0, labelCycle = 0, labelPick = [];
    const pick = () => {
      for (; arcGroup.children.length;) arcGroup.children[0].geometry.dispose(), arcGroup.remove(arcGroup.children[0]);
      arcEnds = [];
      pool.slice().sort(() => Math.random() - .5).slice(0, Math.min(ml, pool.length))
        .forEach(([gt, ut], zt) => buildArc(gt, ut, zt * .31 + Math.random() * .8));
    };
    pick();
    let j = f.current;
    let k = a ? i.map((gt, idx) => {
      if (!gt.label) return null;
      let el = document.createElement("div");
      el.textContent = gt.label;
      el.style.cssText = "position:absolute;left:0;top:0;font:500 10px/1.35 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.06em;color:#efebe3;padding:5px 8px;border-radius:6px;background:rgba(10,11,12,.78);border:1px solid rgba(255,91,31,.35);white-space:nowrap;pointer-events:none;will-change:transform,opacity;opacity:0";
      j.appendChild(el);
      return el;
    }) : [];
    let nt = () => {
      let gt = g.getBoundingClientRect();
      x.setSize(gt.width, gt.height, !1);
      h.aspect = gt.width / Math.max(1, gt.height);
      h.updateProjectionMatrix();
    };
    nt();
    let ct = new ResizeObserver(nt);
    ct.observe(g);
    let ioObs = new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; }, { threshold: .12 });
    ioObs.observe(g);
    let ht = { y: -1.2, vel: 0, drag: !1, lx: 0 };
    let Lt = (gt) => { ht.drag = !0; ht.lx = gt.clientX; g.setPointerCapture(gt.pointerId); };
    let Wt = (gt) => { if (!ht.drag) return; let ut = (gt.clientX - ht.lx) * .006; ht.lx = gt.clientX; ht.y += ut; ht.vel = ut * 60; };
    let W = () => { ht.drag = !1; };
    d || (g.addEventListener("pointerdown", Lt), g.addEventListener("pointermove", Wt), g.addEventListener("pointerup", W));
    let K = new D, mt = new D;
    let it = () => {
      w.rotation.y = ht.y;
      w.updateMatrixWorld();
      x.render(m, h);
      let gt = g.getBoundingClientRect();
      k.forEach((ut, zt) => {
        if (!ut) return;
        let show = labelPick.includes(zt);
        K.copy(z[zt]).applyMatrix4(w.matrixWorld);
        mt.copy(K).normalize();
        let A = mt.dot(h.position.clone().sub(K).normalize());
        K.project(h);
        let op = show ? Math.max(0, Math.min(1, (A - .12) * 3.5)) : 0;
        ut.style.transform = "translate(" + ((K.x * .5 + .5) * gt.width + 12) + "px, " + ((-K.y * .5 + .5) * gt.height - 8) + "px)";
        ut.style.opacity = String(op);
      });
    };
    let bt = 0, Tt = performance.now();
    let Dt = (gt) => {
      bt = requestAnimationFrame(Dt);
      let ut = Math.min(.05, (gt - Tt) / 1e3);
      Tt = gt;
      if (!p.current || document.hidden || !onScreen) return;
      if (!d) {
        E.value += ut;
        rotTimer += ut;
        labelCycle += ut;
        if (rotTimer > 9.5) { rotTimer = 0; pick(); }
        if (labelCycle > .55) {
          labelCycle = 0;
          labelPick = i.map((_, idx) => idx).filter((idx) => i[idx].label).sort(() => Math.random() - .5).slice(0, 4);
        }
        arcEnds.forEach(([aa, bb, off]) => {
          let spd = .22 + fract(off * 1.37) * .12, h1 = fract(E.value * spd + off), hp = fract(E.value * spd + off - ut * spd);
          if (h1 > .94 && hp <= .94) land.value = Math.min(1, land.value + .4);
        });
        land.value *= Math.pow(.12, ut);
      }
      ht.drag || (ht.y += ht.vel * ut + r * Math.PI / 180 * ut, ht.vel *= Math.pow(.05, ut));
      it();
    };
    if (d) { E.value = .35; requestAnimationFrame(it); }
    else bt = requestAnimationFrame(Dt);
    return () => {
      cancelAnimationFrame(bt);
      ct.disconnect();
      ioObs.disconnect();
      g.removeEventListener("pointerdown", Lt);
      g.removeEventListener("pointermove", Wt);
      g.removeEventListener("pointerup", W);
      k.forEach((gt) => gt?.remove());
      arcGroup.children.forEach((ch) => ch.geometry?.dispose());
      m.traverse((gt) => { let ut = gt; ut.geometry?.dispose(); ut.material?.dispose?.(); });
      x.dispose();
      x.domElement.remove();
    };
  }, [d, i, t, e, n, s, r, a, p, ml, ac]),
    ks("div", { ref: u, className: l, style: { position: "relative", overflow: "hidden", cursor: d ? "default" : "grab", touchAction: "pan-y", ...c }, children: ks("div", { ref: f, style: { position: "absolute", inset: 0, pointerEvents: "none" } }) });
}