window.HeistStore = (() => {
  const BOSS = (window.HEIST_BOSS_EMAIL || 'sethmcnab13@gmail.com').toLowerCase();
  const PRIV_KEY = 'hb_v7_private_';
  const SHARE_KEY = 'hb_v7_shared_cache';
  const pad2 = n => String(n).padStart(2, '0');
  const isoOf = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const safeSlug = em => 'ACCT_' + String(em || 'local').toLowerCase().replace(/[^a-z0-9]/g, '_');

  const DEFAULT_CATS = [
    { id: 'work', name: 'Business Work', color: '#f59e0b', shared: true },
    { id: 'asylum', name: 'The Asylum', color: '#f43f5e', shared: true },
    { id: 'personal', name: 'Personal Care', color: '#38bdf8', shared: false },
    { id: 'home', name: 'Home & Errands', color: '#a855f7', shared: false },
    { id: 'hobbies', name: 'Hobbies', color: '#10b981', shared: false },
    { id: 'health', name: 'Health & Fitness', color: '#22d3ee', shared: false }
  ];

  const mk = (id, cat, title, o = {}) => ({
    id, cat, title, done: !!o.done, shared: o.shared !== undefined ? o.shared : (cat === 'work' || cat === 'asylum'),
    startDate: o.startDate || o.dueDate || '', dueDate: o.dueDate || '',
    horizon: o.horizon || 'week', estMin: Number(o.estMin) || 30, actMin: Number(o.actMin) || 0,
    priority: !!o.priority, note: o.note || '', doneAt: o.done ? Date.now() - 3600000 : 0, owner: o.owner || ''
  });

  function sethSharedSeed() {
    return {
      updatedAt: Date.now(),
      partners: [],
      asylumKit: { materials: 'Primer, Can spray primer', tools: 'Lights' },
      tasks: [
        mk('sw1', 'work', 'Get Detroit warranty documents', { dueDate: '2026-12-08', estMin: 30, priority: true }),
        mk('sw2', 'work', 'Answer Detroit on chlorine use on their floor', { dueDate: '2026-12-08', estMin: 20, priority: true }),
        mk('sw3', 'work', 'Respond to North Carolina and rebid floor', { dueDate: '2026-12-08', estMin: 90, priority: true }),
        mk('sw4', 'work', 'Send New Mexico spec sheets', { dueDate: '2026-12-08', estMin: 20 }),
        mk('sw5', 'work', 'Reach out to San Antonio', { dueDate: '2026-12-09', estMin: 20 }),
        mk('sw6', 'work', 'Rewrite spec sheets', { startDate: '2026-12-09', dueDate: '2026-12-18', horizon: 'month', estMin: 120 }),
        mk('sw7', 'work', 'Rewrite warranty sheets', { startDate: '2026-12-09', dueDate: '2026-12-18', horizon: 'month', estMin: 90 }),
        mk('sw8', 'work', 'Meet with Jon about money', { done: true, dueDate: '2026-12-07', estMin: 60, actMin: 60 }),
        mk('sw9', 'work', 'Talk with Jon about Matthew', { done: true, dueDate: '2026-12-07', estMin: 30, actMin: 30 }),
        mk('sw10', 'work', 'Find mat distributor from Malaysia', { startDate: '2026-12-10', dueDate: '2027-01-15', horizon: 'year', estMin: 180 }),
        mk('sw11', 'work', 'Build structure for scanned documents', { dueDate: '2026-12-10', estMin: 60 }),
        mk('sw12', 'work', 'Scan documents', { startDate: '2026-12-11', dueDate: '2026-12-30', horizon: 'month', estMin: 240 }),
        mk('sw13', 'work', 'Finish newsletter and make variations', { startDate: '2026-12-10', dueDate: '2026-12-20', horizon: 'month', estMin: 120 }),
        mk('sw14', 'work', 'Organize shop', { dueDate: '2026-12-14', estMin: 180 }),
        mk('sw15', 'work', 'Make new samples', { dueDate: '2026-12-15', estMin: 120 }),
        mk('sa1', 'asylum', 'Finish concrete', { dueDate: '2026-12-08', estMin: 180, priority: true }),
        mk('sa2', 'asylum', 'Prep all spots for patches', { dueDate: '2026-12-08', estMin: 90 }),
        mk('sa3', 'asylum', 'Fur out for plywood bottoms', { dueDate: '2026-12-08', estMin: 90 }),
        mk('sa4', 'asylum', 'Wire brush', { dueDate: '2026-12-08', estMin: 60 }),
        mk('sa5', 'asylum', 'Start patch work', { dueDate: '2026-12-08', estMin: 120 }),
        mk('sa6', 'asylum', 'Finish patch work', { dueDate: '2026-12-09', estMin: 120 }),
        mk('sa7', 'asylum', 'Install lower plywood (check electrical?)', { dueDate: '2026-12-09', estMin: 180, note: 'Confirm electrical before closing lower plywood' }),
        mk('sa8', 'asylum', 'Finish out trim', { dueDate: '2026-12-09', estMin: 120 }),
        mk('sa9', 'asylum', 'Prime everything', { dueDate: '2026-12-10', estMin: 180, note: 'Materials: Primer, Can spray primer | Tools: Lights' }),
        mk('sa10', 'asylum', 'Spackle', { dueDate: '2026-12-10', estMin: 90 }),
        mk('sa11', 'asylum', 'Caulk', { dueDate: '2026-12-10', estMin: 60 }),
        mk('sa12', 'asylum', 'First top coat', { dueDate: '2026-12-11', estMin: 240 }),
        mk('sa13', 'asylum', 'Second top coat', { dueDate: '2026-12-12', estMin: 240 })
      ]
    };
  }

  function sethPrivateSeed() {
    return {
      updatedAt: Date.now(),
      onboarded: true,
      categories: JSON.parse(JSON.stringify(DEFAULT_CATS)),
      sleepLogs: [],
      yearGoals: [
        { id: 'yg1', q: 'Q4 2026', cat: 'asylum', title: 'Complete The Asylum build & coatings', dueDate: '2026-12-15', done: false },
        { id: 'yg2', q: 'Q4 2026', cat: 'work', title: 'Close Detroit, North Carolina, New Mexico & San Antonio', dueDate: '2026-12-31', done: false },
        { id: 'yg3', q: 'Q1 2027', cat: 'work', title: 'Establish direct Malaysia mat supply chain', dueDate: '2027-03-31', done: false },
        { id: 'yg4', q: 'Q4 2026', cat: 'home', title: 'Clear garage & reset home before move', dueDate: '2026-12-20', done: false }
      ],
      tasks: [
        mk('sp1', 'personal', 'Take a shower', { dueDate: '2026-12-07', estMin: 20, shared: false }),
        mk('sp2', 'personal', 'Tooth stuff', { dueDate: '2026-12-07', estMin: 10, shared: false }),
        mk('sp3', 'personal', 'Bathroom stuff', { dueDate: '2026-12-08', estMin: 20, shared: false }),
        mk('sp4', 'personal', 'Budget', { dueDate: '2026-12-08', estMin: 60, shared: false }),
        mk('sp5', 'personal', 'Christmas list', { dueDate: '2026-12-09', estMin: 30, shared: false }),
        mk('sp6', 'home', 'Figure out dryer', { dueDate: '2026-12-08', estMin: 45, shared: false }),
        mk('sp7', 'home', 'Do laundry', { dueDate: '2026-12-09', estMin: 60, shared: false }),
        mk('sp8', 'home', 'Go through freezer', { dueDate: '2026-12-09', estMin: 25, shared: false }),
        mk('sp9', 'personal', 'Plan meals', { dueDate: '2026-12-09', estMin: 30, shared: false }),
        mk('sp10', 'home', 'Reorganize house / decide how we want things till we leave', { startDate: '2026-12-10', dueDate: '2026-12-18', horizon: 'month', estMin: 180, shared: false }),
        mk('sp11', 'home', 'Find all throw-away items & trailer trash run (clear garage)', { dueDate: '2026-12-13', estMin: 180, shared: false }),
        mk('sp12', 'home', 'Clean AC units', { done: true, dueDate: '2026-12-07', estMin: 30, actMin: 30, shared: false }),
        mk('sp13', 'home', 'Start heaters', { done: true, dueDate: '2026-12-07', estMin: 15, actMin: 15, shared: false }),
        mk('sp14', 'home', 'Finish shower?', { dueDate: '2026-12-14', estMin: 120, shared: false }),
        mk('sp15', 'home', 'Clean downstairs shower?', { dueDate: '2026-12-14', estMin: 45, shared: false })
      ]
    };
  }

  function blankPrivateSeed() {
    return { updatedAt: Date.now(), onboarded: false, categories: JSON.parse(JSON.stringify(DEFAULT_CATS)), sleepLogs: [], yearGoals: [], tasks: [] };
  }

  let user = null, isBoss = false, isPartner = false, db = null, fsM = null;
  let priv = blankPrivateSeed();
  let shared = { updatedAt: 0, partners: [], asylumKit: { materials: '', tools: '' }, tasks: [] };
  let listeners = [], unsubShared = null, unsubPriv = null;

  const notify = () => listeners.forEach(fn => { try { fn(); } catch {} });
  const privStoreKey = () => PRIV_KEY + (user?.email ? user.email.toLowerCase() : 'guest');
  const canSeeShared = () => isBoss || isPartner;

  function loadLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem(privStoreKey()) || 'null');
      if (raw && Array.isArray(raw.tasks)) priv = { categories: JSON.parse(JSON.stringify(DEFAULT_CATS)), sleepLogs: [], yearGoals: [], ...raw };
      else priv = isBoss ? sethPrivateSeed() : blankPrivateSeed();
    } catch { priv = isBoss ? sethPrivateSeed() : blankPrivateSeed(); }
    try {
      const sr = JSON.parse(localStorage.getItem(SHARE_KEY) || 'null');
      if (sr && Array.isArray(sr.tasks)) shared = sr;
      else if (isBoss) shared = sethSharedSeed();
    } catch { if (isBoss) shared = sethSharedSeed(); }
  }

  function savePrivate() {
    priv.updatedAt = Date.now();
    localStorage.setItem(privStoreKey(), JSON.stringify(priv));
    if (db && fsM && user?.email) {
      fsM.setDoc(fsM.doc(db, 'hb_crew_vault', safeSlug(user.email)), priv).catch(() => {});
    }
    notify();
  }

  function saveShared() {
    if (!canSeeShared()) return;
    shared.updatedAt = Date.now();
    localStorage.setItem(SHARE_KEY, JSON.stringify(shared));
    if (db && fsM) {
      fsM.setDoc(fsM.doc(db, 'hb_goals', '__TBR_SHARED_OPS__'), shared).catch(() => {});
    }
    notify();
  }

  function getAllTasks() {
    const list = [...(priv.tasks || []).map(t => ({ ...t, _bucket: 'priv' }))];
    if (canSeeShared()) list.push(...(shared.tasks || []).map(t => ({ ...t, shared: true, _bucket: 'shared' })));
    return list;
  }

  function upsertTask(taskObj) {
    const wantShared = !!taskObj.shared && canSeeShared();
    priv.tasks = (priv.tasks || []).filter(x => x.id !== taskObj.id);
    if (canSeeShared()) shared.tasks = (shared.tasks || []).filter(x => x.id !== taskObj.id);
    const clean = { ...taskObj, shared: wantShared }; delete clean._bucket;
    if (wantShared) { shared.tasks.unshift(clean); saveShared(); savePrivate(); }
    else { priv.tasks.unshift(clean); savePrivate(); if (canSeeShared()) saveShared(); }
  }

  function deleteTask(id) {
    const inP = (priv.tasks || []).some(x => x.id === id);
    const inS = canSeeShared() && (shared.tasks || []).some(x => x.id === id);
    if (inP) { priv.tasks = priv.tasks.filter(x => x.id !== id); savePrivate(); }
    if (inS) { shared.tasks = shared.tasks.filter(x => x.id !== id); saveShared(); }
  }

  function addCategory(name, color, isShared) {
    const id = 'cat_' + Date.now();
    priv.categories = priv.categories || JSON.parse(JSON.stringify(DEFAULT_CATS));
    priv.categories.push({ id, name: name.trim(), color: color || '#38bdf8', shared: !!isShared && canSeeShared() });
    savePrivate();
    return id;
  }

  function logSleep(date, hours, quality, bed, wake) {
    priv.sleepLogs = (priv.sleepLogs || []).filter(x => x.date !== date);
    priv.sleepLogs.unshift({ date, hours: Number(hours) || 0, quality: Number(quality) || 3, bed: bed || '', wake: wake || '' });
    priv.sleepLogs.sort((a, b) => b.date.localeCompare(a.date));
    savePrivate();
  }

  function setPartners(emails) {
    if (!isBoss) return;
    shared.partners = emails.map(e => e.trim().toLowerCase()).filter(Boolean);
    saveShared();
  }

  loadLocal();

  (async () => {
    try {
      const [appM, authM, f] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),
        import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')
      ]);
      fsM = f;
      const app = appM.getApps().length ? appM.getApps()[0] : appM.initializeApp(window.HEIST_FIREBASE_CONFIG || {});
      const auth = authM.getAuth(app); db = f.getFirestore(app);
      authM.onAuthStateChanged(auth, u => {
        user = u;
        const em = (u?.email || '').toLowerCase();
        isBoss = em === BOSS;
        isPartner = false;
        unsubShared?.(); unsubPriv?.();
        loadLocal();
        if (u?.email) {
          const sRef = f.doc(db, 'hb_goals', '__TBR_SHARED_OPS__');
          unsubShared = f.onSnapshot(sRef, snap => {
            if (snap.exists()) {
              const d = snap.data();
              const pList = (d.partners || []).map(x => x.toLowerCase());
              isPartner = pList.includes(em);
              if (isBoss || isPartner) {
                shared = d;
                localStorage.setItem(SHARE_KEY, JSON.stringify(shared));
              }
            } else if (isBoss) {
              shared = sethSharedSeed();
              f.setDoc(sRef, shared).catch(() => {});
            }
            notify();
          });
          const pRef = f.doc(db, 'hb_crew_vault', safeSlug(em));
          unsubPriv = f.onSnapshot(pRef, snap => {
            if (snap.exists()) {
              const d = snap.data();
              if ((d.updatedAt || 0) >= (priv.updatedAt || 0)) {
                priv = { categories: JSON.parse(JSON.stringify(DEFAULT_CATS)), sleepLogs: [], yearGoals: [], ...d };
                localStorage.setItem(privStoreKey(), JSON.stringify(priv));
              }
            } else if (isBoss) {
              priv = sethPrivateSeed();
              f.setDoc(pRef, priv).catch(() => {});
            }
            notify();
          });
        }
        notify();
      });
    } catch {}
  })();

  return {
    isoOf, DEFAULT_CATS,
    subscribe: fn => { listeners.push(fn); },
    getUser: () => user,
    isBoss: () => isBoss,
    isPartner: () => isPartner,
    canSeeShared,
    getPriv: () => priv,
    getShared: () => shared,
    getCats: () => priv.categories || DEFAULT_CATS,
    getAllTasks, upsertTask, deleteTask, addCategory, logSleep, setPartners, savePrivate, saveShared,
    seedBossDefaults: () => { priv = sethPrivateSeed(); if (isBoss) { shared = sethSharedSeed(); saveShared(); } savePrivate(); }
  };
})();
