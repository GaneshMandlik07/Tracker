/* ==========================================================
   CareerTrack / Daily Tracker : shared script
   All data is saved in this browser's localStorage (prefix "ct:").
   ========================================================== */
(() => {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const dayKey = (d = new Date()) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const store = {
    get(k, d) { try { const v = localStorage.getItem('ct:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('ct:' + k, JSON.stringify(v)); } catch { /* storage full or blocked */ } }
  };

  const QUOTES = [
    'Small steps every day. Big results over time.',
    'Every application is a step closer to your dream job.',
    'Consistency beats intensity.',
    'Show up today. Future you will say thanks.',
    'Done is better than perfect. Ship it.',
    'You are one good interview away.'
  ];

  /* ---------- toast ---------- */
  function toast(msg) {
    let box = $('.toasts');
    if (!box) {
      box = document.createElement('div');
      box.className = 'toasts';
      box.setAttribute('role', 'status');
      document.body.append(box);
    }
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    box.append(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 2200);
  }

  /* ---------- confetti ---------- */
  function confetti() {
    if (reduceMotion) return;
    const c = document.createElement('canvas');
    c.className = 'confetti';
    document.body.append(c);
    const ctx = c.getContext('2d');
    const w = (c.width = innerWidth), h = (c.height = innerHeight);
    const colors = ['#8b7bff', '#ff6f91', '#2ee6c5', '#ffc75f'];
    const bits = Array.from({ length: 150 }, () => ({
      x: w / 2 + (Math.random() - .5) * w * .3, y: h * .35,
      vx: (Math.random() - .5) * 15, vy: -Math.random() * 14 - 4,
      s: 5 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .3,
      c: colors[(Math.random() * colors.length) | 0]
    }));
    let frame = 0;
    (function tick() {
      ctx.clearRect(0, 0, w, h);
      bits.forEach(p => {
        p.vy += .38; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6);
        ctx.restore();
      });
      if (++frame < 160) requestAnimationFrame(tick); else c.remove();
    })();
  }

  /* ---------- number count-up ---------- */
  function countTo(el, to) {
    const from = parseInt(el.textContent, 10) || 0;
    if (from === to) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 500;
    (function step(t) {
      const p = Math.min(Math.max((t - t0) / dur, 0), 1);
      el.textContent = Math.round(from + (to - from) * p);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }

  /* ---------- rotating quote ---------- */
  function rotateQuote(el) {
    let i = Math.floor(Math.random() * QUOTES.length);
    el.textContent = QUOTES[i];
    if (reduceMotion) return;
    setInterval(() => {
      el.classList.add('fade');
      setTimeout(() => { i = (i + 1) % QUOTES.length; el.textContent = QUOTES[i]; el.classList.remove('fade'); }, 400);
    }, 8000);
  }

  /* ---------- shared UI: theme toggle, spotlight, button styles ---------- */
  function initCommon() {
    const nav = $('header nav');
    if (nav) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-toggle';
      const paint = () => {
        const dark = document.documentElement.dataset.theme !== 'light';
        btn.textContent = dark ? '☀️' : '🌙';
        btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      };
      btn.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        document.documentElement.dataset.theme = next;
        store.set('theme', next);
        paint();
      });
      nav.append(btn);
      paint();
    }

    document.addEventListener('pointermove', e => {
      const card = e.target.closest && e.target.closest('main > section, main > aside, .stats article');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });

    $$('main > aside blockquote').forEach(rotateQuote);
  }

  const styleButtons = root => $$('button', root).forEach(b => {
    const t = b.textContent.trim();
    if (t === 'Delete') b.classList.add('btn-danger');
    if (t === 'View') b.classList.add('btn-ghost');
  });

  /* ==========================================================
     TODAY PAGE (main.html)
     ========================================================== */
  function initToday() {
    const today = dayKey();
    const CAT = {
      coding: 'Coding', 'data-analytics': 'Data Analytics', 'job-applications': 'Job Applications',
      communication: 'Communication', personal: 'Personal', health: 'Health'
    };
    const PRI = { high: 'High', medium: 'Medium', low: 'Low' };

    /* hero extras */
    const hero = $('.header-content');
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const meta = document.createElement('div');
    meta.className = 'hero-meta';
    meta.innerHTML =
      `<p class="greeting">${greet}, Ganesh 👋</p>` +
      `<p class="today-date">${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>` +
      `<p class="streak" id="streak" title="A day counts when you finish at least 70% of your list"></p>` +
      `<p class="quote" id="quote"></p>`;
    hero.append(meta);
    rotateQuote($('#quote'));

    /* ----- tasks ----- */
    const list = $('#task-list'), form = $('#task-form');
    let tasks = store.get('tasks', null);
    if (!tasks) {
      tasks = $$('li', list).map(li => ({
        id: uid(),
        text: li.textContent.replace(/\b(High|Medium|Low)\b\s*$/, '').trim(),
        priority: ['high', 'medium', 'low'].find(p => $('.tag', li)?.classList.contains(p)) || 'medium',
        done: false
      }));
    }
    let lastAdded = null;

    const fmtDue = t => {
      if (!t.date) return '';
      const d = new Date(t.date + 'T' + (t.time || '23:59'));
      const day = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      return t.time ? `${day}, ${d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}` : day;
    };
    const isOverdue = t => t.date && !t.done && new Date(t.date + 'T' + (t.time || '23:59')) < new Date();

    function renderTasks() {
      list.innerHTML = tasks.length ? tasks.map(t =>
        `<li class="p-${t.priority}${t.done ? ' done' : ''}${isOverdue(t) ? ' overdue' : ''}${t.id === lastAdded ? ' new' : ''}" data-id="${t.id}">` +
        `<label><input type="checkbox" name="task-completed"${t.done ? ' checked' : ''}><span class="task-text">${esc(t.text)}</span></label>` +
        (t.category ? `<span class="meta">${CAT[t.category] || ''}</span>` : '') +
        (t.date ? `<span class="meta due">${isOverdue(t) ? 'Overdue: ' : 'Due '}${fmtDue(t)}</span>` : '') +
        `<span class="tag ${t.priority}">${PRI[t.priority]}</span>` +
        `<button type="button" class="icon-btn" aria-label="Delete task">✕</button></li>`
      ).join('') : '<li class="empty">No tasks yet. Add your first one above.</li>';
      lastAdded = null;
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(form);
      const text = String(fd.get('task') || '').trim();
      if (!text) return;
      const t = { id: uid(), text, priority: fd.get('priority'), category: fd.get('category'), date: fd.get('task-date'), time: fd.get('task-time'), done: false };
      tasks.unshift(t);
      lastAdded = t.id;
      form.reset();
      commitTasks();
      toast('Task added ✅');
      $('#task-input').focus();
    });

    list.addEventListener('change', e => {
      const li = e.target.closest('li[data-id]');
      if (!li) return;
      const t = tasks.find(x => x.id === li.dataset.id);
      t.done = e.target.checked;
      commitTasks();
      if (t.done) toast('Nice work 🎯');
    });

    list.addEventListener('click', e => {
      const btn = e.target.closest('.icon-btn');
      if (!btn) return;
      const li = btn.closest('li');
      li.classList.add('leaving');
      setTimeout(() => { tasks = tasks.filter(x => x.id !== li.dataset.id); commitTasks(); }, 240);
    });

    function commitTasks() { store.set('tasks', tasks); renderTasks(); updateProgress(); }

    /* ----- top 3 priorities (saved per day) ----- */
    const priLis = $$('.priorities li');
    const priState = store.get('pri:' + today, []);
    priLis.forEach((li, i) => {
      if (priState[i]) { $('input[type=text]', li).value = priState[i].t; $('input[type=checkbox]', li).checked = priState[i].d; }
    });
    $('.priorities').addEventListener('input', () => { savePri(); updateProgress(); });
    $('.priorities').addEventListener('change', () => { savePri(); updateProgress(); });
    const savePri = () => store.set('pri:' + today, priLis.map(li => ({ t: $('input[type=text]', li).value, d: $('input[type=checkbox]', li).checked })));

    /* ----- habits (saved per day) ----- */
    const habits = $$('.habits input[type=checkbox]');
    const hState = store.get('habits:' + today, []);
    habits.forEach((h, i) => { h.checked = !!hState[i]; });
    $('.habits').addEventListener('change', () => { store.set('habits:' + today, habits.map(h => h.checked)); updateProgress(); });

    /* ----- notes ----- */
    const notes = $('#task-notes');
    notes.value = store.get('notes', '');
    let nt;
    notes.addEventListener('input', () => { clearTimeout(nt); nt = setTimeout(() => store.set('notes', notes.value), 400); });
    $('#save-notes').addEventListener('click', () => { store.set('notes', notes.value); toast('Notes saved 📝'); });

    /* ----- social media (saved per day) ----- */
    const apps = ['instagram', 'youtube', 'whatsapp', 'other'];
    const meter = $('#social-usage'), sText = $('#social-text');
    const sState = store.get('social:' + today, {});
    apps.forEach(a => { if (sState[a]) $('#' + a).value = sState[a]; });
    function updateSocial() {
      const vals = Object.fromEntries(apps.map(a => [a, +$('#' + a).value || 0]));
      const total = Object.values(vals).reduce((s, v) => s + v, 0);
      meter.value = Math.min(total, 60);
      sText.textContent = `Total Usage: ${total} Minutes / Daily Limit: 60 Minutes` + (total > 60 ? ' (over your limit)' : '');
      sText.classList.toggle('over', total > 60);
      store.set('social:' + today, vals);
    }
    apps.forEach(a => $('#' + a).addEventListener('input', updateSocial));

    /* ----- progress + streak ----- */
    const bar = $('#daily-progress'), pText = $('#progress-text'), streakEl = $('#streak');
    let prev = null;
    function updateProgress() {
      const items = [
        ...tasks.map(t => t.done),
        ...priLis.filter(li => $('input[type=text]', li).value.trim()).map(li => $('input[type=checkbox]', li).checked),
        ...habits.map(h => h.checked)
      ];
      const total = items.length, done = items.filter(Boolean).length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      bar.value = pct;
      pText.textContent = `${pct}% Completed (${done} of ${total})`;

      const days = new Set(store.get('goodDays', []));
      pct >= 70 ? days.add(today) : days.delete(today);
      store.set('goodDays', [...days]);
      let n = 0;
      const d = new Date();
      if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
      while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
      streakEl.textContent = n ? `🔥 ${n}-day streak` : '🔥 Finish 70% of today to start a streak';

      if (prev !== null && prev < 100 && pct === 100 && total >= 3) { confetti(); toast('Perfect day! 🎉'); }
      prev = pct;
    }

    renderTasks();
    updateSocial();
    updateProgress();
  }

  /* ==========================================================
     WEEKLY PAGE (week.html)
     ========================================================== */
  function initWeek() {
    const table = $('table'), box = $('.table-container');
    const trs = $$('tbody tr', table);
    const cells = trs.flatMap(tr => $$('td', tr));
    const template = cells.map(td => $('textarea', td).value); // your original routine
    let offset = 0;

    const monday = () => {
      const d = new Date();
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + offset * 7);
      d.setHours(0, 0, 0, 0);
      return d;
    };
    const wk = () => dayKey(monday());
    const short = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const mins = s => {
      const m = s.match(/(\d+):(\d+)\s*(AM|PM)/i);
      let h = (+m[1]) % 12;
      if (m[3].toUpperCase() === 'PM') h += 12;
      return h * 60 + (+m[2]);
    };

    /* stats strip */
    const [prevBtn, nextBtn, nowBtn] = $$('.week-nav button');
    const stats = document.createElement('div');
    stats.className = 'week-stats';
    stats.innerHTML = '<div><strong id="ws-planned">0</strong><span>Slots planned</span></div><div><strong id="ws-done">0</strong><span>Slots completed</span></div><div><strong id="ws-pct">0%</strong><span>Completion</span></div>';
    $('.week-nav').after(stats);

    const refreshCell = td => {
      td.classList.toggle('has-plan', !!$('textarea', td).value.trim());
      td.classList.toggle('done', $('input', td).checked);
    };
    function refreshStats() {
      const planned = cells.filter(td => $('textarea', td).value.trim()).length;
      const done = cells.filter(td => $('input', td).checked && $('textarea', td).value.trim()).length;
      $('#ws-planned').textContent = planned;
      $('#ws-done').textContent = done;
      $('#ws-pct').textContent = (planned ? Math.round(done / planned * 100) : 0) + '%';
    }
    function paintToday() {
      const col = ((new Date().getDay() + 6) % 7) + 1;
      $$('tr', table).forEach(tr => [...tr.children].forEach((c, i) => c.classList.toggle('today-col', offset === 0 && i === col)));
    }
    function paintNow(scroll) {
      const n = new Date(), nowM = n.getHours() * 60 + n.getMinutes();
      let hit = null;
      trs.forEach(tr => {
        const s = mins($('th', tr).textContent);
        const on = offset === 0 && nowM >= s && nowM < s + 30;
        tr.classList.toggle('now-row', on);
        if (on) hit = tr;
      });
      if (hit && scroll) box.scrollTop = hit.offsetTop - box.clientHeight / 2;
    }
    function weekLabel() {
      const m = monday(), e = new Date(m); e.setDate(e.getDate() + 6);
      $('#week-label').textContent = `${short(m)} to ${short(e)} ${e.getFullYear()}` + (offset === 0 ? ' (this week)' : '');
    }

    /* timetable data: saved per week, falls back to your routine */
    function loadTable() {
      const saved = store.get('week:' + wk(), null);
      cells.forEach((td, i) => {
        $('textarea', td).value = saved ? saved[i].t : template[i];
        $('input', td).checked = saved ? !!saved[i].d : false;
        refreshCell(td);
      });
      refreshStats();
    }
    const saveTable = () => store.set('week:' + wk(), cells.map(td => ({ t: $('textarea', td).value, d: $('input', td).checked })));
    let st;
    table.addEventListener('input', e => {
      refreshCell(e.target.closest('td')); refreshStats();
      clearTimeout(st); st = setTimeout(saveTable, 300);
    });
    table.addEventListener('change', e => {
      const td = e.target.closest('td');
      if (!td) return;
      refreshCell(td); refreshStats(); saveTable();
      if (e.target.checked) toast('Slot done ✅');
    });

    /* goals: saved per week */
    const goalList = $('#weekly-goals-list'), goalInput = $('#weekly-goal');
    let goals = [];
    const renderGoals = () => {
      goalList.innerHTML = goals.length ? goals.map(g =>
        `<li class="${g.d ? 'done' : ''}" data-id="${g.id}"><label><input type="checkbox"${g.d ? ' checked' : ''}><span>${esc(g.t)}</span></label>` +
        '<button type="button" class="icon-btn" aria-label="Delete goal">✕</button></li>'
      ).join('') : '<li class="empty">No goals yet. Add one above.</li>';
    };
    const saveGoals = () => store.set('goals:' + wk(), goals);
    const addGoal = () => {
      const t = goalInput.value.trim();
      if (!t) return;
      goals.push({ id: uid(), t, d: false });
      goalInput.value = '';
      saveGoals(); renderGoals();
    };
    $$('.weekly .btn-row button')[0].addEventListener('click', addGoal);
    goalInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addGoal(); } });
    $('#save-goals').addEventListener('click', () => { saveGoals(); toast('Goals saved 🎯'); });
    goalList.addEventListener('change', e => {
      const g = goals.find(x => x.id === e.target.closest('li').dataset.id);
      g.d = e.target.checked; saveGoals(); renderGoals();
      if (g.d) { toast('Goal achieved 🏆'); if (goals.every(x => x.d)) confetti(); }
    });
    goalList.addEventListener('click', e => {
      const b = e.target.closest('.icon-btn');
      if (!b) return;
      goals = goals.filter(x => x.id !== b.closest('li').dataset.id);
      saveGoals(); renderGoals();
    });

    /* study hours: saved per week, with +/- buttons */
    const studyDivs = $$('.study > div');
    let study = {};
    studyDivs.forEach(div => {
      const m = $('meter', div), sp = $('.muted', div);
      const mk = (txt, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'step-btn'; b.textContent = txt; b.setAttribute('aria-label', label + ' 30 minutes'); return b; };
      const minus = mk('−', 'Remove'), plus = mk('+', 'Add');
      sp.before(minus, plus);
      const paint = () => { sp.textContent = `${m.value} / ${m.max} hrs`; };
      const bump = d => {
        const was = m.value;
        m.value = Math.min(m.max, Math.max(0, +m.value + d));
        study[m.id] = m.value; store.set('study:' + wk(), study); paint();
        if (was < m.max && m.value >= m.max) { toast(`${$('label', div).textContent} target hit 🎯`); confetti(); }
      };
      minus.addEventListener('click', () => bump(-.5));
      plus.addEventListener('click', () => bump(.5));
      div._paint = () => { m.value = study[m.id] || 0; paint(); };
    });

    /* load everything for the current week */
    function loadWeek() {
      weekLabel(); loadTable(); paintToday(); paintNow(false);
      goals = store.get('goals:' + wk(), []); renderGoals();
      study = store.get('study:' + wk(), {}); studyDivs.forEach(d => d._paint());
    }
    prevBtn.addEventListener('click', () => { offset--; loadWeek(); });
    nextBtn.addEventListener('click', () => { offset++; loadWeek(); });
    nowBtn.addEventListener('click', () => { offset = 0; loadWeek(); paintNow(true); });

    loadWeek();
    paintNow(true);
    setInterval(() => paintNow(false), 60000);
  }

  /* ==========================================================
     JOB TRACKER (job.html)
     ========================================================== */
  function initJob() {
    const [edit, log] = $$('table');
    const body = $('tbody', edit);
    const rows = () => $$('tr', body).filter(r => $('input', r));
    const addRowTr = $$('tr', body).find(r => !$('input', r));
    const proto = rows()[0].cloneNode(true);
    $$('input', proto).forEach(i => (i.value = ''));
    $$('select', proto).forEach(s => (s.selectedIndex = 0));
    let counter = 1;

    const read = r => ({
      date: $('input[type=date]', r).value,
      company: $('input[name^=company]', r).value.trim(),
      role: $('input[name^=role]', r).value.trim(),
      platform: $('select[name^=platform]', r).value,
      status: $('select[name^=status]', r).value,
      notes: $('input[name^=notes]', r).value.trim()
    });
    const write = (r, d) => {
      $('input[type=date]', r).value = d.date || '';
      $('input[name^=company]', r).value = d.company || '';
      $('input[name^=role]', r).value = d.role || '';
      $('select[name^=platform]', r).value = d.platform || '';
      $('select[name^=status]', r).value = d.status || 'applied';
      $('input[name^=notes]', r).value = d.notes || '';
      paintStatus(r);
    };
    const paintStatus = r => { const s = $('select[name^=status]', r); s.dataset.status = s.value; };

    function newRow(data) {
      counter++;
      const r = proto.cloneNode(true);
      r.dataset.rid = uid();
      $$('[name]', r).forEach(el => (el.name = el.name.replace(/-\d+$/, '-' + counter)));
      styleButtons(r);
      addRowTr.before(r);
      write(r, data || { date: dayKey(), status: 'applied' });
      return r;
    }

    // restore saved rows
    rows().forEach(r => r.remove());
    const saved = store.get('apps', []);
    (saved.length ? saved : [{ date: '', status: 'applied' }]).forEach(d => newRow(d));
    styleButtons(edit);

    /* stats */
    const tiles = {};
    $$('section[aria-labelledby=overview-title] article').forEach(a => {
      const h = $('h3', a).textContent;
      const key = /Total/i.test(h) ? 'total' : /Interview/i.test(h) ? 'interview' : /Offer/i.test(h) ? 'offer' : 'rejected';
      tiles[key] = $('p', a);
    });

    const label = (r, sel) => { const s = $(sel, r); return s.value ? s.selectedOptions[0].text : '-'; };
    const fmtDate = v => (v ? v.split('-').reverse().join('-') : '-');

    function refresh() {
      const all = rows().map(r => ({ r, d: read(r) }));
      store.set('apps', all.map(x => x.d));
      const filled = all.filter(x => x.d.company || x.d.role);
      countTo(tiles.total, filled.length);
      countTo(tiles.interview, filled.filter(x => x.d.status === 'interview').length);
      countTo(tiles.offer, filled.filter(x => x.d.status === 'selected').length);
      countTo(tiles.rejected, filled.filter(x => x.d.status === 'rejected').length);

      const tb = $('tbody', log);
      filled.sort((a, b) => (b.d.date || '').localeCompare(a.d.date || ''));
      tb.innerHTML = filled.length ? filled.map(({ r, d }) =>
        `<tr data-rid="${r.dataset.rid}"><td>${fmtDate(d.date)}</td><td>${esc(d.company) || '-'}</td><td>${esc(d.role) || '-'}</td>` +
        `<td>${esc(label(r, 'select[name^=platform]'))}</td><td><span class="badge ${d.status}">${esc(label(r, 'select[name^=status]'))}</span></td>` +
        `<td>${esc(d.notes) || '-'}</td><td><button type="button" data-act="view">View</button><button type="button" data-act="delete">Delete</button></td></tr>`
      ).join('') : '<tr><td colspan="7" class="empty">No applications logged yet. Add one in the table above.</td></tr>';
      styleButtons(tb);
    }

    function removeRow(r) {
      const d = read(r);
      if ((d.company || d.role) && !confirm('Delete this application?')) return;
      if (rows().length === 1) write(r, { date: '', status: 'applied' });
      else r.remove();
      refresh();
      toast('Application removed');
    }

    edit.addEventListener('input', refresh);
    edit.addEventListener('change', e => {
      const r = e.target.closest('tr');
      if (e.target.name && e.target.name.startsWith('status')) {
        paintStatus(r);
        if (e.target.value === 'selected') { confetti(); toast('Offer! Congratulations 🎉'); }
        else if (e.target.value === 'interview') toast('Interview time. You got this 💪');
      }
      refresh();
    });
    edit.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b === $('button', addRowTr)) { const r = newRow(); refresh(); $('input[name^=company]', r).focus(); toast('New row added'); }
      else if (b.textContent.trim() === 'Delete') removeRow(b.closest('tr'));
    });
    log.addEventListener('click', e => {
      const b = e.target.closest('button[data-act]');
      if (!b) return;
      const r = rows().find(x => x.dataset.rid === b.closest('tr').dataset.rid);
      if (!r) return;
      if (b.dataset.act === 'delete') removeRow(r);
      else {
        r.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash');
      }
    });

    refresh();
  }

  /* ---------- boot ---------- */
  initCommon();
  styleButtons(document);
  const page = document.body.dataset.page;
  if (page === 'main') initToday();
  if (page === 'week') initWeek();
  if (page === 'job') initJob();
})();
