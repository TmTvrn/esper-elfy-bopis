/* BOPIS design bible: wiki shell and renderers.
   Pages hold decided content as HTML. The sidebar, page headers, open questions,
   decision log and overview render from docs/data/*.js so counts never drift. */
(() => {
  'use strict';

  const B = window.BOPIS || {};
  const pages = B.pages || [];
  const groups = B.groups || [];
  const decisions = B.decisions || [];
  const questions = B.questions || [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pageId = document.body.dataset.page || 'index';
  let page = pages.find((p) => p.id === pageId);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const html = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };

  const PRIORITY = { blocking: 'Blocking', soon: 'Soon', later: 'Later' };
  const RANK = { blocking: 0, soon: 1, later: 2 };
  const byPriority = (a, b) => RANK[a.priority] - RANK[b.priority];
  const pageById = (id) => pages.find((p) => p.id === id) || { id, title: id, file: 'index.html', color: 'tan' };
  const accent = (p) => `--accent:var(--c-${p.color})`;
  // A decision with `replaces` retires the one it names; only active decisions count.
  const replacedBy = new Map(decisions.filter((d) => d.replaces).map((d) => [d.replaces, d.id]));
  const active = decisions.filter((d) => !replacedBy.has(d.id));
  const counts = (id) => ({ decided: active.filter((d) => d.page === id).length, open: questions.filter((q) => q.page === id).length });
  const pct = (c) => (c.decided + c.open ? Math.round((c.decided / (c.decided + c.open)) * 100) : 0);

  const LETTERS = [['B', 'red'], ['O', 'yellow'], ['P', 'green'], ['I', 'blue'], ['S', 'magenta']];
  const wordmark = (cls) => `<span class="${cls}" aria-hidden="true">${LETTERS.map(([l, c], i) => `<span style="--c:var(--c-${c});--i:${i}">${l}</span>`).join('')}</span>`;
  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>',
  };

  function setPage(id) {
    pageId = id || 'index';
    page = pages.find((p) => p.id === pageId);
    document.body.dataset.page = pageId;
    if (page) document.body.style.setProperty('--accent', `var(--c-${page.color})`);
  }
  setPage(pageId);
  const timers = [];

  /* ---------- Open question rendering ---------- */
  const qItem = (q, withPage) => {
    const p = pageById(q.page);
    return `<li class="q-item" id="${q.id}" data-priority="${q.priority}"${q.fp ? ' data-fp' : ''}>
      <div class="q-meta"><span class="q-id">${q.id}</span><span class="prio prio--${q.priority}">${PRIORITY[q.priority]}</span>${q.fp ? '<span class="tag-fp">Needed for floor plan</span>' : ''}${withPage ? `<a class="q-page" href="${p.file}" style="${accent(p)}">${esc(p.title)}</a>` : ''}</div>
      <p class="q-text">${esc(q.q)}</p>${q.hint ? `<p class="q-hint">${esc(q.hint)}</p>` : ''}
      ${q.proposal ? `<div class="q-proposal"><span class="chip chip--proposed">Proposed</span><p>${esc(q.proposal)}</p></div>` : ''}</li>`;
  };

  function slots() {
    const mine = questions.filter((q) => q.page === pageId);
    const placed = new Set();
    $$('.slots').forEach((box) => {
      const list = mine.filter((q) => q.section === box.dataset.section).sort(byPriority);
      if (!list.length) { box.remove(); return; }
      list.forEach((q) => placed.add(q.id));
      box.innerHTML = `<p class="slots-label label">Open questions</p><ul class="q-list">${list.map((q) => qItem(q)).join('')}</ul>`;
    });
    const stray = mine.filter((q) => !placed.has(q.id));
    if (stray.length) console.warn('BOPIS bible: questions with no slot on this page:', stray.map((q) => q.id).join(', '));
  }

  /* ---------- Overview ---------- */
  function overview() {
    if (pageId !== 'index') return;
    const blocking = questions.filter((q) => q.priority === 'blocking');
    const fp = questions.filter((q) => q.fp);
    $('#stats').innerHTML = [
      [active.length, 'Decisions in effect', 'decisions.html'],
      [questions.length, 'Open questions', 'questions.html'],
      [active.filter((d) => d.by).length, 'Claude’s calls to review', 'decisions.html#claude'],
    ].map(([n, l, href]) => `<a class="stat" href="${href}"><b>${n}</b><span>${l}</span></a>`).join('');

    const steps = (B.backlog || []).filter((t) => t.status === 'doing' || t.status === 'next');
    $('#steps').innerHTML = steps.map((t) => `<li class="${t.status === 'doing' ? 'is-doing' : ''}">${esc(t.title)}<small>${t.status === 'doing' ? 'Now' : 'Next'}</small></li>`).join('');

    if ($('#blocking')) $('#blocking').innerHTML = blocking.length ? `<ul class="q-list">${blocking.map((q) => qItem(q, true)).join('')}</ul>` : '<p class="sec-lede">Nothing is blocking.</p>';

    $('#page-table').innerHTML = `<thead><tr><th>Page</th><th>Covers</th><th>Decided</th><th>Open</th></tr></thead><tbody>${pages
      .filter((p) => !['index', 'questions', 'decisions', 'craft', 'changes'].includes(p.id))
      .map((p) => { const c = counts(p.id); return `<tr style="${accent(p)}"><td><a class="pg" href="${p.file}">${esc(p.title)}</a></td><td>${esc(p.blurb)}</td><td class="num">${c.decided}<span class="mini-meter"><i style="--p:${pct(c)}%"></i></span></td><td class="num">${c.open}</td></tr>`; })
      .join('')}</tbody>`;
  }

  /* ---------- Open Questions page ---------- */
  function questionsPage() {
    const root = $('#all-questions');
    if (!root) return;
    const withQs = pages.filter((p) => questions.some((q) => q.page === p.id));
    if (!questions.length) { root.innerHTML = '<p class="sec-lede">No open questions. Everything is decided; calls Claude made for you are marked in the <a href="decisions.html#claude">Decision Log</a>.</p>'; if ($('#q-filters')) $('#q-filters').innerHTML = ''; return; }
    root.innerHTML = withQs.map((p) => {
      const list = questions.filter((q) => q.page === p.id).sort(byPriority);
      return `<section class="sec q-group" id="q-${p.id}" style="${accent(p)}"><h2><a href="${p.file}">${esc(p.title)}</a><span data-count>${list.length}</span></h2><ul class="q-list">${list.map((q) => qItem(q)).join('')}</ul></section>`;
    }).join('');

    const tests = {
      all: () => true,
      blocking: (q) => q.priority === 'blocking',
      soon: (q) => q.priority === 'soon',
      later: (q) => q.priority === 'later',
      fp: (q) => q.fp,
      proposal: (q) => !!q.proposal,
      none: (q) => !q.proposal,
    };
    const labels = { all: 'All', blocking: 'Blocking', soon: 'Soon', later: 'Later', fp: 'Needed for floor plan', proposal: 'Has a proposal', none: 'Needs your input' };
    const filters = $('#q-filters');
    filters.innerHTML = Object.keys(tests).map((k) => `<button type="button" class="filter" data-f="${k}" aria-pressed="false">${labels[k]} <span>${questions.filter(tests[k]).length}</span></button>`).join('');
    const apply = (f) => {
      $$('.filter', filters).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
      $$('.q-item', root).forEach((li) => { li.hidden = !tests[f](questions.find((q) => q.id === li.id)); });
      $$('.q-group', root).forEach((g) => {
        const n = $$('.q-item:not([hidden])', g).length;
        g.hidden = n === 0;
        $('[data-count]', g).textContent = n;
      });
    };
    filters.addEventListener('click', (e) => { const b = e.target.closest('.filter'); if (b) apply(b.dataset.f); });
    const start = location.hash.slice(1) in tests ? location.hash.slice(1) : 'all';
    apply(start);

    const copy = $('#q-copy');
    copy.addEventListener('click', async () => {
      const visible = $$('.q-group:not([hidden])', root).map((g) => {
        const title = $('h2 a', g).textContent;
        const items = $$('.q-item:not([hidden])', g).map((li) => {
          const q = questions.find((x) => x.id === li.id);
          return `${q.id} (${PRIORITY[q.priority]}${q.fp ? ', floor plan' : ''}): ${q.q}${q.hint ? `\n   ${q.hint}` : ''}${q.proposal ? `\n   Proposed: ${q.proposal}` : ''}\n   Answer: `;
        });
        return `## ${title}\n${items.join('\n')}`;
      }).join('\n\n');
      let ok = false;
      try { await navigator.clipboard.writeText(visible); ok = true; } catch (e) {
        const ta = document.createElement('textarea'); ta.value = visible; document.body.append(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
        ta.remove();
      }
      const label = $('span', copy);
      label.textContent = ok ? 'Copied' : 'Copy failed';
      setTimeout(() => { label.textContent = 'Copy as text'; }, 1800);
    });
  }

  /* ---------- Decision Log page ---------- */
  function decisionsPage() {
    const body = $('#d-rows');
    if (!body) return;
    body.innerHTML = decisions.map((d) => {
      const p = pageById(d.page);
      const by = replacedBy.get(d.id);
      const note = by ? `<small class="replaced-note">Replaced by <a href="#${by}">${by}</a></small>` : d.replaces ? `<small class="replaces-note">Replaces <a href="#${d.replaces}">${d.replaces}</a></small>` : '';
      return `<tr id="${d.id}" data-page="${d.page}"${d.by ? ' data-by' : ''} class="${by ? 'is-replaced' : ''}" style="${accent(p)}"><td class="id">${d.id}</td><td><span class="d-title">${esc(d.title)}</span>${d.by ? ' <span class="chip chip--proposed">Claude’s call</span>' : ''}${d.detail ? `<small>${esc(d.detail)}</small>` : ''}${note}</td><td><a class="pg" href="${p.file}">${esc(p.title)}</a></td><td class="num">${esc(d.date)}</td></tr>`;
    }).join('');
    const used = pages.filter((p) => decisions.some((d) => d.page === p.id));
    const filters = $('#d-filters');
    filters.innerHTML = [`<button type="button" class="filter" data-f="all" aria-pressed="true">All <span>${decisions.length}</span></button>`]
      .concat([`<button type="button" class="filter" data-f="claude" aria-pressed="false">Claude’s calls <span>${decisions.filter((d) => d.by).length}</span></button>`])
      .concat(used.map((p) => `<button type="button" class="filter" data-f="${p.id}" data-color style="${accent(p)}" aria-pressed="false">${esc(p.title)} <span>${decisions.filter((d) => d.page === p.id).length}</span></button>`)).join('');
    filters.addEventListener('click', (e) => {
      const b = e.target.closest('.filter');
      if (!b) return;
      $$('.filter', filters).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const f = b.dataset.f;
      $$('tr', body).forEach((tr) => { tr.hidden = f === 'claude' ? !tr.hasAttribute('data-by') : f !== 'all' && tr.dataset.page !== f; });
    });
    if (location.hash === '#claude') $('[data-f="claude"]', filters).click();
  }

  /* ---------- Task board ---------- */
  function board() {
    const el = $('#board');
    if (!el) return;
    const cols = [['done', 'Done'], ['doing', 'Doing'], ['next', 'Next'], ['backlog', 'Later']];
    el.innerHTML = cols.map(([k, name]) => {
      const items = (B.backlog || []).filter((t) => t.status === k);
      return `<div class="col col--${k}"><h3>${name}<span>${items.length}</span></h3>${items.map((t) => `<div class="ticket"><span class="t-id">${t.id}</span><p>${esc(t.title)}</p></div>`).join('') || '<p class="empty">Nothing here.</p>'}</div>`;
    }).join('');
  }

  /* ---------- Craft reference ---------- */
  function craft() {
    const grid = $('#craft-grid');
    if (!grid) return;
    const cats = B.craftCategories || [];
    const cat = (id) => cats.find((c) => c.id === id) || { name: id, color: 'brass' };
    grid.innerHTML = (B.craft || []).map((c) => {
      const k = cat(c.cat);
      return `<article class="card craft-card" data-cat="${c.cat}" style="--cc:var(--c-${k.color})">
        <p class="src"><span class="cat">${esc(k.name)}</span> · ${esc(c.src)}</p>
        <h3>${esc(c.name)}</h3><p>${esc(c.what)}</p><p class="try"><b>Try:</b>${esc(c.try)}</p></article>`;
    }).join('');
    const filters = $('#craft-filters');
    const n = (id) => (B.craft || []).filter((c) => id === 'all' || c.cat === id).length;
    filters.innerHTML = [{ id: 'all', name: 'All' }, ...cats].map((c) => `<button type="button" class="filter" data-f="${c.id}"${c.color ? ` data-color style="--accent:var(--c-${c.color})"` : ''} aria-pressed="${c.id === 'all'}">${esc(c.name)} <span>${n(c.id)}</span></button>`).join('');
    filters.addEventListener('click', (e) => {
      const b = e.target.closest('.filter');
      if (!b) return;
      $$('.filter', filters).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $$('.craft-card', grid).forEach((card) => { card.hidden = b.dataset.f !== 'all' && card.dataset.cat !== b.dataset.f; });
    });
    const gl = $('#glossary');
    if (gl) gl.innerHTML = (B.lingo || []).map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('');
  }

  /* ---------- Faces (replacement animation) ---------- */
  const FACE = `<svg viewBox="0 0 200 200" aria-hidden="true">
    <polygon class="head" points="100,12 158,32 186,90 172,150 126,186 74,186 28,150 14,90 42,32"/>
    <polygon class="shade" points="100,12 158,32 186,90 172,150 126,186 100,186 100,12"/>
    <path class="brow" d="M52 62 L84 56"/><path class="brow" d="M116 56 L148 62"/>
    <g class="e-open">
      <ellipse class="sclera" cx="70" cy="96" rx="19" ry="25"/><ellipse class="pupil" cx="74" cy="100" rx="9.5" ry="14"/><circle class="glint" cx="78" cy="93" r="4"/>
      <ellipse class="sclera" cx="130" cy="96" rx="19" ry="25"/><ellipse class="pupil" cx="126" cy="100" rx="9.5" ry="14"/><circle class="glint" cx="130" cy="93" r="4"/>
    </g>
    <g class="e-closed"><path class="lid" d="M52 100 Q70 112 88 100"/><path class="lid" d="M112 100 Q130 112 148 100"/></g>
    <g class="m m-closed"><path class="lip" d="M84 146 Q100 153 116 146"/></g>
    <g class="m m-mid"><ellipse class="maw" cx="100" cy="148" rx="12" ry="8"/></g>
    <g class="m m-open"><path class="maw" d="M80 138 Q100 134 120 138 Q117 168 100 168 Q83 168 80 138Z"/><path class="tongue" d="M89 158 Q100 151 111 158 Q106 165 100 165 Q94 165 89 158Z"/></g>
  </svg>`;

  function faces() {
    $$('[data-face]').forEach((el) => {
      el.classList.add('face');
      el.innerHTML = FACE;
      if (!el.dataset.mouth) el.dataset.mouth = 'closed';
      if (!el.dataset.eyes) el.dataset.eyes = 'open';
      if (el.dataset.skin) el.style.setProperty('--skin', el.dataset.skin);
      if (el.dataset.anim === 'babble' && !reduced) {
        const seq = ['mid', 'open', 'mid', 'closed', 'open', 'mid', 'open', 'closed', 'closed', 'closed', 'mid', 'open', 'closed', 'closed', 'closed', 'closed'];
        let i = 0;
        timers.push(setInterval(() => { el.dataset.mouth = seq[i++ % seq.length]; }, 110));
      }
    });
  }

  /* ---------- Coiled cord ---------- */
  function coils() {
    $$('path[data-coil]').forEach((p) => {
      const [p0, c, p1] = p.dataset.coil.split(' ').map((s) => s.split(',').map(Number));
      const loops = +p.dataset.loops || 12;
      const r = +p.dataset.r || 8;
      const n = loops * 28;
      let d = '';
      for (let i = 0; i <= n; i++) {
        const s = i / n, u = 1 - s;
        const x = u * u * p0[0] + 2 * u * s * c[0] + s * s * p1[0];
        const y = u * u * p0[1] + 2 * u * s * c[1] + s * s * p1[1];
        const tx = 2 * u * (c[0] - p0[0]) + 2 * s * (p1[0] - c[0]);
        const ty = 2 * u * (c[1] - p0[1]) + 2 * s * (p1[1] - c[1]);
        const len = Math.hypot(tx, ty) || 1;
        const a = s * loops * Math.PI * 2;
        const k = r * Math.min(1, s * 10, (1 - s) * 10);
        const along = -Math.sin(a) * k, across = (1 - Math.cos(a)) * k * 0.9;
        d += `${i ? 'L' : 'M'}${(x + (tx * along - ty * across) / len).toFixed(1)} ${(y + (ty * along + tx * across) / len).toFixed(1)}`;
      }
      p.setAttribute('d', d);
    });
  }

  /* ---------- Voice sketch (Animal Crossing–style babble) ---------- */
  function voicebox() {
    const box = $('#voicebox');
    if (!box) return;
    const face = $('[data-face]', box);
    const input = $('input[type="text"]', box);
    const pitch = $('input[type="range"]', box);
    let ctx = null;
    let timers = [];
    const say = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = ctx || new AC();
      if (ctx.resume) ctx.resume();
      timers.forEach(clearTimeout);
      timers = [];
      const base = +pitch.value;
      const step = 0.074;
      const text = (input.value || '').toLowerCase().replace(/[^a-z\s]/g, '').slice(0, 140);
      let t = ctx.currentTime + 0.05;
      const at = (time, fn) => timers.push(setTimeout(fn, Math.max(0, (time - ctx.currentTime) * 1000)));
      for (const ch of text) {
        if (/\s/.test(ch)) { at(t, () => { face.dataset.mouth = 'closed'; }); t += step * 0.7; continue; }
        const vowel = 'aeiouy'.includes(ch);
        const f = base * Math.pow(2, ((((ch.charCodeAt(0) * 7) % 12) - 6) / 24)) * (vowel ? 1.1 : 1);
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const bp = ctx.createBiquadFilter();
        o.type = vowel ? 'triangle' : 'square';
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 0.9, t + step);
        bp.type = 'bandpass';
        bp.frequency.value = vowel ? 1100 : 2300;
        bp.Q.value = 0.9;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vowel ? 0.22 : 0.1, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + step * 0.92);
        o.connect(bp); bp.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + step);
        at(t, () => { face.dataset.mouth = vowel ? 'open' : 'mid'; });
        t += step;
      }
      at(t, () => { face.dataset.mouth = 'closed'; });
    };
    $('.vb-play', box).addEventListener('click', say);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') say(); });
    $$('.vb-preset', box).forEach((b) => b.addEventListener('click', () => { pitch.value = b.dataset.pitch; say(); }));
  }

  /* ---------- Editing and change log ----------
     On the published page (claude.ai), the `db` capability stores every edit in the
     `edits` collection. Nothing here rewrites the bible: edits show as overlays marked
     "Not yet applied" until Claude folds them into docs/ and marks them applied. */
  const ed = { db: null, me: null, on: false, edits: [], unsub: null };
  const EDITABLE = [
    '.summary li', '.sec-lede', '.fact', '.card', '.dept', '.pillar', '.blend-row', '.idea-grid li',
    '.ref-list > div', '.glossary > div', '.checklist > div', '.tags .tag', '.bp-tile', '.shift',
    '.legend > div', '.figure figcaption', '.figure .cap', '.miles li', '.stages span', '.shape',
    '.split li', '.table:not(.table--stack) tbody tr', '.view-cap span', '.hero .lede',
  ].join(', ');
  const SKIP = '.meta, .refs, .ref, .ed-btn, .ed-badge, .ed-note, svg, .face, .tag > i, .pillar > i, .miles em, .chip';
  const KIND = { edit: 'Edited', remove: 'Removed', answer: 'Answered', approve: 'Approved', reject: 'Rejected', note: 'Note' };
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'x';
  const pending = () => ed.edits.filter((e) => e.status !== 'applied');

  // The text slots of a block: its direct text nodes and child elements, minus decoration.
  function textSlots(el) {
    return Array.from(el.childNodes).filter((n) => (n.nodeType === 3 ? n.textContent.trim() : n.nodeType === 1 && !n.matches(SKIP)));
  }
  const slotText = (n) => n.textContent.replace(/\s+/g, ' ').trim();
  const blockText = (el) => textSlots(el).map(slotText).filter(Boolean).join('\n');

  function markEditables() {
    const seen = new Map();
    $$(EDITABLE, $('main')).forEach((el) => {
      if (el.closest('.q-item, .ed-dialog')) return;
      if (!el.dataset.edOrig) {
        el.dataset.edOrig = blockText(el);
        el.dataset.edHtml = el.innerHTML;
      }
      const sec = el.closest('.sec[id]');
      let key = `${pageId}:${sec ? sec.id : 'top'}:${slug(el.dataset.edOrig.split('\n')[0])}`;
      const n = (seen.get(key) || 0) + 1;
      seen.set(key, n);
      if (n > 1) key += `-${n}`;
      el.dataset.edKey = key;
      el.classList.add('ed-host');
    });
  }

  function addEditButtons() {
    $$('.ed-host', $('main')).forEach((el) => {
      if ($(':scope > .ed-btn', el) || $(':scope > td:last-child > .ed-btn', el)) return;
      const btn = html('<button type="button" class="ed-btn" aria-label="Edit this">Edit</button>');
      btn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openEditor(el); });
      (el.matches('tr') ? el.lastElementChild : el).append(btn);
    });
    $$('.q-item', $('main')).forEach((li) => {
      if ($('.q-actions', li)) return;
      const q = questions.find((x) => x.id === li.id);
      if (!q) return;
      const bar = html(`<div class="q-actions">
        <button type="button" class="btn btn--small" data-act="answer">Answer</button>
        ${q.proposal ? '<button type="button" class="btn btn--small btn--ok" data-act="approve">Approve proposal</button><button type="button" class="btn btn--small" data-act="reject">Reject proposal</button>' : ''}
      </div>`);
      bar.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]');
        if (!b) return;
        const label = `${q.id}: ${q.q}`;
        if (b.dataset.act === 'answer') openDialog({ title: `Answer ${q.id}`, sub: q.q, value: '', placeholder: 'Your answer', onSave: (text) => record({ kind: 'answer', target: q.id, page: q.page, label, before: q.proposal || '', after: text }) });
        else record({ kind: b.dataset.act, target: q.id, page: q.page, label, before: q.proposal || '', after: '' });
      });
      li.append(bar);
    });
  }

  function notesSection() {
    if (!ed.on || $('#your-notes') || ['changes'].includes(pageId)) return;
    const sec = html(`<section class="sec" id="your-notes">
      <div class="sec-head"><h2>Your notes</h2><button type="button" class="btn btn--small">Add a note</button></div>
      <p class="sec-lede">Anything that doesn’t fit an edit: new ideas, reminders, questions for Claude.</p>
      <ul class="note-list"></ul></section>`);
    $('.btn', sec).addEventListener('click', () => openDialog({ title: 'Add a note', sub: page ? page.title : '', value: '', placeholder: 'Your note', onSave: (text) => record({ kind: 'note', target: `${pageId}:note`, page: pageId, label: 'Note', before: '', after: text }) }));
    $('main').append(sec);
  }

  // Show the latest unapplied edit on each block, answers on questions, and notes.
  function applyEdits() {
    if (!ed.on) return;
    const latest = new Map();
    pending().filter((e) => e.page === pageId && (e.kind === 'edit' || e.kind === 'remove'))
      .forEach((e) => { const cur = latest.get(e.target); if (!cur || cur.at < e.at) latest.set(e.target, e); });
    $$('.ed-host', $('main')).forEach((el) => {
      const e = latest.get(el.dataset.edKey);
      const btnHost = el.matches('tr') ? el.lastElementChild : el;
      const btn = $(':scope > .ed-btn', btnHost);
      el.innerHTML = el.dataset.edHtml;
      el.classList.remove('is-edited', 'is-removed');
      if (e && e.kind === 'edit') {
        const lines = e.after.split('\n').map((s) => s.trim()).filter(Boolean);
        const slots = textSlots(el);
        if (lines.length === slots.length) slots.forEach((n, i) => { n.textContent = (n.nodeType === 3 ? ' ' : '') + lines[i]; });
        else {
          const extra = slots.slice(1);
          if (slots[0]) slots[0].textContent = lines[0] || '';
          extra.forEach((n) => n.remove());
          if (lines.length > 1) (el.matches('tr') ? el.lastElementChild : el).insertBefore(html(`<p class="ed-text">${lines.slice(1).map(esc).join('<br>')}</p>`), $(':scope > .meta, :scope > .refs', el));
        }
        el.classList.add('is-edited');
      }
      if (e && e.kind === 'remove') el.classList.add('is-removed');
      if (e) (el.matches('tr') ? el.firstElementChild : el).append(html(`<span class="ed-badge">${KIND[e.kind]} · not yet applied</span>`));
      const host = el.matches('tr') ? el.lastElementChild : el;
      if (btn) host.append(btn);
    });
    addEditButtons();
    $$('.q-item', $('main')).forEach((li) => {
      $$('.q-response', li).forEach((n) => n.remove());
      const mine = pending().filter((e) => e.target === li.id).sort((a, b) => (a.at < b.at ? -1 : 1));
      if (!mine.length) return;
      li.insertBefore(html(`<div class="q-response">${mine.map((e) => `<p><span class="ed-badge">${KIND[e.kind]} · not yet applied</span>${e.after ? esc(e.after) : ''}</p>`).join('')}</div>`), $('.q-actions', li));
    });
    const list = $('#your-notes .note-list');
    if (list) {
      const notes = pending().filter((e) => e.kind === 'note' && e.page === pageId);
      list.innerHTML = notes.length ? notes.map((e) => `<li><span class="ed-badge">Note · not yet applied</span>${esc(e.after)}</li>`).join('') : '<li class="empty">No notes on this page yet.</li>';
    }
  }

  let dialogEl = null;
  function openDialog({ title, sub, value, placeholder, onSave, onRemove }) {
    if (!dialogEl) {
      dialogEl = html(`<dialog class="ed-dialog"><form method="dialog">
        <h3></h3><p class="ed-sub"></p><textarea rows="8"></textarea>
        <p class="ed-help">Each line is one piece of text: the first line is usually the title. Saving adds an entry to the Change Log.</p>
        <div class="ed-row"><button type="button" class="btn btn--small ed-remove">Remove this</button><span></span>
        <button type="button" class="btn btn--small ed-cancel">Cancel</button><button type="submit" class="btn btn--small btn--accent ed-save">Save</button></div>
      </form></dialog>`);
      document.body.append(dialogEl);
      $('.ed-cancel', dialogEl).addEventListener('click', () => dialogEl.close());
    }
    $('h3', dialogEl).textContent = title;
    $('.ed-sub', dialogEl).textContent = sub || '';
    const ta = $('textarea', dialogEl);
    ta.value = value;
    ta.placeholder = placeholder || '';
    const rm = $('.ed-remove', dialogEl);
    rm.hidden = !onRemove;
    rm.onclick = () => { dialogEl.close(); onRemove(); };
    $('form', dialogEl).onsubmit = (e) => {
      e.preventDefault();
      const text = ta.value.trim();
      if (!text || text === value.trim()) { dialogEl.close(); return; }
      dialogEl.close();
      onSave(text);
    };
    dialogEl.showModal();
    ta.focus();
  }

  function openEditor(el) {
    const key = el.dataset.edKey;
    const latest = pending().filter((e) => e.target === key && e.kind === 'edit').sort((a, b) => (a.at < b.at ? 1 : -1))[0];
    const orig = el.dataset.edOrig;
    const label = orig.split('\n')[0].slice(0, 80);
    openDialog({
      title: 'Edit',
      sub: `${page ? page.title : ''} · ${label}`,
      value: latest ? latest.after : orig,
      onSave: (text) => record({ kind: 'edit', target: key, page: pageId, label, before: orig, after: text }),
      onRemove: () => record({ kind: 'remove', target: key, page: pageId, label, before: orig, after: '' }),
    });
  }

  let toastTimer;
  function toast(msg) {
    let t = $('.toast');
    if (!t) { t = html('<div class="toast" role="status"></div>'); document.body.append(t); }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2400);
  }

  async function record(entry) {
    if (!ed.db) return;
    try {
      await ed.db.collection('edits').add({ ...entry, at: new Date().toISOString(), by: ed.me || '', status: 'new' });
      toast('Saved. Logged in the Change Log.');
    } catch (err) {
      toast(err && err.code === 'quota_exceeded' ? 'The change log is full. Ask Claude to archive applied edits.' : 'Couldn’t save that. Try again in a moment.');
    }
  }

  function changesPage() {
    const root = $('#change-log');
    if (!root) return;
    if (!ed.on) {
      root.innerHTML = '<p class="empty">Editing and the change log work on the published page on claude.ai, not on local copies.</p>';
      return;
    }
    const f = root.dataset.filter || 'new';
    const rows = ed.edits.filter((e) => f === 'all' || (f === 'new' ? e.status !== 'applied' : e.status === 'applied')).sort((a, b) => (a.at < b.at ? 1 : -1));
    const n = { new: pending().length, applied: ed.edits.length - pending().length, all: ed.edits.length };
    const when = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); };
    root.innerHTML = `<div class="toolbar"><div class="filters">${[['new', 'Not yet applied'], ['applied', 'Applied'], ['all', 'All']].map(([k, l]) => `<button type="button" class="filter" data-f="${k}" aria-pressed="${k === f}">${l} <span>${n[k]}</span></button>`).join('')}</div></div>
      ${rows.length ? `<table class="table table--stack"><thead><tr><th>When</th><th>Change</th><th>Page</th><th>Status</th></tr></thead><tbody>${rows.map((e) => {
        const p = pageById(e.page);
        const target = /^Q-\d+$/.test(e.target) ? `${p.file}#${e.target}` : p.file;
        return `<tr style="${accent(p)}"><td class="num">${esc(when(e.at))}</td><td><span class="d-title">${KIND[e.kind] || esc(e.kind)}: ${esc(e.label)}</span>
          ${e.kind === 'edit' ? `<small class="cl-before">${esc(e.before)}</small><small class="cl-after">${esc(e.after)}</small>` : e.after ? `<small class="cl-after">${esc(e.after)}</small>` : ''}</td>
          <td><a class="pg" href="${target}">${esc(p.title)}</a></td>
          <td>${e.status === 'applied' ? '<span class="chip chip--agreed">Applied</span>' : `<span class="chip chip--draft">Not yet applied</span><button type="button" class="btn btn--small cl-undo" data-id="${esc(e.id)}">Undo</button>`}</td></tr>`;
      }).join('')}</tbody></table>` : '<p class="empty">Nothing here yet. Use the Edit buttons anywhere in the bible.</p>'}`;
    root.onclick = async (e) => {
      const fb = e.target.closest('.filter');
      if (fb) { root.dataset.filter = fb.dataset.f; changesPage(); return; }
      const ub = e.target.closest('.cl-undo');
      if (ub && confirm('Undo this change? It will be removed from the log.')) {
        try { await ed.db.doc(`edits/${ub.dataset.id}`).delete(); toast('Undone.'); } catch (err) { toast('Couldn’t undo that. Try again.'); }
      }
    };
  }

  function updateChangeBadge() {
    const link = $(`.nav-link[href="changes.html"]`);
    if (!link) return;
    $$('.nav-badge', link).forEach((b) => b.remove());
    const n = pending().length;
    if (ed.on && n) link.append(html(`<span class="nav-badge" title="edits not yet applied">${n}</span>`));
  }

  async function startEditing() {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    let db = null;
    let user = null;
    try { [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); } catch (e) { return; }
    if (!db) return;
    if (user) {
      const canWrite = await user.can('data.write').catch(() => null);
      if (canWrite === false) return;
      ed.me = await user.id().catch(() => null);
    }
    ed.db = db;
    ed.on = true;
    document.body.classList.add('can-edit');
    ed.unsub = db.collection('edits').onSnapshot((snap) => {
      ed.edits = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      applyEdits();
      changesPage();
      updateChangeBadge();
    }, () => { toast('Lost the connection to the change log. Reload to edit again.'); });
    notesSection();
    applyEdits();
    changesPage();
    refreshSidebar();
  }

  /* ---------- Shell: sidebar, page head, footer ---------- */
  function navItem(p) {
    const current = p.id === pageId;
    const badge = p.id === 'questions' ? questions.length : p.id === 'decisions' ? active.length : p.id === 'changes' ? 0 : counts(p.id).open;
    const badgeHtml = p.id === 'index' || p.id === 'craft' || !badge ? '' : `<span class="nav-badge${p.id === 'decisions' ? ' is-neutral' : ''}" title="${p.id === 'decisions' ? 'decisions' : 'open questions'}">${badge}</span>`;
    const subs = current ? $$('main .sec[id]').map((s) => `<a class="nav-sub-link" href="#${s.id}">${esc($('h2', s).textContent)}</a>`).join('') : '';
    return `<a class="nav-link${current ? ' is-current' : ''}" href="${p.file}" style="${accent(p)}"${current ? ' aria-current="page"' : ''}><span class="nav-dot"></span><span class="nav-title">${esc(p.title)}</span>${badgeHtml}</a>${subs ? `<div class="nav-sub">${subs}</div>` : ''}`;
  }

  const navHtml = () => groups.map((g) => {
    const items = pages.filter((p) => p.group === g.id);
    return items.length ? `<div class="nav-group">${g.title ? `<p class="nav-label label">${esc(g.title)}</p>` : ''}${items.map(navItem).join('')}</div>` : '';
  }).join('');

  function sidebar() {
    return html(`<aside class="sidebar" id="sidebar" aria-label="Bible navigation">
      <a class="side-brand" href="index.html">${wordmark('side-mark')}<span>Design bible</span></a>
      <div class="side-search">${ICON.search}<input type="search" placeholder="Search" aria-label="Search pages, decisions and questions" autocomplete="off"><kbd>/</kbd></div>
      <div class="search-results" hidden></div>
      <nav class="side-nav">${navHtml()}</nav>
      <p class="side-foot">${active.length} decisions · ${questions.length} open<br>Updated ${esc(B.updated)}</p>
    </aside>`);
  }

  function refreshSidebar() {
    const nav = $('.side-nav');
    if (!nav) return;
    nav.innerHTML = navHtml();
    updateChangeBadge();
    const cur = $('.nav-link.is-current', nav);
    if (cur) cur.scrollIntoView({ block: 'nearest' });
    scrollspy();
  }

  function pageHead() {
    if (!page || pageId === 'index') return html('<div class="page-head-slot"></div>');
    const g = groups.find((x) => x.id === page.group);
    const c = counts(page.id);
    const showStatus = !['questions', 'decisions', 'craft', 'changes'].includes(page.id) && c.decided + c.open > 0;
    return html(`<header class="page-head page-head-slot">
      ${g && g.title ? `<p class="crumb label">${esc(g.title)}</p>` : ''}
      <h1>${esc(page.title)}</h1>
      <p class="lede">${esc(page.blurb)}</p>
      ${showStatus ? `<div class="status"><span class="chip chip--agreed">${c.decided} decided</span><span class="chip chip--open">${c.open} open</span><span class="meter" role="img" aria-label="${pct(c)}% decided"><i style="--p:${pct(c)}%"></i></span><small>${pct(c)}% decided</small></div>` : ''}
    </header>`);
  }

  function footer() {
    const i = pages.findIndex((p) => p.id === pageId);
    const prev = i > 0 ? pages[i - 1] : null;
    const next = pages[i + 1];
    const link = (p, dir) => `<a class="pn pn--${dir}" href="${p.file}"><span>${dir === 'prev' ? '← Previous' : 'Next →'}</span><b>${esc(p.title)}</b></a>`;
    return html(`<footer class="foot">
      <nav class="pn-row" aria-label="Previous and next page">${prev ? link(prev, 'prev') : ''}${next ? link(next, 'next') : ''}</nav>
      <p class="foot-note">${wordmark('foot-mark')}<span>Design bible · updated ${esc(B.updated)}</span></p>
    </footer>`);
  }

  const openNav = () => document.body.classList.add('nav-open');
  const closeNav = () => document.body.classList.remove('nav-open');

  function shell() {
    const main = $('main');
    const side = sidebar();
    const wrap = html('<div class="shell"><div class="page"><div class="page-in"></div></div></div>');
    $('.page-in', wrap).append(pageHead(), main, footer());
    wrap.prepend(side);
    document.body.prepend(wrap);
    document.body.prepend(html(`<div class="mobile-bar"><a href="index.html">${wordmark('side-mark')}</a><button class="menu-btn" type="button" aria-controls="sidebar">${ICON.menu}Menu</button></div>`));
    document.body.append(html('<div class="scrim" aria-hidden="true"></div>'));
    $('.menu-btn').addEventListener('click', openNav);
    $('.scrim').addEventListener('click', closeNav);
    side.addEventListener('click', (e) => { if (e.target.closest('a')) closeNav(); });
    search(side);
    const cur = $('.nav-link.is-current', side);
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }

  function search(side) {
    const input = $('input', side);
    const box = $('.search-results', side);
    const nav = $('.side-nav', side);
    const index = [
      ...pages.map((p) => ({ kind: 'Page', text: p.title, sub: p.blurb, href: p.file, color: p.color })),
      ...active.map((d) => ({ kind: d.id, text: d.title, sub: d.detail || '', href: `decisions.html#${d.id}`, color: pageById(d.page).color })),
      ...questions.map((q) => ({ kind: q.id, text: q.q, sub: `${q.hint || ''} ${q.proposal || ''}`, href: `${pageById(q.page).file}#${q.id}`, color: pageById(q.page).color })),
    ];
    input.addEventListener('input', () => {
      const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      if (!terms.length) { box.hidden = true; nav.hidden = false; return; }
      const hits = index.filter((it) => { const hay = `${it.kind} ${it.text} ${it.sub}`.toLowerCase(); return terms.every((t) => hay.includes(t)); }).slice(0, 40);
      box.innerHTML = hits.length ? hits.map((h) => `<a class="sr" href="${h.href}" style="--accent:var(--c-${h.color})"><span class="sr-kind">${esc(h.kind)}</span><span class="sr-text">${esc(h.text)}</span></a>`).join('') : '<p class="sr-empty">No matches.</p>';
      box.hidden = false;
      nav.hidden = true;
    });
    box.addEventListener('click', () => { input.value = ''; box.hidden = true; nav.hidden = false; });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const first = $('.sr', box); if (first) first.click(); }
      if (e.key === 'Escape') { input.value = ''; input.dispatchEvent(new Event('input')); input.blur(); closeNav(); }
    });
    document.addEventListener('keydown', (e) => {
      const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
      if (e.key === '/' && !typing) { e.preventDefault(); openNav(); input.focus(); }
      if (e.key === 'Escape' && !typing) closeNav();
    });
  }

  let spy = null;
  function scrollspy() {
    if (spy) spy.disconnect();
    const links = $$('.nav-sub-link');
    if (!links.length || !('IntersectionObserver' in window)) return;
    const byId = new Map(links.map((l) => [l.getAttribute('href').slice(1), l]));
    spy = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.remove('is-active'));
      const l = byId.get(e.target.id);
      if (l) l.classList.add('is-active');
    }), { rootMargin: '-15% 0px -70% 0px' });
    $$('main .sec[id]').forEach((s) => spy.observe(s));
  }

  /* Content above a #target was rendered after the browser's own jump, so jump again. */
  function focusHash(hash) {
    const id = decodeURIComponent((hash || location.hash).slice(1));
    if (!id) { window.scrollTo(0, 0); return; }
    const t = document.getElementById(id);
    if (!t) return;
    if (t.matches('.q-item, tr')) t.classList.add('is-target');
    t.scrollIntoView({ block: t.matches('.q-item, tr') ? 'center' : 'start', behavior: 'instant' });
  }

  /* ---------- In-page navigation ----------
     Pages swap in place instead of reloading, so the claude.ai capabilities granted to
     the first page (editing, the change log) stay live on every page. */
  async function go(href, push) {
    const url = new URL(href, location.href);
    const file = url.pathname.split('/').pop() || 'index.html';
    const here = location.pathname.split('/').pop() || 'index.html';
    if (file === here && url.hash) { focusHash(url.hash); if (push) try { history.pushState(null, '', url.hash); } catch (e) { /* ignore */ } return; }
    if (!pages.some((p) => p.file === file)) { location.href = href; return; }
    try {
      const res = await fetch(file);
      if (!res.ok) throw new Error(res.status);
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const next = doc.querySelector('main');
      if (!next) throw new Error('no main');
      timers.forEach(clearInterval);
      timers.length = 0;
      setPage(doc.body.dataset.page);
      document.title = doc.title;
      $('main').replaceWith(document.importNode(next, true));
      $('.page-head-slot').replaceWith(pageHead());
      $('.foot').replaceWith(footer());
      renderContent();
      refreshSidebar();
      if (push) try { history.pushState(null, '', file + url.hash); } catch (e) { /* framed pages may refuse */ }
      focusHash(url.hash);
    } catch (e) {
      location.href = href;
    }
  }

  function enableSpa() {
    if (location.protocol === 'file:') return;
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
      const href = a.getAttribute('href');
      if (href.startsWith('#') || /^[a-z]+:/i.test(href)) return;
      e.preventDefault();
      go(href, true);
    });
    window.addEventListener('popstate', () => go(location.href, false));
  }

  /* ---------- Boot ---------- */
  function renderContent() {
    slots();
    overview();
    questionsPage();
    decisionsPage();
    board();
    craft();
    faces();
    coils();
    voicebox();
    markEditables();
    notesSection();
    applyEdits();
    changesPage();
  }

  renderContent();
  shell();
  scrollspy();
  focusHash();
  enableSpa();
  startEditing();
})();
