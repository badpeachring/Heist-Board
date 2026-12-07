(() => {
  if (window.__hbBossPlannerV1) return;
  window.__hbBossPlannerV1 = true;
  const $ = id => document.getElementById(id);
  const STORE = 'hb_boss_planner_v1', SOUND_KEY = 'hb_magic_sound_v1';
  const BOSS = (window.HEIST_BOSS_EMAIL || 'sethmcnab13@gmail.com').toLowerCase();
  const Q = String.fromCharCode(34);
  const esc = s => String(s || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll(Q, '&quot;');
  const pad2 = n => String(n).padStart(2, '0');
  const isoOf = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseIso = s => { const [y, m, d] = (s || isoOf(new Date())).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const REALMS = {
    work: { label: 'Work', ic: '💼', col: '#fbbf24', cls: 'realm-work', badge: 'bg-amber-500/20 text-amber-200 border-amber-400/40' },
    asylum: { label: 'The Asylum', ic: '🏛️', col: '#f43f5e', cls: 'realm-asylum', badge: 'bg-rose-500/20 text-rose-200 border-rose-400/40' },
    personal: { label: 'Personal', ic: '⚡', col: '#38bdf8', cls: 'realm-personal', badge: 'bg-sky-500/20 text-sky-200 border-sky-400/40' }
  };
  function seedData() {
    const t = (id, realm, title, opts = {}) => ({ id, realm, title, done: !!opts.done, date: opts.date || '', focus: !!opts.focus, quick: !!opts.quick, note: opts.note || '', trigger: opts.trigger || '', doneAt: opts.done ? Date.now() - 3600000 : 0 });
    return {
      updatedAt: Date.now(),
      mantra: 'Build the empire. Keep my house in order. Finish what I start.',
      streak: 1, xp: 40,
      asylumKit: { materials: 'Primer, Can spray primer', tools: 'Lights' },
      tasks: [
        t('w1', 'work', 'Get Detroit warranty docs + answer on chlorine use on floor', { focus: true, date: '2026-12-08', trigger: 'Check chemical tolerance & send reply' }),
        t('w2', 'work', 'Respond to North Carolina and rebid floor', { focus: true, date: '2026-12-08', trigger: 'Review 2k vs 4k sf + mat price bump' }),
        t('w3', 'work', 'Send New Mexico spec sheets', { quick: true, date: '2026-12-08' }),
        t('w4', 'work', 'Reach out to San Antonio', { quick: true, date: '2026-12-09' }),
        t('w5', 'work', 'Rewrite spec sheets and warranty sheets', { date: '2026-12-10' }),
        t('w6', 'work', 'Meet with Jon about money', { done: true, date: '2026-12-07' }),
        t('w7', 'work', 'Talk with Jon about Matthew', { done: true, date: '2026-12-07' }),
        t('w8', 'work', 'Find mat distributor from Malaysia', { date: '2026-12-11' }),
        t('w9', 'work', 'Build structure for scanned documents', { date: '2026-12-09' }),
        t('w10', 'work', 'Scan documents', { date: '2026-12-11' }),
        t('w11', 'work', 'Finish newsletter and make variations', { date: '2026-12-10' }),
        t('w12', 'work', 'Organize shop', { date: '2026-12-12' }),
        t('w13', 'work', 'Make new samples', { date: '2026-12-12' }),
        t('a1', 'asylum', 'Tuesday: Finish concrete, prep patch spots, fur out plywood bottoms, wire brush, start patch work', { focus: true, date: '2026-12-08', note: 'Materials: Primer, Can spray primer | Tools: Lights' }),
        t('a2', 'asylum', 'Wednesday: Finish patch work, install lower plywood (electrical?), finish out trim', { date: '2026-12-09', note: 'Check electrical rough-in before closing lower plywood' }),
        t('a3', 'asylum', 'Thursday: Prime everything, spackle, caulk', { date: '2026-12-10', note: 'Bring primer + can spray primer + lights' }),
        t('a4', 'asylum', 'Friday: First top coat', { date: '2026-12-11' }),
        t('a5', 'asylum', 'Saturday: Second top coat', { date: '2026-12-12' }),
        t('p1', 'personal', 'Take a shower', { quick: true, date: '2026-12-07' }),
        t('p2', 'personal', 'Tooth stuff', { quick: true, date: '2026-12-07' }),
        t('p3', 'personal', 'Budget', { date: '2026-12-08' }),
        t('p4', 'personal', 'Christmas list', { quick: true, date: '2026-12-09' }),
        t('p5', 'personal', 'Bathroom stuff', { quick: true, date: '2026-12-08' }),
        t('p6', 'personal', 'Figure out dryer', { date: '2026-12-08' }),
        t('p7', 'personal', 'Do laundry', { date: '2026-12-09' }),
        t('p8', 'personal', 'Go through freezer', { quick: true, date: '2026-12-09' }),
        t('p9', 'personal', 'Plan meals', { date: '2026-12-09' }),
        t('p10', 'personal', 'Reorganize house / decide how we want things till we leave', { date: '2026-12-12' }),
        t('p11', 'personal', 'Find all throw-away items & do trash run with trailer (clear garage)', { date: '2026-12-13' }),
        t('p12', 'personal', 'Clean AC units', { done: true, date: '2026-12-07' }),
        t('p13', 'personal', 'Start heaters', { done: true, date: '2026-12-07' }),
        t('p14', 'personal', 'Finish shower??', { date: '2026-12-12' }),
        t('p15', 'personal', 'Clean downstairs shower?', { date: '2026-12-13' })
      ],
      yearYear: 2026,
      yearGoals: [
        { id: 'y1', q: 'Q4', realm: 'asylum', title: 'Complete The Asylum Floor & Trim Overhaul', done: false },
        { id: 'y2', q: 'Q4', realm: 'work', title: 'Lock Detroit, North Carolina, New Mexico & San Antonio Zoo Bids', done: false },
        { id: 'y3', q: 'Q4', realm: 'personal', title: 'Reset Home, Clear Garage & Dial In Personal Routine', done: false },
        { id: 'y4', q: 'Q1', realm: 'work', title: 'Direct Malaysia Mat Supply + 60-Zoo 4-Year Retop Campaign', done: false }
      ],
      pillars: [
        { id: 'pl1', name: 'Body & Discipline', vision: 'Daily shower, teeth, clean meals, high energy every morning.' },
        { id: 'pl2', name: 'TBR Flooring Empire', vision: 'Dominate zoological flooring with airtight specs, fast bids & loyal crews.' },
        { id: 'pl3', name: 'Home & Peace', vision: 'Clean, organized space with zero clutter hanging over my head.' },
        { id: 'pl4', name: 'Leadership & Legacy', vision: 'Show up sharper, calmer, and more prepared than yesterday.' }
      ]
    };
  }
  let st = (() => { try { const r = JSON.parse(localStorage.getItem(STORE) || 'null'); if (r && Array.isArray(r.tasks)) return r; } catch {} return seedData(); })();
  let horizon = 'today', realmFilter = 'all', selDate = isoOf(new Date()), calYear = new Date().getFullYear(), calMonth = new Date().getMonth();
  let soundOn = localStorage.getItem(SOUND_KEY) !== '0';
  let focusTaskId = '', timerSec = 1500, timerInt = null, timerRun = false;
  let cloudSaveFn = null, autoLanded = false;

  // Stardust & Chime Magic Engine
  const particles = [];
  let fxRunning = false;
  function burstMagic(x, y, color = '#fbbf24') {
    const cv = $('magicFxCanvas'); if (!cv) return;
    cv.width = window.innerWidth; cv.height = window.innerHeight;
    const cx = x || cv.width / 2, cy = y || cv.height * 0.35;
    const cols = [color, '#fbbf24', '#38bdf8', '#34d399', '#ffffff'];
    for (let i = 0; i < 28; i++) {
      const a = Math.random() * Math.PI * 2, sp = 1.8 + Math.random() * 5.2;
      particles.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, r: 1.8 + Math.random() * 2.8, life: 1, col: cols[i % cols.length] });
    }
    if (!fxRunning) {
      fxRunning = true;
      const ctx = cv.getContext('2d');
      const tick = () => {
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx; p.y += p.vy; p.vy += 0.11; p.life -= 0.028;
          if (p.life <= 0) { particles.splice(i, 1); continue; }
          ctx.globalAlpha = p.life; ctx.fillStyle = p.col;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (particles.length) requestAnimationFrame(tick); else fxRunning = false;
      };
      tick();
    }
    if (soundOn) {
      try {
        const ac = new (window.AudioContext || window.webkitAudioContext)();
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = 'sine'; o.frequency.value = freq;
          g.gain.setValueAtTime(0.001, ac.currentTime + idx * 0.055);
          g.gain.exponentialRampToValueAtTime(0.06, ac.currentTime + idx * 0.055 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + idx * 0.055 + 0.32);
          o.connect(g); g.connect(ac.destination);
          o.start(ac.currentTime + idx * 0.055); o.stop(ac.currentTime + idx * 0.055 + 0.34);
        });
      } catch {}
    }
  }
  window.HeistMagic = { burst: burstMagic };

  function save(sync = true) {
    st.updatedAt = Date.now();
    localStorage.setItem(STORE, JSON.stringify(st));
    if (sync && cloudSaveFn) cloudSaveFn(st);
  }
  function weekDatesOf(iso) {
    const d = parseIso(iso), dow = d.getDay();
    const mon = new Date(d); mon.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1));
    return Array.from({ length: 7 }, (_, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); return x; });
  }
  function toggleTask(id, ev) {
    const item = st.tasks.find(x => x.id === id); if (!item) return;
    item.done = !item.done;
    item.doneAt = item.done ? Date.now() : 0;
    if (item.done) {
      st.xp = (st.xp || 0) + (item.focus ? 25 : 10);
      burstMagic(ev?.clientX, ev?.clientY, REALMS[item.realm]?.col || '#fbbf24');
    }
    save(); render();
  }
  function openTaskModal(task = null) {
    let m = $('bpTaskMod');
    if (!m) { m = document.createElement('div'); m.id = 'bpTaskMod'; m.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-3'; document.body.appendChild(m); }
    const cur = task || { realm: realmFilter === 'all' ? 'work' : realmFilter, title: '', date: selDate, focus: false, quick: false, trigger: '', note: '' };
    m.innerHTML = `<div class='w-full max-w-md magic-card rounded-2xl p-4 space-y-2.5'>
      <div class='flex justify-between items-center'><span class='text-xs font-black uppercase tracking-wider text-amber-300'>${task ? 'Edit Mission' : 'New Mission'}</span><button id='tmX' class='px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-white'>Close</button></div>
      <input id='tmT' value='${esc(cur.title)}' placeholder='What needs to happen?' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white'>
      <div class='grid grid-cols-2 gap-2'>
        <select id='tmR' class='bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'><option value='work' ${cur.realm==='work'?'selected':''}>💼 Work</option><option value='asylum' ${cur.realm==='asylum'?'selected':''}>🏛️ The Asylum</option><option value='personal' ${cur.realm==='personal'?'selected':''}>⚡ Personal</option></select>
        <input id='tmD' type='date' value='${esc(cur.date)}' class='bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'>
      </div>
      <input id='tmTr' value='${esc(cur.trigger)}' placeholder='First 2-min trigger (e.g. Open Detroit folder & check chlorine)' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-sky-200'>
      <textarea id='tmN' rows='3' placeholder='Notes, materials, calls...' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white'>${esc(cur.note)}</textarea>
      <div class='flex gap-2'>
        <label class='flex-1 flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-amber-200'><input id='tmF' type='checkbox' ${cur.focus?'checked':''} class='accent-amber-400'> ★ Top Focus</label>
        <label class='flex-1 flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-emerald-200'><input id='tmQ' type='checkbox' ${cur.quick?'checked':''} class='accent-emerald-400'> ⚡ Quick Win</label>
      </div>
      <div class='flex gap-2'>
        <button id='tmSave' class='flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-black'>Save Mission</button>
        ${task ? `<button id='tmTardis' class='px-3 py-2.5 rounded-xl bg-blue-600/30 border border-sky-400/50 text-sky-200 text-xs font-black'>🌀 TARDIS</button><button id='tmDel' class='px-3 py-2.5 rounded-xl bg-rose-950 text-rose-300 text-xs font-bold'>Del</button>` : ''}
      </div>
    </div>`;
    m.classList.remove('hidden'); $('tmX').onclick = () => m.classList.add('hidden');
    $('tmSave').onclick = () => {
      const title = $('tmT').value.trim(); if (!title) return;
      const patch = { realm: $('tmR').value, title, date: $('tmD').value, trigger: $('tmTr').value.trim(), note: $('tmN').value.trim(), focus: $('tmF').checked, quick: $('tmQ').checked };
      if (task) Object.assign(task, patch); else st.tasks.unshift({ id: 't_' + Date.now(), done: false, doneAt: 0, ...patch });
      m.classList.add('hidden'); save(); render();
    };
    if ($('tmDel')) $('tmDel').onclick = () => { st.tasks = st.tasks.filter(x => x.id !== task.id); m.classList.add('hidden'); save(); render(); };
    if ($('tmTardis')) $('tmTardis').onclick = () => {
      window.HeistTardis?.addNodeFromExternal?.({ title: task.title, note: task.note || task.trigger, realm: task.realm });
      m.classList.add('hidden');
      document.querySelector('#hbPrimaryNav [data-ptab="tardis"]')?.click();
    };
  }
  function taskRowHtml(t) {
    const r = REALMS[t.realm] || REALMS.work;
    const isFoc = focusTaskId === t.id;
    return `<div class='task-row p-2.5 rounded-xl border ${t.done ? 'bg-emerald-950/20 border-emerald-500/30 opacity-75' : 'bg-slate-950/85 ' + r.cls} flex items-start gap-2.5'>
      <button data-chk='${t.id}' class='chk-orb mt-0.5 ${t.done ? 'done' : ''}'>${t.done ? '✓' : ''}</button>
      <div data-ed='${t.id}' class='flex-1 min-w-0 cursor-pointer'>
        <div class='flex items-center gap-1.5 flex-wrap'>
          <span class='px-1.5 py-0.5 rounded border text-[9px] font-black uppercase ${r.badge}'>${r.ic} ${r.label}</span>
          ${t.focus && !t.done ? `<span class='text-[10px] font-black text-amber-300'>★ FOCUS</span>` : ''}
          ${t.quick && !t.done ? `<span class='text-[9px] font-mono text-emerald-300'>⚡5m</span>` : ''}
          ${t.date ? `<span class='text-[10px] font-mono text-slate-400'>${t.date.slice(5)}</span>` : ''}
        </div>
        <div class='text-xs font-bold mt-1 leading-snug ${t.done ? 'line-through text-emerald-300' : 'text-white'}'>${esc(t.title)}</div>
        ${t.trigger && !t.done ? `<div class='text-[10px] text-sky-300 mt-0.5'>Next move: ${esc(t.trigger)}</div>` : ''}
        ${t.note ? `<div class='text-[10px] text-slate-400 mt-0.5'>${esc(t.note)}</div>` : ''}
      </div>
      ${!t.done ? `<button data-lk='${t.id}' class='px-2 py-1 rounded-lg text-[10px] font-black shrink-0 ${isFoc ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 border border-slate-700 text-slate-300'}' title='Lock into Focus Timer'>${isFoc ? '🔥' : '⏱'}</button>` : ''}
    </div>`;
  }
  function renderTimerText() {
    const el = $('bpTimerClock'); if (!el) return;
    const m = Math.floor(timerSec / 60), s = timerSec % 60;
    el.textContent = `${pad2(m)}:${pad2(s)}`;
  }
  function render() {
    const host = $('view-planner'); if (!host) return;
    const all = st.tasks || [];
    const doneAll = all.filter(x => x.done).length;
    const pct = all.length ? Math.round((doneAll / all.length) * 100) : 0;
    const level = Math.floor((st.xp || 0) / 100) + 1;
    const rStats = k => { const a = all.filter(x => x.realm === k); return { d: a.filter(x => x.done).length, t: a.length }; };
    const rw = rStats('work'), ra = rStats('asylum'), rp = rStats('personal');
    const circ = 2 * Math.PI * 26, off = circ - (pct / 100) * circ;
    const filtered = all.filter(x => realmFilter === 'all' || x.realm === realmFilter);
    const focusTask = all.find(x => x.id === focusTaskId && !x.done);

    let body = '';
    if (horizon === 'today') {
      const openFoc = filtered.filter(x => x.focus && !x.done);
      const quickWins = filtered.filter(x => x.quick && !x.done && !x.focus);
      const otherOpen = filtered.filter(x => !x.done && !x.focus && !x.quick);
      const completed = filtered.filter(x => x.done);
      body = `${focusTask ? `<div class='magic-card rounded-2xl p-3 border-amber-400/50 glow-gold space-y-2'>
        <div class='flex items-center justify-between gap-2'><span class='text-[10px] font-mono uppercase tracking-widest text-amber-300'>WARP FOCUS LOCK</span><span id='bpTimerClock' class='text-lg font-mono font-black text-white'>${pad2(Math.floor(timerSec/60))}:${pad2(timerSec%60)}</span></div>
        <div class='text-xs font-black text-white'>${esc(focusTask.title)}</div>
        <div class='flex gap-2'><button id='bpTmrGo' class='flex-1 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black'>${timerRun ? 'Pause' : 'Ignite 25m'}</button><button id='bpTmrDone' class='px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black'>✓ Complete</button><button id='bpTmrClr' class='px-2.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold'>✕</button></div>
      </div>` : ''}
      <div class='magic-card rounded-2xl p-3 space-y-2'>
        <div class='flex items-center justify-between'><span class='text-[11px] font-black uppercase tracking-wider text-amber-300'>★ Top Focus Missions (${openFoc.length})</span><button id='bpAddBtn' class='px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black'>+ Mission</button></div>
        <div class='space-y-1.5'>${openFoc.map(taskRowHtml).join('') || `<div class='text-xs text-slate-400 py-1'>Star any mission to lock it into today's top focus.</div>`}</div>
      </div>
      ${quickWins.length ? `<div class='magic-card rounded-2xl p-3 space-y-2'><div class='text-[11px] font-black uppercase tracking-wider text-emerald-300'>⚡ 5-Minute Momentum Spark (${quickWins.length})</div><div class='space-y-1.5'>${quickWins.map(taskRowHtml).join('')}</div></div>` : ''}
      <div class='magic-card rounded-2xl p-3 space-y-2'>
        <div class='text-[11px] font-black uppercase tracking-wider text-sky-300'>Active Queue (${otherOpen.length})</div>
        <div class='space-y-1.5'>${otherOpen.map(taskRowHtml).join('') || `<div class='text-xs text-emerald-300'>All clear in this realm!</div>`}</div>
      </div>
      ${completed.length ? `<details class='magic-card rounded-2xl p-3'><summary class='cursor-pointer text-[11px] font-black uppercase tracking-wider text-emerald-300'>✓ Completed Wins (${completed.length})</summary><div class='mt-2 space-y-1.5'>${completed.map(taskRowHtml).join('')}</div></details>` : ''}`;
    } else if (horizon === 'week') {
      const days = weekDatesOf(selDate);
      const dNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const dayTasks = filtered.filter(x => x.date === selDate);
      const unsched = filtered.filter(x => !x.date && !x.done);
      body = `<div class='magic-card rounded-2xl p-3 space-y-2.5'>
        <div class='flex items-center justify-between'><button id='wkPrev' class='px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold'>◀</button><span class='text-xs font-black text-sky-200'>Week of ${days[0].toLocaleDateString([], { month: 'short', day: 'numeric' })} – ${days[6].toLocaleDateString([], { month: 'short', day: 'numeric' })}</span><button id='wkNext' class='px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold'>▶</button></div>
        <div class='grid grid-cols-7 gap-1'>${days.map((d, i) => {
          const iso = isoOf(d), cnt = all.filter(x => x.date === iso && !x.done).length, on = iso === selDate;
          return `<button data-wday='${iso}' class='day-pill py-2 px-1 rounded-xl border text-center ${on ? 'active' : 'bg-slate-950/80 border-slate-800 text-slate-300'}'><div class='text-[9px] font-mono uppercase opacity-75'>${dNames[i]}</div><div class='text-sm font-black'>${d.getDate()}</div><div class='text-[9px] font-mono ${cnt ? 'text-amber-300' : 'text-slate-600'}'>${cnt ? cnt + '•' : '—'}</div></button>`;
        }).join('')}</div>
        <div class='p-2 rounded-xl bg-rose-950/35 border border-rose-500/35 text-[11px] flex flex-wrap justify-between gap-1'><span><strong class='text-rose-300'>Asylum Materials:</strong> ${esc(st.asylumKit?.materials || '')}</span><span><strong class='text-amber-300'>Tools:</strong> ${esc(st.asylumKit?.tools || '')}</span></div>
      </div>
      <div class='magic-card rounded-2xl p-3 space-y-2'>
        <div class='flex items-center justify-between'><span class='text-xs font-black text-white'>${parseIso(selDate).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</span><button id='bpAddBtn' class='px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black'>+ On This Day</button></div>
        <div class='space-y-1.5'>${dayTasks.map(taskRowHtml).join('') || `<div class='text-xs text-slate-400 py-2'>Open day. Tap + On This Day to schedule a mission.</div>`}</div>
      </div>
      ${unsched.length ? `<div class='magic-card rounded-2xl p-3 space-y-2'><div class='text-[11px] font-black uppercase text-slate-400'>Unscheduled Backlog (${unsched.length})</div><div class='space-y-1.5'>${unsched.map(taskRowHtml).join('')}</div></div>` : ''}`;
    } else if (horizon === 'month') {
      const first = new Date(calYear, calMonth, 1), startDow = first.getDay(), daysInM = new Date(calYear, calMonth + 1, 0).getDate();
      const mLabel = first.toLocaleDateString([], { month: 'long', year: 'numeric' });
      const todayIso = isoOf(new Date());
      const cells = [];
      for (let i = 0; i < startDow; i++) cells.push(`<div></div>`);
      for (let d = 1; d <= daysInM; d++) {
        const iso = `${calYear}-${pad2(calMonth + 1)}-${pad2(d)}`;
        const items = all.filter(x => x.date === iso);
        const dots = ['work', 'asylum', 'personal'].filter(r => items.some(x => x.realm === r && !x.done));
        cells.push(`<button data-cday='${iso}' class='cal-cell p-1.5 rounded-xl border text-left flex flex-col justify-between ${iso === selDate ? 'active' : 'bg-slate-950/80 border-slate-800/90'} ${iso === todayIso ? 'today' : ''}'><span class='text-[11px] font-black ${iso === selDate ? 'text-amber-200' : 'text-slate-200'}'>${d}</span><div class='flex gap-1 flex-wrap'>${dots.map(r => `<span class='w-2 h-2 rounded-full' style='background:${REALMS[r].col}'></span>`).join('')}${items.length && !dots.length ? `<span class='text-[9px] text-emerald-400'>✓</span>` : ''}</div></button>`);
      }
      const selItems = filtered.filter(x => x.date === selDate);
      body = `<div class='magic-card rounded-2xl p-3 space-y-2.5'>
        <div class='flex items-center justify-between'><button id='moPrev' class='px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold'>◀</button><span class='text-sm font-black text-white'>${mLabel}</span><button id='moNext' class='px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold'>▶</button></div>
        <div class='grid grid-cols-7 gap-1 text-center text-[10px] font-mono text-slate-400'><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></div>
        <div class='grid grid-cols-7 gap-1'>${cells.join('')}</div>
      </div>
      <div class='magic-card rounded-2xl p-3 space-y-2'>
        <div class='flex items-center justify-between'><span class='text-xs font-black text-amber-200'>${parseIso(selDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span><button id='bpAddBtn' class='px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black'>+ Schedule</button></div>
        <div class='space-y-1.5'>${selItems.map(taskRowHtml).join('') || `<div class='text-xs text-slate-400 py-1'>No missions on this date yet.</div>`}</div>
      </div>`;
    } else {
      const qs = ['Q1', 'Q2', 'Q3', 'Q4'];
      body = `<div class='magic-card rounded-2xl p-3 space-y-2.5'>
        <div class='flex items-center justify-between'><span class='text-xs font-black uppercase tracking-wider text-amber-300'>Yearly Horizon (${st.yearYear || 2026}–${(st.yearYear || 2026) + 1})</span><button id='yrAddBtn' class='px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black'>+ Milestone</button></div>
        <div class='grid grid-cols-1 sm:grid-cols-2 gap-2'>${qs.map(q => {
          const list = (st.yearGoals || []).filter(g => g.q === q);
          return `<div class='p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5'><div class='text-[11px] font-mono font-black text-sky-300'>${q} TARGETS</div>${list.map(g => `<div class='flex items-center gap-2'><button data-ychk='${g.id}' class='chk-orb ${g.done ? 'done' : ''}' style='width:18px;height:18px;font-size:10px'>${g.done ? '✓' : ''}</button><span class='text-xs flex-1 ${g.done ? 'line-through text-emerald-300' : 'text-white'}'>${esc(g.title)}</span><button data-ydel='${g.id}' class='text-[10px] text-slate-500'>✕</button></div>`).join('') || `<div class='text-[11px] text-slate-500'>No milestones yet</div>`}</div>`;
        }).join('')}</div>
      </div>
      <div class='magic-card rounded-2xl p-3 space-y-2'>
        <div class='flex items-center justify-between'><span class='text-xs font-black uppercase tracking-wider text-sky-300'>Who I Am Becoming (4 Pillars)</span><span class='text-[10px] text-slate-400'>Tap to edit</span></div>
        <div class='grid grid-cols-1 sm:grid-cols-2 gap-2'>${(st.pillars || []).map(p => `<button data-epil='${p.id}' class='text-left p-2.5 rounded-xl bg-slate-950/85 border border-sky-500/25 hover:border-amber-400/50'><div class='text-xs font-black text-amber-200'>${esc(p.name)}</div><div class='text-[11px] text-slate-300 mt-0.5 leading-snug'>${esc(p.vision)}</div></button>`).join('')}</div>
      </div>`;
    }

    host.innerHTML = `<div class='max-w-xl mx-auto space-y-3 pb-14'>
      <div class='magic-hero rounded-2xl p-3.5 space-y-3'>
        <div class='flex items-center gap-3'>
          <div class='relative w-16 h-16 shrink-0'>
            <svg class='w-16 h-16 -rotate-90' viewBox='0 0 64 64'><circle cx='32' cy='32' r='26' fill='none' stroke='rgba(148,163,184,.2)' stroke-width='6'/><circle cx='32' cy='32' r='26' fill='none' stroke='url(#mgGrad)' stroke-width='6' stroke-linecap='round' stroke-dasharray='${circ.toFixed(1)}' stroke-dashoffset='${off.toFixed(1)}'/><defs><linearGradient id='mgGrad' x1='0%' y1='0%' x2='100%' y2='0%'><stop offset='0%' stop-color='#38bdf8'/><stop offset='50%' stop-color='#fbbf24'/><stop offset='100%' stop-color='#10b981'/></linearGradient></defs></svg>
            <div class='absolute inset-0 flex flex-col items-center justify-center'><span class='text-sm font-black text-white'>${pct}%</span><span class='text-[8px] font-mono text-amber-300'>LVL ${level}</span></div>
          </div>
          <div class='flex-1 min-w-0'>
            <div class='flex items-center justify-between gap-2'><span class='text-[10px] font-mono uppercase tracking-widest text-sky-300'>Boss Command Deck</span><span class='px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-[10px] font-mono font-black text-amber-200'>✨ ${st.xp || 0} XP</span></div>
            <button id='bpMantraBtn' class='text-left text-xs font-bold text-white/95 mt-1 leading-snug'>“${esc(st.mantra)}”</button>
            <div class='flex gap-2 mt-1.5 text-[10px] font-mono'><span class='text-amber-300'>💼 ${rw.d}/${rw.t}</span><span class='text-rose-300'>🏛️ ${ra.d}/${ra.t}</span><span class='text-sky-300'>⚡ ${rp.d}/${rp.t}</span></div>
          </div>
        </div>
        <div class='flex gap-1.5'>
          <input id='bpQuickIn' placeholder='Quick brain-dump (press + to capture fast)...' class='flex-1 bg-slate-950/90 border border-sky-400/35 rounded-xl px-3 py-2 text-xs text-white'>
          <select id='bpQuickRealm' class='bg-slate-950/90 border border-slate-700 rounded-xl px-2 py-2 text-xs text-white'><option value='work'>💼</option><option value='asylum'>🏛️</option><option value='personal'>⚡</option></select>
          <button id='bpQuickGo' class='px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-sm font-black'>+</button>
        </div>
      </div>
      <div class='grid grid-cols-4 gap-1.5'>${[['today', 'Today'], ['week', 'Weekly'], ['month', 'Monthly'], ['year', 'Yearly']].map(([k, l]) => `<button data-hz='${k}' class='py-2 rounded-xl text-xs font-black border ${horizon === k ? 'bg-blue-600/35 border-sky-400 text-white glow-cyan' : 'bg-slate-950/80 border-slate-800 text-slate-400'}'>${l}</button>`).join('')}</div>
      <div class='flex gap-1.5 overflow-x-auto no-sb'>${[['all', `All (${all.filter(x=>!x.done).length})`], ['work', `💼 Work (${rw.t-rw.d})`], ['asylum', `🏛️ Asylum (${ra.t-ra.d})`], ['personal', `⚡ Personal (${rp.t-rp.d})`]].map(([k, l]) => `<button data-rf='${k}' class='px-3 py-1 rounded-full text-[11px] font-bold border shrink-0 ${realmFilter === k ? 'bg-amber-400/20 border-amber-400 text-amber-200' : 'bg-slate-950/80 border-slate-800 text-slate-400'}'>${l}</button>`).join('')}</div>
      ${body}
    </div>`;

    host.querySelectorAll('[data-hz]').forEach(b => b.onclick = () => { horizon = b.dataset.hz; render(); });
    host.querySelectorAll('[data-rf]').forEach(b => b.onclick = () => { realmFilter = b.dataset.rf; render(); });
    host.querySelectorAll('[data-chk]').forEach(b => b.onclick = e => toggleTask(b.dataset.chk, e));
    host.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const t = st.tasks.find(x => x.id === b.dataset.ed); if (t) openTaskModal(t); });
    host.querySelectorAll('[data-lk]').forEach(b => b.onclick = () => { focusTaskId = b.dataset.lk; timerSec = 1500; timerRun = false; clearInterval(timerInt); horizon = 'today'; render(); });
    if ($('bpAddBtn')) $('bpAddBtn').onclick = () => openTaskModal(null);
    $('bpMantraBtn').onclick = () => { const v = prompt('Your Boss North Star / Daily Mantra:', st.mantra); if (v && v.trim()) { st.mantra = v.trim(); save(); render(); } };
    const doQuick = () => {
      const title = $('bpQuickIn').value.trim(); if (!title) return;
      st.tasks.unshift({ id: 't_' + Date.now(), realm: $('bpQuickRealm').value, title, done: false, date: horizon === 'week' || horizon === 'month' ? selDate : isoOf(new Date()), focus: false, quick: title.length < 22, trigger: '', note: '', doneAt: 0 });
      $('bpQuickIn').value = ''; save(); render();
    };
    $('bpQuickGo').onclick = doQuick;
    $('bpQuickIn').onkeydown = e => { if (e.key === 'Enter') doQuick(); };
    if ($('bpTmrGo')) $('bpTmrGo').onclick = () => {
      timerRun = !timerRun;
      if (timerRun) { timerInt = setInterval(() => { if (timerSec > 0) { timerSec--; renderTimerText(); } else { clearInterval(timerInt); timerRun = false; burstMagic(); render(); } }, 1000); }
      else clearInterval(timerInt);
      render();
    };
    if ($('bpTmrDone')) $('bpTmrDone').onclick = e => { clearInterval(timerInt); timerRun = false; toggleTask(focusTaskId, e); focusTaskId = ''; };
    if ($('bpTmrClr')) $('bpTmrClr').onclick = () => { clearInterval(timerInt); timerRun = false; focusTaskId = ''; render(); };
    if ($('wkPrev')) $('wkPrev').onclick = () => { const d = parseIso(selDate); d.setDate(d.getDate() - 7); selDate = isoOf(d); render(); };
    if ($('wkNext')) $('wkNext').onclick = () => { const d = parseIso(selDate); d.setDate(d.getDate() + 7); selDate = isoOf(d); render(); };
    host.querySelectorAll('[data-wday]').forEach(b => b.onclick = () => { selDate = b.dataset.wday; render(); });
    if ($('moPrev')) $('moPrev').onclick = () => { calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; } render(); };
    if ($('moNext')) $('moNext').onclick = () => { calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; } render(); };
    host.querySelectorAll('[data-cday]').forEach(b => b.onclick = () => { selDate = b.dataset.cday; render(); });
    if ($('yrAddBtn')) $('yrAddBtn').onclick = () => {
      const q = (prompt('Quarter (Q1, Q2, Q3, or Q4):', 'Q1') || 'Q1').toUpperCase().trim();
      const title = prompt('Yearly Milestone Title:'); if (!title) return;
      st.yearGoals.push({ id: 'y_' + Date.now(), q: ['Q1', 'Q2', 'Q3', 'Q4'].includes(q) ? q : 'Q1', realm: 'work', title: title.trim(), done: false });
      save(); render();
    };
    host.querySelectorAll('[data-ychk]').forEach(b => b.onclick = e => { const g = st.yearGoals.find(x => x.id === b.dataset.ychk); if (!g) return; g.done = !g.done; if (g.done) { st.xp += 50; burstMagic(e.clientX, e.clientY); } save(); render(); });
    host.querySelectorAll('[data-ydel]').forEach(b => b.onclick = () => { st.yearGoals = st.yearGoals.filter(x => x.id !== b.dataset.ydel); save(); render(); });
    host.querySelectorAll('[data-epil]').forEach(b => b.onclick = () => { const p = st.pillars.find(x => x.id === b.dataset.epil); if (!p) return; const v = prompt('Update vision for ' + p.name + ':', p.vision); if (v !== null) { p.vision = v.trim(); save(); render(); } });
  }

  // Sync visibility strictly with Boss UI (never visible to Crew)
  function syncBossTabs() {
    const cutsBtn = document.querySelector('#hbPrimaryNav [data-ptab="cuts"]');
    const bossOn = !!(cutsBtn && !cutsBtn.classList.contains('hidden'));
    document.querySelectorAll('.boss-only-tab').forEach(b => b.classList.toggle('hidden', !bossOn));
    if ($('hbSoundBtn')) $('hbSoundBtn').classList.toggle('hidden', !bossOn);
    if (!bossOn) { $('view-planner')?.classList.add('hidden'); $('view-tardis')?.classList.add('hidden'); }
    else if (!autoLanded) { autoLanded = true; setTimeout(() => document.querySelector('#hbPrimaryNav [data-ptab="planner"]')?.click(), 60); }
  }
  const cutsBtn = document.querySelector('#hbPrimaryNav [data-ptab="cuts"]');
  if (cutsBtn) new MutationObserver(syncBossTabs).observe(cutsBtn, { attributes: true, attributeFilter: ['class'] });
  if ($('hbSoundBtn')) {
    $('hbSoundBtn').textContent = soundOn ? '✨' : '🔇';
    $('hbSoundBtn').onclick = () => { soundOn = !soundOn; localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0'); $('hbSoundBtn').textContent = soundOn ? '✨' : '🔇'; if (soundOn) burstMagic(); };
  }
  $('hbPrimaryNav')?.addEventListener('click', e => {
    const b = e.target.closest('.ptab-btn');
    if (b?.dataset.ptab === 'planner') render();
    if (b?.dataset.ptab === 'tardis') window.HeistTardis?.mount?.();
  });
  window.HeistPlanner = {
    render,
    addFromTardis: ({ title, realm = 'work', note = '' }) => {
      st.tasks.unshift({ id: 't_' + Date.now(), realm: REALMS[realm] ? realm : 'work', title, done: false, date: isoOf(new Date()), focus: true, quick: false, trigger: 'Promoted from TARDIS', note, doneAt: 0 });
      save(); render(); burstMagic();
    }
  };
  syncBossTabs(); render();

  // Boss-only Firestore Cloud Sync inside existing hb_boss_finances collection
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
        const ref = fsM.doc(db, 'hb_boss_finances', '__BOSS_PLANNER__');
        cloudSaveFn = data => fsM.setDoc(ref, data).catch(() => {});
        try {
          const snap = await fsM.getDoc(ref);
          if (snap.exists() && (snap.data().updatedAt || 0) > (st.updatedAt || 0)) { st = snap.data(); localStorage.setItem(STORE, JSON.stringify(st)); render(); }
          else fsM.setDoc(ref, st).catch(() => {});
        } catch {}
      });
    } catch {}
  })();
})();
