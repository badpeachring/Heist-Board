(() => {
  if (window.__hbTardisV1) return;
  window.__hbTardisV1 = true;
  const $ = id => document.getElementById(id);
  const STORE = 'hb_boss_tardis_v1';
  const BOSS = (window.HEIST_BOSS_EMAIL || 'sethmcnab13@gmail.com').toLowerCase();
  const Q = String.fromCharCode(34);
  const esc = s => String(s || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll(Q, '&quot;');
  const COLORS = { work: '#fbbf24', asylum: '#f43f5e', personal: '#38bdf8', idea: '#c084fc' };
  const PENS = ['#38bdf8', '#fbbf24', '#f43f5e', '#34d399', '#f8fafc'];
  const MOODS = [{ k: 'tardis-vortex', l: 'TARDIS' }, { k: 'tardis-chalk', l: 'Chalk' }, { k: 'tardis-blue', l: 'Blueprint' }];

  function defaultState() {
    return {
      updatedAt: Date.now(),
      moodIdx: 0,
      activeChamber: 'ch_main',
      chambers: [
        {
          id: 'ch_main', name: 'Main Console', cam: { x: 0, y: 0, s: 0.92 },
          nodes: [
            { id: 'tn1', realm: 'idea', x: -95, y: -150, title: 'BOSS NORTH STAR', note: 'Build TBR Flooring into the #1 zoo flooring empire while keeping home, body & mind razor sharp.' },
            { id: 'tn2', realm: 'work', x: -240, y: 20, title: 'Zoo Bids & Specs', note: 'Detroit chlorine answer • NC rebid • NM spec sheets • San Antonio • Malaysia mats' },
            { id: 'tn3', realm: 'asylum', x: 65, y: 20, title: 'The Asylum Sprint', note: 'Tue concrete/patch -> Wed plywood/trim -> Thu prime/caulk -> Fri/Sat top coats' },
            { id: 'tn4', realm: 'personal', x: -95, y: 195, title: 'Life & House Reset', note: 'Dryer, laundry, meals, trailer garage trash run, shower & daily momentum' }
          ],
          links: [{ from: 'tn1', to: 'tn2' }, { from: 'tn1', to: 'tn3' }, { from: 'tn1', to: 'tn4' }],
          strokes: []
        },
        { id: 'ch_empire', name: 'TBR Empire', cam: { x: 0, y: 0, s: 0.95 }, nodes: [{ id: 'te1', realm: 'work', x: -95, y: -40, title: 'Malaysia Mat Sourcing', note: 'Drop mat cost from $160 -> expand margin across all 60+ zoos.' }], links: [], strokes: [] },
        { id: 'ch_life', name: 'Big Ideas', cam: { x: 0, y: 0, s: 0.95 }, nodes: [{ id: 'tl1', realm: 'idea', x: -95, y: -40, title: 'Bigger on the Inside', note: 'Draw freely, pin wild ideas, connect dots, and promote winners straight to your planner.' }], links: [], strokes: [] }
      ]
    };
  }

  let st = (() => { try { const r = JSON.parse(localStorage.getItem(STORE) || 'null'); if (r && Array.isArray(r.chambers)) return r; } catch {} return defaultState(); })();
  let tool = 'move', penColor = PENS[0], selectedId = '', linkFromId = '', cloudSaveFn = null, mounted = false;
  const ch = () => st.chambers.find(c => c.id === st.activeChamber) || st.chambers[0];
  const save = (sync = true) => { st.updatedAt = Date.now(); localStorage.setItem(STORE, JSON.stringify(st)); if (sync && cloudSaveFn) cloudSaveFn(st); };

  function screenToWorld(sx, sy) {
    const stage = $('tdStage'); if (!stage) return { x: 0, y: 0 };
    const r = stage.getBoundingClientRect(), c = ch().cam;
    return { x: (sx - r.left - r.width / 2 - c.x) / c.s, y: (sy - r.top - r.height / 2 - c.y) / c.s };
  }
  function drawInkAndLinks() {
    const cv = $('tdCanvas'), stage = $('tdStage'); if (!cv || !stage) return;
    const r = stage.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, r.width, r.height);
    const cur = ch(), c = cur.cam;
    ctx.save();
    ctx.translate(r.width / 2 + c.x, r.height / 2 + c.y);
    ctx.scale(c.s, c.s);

    // Subtle Gallifreyan coordinate rings in the center of the thinking void
    ctx.strokeStyle = 'rgba(56,189,248,0.11)'; ctx.lineWidth = 1.5 / c.s;
    [140, 290, 460].forEach(rad => { ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(170, -170, 58, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-210, 150, 74, 0, Math.PI * 2); ctx.stroke();

    // Glowing energy tethers between nodes
    (cur.links || []).forEach(lk => {
      const a = cur.nodes.find(n => n.id === lk.from), b = cur.nodes.find(n => n.id === lk.to);
      if (!a || !b) return;
      const x1 = a.x + 98, y1 = a.y + 42, x2 = b.x + 98, y2 = b.y + 42;
      ctx.save();
      ctx.strokeStyle = COLORS[b.realm] || '#38bdf8';
      ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 10;
      ctx.lineWidth = 2.4; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - 28, x2, y2); ctx.stroke();
      ctx.restore();
    });

    // Freehand glowing ink strokes
    (cur.strokes || []).forEach(s => {
      if (!s.pts || s.pts.length < 2) return;
      ctx.save();
      ctx.strokeStyle = s.col || '#38bdf8';
      ctx.shadowColor = s.col || '#38bdf8'; ctx.shadowBlur = 6;
      ctx.lineWidth = s.w || 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
      ctx.stroke(); ctx.restore();
    });
    ctx.restore();

    // Sync HTML node container transform
    const world = $('tdWorld');
    if (world) world.style.transform = `translate(${r.width / 2 + c.x}px, ${r.height / 2 + c.y}px) scale(${c.s})`;
  }
  function openNodeModal(node) {
    let m = $('tdNodeMod');
    if (!m) { m = document.createElement('div'); m.id = 'tdNodeMod'; m.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-3'; document.body.appendChild(m); }
    m.innerHTML = `<div class='w-full max-w-md magic-card rounded-2xl p-4 space-y-2.5'>
      <div class='flex justify-between items-center'><span class='text-xs font-black uppercase text-sky-300'>TARDIS Thought Node</span><button id='tnX' class='px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-white'>Close</button></div>
      <input id='tnT' value='${esc(node.title)}' placeholder='Headline / Idea' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white'>
      <select id='tnR' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'><option value='idea' ${node.realm==='idea'?'selected':''}>🔮 Big Idea / Strategy</option><option value='work' ${node.realm==='work'?'selected':''}>💼 Work</option><option value='asylum' ${node.realm==='asylum'?'selected':''}>🏛️ The Asylum</option><option value='personal' ${node.realm==='personal'?'selected':''}>⚡ Personal</option></select>
      <textarea id='tnN' rows='4' placeholder='Flesh out the thought, sketches, questions...' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white'>${esc(node.note)}</textarea>
      <div class='flex gap-2'>
        <button id='tnSave' class='flex-1 py-2.5 rounded-xl bg-sky-500 text-slate-950 text-xs font-black'>Save Node</button>
        <button id='tnProm' class='px-3 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black'>✨ To Planner</button>
        <button id='tnDel' class='px-3 py-2.5 rounded-xl bg-rose-950 text-rose-300 text-xs font-bold'>Del</button>
      </div>
    </div>`;
    m.classList.remove('hidden'); $('tnX').onclick = () => m.classList.add('hidden');
    $('tnSave').onclick = () => { node.title = $('tnT').value.trim() || 'Idea'; node.realm = $('tnR').value; node.note = $('tnN').value.trim(); m.classList.add('hidden'); save(); renderNodes(); drawInkAndLinks(); };
    $('tnDel').onclick = () => { const cur = ch(); cur.nodes = cur.nodes.filter(x => x.id !== node.id); cur.links = (cur.links || []).filter(l => l.from !== node.id && l.to !== node.id); m.classList.add('hidden'); save(); renderNodes(); drawInkAndLinks(); };
    $('tnProm').onclick = () => { window.HeistPlanner?.addFromTardis?.({ title: $('tnT').value.trim() || node.title, realm: $('tnR').value === 'idea' ? 'work' : $('tnR').value, note: $('tnN').value.trim() }); m.classList.add('hidden'); alert('Promoted straight into your Command Planner!'); };
  }
  function renderNodes() {
    const world = $('tdWorld'); if (!world) return;
    const cur = ch();
    world.innerHTML = '';
    (cur.nodes || []).forEach(n => {
      const col = COLORS[n.realm] || '#c084fc';
      const el = document.createElement('div');
      el.className = `tardis-node ${selectedId === n.id || linkFromId === n.id ? 'selected' : ''}`;
      el.style.left = n.x + 'px'; el.style.top = n.y + 'px';
      el.style.background = 'rgba(8,14,32,0.92)';
      el.style.border = `1px solid ${col}88`;
      el.innerHTML = `<div class='flex items-center justify-between gap-1 mb-1'><span class='text-[9px] font-mono font-black uppercase tracking-wider' style='color:${col}'>${n.realm}</span><span class='w-2 h-2 rounded-full' style='background:${col};box-shadow:0 0 8px ${col}'></span></div><div class='text-xs font-black text-white leading-snug'>${esc(n.title)}</div>${n.note ? `<div class='text-[10px] text-slate-300 mt-1 leading-snug whitespace-pre-line'>${esc(n.note)}</div>` : ''}`;
      let moved = false, sx = 0, sy = 0, ox = 0, oy = 0;
      el.onpointerdown = e => {
        if (tool === 'draw') return;
        e.stopPropagation(); moved = false; sx = e.clientX; sy = e.clientY; ox = n.x; oy = n.y;
        el.setPointerCapture(e.pointerId);
      };
      el.onpointermove = e => {
        if (!el.hasPointerCapture(e.pointerId)) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.hypot(dx, dy) > 5) moved = true;
        if (!moved) return;
        const s = ch().cam.s;
        n.x = Math.round(ox + dx / s); n.y = Math.round(oy + dy / s);
        el.style.left = n.x + 'px'; el.style.top = n.y + 'px';
        drawInkAndLinks();
      };
      el.onpointerup = e => {
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        if (moved) { save(); return; }
        if (tool === 'link') {
          if (!linkFromId) { linkFromId = n.id; renderNodes(); }
          else if (linkFromId === n.id) { linkFromId = ''; renderNodes(); }
          else {
            const curC = ch(); curC.links = curC.links || [];
            const ex = curC.links.findIndex(l => (l.from === linkFromId && l.to === n.id) || (l.from === n.id && l.to === linkFromId));
            if (ex >= 0) curC.links.splice(ex, 1); else curC.links.push({ from: linkFromId, to: n.id });
            linkFromId = ''; save(); renderNodes(); drawInkAndLinks();
          }
        } else { selectedId = n.id; openNodeModal(n); }
      };
      world.appendChild(el);
    });
  }
  function bindStage() {
    const stage = $('tdStage'); if (!stage) return;
    const ptrs = new Map();
    let panStart = null, pinchStart = 0, activeStroke = null;
    stage.onpointerdown = e => {
      if (e.target.closest('.tardis-node')) return;
      stage.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) {
        activeStroke = null;
        const [a, b] = [...ptrs.values()]; pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
        return;
      }
      if (tool === 'draw') {
        const w = screenToWorld(e.clientX, e.clientY);
        activeStroke = { col: penColor, w: 3, pts: [[Math.round(w.x), Math.round(w.y)]] };
        ch().strokes.push(activeStroke); drawInkAndLinks();
      } else {
        panStart = { x: e.clientX, y: e.clientY, cx: ch().cam.x, cy: ch().cam.y };
      }
    };
    stage.onpointermove = e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()], dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchStart) { ch().cam.s = Math.max(0.35, Math.min(2.4, ch().cam.s * (dist / pinchStart))); drawInkAndLinks(); }
        pinchStart = dist; return;
      }
      if (tool === 'draw' && activeStroke) {
        const w = screenToWorld(e.clientX, e.clientY);
        activeStroke.pts.push([Math.round(w.x), Math.round(w.y)]); drawInkAndLinks();
      } else if (panStart) {
        ch().cam.x = panStart.cx + (e.clientX - panStart.x);
        ch().cam.y = panStart.cy + (e.clientY - panStart.y);
        drawInkAndLinks();
      }
    };
    const up = e => {
      if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
      ptrs.delete(e.pointerId);
      if (activeStroke) { activeStroke = null; save(); }
      if (panStart) { panStart = null; save(false); }
      if (ptrs.size < 2) pinchStart = 0;
    };
    stage.onpointerup = up; stage.onpointercancel = up;
    stage.onwheel = e => { e.preventDefault(); ch().cam.s = Math.max(0.35, Math.min(2.4, ch().cam.s * (e.deltaY < 0 ? 1.08 : 0.92))); drawInkAndLinks(); };
  }
  function renderToolbar() {
    const bar = $('tdChambers'); if (!bar) return;
    bar.innerHTML = st.chambers.map(c => `<button data-ch='${c.id}' class='px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 border ${c.id === st.activeChamber ? 'bg-blue-600/40 border-sky-400 text-white' : 'bg-slate-950/90 border-slate-800 text-slate-400'}'>🌀 ${esc(c.name)}</button>`).join('') + `<button id='tdNewCh' class='px-2.5 py-1 rounded-lg bg-slate-900 border border-sky-500/40 text-sky-300 text-[11px] font-black shrink-0'>+ Room</button>`;
    bar.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { st.activeChamber = b.dataset.ch; linkFromId = ''; save(false); renderToolbar(); renderNodes(); drawInkAndLinks(); });
    $('tdNewCh').onclick = () => { const n = prompt('New TARDIS Chamber Name (e.g. Zoo Expansion, House Build):'); if (!n) return; const id = 'ch_' + Date.now(); st.chambers.push({ id, name: n.trim(), cam: { x: 0, y: 0, s: 0.95 }, nodes: [], links: [], strokes: [] }); st.activeChamber = id; save(); renderToolbar(); renderNodes(); drawInkAndLinks(); };
    document.querySelectorAll('.td-tbtn').forEach(b => {
      const on = b.dataset.tdt === tool;
      b.className = on ? 'td-tbtn px-2.5 py-1.5 rounded-xl bg-sky-500 text-slate-950 text-[11px] font-black shrink-0' : 'td-tbtn px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-slate-700 text-slate-200 text-[11px] font-bold shrink-0';
    });
    $('tdPenRow').classList.toggle('hidden', tool !== 'draw');
    $('tdStatus').textContent = tool === 'draw' ? 'INK MODE: Draw anywhere on the infinite void' : tool === 'link' ? (linkFromId ? 'Tap 2nd node to wire energy tether' : 'CONNECT MODE: Tap 1st node, then 2nd node') : 'PAN & THINK: Drag nodes • Pinch to zoom • Tap node to edit';
  }
  function mount() {
    const host = $('view-tardis'); if (!host) return;
    if (!mounted) {
      mounted = true;
      const mood = MOODS[st.moodIdx % MOODS.length];
      host.innerHTML = `<div class='bg-slate-950/90 border-b border-sky-500/20 px-2.5 py-2 flex items-center gap-1.5 overflow-x-auto no-sb shrink-0' id='tdChambers'></div>
        <div id='tdStage' class='flex-1 relative overflow-hidden touch-none ${mood.k}'>
          <canvas id='tdCanvas' class='absolute inset-0 w-full h-full pointer-events-none'></canvas>
          <div id='tdWorld' class='absolute top-0 left-0 w-0 h-0'></div>
          <div id='tdStatus' class='absolute top-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-950/85 border border-sky-500/30 text-[10px] font-mono text-sky-200 whitespace-nowrap max-w-[92%] truncate pointer-events-none'></div>
          <div id='tdPenRow' class='hidden absolute top-11 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-950/90 border border-slate-700 z-30'>
            ${PENS.map(c => `<button data-pen='${c}' class='w-5 h-5 rounded-full border-2 ${c === penColor ? 'border-white scale-110' : 'border-transparent'}' style='background:${c}'></button>`).join('')}
            <button id='tdUndo' class='ml-1 px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-slate-200'>Undo</button>
            <button id='tdClrInk' class='px-2 py-0.5 rounded bg-rose-950 text-[10px] font-bold text-rose-300'>Clear</button>
          </div>
          <div class='absolute bottom-3 left-2.5 right-2.5 flex items-center justify-between gap-1.5 z-30'>
            <div class='flex items-center gap-1 bg-slate-950/90 border border-sky-500/30 p-1 rounded-2xl shadow-2xl'>
              <button data-tdt='move' class='td-tbtn'>✋ Move</button>
              <button data-tdt='draw' class='td-tbtn'>✏️ Draw</button>
              <button data-tdt='link' class='td-tbtn'>⚡ Tether</button>
              <button id='tdAddNode' class='px-2.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-[11px] font-black shrink-0'>+ Idea</button>
            </div>
            <div class='flex items-center gap-1 bg-slate-950/90 border border-slate-700 p-1 rounded-2xl'>
              <button id='tdRecenter' class='px-2 py-1.5 rounded-xl text-[11px] font-bold text-sky-300' title='Recenter'>◎</button>
              <button id='tdMood' class='px-2 py-1.5 rounded-xl text-[10px] font-bold text-slate-300'>${mood.l}</button>
            </div>
          </div>
        </div>`;
      bindStage();
      host.querySelectorAll('.td-tbtn').forEach(b => b.onclick = () => { tool = b.dataset.tdt; linkFromId = ''; renderToolbar(); renderNodes(); });
      host.querySelectorAll('[data-pen]').forEach(b => b.onclick = () => { penColor = b.dataset.pen; host.querySelectorAll('[data-pen]').forEach(x => x.className = x === b ? 'w-5 h-5 rounded-full border-2 border-white scale-110' : 'w-5 h-5 rounded-full border-2 border-transparent'); });
      $('tdUndo').onclick = () => { ch().strokes.pop(); save(); drawInkAndLinks(); };
      $('tdClrInk').onclick = () => { if (confirm('Clear all drawn ink in this chamber?')) { ch().strokes = []; save(); drawInkAndLinks(); } };
      $('tdRecenter').onclick = () => { ch().cam = { x: 0, y: 0, s: 0.92 }; drawInkAndLinks(); };
      $('tdMood').onclick = () => { st.moodIdx = (st.moodIdx + 1) % MOODS.length; const m = MOODS[st.moodIdx]; MOODS.forEach(x => $('tdStage').classList.remove(x.k)); $('tdStage').classList.add(m.k); $('tdMood').textContent = m.l; save(false); };
      $('tdAddNode').onclick = () => {
        const c = ch().cam;
        const nn = { id: 'tn_' + Date.now(), realm: 'idea', x: Math.round(-c.x / c.s - 95), y: Math.round(-c.y / c.s - 40), title: 'New Thought', note: '' };
        ch().nodes.push(nn); save(); renderNodes(); drawInkAndLinks(); openNodeModal(nn);
      };
      window.addEventListener('resize', drawInkAndLinks);
    }
    renderToolbar(); renderNodes(); requestAnimationFrame(drawInkAndLinks);
  }
  window.HeistTardis = {
    mount,
    addNodeFromExternal: ({ title, note, realm }) => {
      const c = ch().cam;
      ch().nodes.push({ id: 'tn_' + Date.now(), realm: COLORS[realm] ? realm : 'idea', x: Math.round(-c.x / c.s - 95), y: Math.round(-c.y / c.s - 40), title, note });
      save(); if (mounted) { renderNodes(); drawInkAndLinks(); }
    }
  };
  (async () => {
    try {
      const [appM, authM, fsM] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),
        import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')
      ]);
      const app = appM.getApps().length ? appM.getApps()[0] : appM.initializeApp(window.HEIST_FIREBASE_CONFIG || {});
      const auth = authM.getAuth(app), db = fsM.getFirestore(app);
      authM.onAuthStateChanged(auth, async u => {
        if (!u?.email || u.email.toLowerCase() !== BOSS) { cloudSaveFn = null; return; }
        const ref = fsM.doc(db, 'hb_boss_finances', '__BOSS_TARDIS__');
        cloudSaveFn = data => fsM.setDoc(ref, data).catch(() => {});
        try {
          const snap = await fsM.getDoc(ref);
          if (snap.exists() && (snap.data().updatedAt || 0) > (st.updatedAt || 0)) { st = snap.data(); localStorage.setItem(STORE, JSON.stringify(st)); if (mounted) { renderToolbar(); renderNodes(); drawInkAndLinks(); } }
          else fsM.setDoc(ref, st).catch(() => {});
        } catch {}
      });
    } catch {}
  })();
})();
