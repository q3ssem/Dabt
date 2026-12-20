/* R04 polish for «السائق اليقظ» (racer) and «تتبع الكرات» (mot).
   Rules, timing, scoring, level steps and saved level keys are copied unchanged from engine-core.js
   (runRacer / runMOT). Only drawing, touch feedback and explanatory text change. */
(() => {
  'use strict';
  if (typeof GM === 'undefined' || !GM.racer || !GM.mot) return;
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  const dark = () => document.documentElement.dataset.shellTheme === 'dark';
  const calm = () => document.documentElement.dataset.motion === 'reduce';

  /* ---------- السائق اليقظ ---------- */
  function drawCar(ctx, x, y, w, h, body, off) {
    const r = Math.min(w, h) * .32;
    ctx.save();
    // soft shadow under the car
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.beginPath(); ctx.ellipse(x, y + h * .06, w * .62, h * .55, 0, 0, 6.283); ctx.fill();
    // wheels
    ctx.fillStyle = '#15161c';
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      ctx.beginPath(); ctx.roundRect(x + sx * w * .5 - w * .12, y + sy * h * .27 - h * .11, w * .24, h * .22, 3); ctx.fill();
    }
    // body
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, body); g.addColorStop(.5, 'rgba(255,255,255,.0)'); g.addColorStop(1, body);
    ctx.fillStyle = body; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.roundRect(x - w * .38, y - h * .46, w * .76, h * .9, r * .8); ctx.fill();
    // windshield and rear window
    ctx.fillStyle = 'rgba(14,22,40,.82)';
    ctx.beginPath(); ctx.roundRect(x - w * .33, y - h * .26, w * .66, h * .2, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x - w * .3, y + h * .2, w * .6, h * .13, 3); ctx.fill();
    // headlights
    ctx.fillStyle = off ? '#ffd2d6' : '#fff6c9';
    ctx.beginPath(); ctx.arc(x - w * .28, y - h * .44, w * .09, 0, 6.283); ctx.arc(x + w * .28, y - h * .44, w * .09, 0, 6.283); ctx.fill();
    ctx.restore();
  }
  function runRacer() { return done => {
    const lv = S.st.lv.racer || 1, st = $('#stage');
    st.innerHTML = hudHTML(true) + `<div class="signbar"><div class="sgw"><span>الهدف</span><div class="sg">${sigSVG(SIGS[0])}</div><small>الدائرة الخضراء فقط</small></div><p class="rc-fb" id="rfb" role="status" aria-live="polite"></p><div class="sg live" id="sl" aria-live="off"></div></div><div class="prio" id="pr"></div><div class="road rc-road"><canvas id="rcv" aria-label="الطريق"></canvas><span class="rc-off" id="roff" hidden>عُد إلى الطريق</span></div><div class="ctrl"><button class="steer" id="L" aria-label="يسار">◀</button><button class="match" id="go">إشارة!</button><button class="steer" id="R" aria-label="يمين">▶</button></div>`;
    const cv = $('#rcv'), ctx = cv.getContext('2d'), W = cv.parentElement.clientWidth || 340, H = Math.round(W * .78), dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `width:100%;height:${H}px;display:block;touch-action:none`; ctx.scale(dpr, dpr);
    const RW = W * Math.max(.3, .44 - lv * .03), CW = W * .07, CH = CW * 1.7, carY = H * .8, v = W * (.00036 + lv * .00004);
    const CC = getComputedStyle($('#play')).getPropertyValue('--c').trim() || '#4BE08A';
    let s = 0, carX = W / 2, steer = 0, inF = 0, allF = 0, hits = 0, fa = 0, tg = 0, nt = 0, sig = null, pts = 0, ph = 0, missed = 0;
    const PH = [{ w: .5, t: 'وازن بين الطريق والإشارات' }, ...shuffle([{ w: .8, t: 'الأولوية الآن: الطريق' }, { w: .2, t: 'الأولوية الآن: الإشارات' }])], ps = PH.map(() => ({ i: 0, a: 0, h: 0, t: 0, f: 0, n: 0 }));
    const fb = $('#rfb'); let fbTimer = 0;
    const say = (text, cls) => { if (!fb) return; fb.textContent = text; fb.className = 'rc-fb ' + (cls || ''); clearTimeout(fbTimer); fbTimer = later(() => { if (fb.isConnected) { fb.textContent = ''; fb.className = 'rc-fb'; } }, 1400); };
    const setPh = k => { ph = k; const e = $('#pr'); if (!e) return; const road = Math.round(PH[k].w * 100);
      e.innerHTML = `<span class="rc-step num">${k + 1}/3</span><b>${PH[k].t}</b><span class="rc-weight">الطريق ${road}% · الإشارات ${100 - road}%</span>`;
      e.className = 'prio ' + (PH[k].w > .6 ? 'road' : PH[k].w < .4 ? 'sig' : 'bal'); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); sfx.go(); if (k) say(`النقاط الآن: الطريق ${road}% · الإشارات ${100 - road}%`, 'info'); };
    setPh(0); later(() => setPh(1), 20000); later(() => setPh(2), 40000);
    const cx = y => W / 2 + W * .22 * Math.sin(y * .0055) + W * .08 * Math.sin(y * .013 + 1.3);
    const hold = (el, d) => { el.onpointerdown = e => { e.preventDefault(); steer = d; el.classList.add('held'); try { el.setPointerCapture(e.pointerId); } catch {} };
      el.onpointerup = el.onpointerleave = el.onpointercancel = el.onlostpointercapture = () => { el.classList.remove('held'); if (steer === d) steer = 0; }; };
    hold($('#L'), -1); hold($('#R'), 1);
    cv.onpointerdown = cv.onpointermove = e => { if (e.type === 'pointermove' && !e.buttons) return; const r = cv.getBoundingClientRect(); carX = clamp((e.clientX - r.left) * W / r.width, CW / 2, W - CW / 2); };
    keyH = e => { if (e.key === 'ArrowLeft') { steer = -1; e.preventDefault(); } if (e.key === 'ArrowRight') { steer = 1; e.preventDefault(); } if (e.code === 'Space') { e.preventDefault(); press(); } };
    const ku = e => { if (e.key === 'ArrowLeft' && steer < 0 || e.key === 'ArrowRight' && steer > 0) steer = 0; }; document.addEventListener('keyup', ku); cleanup.push(() => document.removeEventListener('keyup', ku));
    const resetSteer = () => { steer = 0; for (const b of document.querySelectorAll('.steer.held')) b.classList.remove('held'); };
    const hiddenSteer = () => { if (document.hidden) resetSteer(); };
    window.addEventListener('blur', resetSteer); window.addEventListener('pagehide', resetSteer); document.addEventListener('visibilitychange', hiddenSteer);
    cleanup.push(() => { resetSteer(); window.removeEventListener('blur', resetSteer); window.removeEventListener('pagehide', resetSteer); document.removeEventListener('visibilitychange', hiddenSteer); });
    $('#go').onclick = press;
    function press() { const b = $('#go');
      if (sig && !sig.r) { sig.r = 1; const wS = 1 - PH[ph].w;
        if (sig.t) { hits++; ps[ph].h++; pts += Math.round(80 * wS); sfx.ok(2); b.className = 'match hit'; say('✓ التقطت الإشارة الصحيحة', 'good'); }
        else { fa++; ps[ph].f++; pts = Math.max(0, pts - Math.round(40 * wS)); sfx.bad(); b.className = 'match miss'; say('✗ هذه ليست الدائرة الخضراء؛ انتظر الهدف فقط', 'bad'); } }
      else { fa++; ps[ph].f++; sfx.bad(); b.className = 'match miss'; say('✗ لا توجد إشارة الآن؛ اضغط عند ظهورها فقط', 'bad'); }
      $('#sc').textContent = pts; later(() => b.className = 'match', 250); }
    function spawn() { const t = Math.random() < .35, g = t ? SIGS[0] : SIGS[1 + rnd(4)]; t ? (tg++, ps[ph].t++) : (nt++, ps[ph].n++); const mine = sig = { t, r: 0 };
      const life = Math.max(800, 1200 - lv * 60), box = $('#sl'); box.style.setProperty('--life', life + 'ms'); box.innerHTML = sigSVG(g); box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
      later(() => { if (mine.t && !mine.r) { missed++; say('فاتتك الدائرة الخضراء', 'warn'); } box.innerHTML = ''; box.classList.remove('on'); sig = null; }, life); later(spawn, 1500 + rnd(1100)); }
    later(spawn, 1200);
    const laneHUD = $('#ml');
    laneHUD.innerHTML = '<span style="font-size:15px;font-weight:800" dir="rtl">في المسار <b class="num"></b></span>';
    const laneText = laneHUD.querySelector('b').appendChild(document.createTextNode(''));
    const off = $('#roff');
    let lastPercent = -1, wasOn = true, last = performance.now(), raf;
    let grassA,grassB,asphalt;const roadTheme=()=>{const night=dark();grassA=night?'#173d22':'#7d9c73';grassB=night?'#1b4527':'#89a780';asphalt=night?'#2a2f45':'#626d78';};roadTheme();const roadObserver=new MutationObserver(roadTheme);roadObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-shell-theme']});cleanup.push(()=>roadObserver.disconnect());
    const edge = (side, y) => cx(s + H - y) + side * RW / 2;
    const tick = now => { const dt = Math.min(40, now - last); last = now; s += v * dt; carX = clamp(carX + steer * W * .00062 * dt, CW / 2, W - CW / 2);
      ctx.clearRect(0, 0, W, H);
      // grass with bands that move with the road speed
      ctx.fillStyle = grassA; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = grassB; const band = 34, shift = s % (band * 2);
      for (let y = -band * 2 + shift; y < H; y += band * 2) ctx.fillRect(0, y, W, band);
      // asphalt
      ctx.beginPath(); for (let y = 0; y <= H; y += 6) ctx.lineTo(edge(-1, y), y); for (let y = H; y >= 0; y -= 6) ctx.lineTo(edge(1, y), y); ctx.closePath();
      ctx.fillStyle = asphalt; ctx.fill();
      // rumble strips on both edges (red / white), then the white edge line
      ctx.lineWidth = 7; ctx.lineDashOffset = -s;
      for (const [color, off0] of [['#d8434f', 0], ['#f4f1e8', 12]]) { ctx.setLineDash([12, 12]); ctx.lineDashOffset = -s + off0; ctx.strokeStyle = color;
        for (const sd of [-1, 1]) { ctx.beginPath(); for (let y = 0; y <= H; y += 6) ctx.lineTo(edge(sd, y) - sd * 3, y); ctx.stroke(); } }
      ctx.setLineDash([]); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
      for (const sd of [-1, 1]) { ctx.beginPath(); for (let y = 0; y <= H; y += 6) ctx.lineTo(edge(sd, y) - sd * 8, y); ctx.stroke(); }
      // centre dashes
      ctx.setLineDash([14, 16]); ctx.lineDashOffset = -s; ctx.strokeStyle = 'rgba(255,214,102,.9)'; ctx.lineWidth = 3; ctx.beginPath(); for (let y = 0; y <= H; y += 6) ctx.lineTo(cx(s + H - y), y); ctx.stroke(); ctx.setLineDash([]);
      // same on-road test as the original
      const on = Math.abs(carX - cx(s + H - carY)) < RW / 2 - CW / 2; allF++; ps[ph].a++; if (on) { inF++; ps[ph].i++; if (allF % 30 === 0) pts += Math.round(6 * PH[ph].w); }
      if (!on) { ctx.fillStyle = 'rgba(255,92,108,.28)'; ctx.beginPath(); ctx.ellipse(carX, carY, CW * 1.2, CH * .95, 0, 0, 6.283); ctx.fill(); }
      drawCar(ctx, carX, carY, CW, CH, on ? CC : '#FF5C6C', !on);
      if (on !== wasOn) { wasOn = on; if (off) off.hidden = on; }
      const percent = Math.round(inF / allF * 100);
      if (percent !== lastPercent) { laneText.data = percent + '%'; lastPercent = percent; }
      raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); cleanup.push(() => cancelAnimationFrame(raf));
    timeBar(60, () => { stopAll(); const lane = inF / Math.max(1, allF), sc = ps.map((p, k) => { const l = p.a ? p.i / p.a : 0, g = clamp((p.t ? p.h / p.t : 1) - (p.f / Math.max(1, p.n)) * .5, 0, 1); return PH[k].w * l + (1 - PH[k].w) * g; }), m = sc.reduce((a, b) => a + b, 0) / sc.length, bestK = sc.indexOf(Math.max(...sc)), worstK = sc.indexOf(Math.min(...sc)); let nl = lv; if (m > .82) nl = lv + 1; else if (m < .5 && lv > 1) nl = lv - 1; S.st.lv.racer = nl;
      const tip = missed > hits && missed >= fa ? ' نصيحة: ارفع نظرك إلى مربع الإشارة كل ثانيتين.' : fa > hits ? ' نصيحة: اضغط فقط حين ترى الدائرة الخضراء.' : lane < .7 ? ' نصيحة: أبقِ السيارة قرب الخط الأوسط عند المنعطفات.' : '';
      done({ pts: Math.round(pts + lane * 200), metric: m, detail: `بقيت في المسار ${Math.round(lane * 100)}% من الوقت، والتقطت ${hits} من ${tg} إشارات${missed ? ` وفاتتك ${missed}` : ''}، ${fa ? `مع ${arN(fa, ['ضغطة خاطئة واحدة', 'ضغطتين خاطئتين', 'ضغطات خاطئة', 'ضغطة خاطئة'])}` : 'بدون ضغطات خاطئة'}. أقوى مرحلة: «${PH[bestK].t}»، وأضعفها: «${PH[worstK].t}».${tip}` }); });
  }; }

  /* ---------- تتبع الكرات ---------- */
  function runMOT() { return done => {
    const st = $('#stage'); st.innerHTML = hudHTML(false) + '<div class="msg" id="m"></div><div class="field mot-field"><canvas id="mcv" aria-label="لوحة الكرات"></canvas></div><div class="mot-actions"><span id="mpk" class="num" aria-live="polite"></span><button class="match" id="mok" disabled>تأكيد الاختيار</button></div>';
    const cv = $('#mcv'), ctx = cv.getContext('2d'), W = cv.parentElement.clientWidth || 340, dpr = window.devicePixelRatio || 1; cv.width = W * dpr; cv.height = W * dpr; cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none'; ctx.scale(dpr, dpr);
    const cA = getComputedStyle($('#play')).getPropertyValue('--c').trim() || '#FFC34D', r = W * .045, nB = 8;
    const L = S.st.lv; let k = clamp((L.motK || 3) - 1, 3, 6), sp = Math.max(0, (L.motS || 0) - 1), speed = W * .00042 * Math.pow(1.12, sp), lives = 3, round = 0, total = 0, pts = 0, wins = 0, balls = [], phase = '', picks = new Set(), shown = 0;
    $('#ml').innerHTML = hearts(3);
    const ok = $('#mok'), counter = $('#mpk');
    const themeObserver=new MutationObserver(()=>draw());themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-shell-theme']});cleanup.push(()=>themeObserver.disconnect());
    const syncPick = () => { const n = picks.size; counter.textContent = phase === 'pick' ? `اخترت ${n} من ${k}` : ''; ok.disabled = !(phase === 'pick' && n === k); ok.hidden = phase !== 'pick'; };
    function setup() { round++; $('#tl').textContent = 'جولة ' + round + '/10'; picks = new Set(); balls = [];
      while (balls.length < nB) { const b = { x: r + Math.random() * (W - 2 * r), y: r + Math.random() * (W - 2 * r) }; if (balls.every(o => Math.hypot(o.x - b.x, o.y - b.y) > 2.6 * r)) { const a = Math.random() * 6.283; b.vx = Math.cos(a); b.vy = Math.sin(a); b.a = a; b.goal = a; balls.push(b); } }
      balls.forEach((b, i) => b.t = i < k); phase = 'show'; shown = performance.now(); $('#m').textContent = `احفظ الكرات المضيئة (${k})`; syncPick();
      let glowId = 0; const glow = t => { if (phase !== 'show' || !cv.isConnected) return; draw(t); glowId = requestAnimationFrame(glow); }; glowId = requestAnimationFrame(glow); cleanup.push(() => cancelAnimationFrame(glowId));
      later(() => { phase = 'move'; $('#m').textContent = 'تابعها بعينك…'; draw(); move(); }, 2200); }
    function ball(b, fill, ring) {
      const g = ctx.createRadialGradient(b.x - r * .35, b.y - r * .4, r * .15, b.x, b.y, r);
      g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.35, fill); g.addColorStop(1, fill);
      ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 6.283); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.stroke();
      if (ring) { ctx.lineWidth = 3; ctx.strokeStyle = ring; ctx.beginPath(); ctx.arc(b.x, b.y, r + 4, 0, 6.283); ctx.stroke(); }
    }
    function mark(b, good) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
      if (good) { ctx.moveTo(b.x - r * .4, b.y); ctx.lineTo(b.x - r * .1, b.y + r * .32); ctx.lineTo(b.x + r * .45, b.y - r * .3); } else { ctx.moveTo(b.x - r * .35, b.y - r * .35); ctx.lineTo(b.x + r * .35, b.y + r * .35); ctx.moveTo(b.x + r * .35, b.y - r * .35); ctx.lineTo(b.x - r * .35, b.y + r * .35); }
      ctx.stroke(); ctx.restore(); }
    function board() { const night=dark();ctx.fillStyle = night ? '#152832' : '#edf3f7'; ctx.fillRect(0, 0, W, W); ctx.strokeStyle = night ? 'rgba(197,218,232,.07)' : 'rgba(63,97,124,.12)'; ctx.lineWidth = 1; const step = W / 8;
      for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(i * step, 0); ctx.lineTo(i * step, W); ctx.moveTo(0, i * step); ctx.lineTo(W, i * step); ctx.stroke(); } }
    function draw(now) { ctx.clearRect(0, 0, W, W); board();
      // countdown ring around the targets during the show phase only
      const left = phase === 'show' ? Math.max(0, 1 - ((now || performance.now()) - shown) / 2200) : 0;
      balls.forEach(b => {
        const picked = picks.has(b);
        if (phase === 'show') { ball(b, b.t ? cA : '#5B66A0'); if (b.t) { ctx.lineWidth = 3; ctx.strokeStyle = cA; ctx.beginPath(); ctx.arc(b.x, b.y, r + 5, -Math.PI / 2, -Math.PI / 2 + 6.283 * left); ctx.stroke(); } }
        else if (phase === 'move') ball(b, '#5B66A0'); // identical: nothing marks a target while tracking
        else if (phase === 'pick') ball(b, picked ? cA : '#5B66A0', picked ? '#ffffff' : null);
        else if (phase === 'reveal') { const wrong = picked && !b.t, right = picked && b.t; ball(b, wrong ? '#FF5C6C' : right ? cA : '#5B66A0', b.t && !picked ? '#4BE08A' : null); if (right) mark(b, true); if (wrong) mark(b, false); }
      }); }
    function move() { const T = 6000, t0 = performance.now(); let last = t0, raf;
      const tick = now => { const dt = Math.min(40, now - last); last = now;
        balls.forEach(b => {
          // Same 2% chance and ±0.4 rad change as the original, eased over ~0.25 s instead of a sudden turn.
          if (Math.random() < .02) b.goal = Math.atan2(b.vy, b.vx) + (Math.random() - .5) * .8;
          const cur = Math.atan2(b.vy, b.vx); let d = b.goal - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); const a = cur + d * Math.min(1, dt / 60);
          b.vx = Math.cos(a); b.vy = Math.sin(a); b.x += b.vx * speed * dt; b.y += b.vy * speed * dt;
          if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx); b.goal = Math.atan2(b.vy, b.vx); } if (b.x > W - r) { b.x = W - r; b.vx = -Math.abs(b.vx); b.goal = Math.atan2(b.vy, b.vx); }
          if (b.y < r) { b.y = r; b.vy = Math.abs(b.vy); b.goal = Math.atan2(b.vy, b.vx); } if (b.y > W - r) { b.y = W - r; b.vy = -Math.abs(b.vy); b.goal = Math.atan2(b.vy, b.vx); } });
        for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 2 * r && d > 0) { [a.vx, b.vx] = [b.vx, a.vx]; [a.vy, b.vy] = [b.vy, a.vy]; a.goal = Math.atan2(a.vy, a.vx); b.goal = Math.atan2(b.vy, b.vx); const o = (2 * r - d) / 2, ux = dx / d, uy = dy / d; a.x -= ux * o; a.y -= uy * o; b.x += ux * o; b.y += uy * o; } }
        draw(); if (now - t0 < T) raf = requestAnimationFrame(tick); else { phase = 'pick'; $('#m').textContent = `المس الكرات الـ${k} التي تابعتها، ثم أكّد`; syncPick(); draw(); } };
      raf = requestAnimationFrame(tick); cleanup.push(() => cancelAnimationFrame(raf)); }
    cv.onpointerdown = e => { if (phase !== 'pick' || !cv.isConnected || !e.isPrimary || e.button !== 0) return; const rc = cv.getBoundingClientRect(); if (!rc.width || !rc.height) return; e.preventDefault(); const x = (e.clientX - rc.left) * W / rc.width, y = (e.clientY - rc.top) * W / rc.height;
      let b = null, bd = r * 1.6; balls.forEach(o => { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; b = o; } }); if (!b) return;
      if (picks.has(b)) picks.delete(b); else if (picks.size < k) picks.add(b); else { $('#m').textContent = `اخترت ${k} بالفعل؛ المس كرة مختارة لإلغائها`; return; }
      tone(600, .05); syncPick(); draw(); };
    ok.onclick = () => { if (phase !== 'pick' || picks.size !== k) return;
      phase = 'reveal'; syncPick(); const hits = [...picks].filter(o => o.t).length; total += hits; draw();
      if (hits === k) { wins++; const g = k * 30 + round * 5; pts += g; sfx.lvl(); floatAt(st, ...relPos(cv, st), '+' + g); $('#m').textContent = 'ممتاز!'; if (wins % 2 === 0 && k < 6) k++; else { sp++; speed *= 1.12; } }
      else { lives--; if (sp > 0) { sp--; speed /= 1.12; } sfx.bad(); $('#ml').innerHTML = hearts(lives); $('#m').textContent = `أصبت ${hits} من ${k}؛ الحلقة الخضراء تُظهر ما فاتك`; }
      $('#sc').textContent = pts; later(() => { if (lives <= 0 || round >= 10) end(); else setup(); }, 1400); };
    function end() { stopAll(); L.motK = k; L.motS = sp; done({ pts, metric: total, detail: `تتبعت ${total} كرة بنجاح في ${arN(round, ['جولة واحدة', 'جولتين', 'جولات', 'جولة'])}، ووصلت إلى تتبع ${k} كرات معًا.` }); }
    setup();
  }; }

  GM.racer.run = runRacer;
  if (Array.isArray(GM.mot.how)) GM.mot.how = [GM.mot.how[0], GM.mot.how[1], 'عند التوقف المسها، ويمكنك إلغاء أي اختيار بلمسة ثانية، ثم اضغط «تأكيد الاختيار».'];
  GM.mot.run = runMOT;
  window.__CLASSIC_POLISH = Object.freeze({ racer: 'r04-1', mot: 'r07-live-theme' });
})();
