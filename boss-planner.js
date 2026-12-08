(() => {
  if (window.__hbBossPlannerV7) return;
  window.__hbBossPlannerV7 = true;
  const $ = id => document.getElementById(id);
  const S = window.HeistStore;
  const Q = String.fromCharCode(34);
  const esc = s => String(s || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll(Q, '&quot;');
  const pad2 = n => String(n).padStart(2, '0');
  const parseIso = s => { const [y, m, d] = (s || S.isoOf(new Date())).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const fmtMin = m => { const n = Math.round(Number(m) || 0); if (n < 60) return n + 'm'; const h = Math.floor(n / 60), r = n % 60; return r ? `${h}h ${r}m` : `${h}h`; };

  let horizon = 'today', catFilter = 'all', selDate = S.isoOf(new Date());
  let calYear = new Date().getFullYear(), calMonth = new Date().getMonth();
  let activeTimerId = '', timerStartTs = 0, timerAccumSec = 0, timerTick = null;

  function weekDatesOf(iso) {
    const d = parseIso(iso), dow = d.getDay();
    const mon = new Date(d); mon.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1));
    return Array.from({ length: 7 }, (_, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); return x; });
  }
  function getCat(id) { return S.getCats().find(c => c.id === id) || { id, name: id || 'General', color: '#38bdf8', shared: false }; }
  function liveTimerMin(id) {
    if (activeTimerId !== id) return 0;
    const sec = timerAccumSec + (timerStartTs ? Math.floor((Date.now() - timerStartTs) / 1000) : 0);
    return Math.max(1, Math.round(sec / 60));
  }
  function toggleStopwatch(id) {
    if (activeTimerId === id) {
      timerAccumSec += Math.floor((Date.now() - timerStartTs) / 1000);
      timerStartTs = 0; clearInterval(timerTick); timerTick = null;
    } else {
      clearInterval(timerTick);
      activeTimerId = id; timerAccumSec = 0; timerStartTs = Date.now();
      timerTick = setInterval(() => {
        const el = document.querySelector(`[data-swlbl='${activeTimerId}']`);
        if (el) {
          const tot = timerAccumSec + Math.floor((Date.now() - timerStartTs) / 1000);
          el.textContent = `${pad2(Math.floor(tot / 60))}:${pad2(tot % 60)}`;
        }
      }, 1000);
    }
    render();
  }

  function openCompleteModal(task) {
    let m = $('bpCompMod');
    if (!m) { m = document.createElement('div'); m.id = 'bpCompMod'; m.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-3'; document.body.appendChild(m); }
    const suggested = activeTimerId === task.id ? liveTimerMin(task.id) : (task.actMin || task.estMin || 30);
    m.innerHTML = `<div class='w-full max-w-sm magic-card rounded-2xl p-4 space-y-3'>
      <div class='flex justify-between items-center'><span class='text-xs font-black uppercase text-emerald-300'>Log Actual Time</span><button id='cmX' class='px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-white'>Cancel</button></div>
      <div class='text-sm font-bold text-white leading-snug'>${esc(task.title)}</div>
      <div class='text-xs text-slate-400'>Original Estimate: <strong class='text-sky-300'>${fmtMin(task.estMin)}</strong></div>
      <div><label class='text-[10px] font-mono uppercase text-slate-400'>Actual Minutes Taken</label><input id='cmMin' type='number' min='1' value='${suggested}' class='mt-1 w-full bg-slate-950 border border-emerald-400/50 rounded-xl px-3 py-2.5 text-lg font-mono font-black text-white'></div>
      <div class='grid grid-cols-4 gap-1.5'>
        <button data-nud='-15' class='py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300'>-15m</button>
        <button data-nud='15' class='py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300'>+15m</button>
        <button data-nud='30' class='py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300'>+30m</button>
        <button data-nud='60' class='py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300'>+1h</button>
      </div>
      <div id='cmDelta' class='text-xs font-mono text-center text-sky-300'></div>
      <button id='cmOk' class='w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black'>Complete &amp; Save Time</button>
    </div>`;
    m.classList.remove('hidden');
    const upd = () => {
      const v = Math.max(1, Number($('cmMin').value) || 0), diff = v - (task.estMin || 0);
      $('cmDelta').textContent = diff === 0 ? 'Right on your estimate.' : diff > 0 ? `${fmtMin(diff)} longer than estimated` : `${fmtMin(Math.abs(diff))} faster than estimated`;
      $('cmDelta').className = 'text-xs font-mono text-center ' + (diff > 10 ? 'text-amber-300' : 'text-emerald-300');
    };
    upd(); $('cmMin').oninput = upd;
    m.querySelectorAll('[data-nud]').forEach(b => b.onclick = () => { $('cmMin').value = Math.max(5, (Number($('cmMin').value) || 0) + Number(b.dataset.nud)); upd(); });
    $('cmX').onclick = () => m.classList.add('hidden');
    $('cmOk').onclick = () => {
      if (activeTimerId === task.id) { clearInterval(timerTick); timerTick = null; activeTimerId = ''; timerStartTs = 0; timerAccumSec = 0; }
      S.upsertTask({ ...task, done: true, actMin: Math.max(1, Number($('cmMin').value) || task.estMin || 15), doneAt: Date.now() });
      m.classList.add('hidden');
    };
  }

  function openTaskModal(task = null) {
    let m = $('bpTaskMod');
    if (!m) { m = document.createElement('div'); m.id = 'bpTaskMod'; m.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-3'; document.body.appendChild(m); }
    const cats = S.getCats();
    const cur = task || { cat: catFilter === 'all' ? cats[0].id : catFilter, title: '', startDate: '', dueDate: selDate, horizon: 'week', estMin: 30, actMin: 0, priority: false, shared: catFilter === 'work' || catFilter === 'asylum', note: '' };
    m.innerHTML = `<div class='w-full max-w-md magic-card rounded-2xl p-4 space-y-2.5 max-h-[90vh] overflow-y-auto'>
      <div class='flex justify-between items-center'><span class='text-xs font-black uppercase text-sky-300'>${task ? 'Edit Task' : 'New Task'}</span><button id='tmX' class='px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-white'>Close</button></div>
      <input id='tmT' value='${esc(cur.title)}' placeholder='Task title' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white'>
      <div class='grid grid-cols-2 gap-2'>
        <div><label class='text-[10px] text-slate-400 uppercase'>Category</label><select id='tmC' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'>${cats.map(c => `<option value='${esc(c.id)}' ${cur.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
        <div><label class='text-[10px] text-slate-400 uppercase'>Timeline Horizon</label><select id='tmH' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'><option value='today' ${cur.horizon==='today'?'selected':''}>Daily / Today</option><option value='week' ${cur.horizon==='week'?'selected':''}>Weekly</option><option value='month' ${cur.horizon==='month'?'selected':''}>Monthly / Multi-Week</option><option value='year' ${cur.horizon==='year'?'selected':''}>Long-Term / Yearly</option></select></div>
      </div>
      <div class='grid grid-cols-2 gap-2'>
        <div><label class='text-[10px] text-slate-400 uppercase'>Start Date (Optional)</label><input id='tmSD' type='date' value='${esc(cur.startDate || '')}' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'></div>
        <div><label class='text-[10px] text-slate-400 uppercase'>Target / Due Date</label><input id='tmDD' type='date' value='${esc(cur.dueDate || '')}' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'></div>
      </div>
      <div class='grid grid-cols-2 gap-2'>
        <div><label class='text-[10px] text-slate-400 uppercase'>Estimated Time (min)</label><input id='tmEst' type='number' min='5' value='${cur.estMin || 30}' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs font-mono text-white'></div>
        <div><label class='text-[10px] text-slate-400 uppercase'>Actual Time (min)</label><input id='tmAct' type='number' min='0' value='${cur.actMin || 0}' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs font-mono text-white'></div>
      </div>
      <div class='flex gap-1.5 flex-wrap'>${[15, 30, 60, 120, 240].map(v => `<button type='button' data-ep='${v}' class='px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[10px] font-mono text-sky-300'>Est ${fmtMin(v)}</button>`).join('')}</div>
      <textarea id='tmN' rows='2' placeholder='Notes, materials, tools...' class='w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white'>${esc(cur.note || '')}</textarea>
      <div class='flex gap-2'>
        <label class='flex-1 flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-amber-200'><input id='tmP' type='checkbox' ${cur.priority ? 'checked' : ''} class='accent-amber-400'> Priority</label>
        ${S.canSeeShared() ? `<label class='flex-1 flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-sky-200'><input id='tmSh' type='checkbox' ${cur.shared ? 'checked' : ''} class='accent-sky-400'> Shared w/ Partner</label>` : ''}
      </div>
      <div class='flex gap-2'>
        <button id='tmSave' class='flex-1 py-2.5 rounded-xl bg-sky-500 text-slate-950 text-xs font-black'>Save Task</button>
        ${task ? `<button id='tmTd' class='px-3 py-2.5 rounded-xl bg-blue-600/30 border border-sky-400/50 text-sky-200 text-xs font-black'>To TARDIS</button><button id='tmDel' class='px-3 py-2.5 rounded-xl bg-rose-950 text-rose-300 text-xs font-bold'>Del</button>` : ''}
      </div>
    </div>`;
    m.classList.remove('hidden'); $('tmX').onclick = () => m.classList.add('hidden');
    m.querySelectorAll('[data-ep]').forEach(b => b.onclick = () => { $('tmEst').value = b.dataset.ep; });
    $('tmC').onchange = () => { const c = getCat($('tmC').value); if ($('tmSh')) $('tmSh').checked = !!c.shared; };
    $('tmSave').onclick = () => {
      const title = $('tmT').value.trim(); if (!title) return;
      S.upsertTask({
        id: task ? task.id : 't_' + Date.now(),
        cat: $('tmC').value, title, horizon: $('tmH').value,
        startDate: $('tmSD').value, dueDate: $('tmDD').value,
        estMin: Math.max(1, Number($('tmEst').value) || 30), actMin: Math.max(0, Number($('tmAct').value) || 0),
        priority: $('tmP').checked, shared: $('tmSh') ? $('tmSh').checked : false,
        note: $('tmN').value.trim(), done: task ? !!task.done : false, doneAt: task ? (task.doneAt || 0) : 0
      });
      m.classList.add('hidden');
    };
    if ($('tmDel')) $('tmDel').onclick = () => { S.deleteTask(task.id); m.classList.add('hidden'); };
    if ($('tmTd')) $('tmTd').onclick = () => {
      window.HeistTardis?.addNodeFromExternal?.({ title: task.title, note: task.note, cat: task.cat, estMin: task.estMin, actMin: task.actMin, shared: task.shared });
      m.classList.add('hidden'); document.querySelector('#hbPrimaryNav [data-ptab="tardis"]')?.click();
    };
  }

  function openSleepModal() {
    let m = $('bpSleepMod');
    if (!m) { m = document.createElement('div'); m.id = 'bpSleepMod'; m.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-3'; document.body.appendChild(m); }
    const today = S.isoOf(new Date());
    const cur = (S.getPriv().sleepLogs || []).find(x => x.date === today) || { date: today, hours: 7.5, quality: 4, bed: '23:00', wake: '06:30' };
    m.innerHTML = `<div class='w-full max-w-sm magic-card rounded-2xl p-4 space-y-3'>
      <div class='flex justify-between items-center'><span class='text-xs font-black uppercase text-sky-300'>Sleep Log</span><button id='slX' class='px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-white'>Close</button></div>
      <div class='grid grid-cols-2 gap-2'>
        <div><label class='text-[10px] text-slate-400 uppercase'>Date</label><input id='slD' type='date' value='${cur.date}' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'></div>
        <div><label class='text-[10px] text-slate-400 uppercase'>Hours Slept</label><input id='slH' type='number' step='0.25' min='0' max='16' value='${cur.hours}' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-sm font-mono font-black text-white'></div>
      </div>
      <div class='grid grid-cols-2 gap-2'>
        <div><label class='text-[10px] text-slate-400 uppercase'>Bedtime</label><input id='slB' type='time' value='${cur.bed || '23:00'}' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'></div>
        <div><label class='text-[10px] text-slate-400 uppercase'>Wake Time</label><input id='slW' type='time' value='${cur.wake || '06:30'}' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'></div>
      </div>
      <div><label class='text-[10px] text-slate-400 uppercase'>Rest Quality (1-5)</label><select id='slQ' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white'>${[5,4,3,2,1].map(n => `<option value='${n}' ${cur.quality===n?'selected':''}>${n} / 5 — ${['','Exhausted','Low','Fair','Good','Fully Rested'][n]}</option>`).join('')}</select></div>
      <button id='slSave' class='w-full py-2.5 rounded-xl bg-sky-500 text-slate-950 text-xs font-black'>Save Sleep Entry</button>
    </div>`;
    m.classList.remove('hidden'); $('slX').onclick = () => m.classList.add('hidden');
    const calcHrs = () => {
      const [bh, bm] = ($('slB').value || '23:00').split(':').map(Number), [wh, wm] = ($('slW').value || '06:30').split(':').map(Number);
      let diff = (wh * 60 + wm) - (bh * 60 + bm); if (diff <= 0) diff += 1440;
      $('slH').value = (diff / 60).toFixed(2);
    };
    $('slB').onchange = calcHrs; $('slW').onchange = calcHrs;
    $('slSave').onclick = () => { S.logSleep($('slD').value, $('slH').value, $('slQ').value, $('slB').value, $('slW').value); m.classList.add('hidden'); };
  }

  function openTeamModal() {
    let m = $('bpTeamMod');
    if (!m) { m = document.createElement('div'); m.id = 'bpTeamMod'; m.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3'; document.body.appendChild(m); }
    const partners = (S.getShared().partners || []).join(', ');
    m.innerHTML = `<div class='w-full max-w-md magic-card rounded-2xl p-4 space-y-3'>
      <div class='flex justify-between items-center'><span class='text-xs font-black uppercase text-amber-300'>Partner &amp; Team Sharing</span><button id='tpX' class='px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-white'>Close</button></div>
      <div class='text-xs text-slate-300 leading-relaxed'>Add your business partner's email below (e.g. Jon's Gmail). When they tap <strong>Sign In</strong>, they will see all <strong>Shared</strong> Business &amp; Asylum tasks and shared TARDIS boards in real time—never your private Personal, Home, Hobbies, or Sleep logs.</div>
      <label class='block text-[10px] text-slate-400 uppercase'>Partner Emails (comma-separated)<input id='tpEm' value='${esc(partners)}' placeholder='jon@example.com' class='mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white'></label>
      <button id='tpSave' class='w-full py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black'>Save Partner Access</button>
    </div>`;
    m.classList.remove('hidden'); $('tpX').onclick = () => m.classList.add('hidden');
    $('tpSave').onclick = () => { S.setPartners($('tpEm').value.split(',')); m.classList.add('hidden'); };
  }

  function catBarHtml(allTasks) {
    const cats = S.getCats();
    const openAll = allTasks.filter(t => !t.done).length;
    const chips = [`<button data-cf='all' class='px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 ${catFilter === 'all' ? 'bg-sky-500/20 border-sky-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'}'>All (${openAll})</button>`];
    cats.forEach(c => {
      const cnt = allTasks.filter(t => t.cat === c.id && !t.done).length;
      const on = catFilter === c.id;
      chips.push(`<button data-cf='${esc(c.id)}' class='px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 flex items-center gap-1.5 ${on ? 'text-white' : 'bg-slate-950 border-slate-800 text-slate-400'}' style='${on ? `border-color:${c.color};background:${c.color}28` : ''}'><span class='w-2 h-2 rounded-full' style='background:${c.color}'></span>${esc(c.name)} (${cnt})</button>`);
    });
    chips.push(`<button id='bpNewCat' class='px-2.5 py-1 rounded-full text-[11px] font-bold border border-dashed border-slate-700 text-slate-400 shrink-0'>+ Category</button>`);
    return `<div class='flex items-center justify-between gap-2 pt-1'><span class='text-[11px] font-black uppercase tracking-wider text-slate-300'>Tasks</span><button id='bpAddBtn' class='px-3 py-1 rounded-lg bg-sky-500 text-slate-950 text-[11px] font-black'>+ New Task</button></div><div class='flex gap-1.5 overflow-x-auto no-sb pb-1'>${chips.join('')}</div>`;
  }

  function taskRowHtml(t) {
    const c = getCat(t.cat);
    const running = activeTimerId === t.id && timerStartTs > 0;
    const span = t.startDate && t.dueDate && t.startDate !== t.dueDate ? `${t.startDate.slice(5)} → ${t.dueDate.slice(5)}` : (t.dueDate ? t.dueDate.slice(5) : '');
    const timeTag = t.done ? `Est ${fmtMin(t.estMin)} • Actual ${fmtMin(t.actMin || t.estMin)}` : `Est ${fmtMin(t.estMin)}`;
    return `<div class='task-row p-2.5 rounded-xl border ${t.done ? 'bg-emerald-950/15 border-emerald-500/25 opacity-75' : 'bg-slate-950/88 border-slate-800'} flex items-start gap-2.5'>
      <button data-chk='${t.id}' class='chk-orb mt-0.5 ${t.done ? 'done' : ''}'>${t.done ? '✓' : ''}</button>
      <div data-ed='${t.id}' class='flex-1 min-w-0 cursor-pointer'>
        <div class='flex items-center gap-1.5 flex-wrap'>
          <span class='px-1.5 py-0.5 rounded text-[9px] font-black uppercase border' style='color:${c.color};border-color:${c.color}55;background:${c.color}1a'>${esc(c.name)}</span>
          ${t.shared ? `<span class='text-[9px] font-mono text-sky-400'>TEAM</span>` : ''}
          ${t.priority && !t.done ? `<span class='text-[9px] font-black text-amber-300'>PRIORITY</span>` : ''}
          ${span ? `<span class='text-[10px] font-mono text-slate-400'>${span}</span>` : ''}
        </div>
        <div class='text-xs font-bold mt-1 leading-snug ${t.done ? 'line-through text-emerald-300' : 'text-white'}'>${esc(t.title)}</div>
        <div class='text-[10px] font-mono mt-0.5 ${t.done && t.actMin > t.estMin ? 'text-amber-300' : 'text-slate-400'}'>${timeTag}${t.note ? ' • ' + esc(t.note) : ''}</div>
      </div>
      ${!t.done ? `<button data-sw='${t.id}' data-swlbl='${t.id}' class='px-2 py-1 rounded-lg text-[10px] font-mono font-black shrink-0 ${running ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 border border-slate-700 text-slate-300'}'>${running ? fmtMin(liveTimerMin(t.id)) : '▶'}</button>` : ''}
    </div>`;
  }

  function render() {
    const host = $('view-planner'); if (!host) return;
    const all = S.getAllTasks();
    const doneList = all.filter(x => x.done);
    const totalEst = doneList.reduce((a, b) => a + (Number(b.estMin) || 0), 0);
    const totalAct = doneList.reduce((a, b) => a + (Number(b.actMin) || Number(b.estMin) || 0), 0);
    const ratio = totalEst > 0 ? (totalAct / totalEst).toFixed(2) + 'x' : '—';
    const openEst = all.filter(x => !x.done).reduce((a, b) => a + (Number(b.estMin) || 0), 0);
    const sleeps = S.getPriv().sleepLogs || [];
    const lastSleep = sleeps[0];
    const filtered = all.filter(x => catFilter === 'all' || x.cat === catFilter);

    let middle = '', taskSection = '';
    if (horizon === 'today') {
      const open = filtered.filter(x => !x.done).sort((a, b) => (b.priority ? 1 : 0) - (a.priority ? 1 : 0));
      const done = filtered.filter(x => x.done);
      taskSection = `<div class='magic-card rounded-2xl p-3 space-y-2.5'>${catBarHtml(all)}
        <div class='space-y-1.5'>${open.map(taskRowHtml).join('') || `<div class='text-xs text-slate-400 py-3 text-center'>No open tasks here. Tap <strong>+ New Task</strong> above to add one with an estimated time.</div>`}</div>
        ${done.length ? `<details class='pt-2 border-t border-slate-800'><summary class='cursor-pointer text-[11px] font-bold text-emerald-300'>Completed (${done.length} • ${fmtMin(done.reduce((a,b)=>a+(b.actMin||b.estMin||0),0))} logged)</summary><div class='mt-2 space-y-1.5'>${done.map(taskRowHtml).join('')}</div></details>` : ''}
      </div>`;
    } else if (horizon === 'week') {
      const days = weekDatesOf(selDate), dNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const dayTasks = filtered.filter(x => x.dueDate === selDate || (x.startDate && x.dueDate && selDate >= x.startDate && selDate <= x.dueDate));
      const unsched = filtered.filter(x => !x.dueDate && !x.done);
      const kit = S.getShared().asylumKit;
      middle = `<div class='magic-card rounded-2xl p-3 space-y-2.5'>
        <div class='flex items-center justify-between'><button id='wkPrev' class='px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold'>◀</button><span class='text-xs font-black text-sky-200'>${days[0].toLocaleDateString([], { month: 'short', day: 'numeric' })} – ${days[6].toLocaleDateString([], { month: 'short', day: 'numeric' })}</span><button id='wkNext' class='px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold'>▶</button></div>
        <div class='grid grid-cols-7 gap-1'>${days.map((d, i) => {
          const iso = S.isoOf(d), mins = all.filter(x => x.dueDate === iso && !x.done).reduce((a, b) => a + (b.estMin || 0), 0), on = iso === selDate;
          return `<button data-wday='${iso}' class='day-pill py-2 px-0.5 rounded-xl border text-center ${on ? 'active' : 'bg-slate-950/80 border-slate-800 text-slate-300'}'><div class='text-[9px] font-mono uppercase opacity-75'>${dNames[i]}</div><div class='text-sm font-black'>${d.getDate()}</div><div class='text-[9px] font-mono ${mins ? 'text-amber-300' : 'text-slate-600'}'>${mins ? (mins >= 60 ? (mins / 60).toFixed(1) + 'h' : mins + 'm') : '—'}</div></button>`;
        }).join('')}</div>
        ${S.canSeeShared() && kit?.materials ? `<div class='p-2 rounded-xl bg-rose-950/30 border border-rose-500/30 text-[11px] flex flex-wrap justify-between gap-1'><span><strong class='text-rose-300'>Asylum Materials:</strong> ${esc(kit.materials)}</span><span><strong class='text-amber-300'>Tools:</strong> ${esc(kit.tools)}</span></div>` : ''}
      </div>`;
      taskSection = `<div class='magic-card rounded-2xl p-3 space-y-2.5'>
        <div class='text-xs font-black text-white'>${parseIso(selDate).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })} • ${fmtMin(dayTasks.filter(x=>!x.done).reduce((a,b)=>a+(b.estMin||0),0))} planned</div>
        ${catBarHtml(all)}
        <div class='space-y-1.5'>${dayTasks.map(taskRowHtml).join('') || `<div class='text-xs text-slate-400 py-2'>No tasks scheduled on this date.</div>`}</div>
        ${unsched.length ? `<details class='pt-2 border-t border-slate-800'><summary class='cursor-pointer text-[11px] font-bold text-slate-400'>Unscheduled (${unsched.length})</summary><div class='mt-2 space-y-1.5'>${unsched.map(taskRowHtml).join('')}</div></details>` : ''}
      </div>`;
    } else if (horizon === 'month') {
      const first = new Date(calYear, calMonth, 1), startDow = first.getDay(), daysInM = new Date(calYear, calMonth + 1, 0).getDate();
      const todayIso = S.isoOf(new Date()), cells = [];
      for (let i = 0; i < startDow; i++) cells.push(`<div></div>`);
      for (let d = 1; d <= daysInM; d++) {
        const iso = `${calYear}-${pad2(calMonth + 1)}-${pad2(d)}`;
        const items = all.filter(x => x.dueDate === iso || (x.startDate && x.dueDate && iso >= x.startDate && iso <= x.dueDate));
        const cols = [...new Set(items.filter(x => !x.done).map(x => getCat(x.cat).color))].slice(0, 4);
        cells.push(`<button data-cday='${iso}' class='cal-cell p-1.5 rounded-xl border text-left flex flex-col justify-between ${iso === selDate ? 'active' : 'bg-slate-950/80 border-slate-800'} ${iso === todayIso ? 'today' : ''}'><span class='text-[11px] font-black text-slate-200'>${d}</span><div class='flex gap-1 flex-wrap'>${cols.map(col => `<span class='w-2 h-2 rounded-full' style='background:${col}'></span>`).join('')}${items.length && !cols.length ? `<span class='text-[9px] text-emerald-400'>✓</span>` : ''}</div></button>`);
      }
      const selItems = filtered.filter(x => x.dueDate === selDate || (x.startDate && x.dueDate && selDate >= x.startDate && selDate <= x.dueDate));
      middle = `<div class='magic-card rounded-2xl p-3 space-y-2.5'>
        <div class='flex items-center justify-between'><button id='moPrev' class='px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold'>◀</button><span class='text-sm font-black text-white'>${first.toLocaleDateString([], { month: 'long', year: 'numeric' })}</span><button id='moNext' class='px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold'>▶</button></div>
        <div class='grid grid-cols-7 gap-1 text-center text-[10px] font-mono text-slate-400'><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></div>
        <div class='grid grid-cols-7 gap-1'>${cells.join('')}</div>
      </div>`;
      taskSection = `<div class='magic-card rounded-2xl p-3 space-y-2.5'>
        <div class='text-xs font-black text-sky-200'>${parseIso(selDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</div>
        ${catBarHtml(all)}
        <div class='space-y-1.5'>${selItems.map(taskRowHtml).join('') || `<div class='text-xs text-slate-400 py-2'>No tasks on this day.</div>`}</div>
      </div>`;
    } else {
      const cats = S.getCats();
      const breakdown = cats.map(c => {
        const ct = all.filter(x => x.cat === c.id);
        const logged = ct.filter(x => x.done).reduce((a, b) => a + (b.actMin || b.estMin || 0), 0);
        const planned = ct.filter(x => !x.done).reduce((a, b) => a + (b.estMin || 0), 0);
        return { ...c, logged, planned, count: ct.length };
      });
      const maxM = Math.max(60, ...breakdown.map(b => b.logged + b.planned));
      const yGoals = S.getPriv().yearGoals || [];
      const avgSleep = sleeps.length ? (sleeps.slice(0, 7).reduce((a, b) => a + b.hours, 0) / Math.min(7, sleeps.length)).toFixed(1) : '—';
      middle = `<div class='magic-card rounded-2xl p-3 space-y-2.5'>
        <div class='flex justify-between items-center'><span class='text-xs font-black uppercase text-sky-300'>Where Your Time Goes</span><span class='text-[11px] font-mono text-amber-300'>Est Reality: ${ratio}</span></div>
        <div class='space-y-2'>${breakdown.map(b => `<div class='space-y-1'><div class='flex justify-between text-[11px]'><span class='font-bold text-white'>${esc(b.name)}</span><span class='font-mono text-slate-300'>${fmtMin(b.logged)} done • ${fmtMin(b.planned)} queued</span></div><div class='h-2 rounded-full bg-slate-950 overflow-hidden flex'><div style='width:${Math.round((b.logged/maxM)*100)}%;background:${b.color}'></div><div style='width:${Math.round((b.planned/maxM)*100)}%;background:${b.color};opacity:.3'></div></div></div>`).join('')}</div>
      </div>
      <div class='magic-card rounded-2xl p-3 space-y-2'>
        <div class='flex justify-between items-center'><span class='text-xs font-black uppercase text-cyan-300'>Sleep Tracker (7-Day Avg: ${avgSleep}h)</span><button id='bpSlBtn2' class='px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 text-[10px] font-black'>+ Log Sleep</button></div>
        <div class='flex items-end gap-1.5 h-16 pt-2'>${sleeps.slice(0, 7).reverse().map(sl => `<div class='flex-1 flex flex-col items-center gap-1'><div class='w-full rounded-t bg-sky-400/75' style='height:${Math.min(100, Math.round((sl.hours / 10) * 100))}%' title='${sl.date}: ${sl.hours}h'></div><span class='text-[9px] font-mono text-slate-400'>${sl.hours}h</span></div>`).join('') || `<div class='text-xs text-slate-400 w-full text-center'>Log your first night of sleep to track rest vs. productivity.</div>`}</div>
      </div>`;
      taskSection = `<div class='magic-card rounded-2xl p-3 space-y-2.5'>
        <div class='flex justify-between items-center'><span class='text-xs font-black uppercase text-amber-300'>Long-Term &amp; Yearly Milestones</span><button id='yrAdd' class='px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black'>+ Milestone</button></div>
        <div class='space-y-1.5'>${yGoals.map(g => `<div class='p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2'><button data-ygc='${g.id}' class='chk-orb ${g.done ? 'done' : ''}'>${g.done ? '✓' : ''}</button><div class='flex-1 min-w-0'><div class='text-[10px] font-mono text-sky-300'>${esc(g.q)}${g.dueDate ? ' • Target ' + g.dueDate : ''}</div><div class='text-xs font-bold ${g.done ? 'line-through text-emerald-300' : 'text-white'}'>${esc(g.title)}</div></div><button data-ygd='${g.id}' class='text-xs text-slate-500'>✕</button></div>`).join('') || `<div class='text-xs text-slate-400'>Add quarterly or yearly milestones here.</div>`}</div>
      </div>`;
    }

    const showStarter = !all.length && !S.isBoss();
    host.innerHTML = `<div class='max-w-xl mx-auto space-y-3 pb-14'>
      <div class='magic-hero rounded-2xl p-3.5 space-y-2.5'>
        <div class='grid grid-cols-3 gap-2 text-center'>
          <div class='p-2 rounded-xl bg-slate-950/75 border border-slate-800'><div class='text-[9px] font-mono uppercase text-slate-400'>Logged / Queue</div><div class='text-xs font-black text-white mt-0.5'>${fmtMin(totalAct)} / ${fmtMin(openEst)}</div></div>
          <div class='p-2 rounded-xl bg-slate-950/75 border border-slate-800'><div class='text-[9px] font-mono uppercase text-slate-400'>Est Reality</div><div class='text-xs font-black text-amber-300 mt-0.5'>${ratio}</div></div>
          <button id='bpSleepTop' class='p-2 rounded-xl bg-slate-950/75 border border-sky-500/35 text-center'><div class='text-[9px] font-mono uppercase text-sky-300'>Sleep Log</div><div class='text-xs font-black text-white mt-0.5'>${lastSleep ? lastSleep.hours + 'h (' + lastSleep.quality + '/5)' : '+ Log'}</div></button>
        </div>
        <div class='flex gap-1.5'>
          <input id='bpQIn' placeholder='Add a task fast...' class='flex-1 bg-slate-950/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white'>
          <input id='bpQMin' type='number' value='30' min='5' title='Est min' class='w-14 bg-slate-950/90 border border-slate-700 rounded-xl px-2 py-2 text-xs font-mono text-center text-sky-300'>
          <button id='bpQGo' class='px-3.5 py-2 rounded-xl bg-sky-500 text-slate-950 text-sm font-black'>+</button>
          ${S.isBoss() ? `<button id='bpTeamBtn' class='px-2.5 py-2 rounded-xl bg-slate-900 border border-amber-400/40 text-amber-300 text-xs font-bold' title='Partner Access'>Team</button>` : ''}
        </div>
      </div>
      ${showStarter ? `<div class='magic-card rounded-2xl p-4 space-y-2 border-sky-400/40'><div class='text-sm font-black text-white'>Welcome to Your Workspace</div><div class='text-xs text-slate-300 leading-relaxed'>1. Add a task above with how many minutes you think it will take.<br>2. Tap ▶ to time it live, then check it off to log real minutes.<br>3. Track your hours across Work, Personal Care, Hobbies, and Sleep under <strong>Year &amp; Stats</strong>.</div></div>` : ''}
      <div class='grid grid-cols-4 gap-1.5'>${[['today', 'Today'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year & Stats']].map(([k, l]) => `<button data-hz='${k}' class='py-2 rounded-xl text-xs font-black border ${horizon === k ? 'bg-sky-600/30 border-sky-400 text-white' : 'bg-slate-950/85 border-slate-800 text-slate-400'}'>${l}</button>`).join('')}</div>
      ${middle}
      ${taskSection}
    </div>`;

    host.querySelectorAll('[data-hz]').forEach(b => b.onclick = () => { horizon = b.dataset.hz; render(); });
    host.querySelectorAll('[data-cf]').forEach(b => b.onclick = () => { catFilter = b.dataset.cf; render(); });
    host.querySelectorAll('[data-chk]').forEach(b => b.onclick = () => {
      const t = all.find(x => x.id === b.dataset.chk); if (!t) return;
      if (t.done) S.upsertTask({ ...t, done: false, doneAt: 0 }); else openCompleteModal(t);
    });
    host.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const t = all.find(x => x.id === b.dataset.ed); if (t) openTaskModal(t); });
    host.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => toggleStopwatch(b.dataset.sw));
    if ($('bpAddBtn')) $('bpAddBtn').onclick = () => openTaskModal(null);
    if ($('bpNewCat')) $('bpNewCat').onclick = () => {
      const name = prompt('New Category Name (e.g. Side Hustle, Reading, Sales):'); if (!name) return;
      const shared = S.canSeeShared() ? confirm('Share tasks in this category with your Business Partner?') : false;
      const palette = ['#38bdf8', '#f59e0b', '#10b981', '#a855f7', '#f43f5e', '#22d3ee'];
      catFilter = S.addCategory(name, palette[S.getCats().length % palette.length], shared);
    };
    $('bpSleepTop').onclick = openSleepModal;
    if ($('bpSlBtn2')) $('bpSlBtn2').onclick = openSleepModal;
    if ($('bpTeamBtn')) $('bpTeamBtn').onclick = openTeamModal;
    const doQuick = () => {
      const title = $('bpQIn').value.trim(); if (!title) return;
      const cat = catFilter === 'all' ? S.getCats()[0].id : catFilter;
      S.upsertTask({ id: 't_' + Date.now(), cat, title, done: false, shared: getCat(cat).shared && S.canSeeShared(), startDate: '', dueDate: selDate, horizon: 'week', estMin: Math.max(5, Number($('bpQMin').value) || 30), actMin: 0, priority: false, note: '', doneAt: 0 });
      $('bpQIn').value = '';
    };
    $('bpQGo').onclick = doQuick; $('bpQIn').onkeydown = e => { if (e.key === 'Enter') doQuick(); };
    if ($('wkPrev')) $('wkPrev').onclick = () => { const d = parseIso(selDate); d.setDate(d.getDate() - 7); selDate = S.isoOf(d); render(); };
    if ($('wkNext')) $('wkNext').onclick = () => { const d = parseIso(selDate); d.setDate(d.getDate() + 7); selDate = S.isoOf(d); render(); };
    host.querySelectorAll('[data-wday]').forEach(b => b.onclick = () => { selDate = b.dataset.wday; render(); });
    if ($('moPrev')) $('moPrev').onclick = () => { calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; } render(); };
    if ($('moNext')) $('moNext').onclick = () => { calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; } render(); };
    host.querySelectorAll('[data-cday]').forEach(b => b.onclick = () => { selDate = b.dataset.cday; render(); });
    if ($('yrAdd')) $('yrAdd').onclick = () => {
      const title = prompt('Yearly / Long-Term Goal:'); if (!title) return;
      const q = prompt('Target Quarter / Year (e.g. Q1 2027):', 'Q1 2027') || '2027';
      const due = prompt('Target Date (YYYY-MM-DD, optional):', '') || '';
      S.getPriv().yearGoals = S.getPriv().yearGoals || [];
      S.getPriv().yearGoals.push({ id: 'yg_' + Date.now(), q, cat: 'work', title: title.trim(), dueDate: due.trim(), done: false });
      S.savePrivate();
    };
    host.querySelectorAll('[data-ygc]').forEach(b => b.onclick = () => { const g = (S.getPriv().yearGoals || []).find(x => x.id === b.dataset.ygc); if (g) { g.done = !g.done; S.savePrivate(); } });
    host.querySelectorAll('[data-ygd]').forEach(b => b.onclick = () => { S.getPriv().yearGoals = (S.getPriv().yearGoals || []).filter(x => x.id !== b.dataset.ygd); S.savePrivate(); });
  }

  S.subscribe(render);
  window.HeistPlanner = {
    render,
    addFromTardis: ({ title, cat = 'work', note = '', estMin = 30, shared = false }) => {
      S.upsertTask({ id: 't_' + Date.now(), cat, title, done: false, shared, startDate: '', dueDate: S.isoOf(new Date()), horizon: 'week', estMin, actMin: 0, priority: true, note, doneAt: 0 });
    }
  };
  render();
})();
