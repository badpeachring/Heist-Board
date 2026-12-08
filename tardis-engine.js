(() => {
  if (window.__hbTardisV7) return;
  window.__hbTardisV7 = true;
  const $ = id => document.getElementById(id);
  const S = window.HeistStore;
  const STORE = 'hb_tardis_v7_';
  const Q = String.fromCharCode(34);
  const esc = s => String(s || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll(Q, '&quot;');
  const fmtMin = m => { const n = Math.round(Number(m) || 0); if (n < 60) return n + 'm'; const h = Math.floor(n / 60), r = n % 60; return r ? `${h}h ${r}m` : `${h}h`; };
  const PENS = ['#38bdf8', '#f59e0b', '#f43f5e', '#10b981', '#f8fafc'];
  const MOODS = [{ k: 'tardis-console', l: 'Console' }, { k: 'tardis-vortex', l: 'Vortex' }, { k: 'tardis-classic', l: 'Roundels' }];
  const CAT_COL = id => S.getCats().find(c => c.id === id)?.color || '#38bdf8';

  function defaultState() {
    return {
      updatedAt: Date.now(),
      moodIdx: 0,
      activeChamber: 'ch_main',
      chambers: [
        {
          id: 'ch_main', name: 'Console Room', shared: false, cam: { x: 0, y: 0, s: 0.86 },
          nodes: [
            { id: 'tn_root', parentId: '', cat: 'work', x: -106, y: -220, title: 'TBR Flooring & Life Map', note: 'Central command hub — tap any node to branch child goals like a heist board.', estMin: 0, actMin: 0, done: false, timeline: '2026–2027' },
            { id: 'tn_w', parentId: 'tn_root', cat: 'work', x: -330, y: -30, title: 'Zoo Pipeline & Supply', note: 'Detroit chlorine • NC rebid • NM specs • San Antonio • Malaysia mats', estMin: 360, actMin: 90, done: false, timeline: 'Dec 2026 – Q1' },
            { id: 'tn_a', parentId: 'tn_root', cat: 'asylum', x: -106, y: 120, title: 'The Asylum Sprint', note: 'Tue concrete/prep -> Wed plywood/trim -> Thu prime/caulk -> Fri/Sat top coats', estMin: 1440, actMin: 0, done: false, timeline: 'Dec 8 – Dec 12' },
            { id: 'tn_p', parentId: 'tn_root', cat: 'home', x: 130, y: -30, title: 'Home & Personal Reset', note: 'Dryer, laundry, meals, garage trailer trash run, daily care & sleep', estMin: 480, actMin: 45, done: false, timeline: 'This Week' }
          ],
          strokes: []
        },
        { id: 'ch_strat', name: 'Strategy Room', shared: true, cam: { x: 0, y: 0, s: 0.9 }, nodes: [{ id: 'ts1', parentId: '', cat: 'work', x: -106, y: -60, title: 'Partner Strategy Hub', note: 'Shared chamber visible to invited Business Partners.', estMin: 60, actMin: 0, done: false, timeline: '2027' }], strokes: [] }
      ]
    };
  }

  const storeKey = () => STORE + (S.getUser()?.email ? S.getUser().email.toLowerCase() : 'local');
  let st = defaultState(), tool = 'move', penColor = PENS[0], selectedId = '', linkFromId = '', mounted = false, animId = 0, pulseT = 0;
  const ch = () => st.chambers.find(c => c.id === st.activeChamber) || st.chambers[0];
  function loadSt() { try { const r = JSON.parse(localStorage.getItem(storeKey()) || 'null'); st = (r && Array.isArray(r.chambers)) ? r : defaultState(); } catch { st = defaultState(); } }
  function save() { st.updatedAt = Date.now(); localStorage.setItem(storeKey(), JSON.stringify(st)); }
  loadSt();

  function screenToWorld(sx, sy) {
    const stage = $('tdStage'); if (!stage) return { x: 0, y: 0 };
    const r = stage.getBoundingClientRect(), c = ch().cam;
    return { x: (sx - r.left - r.width / 2 - c.x) / c.s, y: (sy - r.top - r.height / 2 - c.y) / c.s };
  }

  function drawTardisBackdrop(ctx, w, h, cam, t) {
    // 1. Hexagonal TARDIS Roundels (subtle parallax)
    const step = 116, ox = ((cam.x * 0.25) % step), oy = ((cam.y * 0.25) % step);
    ctx.save();
    ctx.strokeStyle = 'rgba(56,189,248,0.065)'; ctx.lineWidth = 1.2;
    for (let gx = -step; gx < w + step; gx += step) {
      for (let gy = -step; gy < h + step; gy += step) {
        const cx = gx + ox + ((Math.round(gy / step) % 2) ? step / 2 : 0), cy = gy + oy;
        ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();

    // 2. Central Console Hex Platform, Rotating Gallifreyan Brass Rings & Pulsing Time Rotor at (0,0)
    ctx.save();
    ctx.translate(w / 2 + cam.x, h / 2 + cam.y);
    ctx.scale(cam.s, cam.s);
    const glow = 0.22 + Math.sin(t * 2.1) * 0.09;
    const rg = ctx.createRadialGradient(0, 0, 12, 0, 0, 195);
    rg.addColorStop(0, `rgba(56,189,248,${glow + 0.12})`);
    rg.addColorStop(0.45, `rgba(217,160,78,${glow * 0.45})`);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 195, 0, Math.PI * 2); ctx.fill();

    // Hexagonal Console Rim
    ctx.strokeStyle = 'rgba(217,160,78,0.34)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + t * 0.04; const px = Math.cos(a) * 115, py = Math.sin(a) * 115; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.closePath(); ctx.stroke();

    // Rotating Gallifreyan Astrolabe Circles
    ctx.save(); ctx.rotate(t * 0.08);
    ctx.strokeStyle = 'rgba(56,189,248,0.22)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, 175, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(175, 0, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-175, 0, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.rotate(-t * 0.05);
    ctx.strokeStyle = 'rgba(217,160,78,0.18)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, 0, 310, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -310, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Central Time Rotor Core
    const rotorR = 26 + Math.sin(t * 2.4) * 4;
    ctx.strokeStyle = 'rgba(125,211,252,0.75)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, rotorR, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(56,189,248,0.38)'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();

    // 3. Parent -> Child Heist-Board Energy Conduits
    const cur = ch();
    (cur.nodes || []).forEach(n => {
      if (!n.parentId) return;
      const p = cur.nodes.find(x => x.id === n.parentId); if (!p) return;
      const x1 = p.x + 106, y1 = p.y + 44, x2 = n.x + 106, y2 = n.y + 44;
      const col = n.done ? '#10b981' : CAT_COL(n.cat);
      const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - 26;
      ctx.save();
      ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 10;
      ctx.lineWidth = 2.4; ctx.setLineDash(n.done ? [] : [8, 5]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
      // Animated energy pulse dot traveling Parent -> Child
      const u = (t * 0.35) % 1, inv = 1 - u;
      const px = inv * inv * x1 + 2 * inv * u * cx + u * u * x2;
      const py = inv * inv * y1 + 2 * inv * u * cy + u * u * y2;
      ctx.setLineDash([]); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // 4. Freehand Ink Strokes
    (cur.strokes || []).forEach(s => {
      if (!s.pts || s.pts.length < 2) return;
      ctx.save(); ctx.strokeStyle = s.col || '#38bdf8'; ctx.shadowColor = s.col; ctx.shadowBlur = 6;
      ctx.lineWidth = s.w || 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
      ctx.stroke(); ctx.restore();
    });
    ctx.restore();

    const world = $('tdWorld');
    if (world) world.style.transform = `translate(${w / 2 + cam.x}px, ${h / 2 + cam.y}px) scale(${cam.s})`;
  }

  function renderFrame() {
    const sec = $('view-tardis');
    if (!sec || sec.classList.contains('hidden')) { animId = 0; return; }
    const cv = $('tdCanvas'), stage = $('tdStage');
    if (cv && stage) {
      const r = stage.getBoundingClientRect();
      if (r.width > 10 && r.height > 10) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
        const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, r.width, r.height);
        pulseT += 0.02;
        drawTardisBackdrop(ctx, r.width, r.height, ch().cam, pulseT);
      }
    }
    animId = requestAnimationFrame(renderFrame);
  }

  function autoLayoutTree() {
    const cur = ch(), nodes = cur.nodes || [];
    const roots = nodes.filter(n => !n.parentId || !nodes.some(x => x.id === n.parentId));
    let yCursor = -220;
    const place = (node, depth, xCenter) => {
      node.x = Math.round(xCenter - 106); node.y = Math.round(-230 + depth * 155);
      const kids = nodes.filter(k => k.parentId === node.id);
      const spread = 240;
      kids.forEach((k, i) => place(k, depth + 1, xCenter + (i - (kids.length - 1) / 2) * spread));
    };
    roots.forEach((r, i) => place(r, 0, (i - (roots.length - 1) / 2) * 340));
    cur.cam = { x: 0, y: 20, s: 0.82 }; save(); renderNodes();
  }

  function openNodeModal(node) {
    let m = $('tdNodeMod');
    if (!m) { m = document.createElement('div'); m.id = 'tdNodeMod'; m.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-3'; document.body.appendChild(m); }
    const cur = ch(), cats = S.getCats();
    m.innerHTML = `<div class='w-full max-w-md magic-card rounded-2xl p-4 space-y-2.5'>
      <div class='flex justify-between items-center'><span class='text-xs font-black uppercase text-sky-300'>TARDIS Node</span><button id='tnX' class='px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-white'>Close</button></div>
      <input id='tnT' value='${esc(node.title)}' placeholder='Goal or idea headline' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white'>
      <div class='grid grid-cols-2 gap-2'>
        <select id='tnC' class='bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'>${cats.map(c => `<option value='${esc(c.id)}' ${node.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        <input id='tnTl' value='${esc(node.timeline || '')}' placeholder='Timeline (e.g. Q1 2027)' class='bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'>
      </div>
      <select id='tnPar' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'><option value=''>-- Top-Level Root Node --</option>${cur.nodes.filter(x => x.id !== node.id).map(x => `<option value='${x.id}' ${node.parentId === x.id ? 'selected' : ''}>Branch from: ${esc(x.title)}</option>`).join('')}</select>
      <div class='grid grid-cols-2 gap-2'>
        <div><label class='text-[10px] text-slate-400 uppercase'>Est Minutes</label><input id='tnEst' type='number' value='${node.estMin || 0}' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white'></div>
        <div><label class='text-[10px] text-slate-400 uppercase'>Actual Minutes</label><input id='tnAct' type='number' value='${node.actMin || 0}' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white'></div>
      </div>
      <textarea id='tnN' rows='3' placeholder='Notes, steps, links...' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white'>${esc(node.note || '')}</textarea>
      <label class='flex items-center gap-2 text-xs text-emerald-300'><input id='tnDn' type='checkbox' ${node.done ? 'checked' : ''} class='accent-emerald-400'> Mark Node Complete</label>
      <div class='grid grid-cols-2 gap-2'>
        <button id='tnSave' class='py-2 rounded-xl bg-sky-500 text-slate-950 text-xs font-black'>Save Node</button>
        <button id='tnBranch' class='py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-black'>+ Branch Child</button>
      </div>
      <div class='flex gap-2'>
        <button id='tnProm' class='flex-1 py-2 rounded-xl bg-slate-800 border border-sky-400/40 text-sky-200 text-xs font-bold'>Send to Planner</button>
        <button id='tnDel' class='px-3 py-2 rounded-xl bg-rose-950 text-rose-300 text-xs font-bold'>Delete</button>
      </div>
    </div>`;
    m.classList.remove('hidden'); $('tnX').onclick = () => m.classList.add('hidden');
    const applyEdits = () => { node.title = $('tnT').value.trim() || 'Node'; node.cat = $('tnC').value; node.timeline = $('tnTl').value.trim(); node.parentId = $('tnPar').value; node.estMin = Number($('tnEst').value) || 0; node.actMin = Number($('tnAct').value) || 0; node.note = $('tnN').value.trim(); node.done = $('tnDn').checked; save(); renderNodes(); };
    $('tnSave').onclick = () => { applyEdits(); m.classList.add('hidden'); };
    $('tnBranch').onclick = () => {
      applyEdits();
      const kids = cur.nodes.filter(k => k.parentId === node.id).length;
      const child = { id: 'tn_' + Date.now(), parentId: node.id, cat: node.cat, x: node.x + (kids * 180) - 90, y: node.y + 150, title: 'Sub-Goal', note: '', estMin: 30, actMin: 0, done: false, timeline: node.timeline };
      cur.nodes.push(child); save(); renderNodes(); openNodeModal(child);
    };
    $('tnDel').onclick = () => { cur.nodes = cur.nodes.filter(x => x.id !== node.id); cur.nodes.forEach(x => { if (x.parentId === node.id) x.parentId = ''; }); m.classList.add('hidden'); save(); renderNodes(); };
    $('tnProm').onclick = () => { applyEdits(); window.HeistPlanner?.addFromTardis?.({ title: node.title, cat: node.cat, note: node.note, estMin: node.estMin || 30, shared: !!cur.shared }); m.classList.add('hidden'); alert('Added to Command Planner!'); };
  }

  function renderNodes() {
    const world = $('tdWorld'); if (!world) return;
    const cur = ch(), nodes = cur.nodes || [];
    world.innerHTML = '';
    nodes.forEach(n => {
      const col = n.done ? '#10b981' : CAT_COL(n.cat);
      const kids = nodes.filter(k => k.parentId === n.id);
      const kDone = kids.filter(k => k.done).length;
      const el = document.createElement('div');
      el.className = `tardis-node ${selectedId === n.id || linkFromId === n.id ? 'selected' : ''}`;
      el.style.left = n.x + 'px'; el.style.top = n.y + 'px';
      el.style.background = 'rgba(7,13,28,0.93)'; el.style.border = `1px solid ${col}88`;
      el.innerHTML = `<div class='flex items-center justify-between gap-1 mb-1'><span class='text-[9px] font-mono font-black uppercase' style='color:${col}'>${esc(S.getCats().find(c=>c.id===n.cat)?.name || n.cat)}</span><span class='text-[9px] font-mono text-slate-400'>${esc(n.timeline || '')}</span></div>
        <div class='text-xs font-black leading-snug ${n.done ? 'line-through text-emerald-300' : 'text-white'}'>${esc(n.title)}</div>
        ${n.note ? `<div class='text-[10px] text-slate-300 mt-1 leading-snug line-clamp-2'>${esc(n.note)}</div>` : ''}
        <div class='flex items-center justify-between mt-1.5 pt-1 border-t border-slate-800/80 text-[9px] font-mono text-slate-400'><span>${n.estMin ? 'Est ' + fmtMin(n.estMin) : ''}${n.actMin ? ' • Act ' + fmtMin(n.actMin) : ''}</span>${kids.length ? `<span class='text-sky-300 font-bold'>${kDone}/${kids.length} branches</span>` : ''}</div>`;
      let moved = false, sx = 0, sy = 0, ox = 0, oy = 0;
      el.onpointerdown = e => { if (tool === 'draw') return; e.stopPropagation(); moved = false; sx = e.clientX; sy = e.clientY; ox = n.x; oy = n.y; el.setPointerCapture(e.pointerId); };
      el.onpointermove = e => {
        if (!el.hasPointerCapture(e.pointerId)) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.hypot(dx, dy) > 5) moved = true; if (!moved) return;
        n.x = Math.round(ox + dx / ch().cam.s); n.y = Math.round(oy + dy / ch().cam.s);
        el.style.left = n.x + 'px'; el.style.top = n.y + 'px';
      };
      el.onpointerup = e => {
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        if (moved) { save(); return; }
        if (tool === 'link') {
          if (!linkFromId) { linkFromId = n.id; renderNodes(); renderToolbar(); }
          else if (linkFromId === n.id) { linkFromId = ''; renderNodes(); renderToolbar(); }
          else { n.parentId = n.parentId === linkFromId ? '' : linkFromId; linkFromId = ''; save(); renderNodes(); renderToolbar(); }
        } else { selectedId = n.id; openNodeModal(n); }
      };
      world.appendChild(el);
    });
  }

  function bindStage() {
    const stage = $('tdStage'); if (!stage) return;
    const ptrs = new Map(); let panStart = null, pinchStart = 0, activeStroke = null;
    stage.onpointerdown = e => {
      if (e.target.closest('.tardis-node')) return;
      stage.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) { activeStroke = null; const [a, b] = [...ptrs.values()]; pinchStart = Math.hypot(a.x - b.x, a.y - b.y); return; }
      if (tool === 'draw') { const w = screenToWorld(e.clientX, e.clientY); activeStroke = { col: penColor, w: 3, pts: [[Math.round(w.x), Math.round(w.y)]] }; ch().strokes.push(activeStroke); }
      else panStart = { x: e.clientX, y: e.clientY, cx: ch().cam.x, cy: ch().cam.y };
    };
    stage.onpointermove = e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], dist = Math.hypot(a.x - b.x, a.y - b.y); if (pinchStart) ch().cam.s = Math.max(0.35, Math.min(2.2, ch().cam.s * (dist / pinchStart))); pinchStart = dist; return; }
      if (tool === 'draw' && activeStroke) { const w = screenToWorld(e.clientX, e.clientY); activeStroke.pts.push([Math.round(w.x), Math.round(w.y)]); }
      else if (panStart) { ch().cam.x = panStart.cx + (e.clientX - panStart.x); ch().cam.y = panStart.cy + (e.clientY - panStart.y); }
    };
    const up = e => { if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId); ptrs.delete(e.pointerId); if (activeStroke) { activeStroke = null; save(); } if (panStart) { panStart = null; save(); } if (ptrs.size < 2) pinchStart = 0; };
    stage.onpointerup = up; stage.onpointercancel = up;
    stage.onwheel = e => { e.preventDefault(); ch().cam.s = Math.max(0.35, Math.min(2.2, ch().cam.s * (e.deltaY < 0 ? 1.08 : 0.92))); };
  }

  function renderToolbar() {
    const bar = $('tdChambers'); if (!bar) return;
    bar.innerHTML = st.chambers.map(c => `<button data-ch='${c.id}' class='px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 border ${c.id === st.activeChamber ? 'bg-blue-600/40 border-sky-400 text-white' : 'bg-slate-950/90 border-slate-800 text-slate-400'}'>${esc(c.name)}</button>`).join('') + `<button id='tdNewCh' class='px-2.5 py-1 rounded-lg bg-slate-900 border border-sky-500/40 text-sky-300 text-[11px] font-black shrink-0'>+ Room</button>`;
    bar.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { st.activeChamber = b.dataset.ch; linkFromId = ''; save(); renderToolbar(); renderNodes(); });
    $('tdNewCh').onclick = () => { const n = prompt('New TARDIS Chamber Name:'); if (!n) return; const id = 'ch_' + Date.now(); st.chambers.push({ id, name: n.trim(), shared: false, cam: { x: 0, y: 0, s: 0.9 }, nodes: [], strokes: [] }); st.activeChamber = id; save(); renderToolbar(); renderNodes(); };
    document.querySelectorAll('.td-tbtn').forEach(b => { const on = b.dataset.tdt === tool; b.className = on ? 'td-tbtn px-2.5 py-1.5 rounded-xl bg-sky-500 text-slate-950 text-[11px] font-black shrink-0' : 'td-tbtn px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-slate-700 text-slate-200 text-[11px] font-bold shrink-0'; });
    $('tdPenRow').classList.toggle('hidden', tool !== 'draw');
    $('tdStatus').textContent = tool === 'draw' ? 'INK MODE: Sketch directly inside the console room' : tool === 'link' ? (linkFromId ? 'Tap CHILD node to link from selected Parent' : 'TREE LINK: Tap PARENT node first, then CHILD node') : 'TARDIS CONSOLE • Drag nodes • Pinch zoom • Tap node to branch';
  }

  function mount() {
    const host = $('view-tardis'); if (!host) return;
    if (!mounted) {
      mounted = true;
      const mood = MOODS[st.moodIdx % MOODS.length];
      host.innerHTML = `<div class='bg-slate-950/92 border-b border-sky-500/20 px-2.5 py-2 flex items-center gap-1.5 overflow-x-auto no-sb shrink-0' id='tdChambers'></div>
        <div id='tdStage' class='flex-1 relative overflow-hidden touch-none ${mood.k}'>
          <canvas id='tdCanvas' class='absolute inset-0 w-full h-full pointer-events-none'></canvas>
          <div id='tdWorld' class='absolute top-0 left-0 w-0 h-0'></div>
          <div id='tdStatus' class='absolute top-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-950/88 border border-sky-500/35 text-[10px] font-mono text-sky-200 whitespace-nowrap max-w-[92%] truncate pointer-events-none'></div>
          <div id='tdPenRow' class='hidden absolute top-11 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-950/90 border border-slate-700 z-30'>
            ${PENS.map(c => `<button data-pen='${c}' class='w-5 h-5 rounded-full border-2 ${c === penColor ? 'border-white scale-110' : 'border-transparent'}' style='background:${c}'></button>`).join('')}
            <button id='tdUndo' class='ml-1 px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-slate-200'>Undo</button>
            <button id='tdClrInk' class='px-2 py-0.5 rounded bg-rose-950 text-[10px] font-bold text-rose-300'>Clear</button>
          </div>
          <div class='absolute bottom-3 left-2.5 right-2.5 flex items-center justify-between gap-1.5 z-30'>
            <div class='flex items-center gap-1 bg-slate-950/92 border border-sky-500/35 p-1 rounded-2xl shadow-2xl'>
              <button data-tdt='move' class='td-tbtn'>Move</button>
              <button data-tdt='draw' class='td-tbtn'>Draw</button>
              <button data-tdt='link' class='td-tbtn'>Connect</button>
              <button id='tdAddNode' class='px-2.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-[11px] font-black shrink-0'>+ Node</button>
            </div>
            <div class='flex items-center gap-1 bg-slate-950/92 border border-slate-700 p-1 rounded-2xl'>
              <button id='tdTree' class='px-2 py-1.5 rounded-xl text-[10px] font-bold text-emerald-300' title='Auto-Layout Tree'>Tree</button>
              <button id='tdMood' class='px-2 py-1.5 rounded-xl text-[10px] font-bold text-sky-300'>${mood.l}</button>
            </div>
          </div>
        </div>`;
      bindStage();
      host.querySelectorAll('.td-tbtn').forEach(b => b.onclick = () => { tool = b.dataset.tdt; linkFromId = ''; renderToolbar(); renderNodes(); });
      host.querySelectorAll('[data-pen]').forEach(b => b.onclick = () => { penColor = b.dataset.pen; host.querySelectorAll('[data-pen]').forEach(x => x.className = x === b ? 'w-5 h-5 rounded-full border-2 border-white scale-110' : 'w-5 h-5 rounded-full border-2 border-transparent'); });
      $('tdUndo').onclick = () => { ch().strokes.pop(); save(); };
      $('tdClrInk').onclick = () => { if (confirm('Clear ink in this room?')) { ch().strokes = []; save(); } };
      $('tdTree').onclick = autoLayoutTree;
      $('tdMood').onclick = () => { st.moodIdx = (st.moodIdx + 1) % MOODS.length; const m = MOODS[st.moodIdx]; MOODS.forEach(x => $('tdStage').classList.remove(x.k)); $('tdStage').classList.add(m.k); $('tdMood').textContent = m.l; save(); };
      $('tdAddNode').onclick = () => {
        const c = ch().cam;
        const nn = { id: 'tn_' + Date.now(), parentId: '', cat: S.getCats()[0]?.id || 'work', x: Math.round(-c.x / c.s - 106), y: Math.round(-c.y / c.s - 45), title: 'New Goal', note: '', estMin: 30, actMin: 0, done: false, timeline: '' };
        ch().nodes.push(nn); save(); renderNodes(); openNodeModal(nn);
      };
    }
    renderToolbar(); renderNodes();
    if (!animId) animId = requestAnimationFrame(renderFrame);
  }

  S.subscribe(() => { loadSt(); if (mounted) { renderToolbar(); renderNodes(); } });
  window.HeistTardis = {
    mount,
    addNodeFromExternal: ({ title, note, cat, estMin, actMin }) => {
      const c = ch().cam;
      ch().nodes.push({ id: 'tn_' + Date.now(), parentId: '', cat: cat || 'work', x: Math.round(-c.x / c.s - 106), y: Math.round(-c.y / c.s - 45), title, note: note || '', estMin: estMin || 30, actMin: actMin || 0, done: false, timeline: '' });
      save(); if (mounted) renderNodes();
    }
  };
})();
