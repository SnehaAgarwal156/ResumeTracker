// Login: the NetBounce NB mark is drawn by ~3,000 particles that fly in and *bounce* into place.
// Move the mouse to push them away, click to make them burst, and on sign-in they explode outward.

export function renderLogin(root, api, onSuccess) {
  root.innerHTML = `
  <div class="lg" id="lg">
    <canvas class="lg-canvas" id="lgc" aria-hidden="true"></canvas>
    <div class="lg-cap" aria-hidden="true"><span class="lg-ping"></span>Move your mouse · click to bounce</div>
    <aside class="lp">
      <img class="lp-logo" src="/assets/wordmark-white.png" alt="NetBounce Placement LLC">
      <form class="lp-form" id="lgform" autocomplete="on" novalidate>
        <div class="lp-kicker"><span></span>RESUME TRACKER</div>
        <h1 class="lp-h">Welcome back</h1>
        <p class="lp-sub">Sign in to see the resumes waiting on you.</p>
        <label class="lp-lab" for="lgid">I D</label>
        <div class="lp-field"><input class="lp-in" id="lgid" name="email" type="email" placeholder="name@netbounceplacement.com" autocomplete="username" required><i></i></div>
        <div class="lp-lab"><label for="lgpw">P A S S</label><button type="button" class="lp-show" id="lgshow" aria-pressed="false">SHOW</button></div>
        <div class="lp-field"><input class="lp-in" id="lgpw" name="password" type="password" placeholder="Enter password" autocomplete="current-password" required><i></i></div>
        <button class="lp-btn" id="lgbtn" type="submit"><span>LOG IN</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        <div class="lp-err" id="lgerr" role="alert"></div>
      </form>
      <div class="lp-foot">Your dashboard opens for the role Admin gave you.<br>Forgot your password? Ask your Admin.</div>
    </aside>
  </div>`;

  const lg = root.querySelector('#lg');
  const fx = particles(root.querySelector('#lgc'), '/assets/nb-mark.png');

  const pw = root.querySelector('#lgpw');
  root.querySelector('#lgshow').addEventListener('click', (e) => {
    const show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    e.currentTarget.textContent = show ? 'HIDE' : 'SHOW';
    e.currentTarget.setAttribute('aria-pressed', show);
  });
  const form = root.querySelector('#lgform');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = root.querySelector('#lgerr'); const btn = root.querySelector('#lgbtn');
    err.textContent = ''; btn.disabled = true; btn.querySelector('span').textContent = 'SIGNING IN';
    try {
      const me = await api('/api/login', { method: 'POST', body: { email: root.querySelector('#lgid').value, password: pw.value } });
      fx.explode();
      lg.classList.add('lg-out');
      setTimeout(() => { fx.stop(); onSuccess(me); }, 900);
    } catch (ex) {
      err.textContent = ex.message; btn.disabled = false; btn.querySelector('span').textContent = 'LOG IN';
      fx.shake();
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    }
  });
  setTimeout(() => root.querySelector('#lgid')?.focus(), 300);
}

function particles(canvas, src) {
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = new Image();
  let P = [], W = 0, H = 0, raf = 0, alive = true, mode = 'form', t0 = performance.now();
  const mouse = { x: -1e4, y: -1e4 };
  const lerp = (a, b, t) => a + (b - a) * t;
  // brand gradient, lifted so it glows on the dark background
  const stops = [[124, 140, 255], [61, 75, 255], [30, 34, 214], [22, 22, 140]];
  const colorAt = (t) => { const s = Math.min(stops.length - 1.001, t * (stops.length - 1)); const i = Math.floor(s), f = s - i; const a = stops[i], b = stops[i + 1]; return `rgb(${lerp(a[0], b[0], f) | 0},${lerp(a[1], b[1], f) | 0},${lerp(a[2], b[2], f) | 0})`; };

  function layout() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!W || !H || !img.complete || !img.naturalWidth) return;
    const wide = W > 960;
    const areaW = wide ? W - Math.min(520, W * 0.4) : W;
    const s = Math.min(areaW * (wide ? 0.6 : 0.7), H * (wide ? 0.6 : 0.22), 640);
    const sh = (s * img.naturalHeight) / img.naturalWidth;
    const cx = areaW / 2, cy = wide ? H * 0.48 : H * 0.15;
    const off = document.createElement('canvas'); off.width = Math.round(s); off.height = Math.round(sh);
    const o = off.getContext('2d'); o.drawImage(img, 0, 0, off.width, off.height);
    const d = o.getImageData(0, 0, off.width, off.height).data;
    const step = Math.max(4, Math.round(s / 105));
    const homes = [];
    for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) {
      if (d[(y * off.width + x) * 4 + 3] > 150) homes.push({ hx: cx - s / 2 + x, hy: cy - sh / 2 + y, t: (x / off.width + y / off.height) / 2 });
    }
    const r = step * 0.42;
    const fresh = P.length === 0;
    P = homes.map((h, i) => {
      const old = P[i];
      const ang = Math.random() * Math.PI * 2, dist = Math.max(W, H) * (0.6 + Math.random() * 0.6);
      return {
        ...h, r: r * (0.75 + Math.random() * 0.5), c: Math.random() < 0.04 ? '#ffffff' : colorAt(h.t), ph: Math.random() * 6.28,
        x: old ? old.x : fresh && !reduce ? cx + Math.cos(ang) * dist : h.hx, y: old ? old.y : fresh && !reduce ? cy + Math.sin(ang) * dist : h.hy,
        vx: 0, vy: 0, delay: fresh && !reduce ? Math.random() * 700 + h.t * 500 : 0,
      };
    });
  }

  function frame(now) {
    if (!alive || !canvas.isConnected) return;
    const el = now - t0;
    ctx.fillStyle = 'rgba(3,4,22,0.34)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of P) {
      if (mode === 'explode') { p.vx *= 1.02; p.vy *= 1.02; }
      else if (el > p.delay) {
        const wob = reduce ? 0 : Math.sin(now / 900 + p.ph + p.t * 6) * 1.1;
        const k = 0.045, damp = 0.86;
        p.vx = (p.vx + (p.hx + wob - p.x) * k) * damp;
        p.vy = (p.vy + (p.hy - wob - p.y) * k) * damp;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy, R = 120;
        if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 9; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
      }
      p.x += p.vx; p.y += p.vy;
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(frame);
  }

  const move = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
  const leave = () => { mouse.x = mouse.y = -1e4; };
  const burst = (e) => {
    if (e.target.closest('.lp')) return;
    for (const p of P) { const dx = p.x - e.clientX, dy = p.y - e.clientY, d = Math.hypot(dx, dy) || 1, f = Math.min(38, 5200 / d); p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
  };
  window.addEventListener('pointermove', move); window.addEventListener('pointerleave', leave);
  canvas.parentElement.addEventListener('pointerdown', burst);
  const onResize = () => layout();
  window.addEventListener('resize', onResize);
  img.onload = () => { layout(); t0 = performance.now(); };
  img.src = src;
  layout();
  raf = requestAnimationFrame(frame);

  return {
    explode() { mode = 'explode'; const cx = W / 2, cy = H / 2; for (const p of P) { const a = Math.atan2(p.y - cy, p.x - cx) + (Math.random() - 0.5); const s = 6 + Math.random() * 14; p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s; } },
    shake() { for (const p of P) { p.vx += (Math.random() - 0.5) * 16; p.vy += (Math.random() - 0.5) * 6; } },
    stop() { alive = false; cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); window.removeEventListener('pointerleave', leave); window.removeEventListener('resize', onResize); },
  };
}
