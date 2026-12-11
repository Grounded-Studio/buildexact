// Shared helpers for calculator demos.
window.BE = {
  v(id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback ?? 0;
    const n = parseFloat(el.value);
    return isFinite(n) ? n : (fallback ?? 0);
  },
  checked(id) { const el = document.getElementById(id); return el && el.checked; },
  set(id, value, decimals) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = typeof value === 'number'
      ? (decimals != null ? value.toFixed(decimals) : (Number.isInteger(value) ? value.toString() : value.toFixed(2)))
      : value;
  },
  bindAll(ids, fn) { ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', fn);
  }); fn(); },
  chip(groupId, onChange) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      group.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      onChange(btn.dataset.value);
    });
  },
  activeChip(groupId) {
    const btn = document.querySelector('#' + groupId + ' .chip.active');
    return btn ? btn.dataset.value : null;
  },
  isNl() { return (document.documentElement.lang || '').toLowerCase().startsWith('nl'); },
  // Number in the page language: 1,234.5 (EN) or 1.234,5 (NL).
  num(v, d) {
    d = d == null ? 2 : d;
    return Number(v).toLocaleString(BE.isNl() ? 'nl-NL' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  },
  money(v) { return '€ ' + BE.num(v, 2); },
  // rows: [[label, value, extraClass?], ...] → result rows HTML
  rows(rows) {
    return rows.filter(Boolean).map(r =>
      `<div class="result-row${r[2] ? ' ' + r[2] : ''}"><span class="k">${r[0]}</span><span class="v">${r[1]}</span></div>`).join('');
  },
  show(id, on) { const el = document.getElementById(id); if (el) el.style.display = on ? '' : 'none'; },
  // Repeating input rows (shapes, walls, windows). template(data) returns the
  // inner HTML of one row; inputs/selects carry data-k="key". The add button
  // has id listId + 'Add'. onChange runs after every add, remove or edit.
  list(listId, template, initial, blank, onChange) {
    const box = document.getElementById(listId);
    const add = document.getElementById(listId + 'Add');
    if (!box) return;
    const removeLabel = BE.isNl() ? 'Verwijderen' : 'Remove';
    function addRow(data) {
      const div = document.createElement('div');
      div.className = 'dyn-row';
      div.innerHTML = template(data || {}).replace('{{remove}}',
        `<button type="button" class="gate-remove" aria-label="${removeLabel}" title="${removeLabel}">✕</button>`);
      box.appendChild(div);
    }
    (initial || []).forEach(addRow);
    if (add) add.addEventListener('click', () => { addRow(blank ? blank() : {}); onChange(); });
    box.addEventListener('click', (e) => {
      const rm = e.target.closest('.gate-remove');
      if (!rm) return;
      rm.closest('.dyn-row').remove();
      onChange();
    });
    box.addEventListener('input', onChange);
    box.addEventListener('change', onChange);
  },
  listValues(listId) {
    return Array.from(document.querySelectorAll('#' + listId + ' .dyn-row')).map(row => {
      const o = {};
      row.querySelectorAll('[data-k]').forEach(el => {
        if (el.type === 'checkbox') o[el.dataset.k] = el.checked;
        else if (el.tagName === 'SELECT') o[el.dataset.k] = el.value;
        else { const n = parseFloat(el.value); o[el.dataset.k] = isFinite(n) ? n : 0; }
      });
      return o;
    });
  },
};

// =====================================================================
// Units: metric or imperial
//   The calculators keep computing in metric. A field marked with
//   data-unit (via BE.units) is shown in the chosen system, and BE.v() /
//   BE.listValues() turn its value back into metric. BE.q() prints a
//   metric value in the chosen system. The choice comes from ?units= in
//   the URL, else from this browser (localStorage, no cookie), else
//   imperial for an English page in an en-US browser, else metric.
// =====================================================================
(function () {
  const KEY = 'be_units';
  // metric unit -> [metric label, imperial label, metric value of 1 imperial unit]
  const U = {
    m: ['m', 'ft', 0.3048], cm: ['cm', 'in', 2.54], mm: ['mm', 'in', 25.4],
    m2: ['m²', 'sq ft', 0.09290304], m3: ['m³', 'cu yd', 0.764554858],
    kg: ['kg', 'lb', 0.45359237], L: ['L', 'gal', 3.785411784],
    m2L: ['m²/L', 'sq ft/gal', 0.09290304 / 3.785411784], kgm2: ['kg/m²', 'lb/sq ft', 0.45359237 / 0.09290304],
    kgm3: ['kg/m³', 'lb/cu yd', 0.45359237 / 0.764554858], eurm2: ['€/m²', '€/sq ft', 1 / 0.09290304],
  };
  // How a unit is written inside a field label, and its imperial replacement.
  const LABEL = {
    m: [[/\(m\)/g, '(ft)'], [/\(m,/g, '(ft,'], [/linear met(er|re)s/gi, 'linear feet']],
    cm: [[/\(cm\b/g, '(in']], mm: [[/\(mm\b/g, '(in']],
    m2: [[/\(m²\)/g, '(sq ft)']], m3: [[/\(m³\)/g, '(cu yd)']],
    kg: [[/\(kg\)/g, '(lb)']], L: [[/\(L\)/g, '(gal)']],
    m2L: [[/m²\/L/g, 'sq ft/gal']], kgm2: [[/kg\/m²/g, 'lb/sq ft']], kgm3: [[/kg\/m³/g, 'lb/cu yd']],
    eurm2: [[/m²/g, 'sq ft']],
  };
  function chosen() {
    try {
      const p = new URLSearchParams(location.search).get('units');
      if (p === 'imperial' || p === 'metric') return p;
    } catch (_) {}
    try {
      const s = localStorage.getItem(KEY);
      if (s === 'imperial' || s === 'metric') return s;
    } catch (_) {}
    const en = !BE.isNl();
    return en && /^en-US$/i.test(navigator.language || '') ? 'imperial' : 'metric';
  }
  const imp = chosen() === 'imperial';
  const round = (v) => Math.round(v * 1000) / 1000;

  BE.imp = () => imp;
  BE.u = (k) => (U[k] ? U[k][imp ? 1 : 0] : k);
  BE.toMetric = (k, v) => (imp && U[k] ? v * U[k][2] : v);
  BE.fromMetric = (k, v) => (imp && U[k] ? v / U[k][2] : v);
  // A metric value printed in the chosen system, e.g. BE.q('m2', 20) → "215.28 sq ft".
  BE.q = (k, v, d) => BE.num(BE.fromMetric(k, v), d == null ? 2 : d) + ' ' + BE.u(k);
  // Put a metric value into a field that may be shown in imperial.
  BE.setU = (id, metric) => {
    const el = document.getElementById(id);
    if (el) el.value = round(BE.fromMetric(el.dataset.unit, metric));
  };

  const rawV = BE.v;
  BE.v = function (id, fallback) {
    const el = document.getElementById(id);
    const v = rawV.call(BE, id, fallback);
    return el && el.dataset.unit && isFinite(parseFloat(el.value)) ? BE.toMetric(el.dataset.unit, v) : v;
  };
  const rawList = BE.listValues;
  BE.listValues = function (listId) {
    const rows = rawList.call(BE, listId);
    document.querySelectorAll('#' + listId + ' .dyn-row').forEach((row, i) => {
      row.querySelectorAll('[data-k][data-unit]').forEach(el => {
        rows[i][el.dataset.k] = BE.toMetric(el.dataset.unit, rows[i][el.dataset.k]);
      });
    });
    return rows;
  };
  BE.relabel = (text, k) => (imp && LABEL[k] ? LABEL[k].reduce((t, [re, s]) => t.replace(re, s), text) : text);

  // Mark the fields of a page: map = { fieldId: unit }. In imperial the label
  // and the value change; impDefaults = { fieldId: nice imperial value }.
  BE.units = (map, impDefaults) => {
    Object.keys(map).forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.dataset.unit = map[id];
      if (!imp) return;
      const lab = document.querySelector(`label[for="${id}"]`) || (el.closest('.field') || {}).querySelector?.('label');
      if (lab) lab.textContent = BE.relabel(lab.textContent, map[id]);
      const d = impDefaults && impDefaults[id];
      el.value = d != null ? d : (el.value === '' ? '' : round(BE.fromMetric(map[id], parseFloat(el.value) || 0)));
      el.step = 'any';
    });
    BE.unitToggle();
  };

  // "Metric | Imperial" switch at the top of the calculator form.
  BE.unitToggle = () => {
    const form = document.querySelector('form.calc-form');
    if (!form || form.querySelector('.unit-toggle')) return;
    const nl = BE.isNl();
    const box = document.createElement('div');
    box.className = 'unit-toggle';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', nl ? 'Eenheden' : 'Units');
    box.innerHTML =
      `<button type="button" data-u="metric" aria-pressed="${!imp}" class="${imp ? '' : 'active'}">${nl ? 'Metrisch (m, cm)' : 'Metric (m, cm)'}</button>` +
      `<button type="button" data-u="imperial" aria-pressed="${imp}" class="${imp ? 'active' : ''}">${nl ? 'Imperial (ft, in)' : 'Imperial (ft, in)'}</button>`;
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-u]');
      if (!b || b.dataset.u === (imp ? 'imperial' : 'metric')) return;
      try { localStorage.setItem(KEY, b.dataset.u); } catch (_) {}
      const url = new URL(location.href);
      url.searchParams.set('units', b.dataset.u);
      location.replace(url.toString());
    });
    form.insertBefore(box, form.firstChild);
  };
})();

// =====================================================================
// Credits — saldo staat op de server, gekoppeld aan het account
//   - Sinds 2026-12-09 zitten de calculators op de site weer op slot
//     (de kleine rekenhulpen met data-no-lock blijven gratis).
//   - Een bezoeker kiest: inloggen (e-mailcode, eenmalig 5 gratis credits)
//     of de gratis app. 1 credit opent een calculator voor dit bezoek
//     (sessionStorage, per calculator); daarna rekent hij live mee.
//   - Op 0: koop 50 credits voor €2,99 (bestaande /credits/-pagina).
//   - Credits ook voor de AI-boodschappenlijst (3 credits).
//   Vereist window.BEAuth uit main.js (dat vóór dit bestand laadt).
// =====================================================================
(function () {
  const isNlPack = (document.documentElement.lang || '').toLowerCase().startsWith('nl');
  const PACK = { size: 50, price: isNlPack ? '€ 2,99' : '€2.99', firstBonus: 10 };
  const FREE = 5;
  const OPEN_KEY = 'be_calc_open_v1';
  const Auth = window.BEAuth;

  const isNl = (document.documentElement.lang || '').toLowerCase().startsWith('nl');
  const CREDITS_URL = isNl ? '/nl/credits/' : '/credits/';
  const PLAY = 'https://play.google.com/store/apps/details?id=com.metenweten.bouw';
  const STR = isNl ? {
    gateTitle:   'Zie je uitkomst',
    gateLoading: 'Even je saldo ophalen…',
    gateAnon:    `Log in met je e-mailadres en krijg ${FREE} gratis credits. 1 credit opent deze calculator; daarna rekent hij live mee zolang je op deze pagina blijft.`,
    gateCredits: (n) => `Je hebt ${n} credit${n === 1 ? '' : 's'}. 1 credit opent deze calculator; daarna rekent hij live mee zolang je op deze pagina blijft.`,
    gateZero:    `Je credits zijn op. Koop ${PACK.size} credits voor ${PACK.price}, eenmalig en zonder abonnement. Bij je eerste aankoop krijg je er ${PACK.firstBonus} extra.`,
    gateOr:      'of',
    appBtn:      'Gebruik de gratis app',
    appNote:     'In de app: elke calculator 5 keer per maand gratis, onbeperkt met PRO (€ 4,99 eenmalig). Met projecten, offertes en facturen.',
    calcBtn:     'Bereken (1 credit)',
    calcBtnBuy:  `Koop ${PACK.size} credits — ${PACK.price}`,
    calcBtnLogin: `Log in — ${FREE} gratis credits`,
    calcBusy:    'Bezig…',
    netError:    'Geen verbinding met de server. Probeer het opnieuw.',
    lockBuy:     `Koop ${PACK.size} credits — ${PACK.price}`,
    installFoot: 'Bewaar, combineer met de andere 24 calculators en maak er een offerte-PDF van in de app. PRO: €4,99 eenmalig, geen abonnement.',
    title: 'Bewaar dit in een project en maak er een offerte van',
    body: 'Met de gratis BuildExact-app: projecten, materiaallijst, offertes en facturen als PDF. Werkt offline.',
    btn: 'Gratis app in de Play Store',
    details: 'Details',
  } : {
    gateTitle:   'See your result',
    gateLoading: 'Fetching your balance…',
    gateAnon:    `Log in with your email and get ${FREE} free credits. 1 credit opens this calculator; after that it updates live for as long as you stay on this page.`,
    gateCredits: (n) => `You have ${n} credit${n === 1 ? '' : 's'}. 1 credit opens this calculator; after that it updates live for as long as you stay on this page.`,
    gateZero:    `You're out of credits. Buy ${PACK.size} credits for ${PACK.price}, one-off, no subscription. Your first purchase comes with ${PACK.firstBonus} extra.`,
    gateOr:      'or',
    appBtn:      'Use the free app',
    appNote:     'In the app: every calculator 5 times a month for free, unlimited with PRO (€4.99 one-time). With projects, quotes and invoices.',
    calcBtn:     'Calculate (1 credit)',
    calcBtnBuy:  `Buy ${PACK.size} credits — ${PACK.price}`,
    calcBtnLogin: `Log in — ${FREE} free credits`,
    calcBusy:    'Working…',
    netError:    "Couldn't reach the server. Please try again.",
    lockBuy:     `Buy ${PACK.size} credits — ${PACK.price}`,
    installFoot: 'Save it, combine it with the other 24 calculators and turn it into a quote PDF in the app. PRO: €4.99 one-time, no subscription.',
    title: 'Save this in a project and turn it into a quote',
    body: 'With the free BuildExact app: projects, material lists, quotes and invoices as PDF. Works offline.',
    btn: 'Get the free app on Google Play',
    details: 'Details',
  };

  // null = nog onbekend, anders { loggedIn, credits }
  let acct = null;

  function setAcct(me) {
    acct = (me && me.loggedIn) ? { loggedIn: true, credits: me.credits | 0 } : { loggedIn: false, credits: 0 };
    render();
  }

  document.addEventListener('be:credits', (e) => {
    acct = { loggedIn: true, credits: e.detail.credits | 0 };
    render();
  });

  // Saldo voor pagina's buiten de calculators (credits-pagina's).
  window.BE.credits = {
    balance() { return acct && acct.loggedIn ? acct.credits : 0; },
    loggedIn() { return !!(acct && acct.loggedIn); },
  };

  function calcName() {
    return location.pathname.split('/').filter(Boolean).pop() || '';
  }

  // Opened calculators for this visit (this browser tab).
  function opened() {
    try { return JSON.parse(sessionStorage.getItem(OPEN_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function isOpen() { return !!opened()[calcName()]; }
  function markOpen() {
    const o = opened();
    o[calcName()] = 1;
    try { sessionStorage.setItem(OPEN_KEY, JSON.stringify(o)); } catch (_) {}
  }

  function isEmbed() { return document.documentElement.classList.contains('embed'); }

  function playLink(medium) {
    const ref = 'utm_source=buildexact.app&utm_medium=' + medium + '&utm_campaign=' + (calcName() || 'calculators');
    return PLAY + '&referrer=' + encodeURIComponent(ref);
  }

  function lockedCard() { return document.querySelector('.calc-result:not([data-no-lock="true"])'); }

  function setHint(text, isError) {
    const result = lockedCard();
    if (!result) return;
    let hint = result.querySelector('.calc-stale-hint');
    if (text) {
      if (!hint) {
        hint = document.createElement('div');
        hint.className = 'calc-stale-hint';
        const gate = result.querySelector('.calc-gate');
        const rows = gate || result.querySelector('.result-rows') || result.querySelector('.result-hero');
        if (rows) rows.parentNode.insertBefore(hint, rows); else result.appendChild(hint);
      }
      hint.textContent = '⚠️ ' + text;
      hint.classList.toggle('calc-error', !!isError);
    } else if (hint) {
      hint.remove();
    }
  }

  // ── The gate: shown in the result card until the calculator is opened ──
  let unlockFn = null;   // set by wireCalc

  function gateState() {
    if (!acct) return 'loading';
    if (!acct.loggedIn) return 'login';
    return acct.credits > 0 ? 'calc' : 'buy';
  }

  function primaryAction(state) {
    if (state === 'login') { location.href = Auth ? Auth.loginUrl() : (isNl ? '/nl/login/' : '/login/'); return; }
    if (state === 'buy') { location.href = CREDITS_URL; return; }
    if (state === 'calc' && unlockFn) unlockFn();
  }

  function primaryLabel(state) {
    return state === 'login' ? STR.calcBtnLogin : state === 'buy' ? STR.calcBtnBuy : state === 'calc' ? STR.calcBtn : STR.calcBusy;
  }

  function render() {
    const btn = document.getElementById('calcBtn');
    const card = lockedCard();
    if (!btn || !card) return;
    if (isOpen() && card.hasAttribute('data-ready')) { btn.hidden = true; const g = card.querySelector('.calc-gate'); if (g) g.remove(); return; }
    const state = gateState();
    btn.hidden = false;
    btn.disabled = state === 'loading';
    btn.textContent = primaryLabel(state);
    btn.classList.toggle('calc-btn-buy', state === 'buy');

    let gate = card.querySelector('.calc-gate');
    if (!gate) {
      gate = document.createElement('div');
      gate.className = 'calc-gate';
      const hero = card.querySelector('.result-hero');
      const h3 = card.querySelector('h3');
      if (hero) hero.parentNode.insertBefore(gate, hero);
      else if (h3) h3.insertAdjacentElement('afterend', gate);
      else card.prepend(gate);
    }
    const body = state === 'loading' ? STR.gateLoading
      : state === 'login' ? STR.gateAnon
      : state === 'buy' ? STR.gateZero
      : STR.gateCredits(acct.credits);
    const target = isEmbed() ? ' target="_blank" rel="noopener"' : '';
    // Login and buy are plain links (a new tab inside an embed); calculating is a button.
    const href = state === 'login' ? (Auth ? Auth.loginUrl() : (isNl ? '/nl/login/' : '/login/')) : CREDITS_URL;
    const mainHtml = (state === 'login' || state === 'buy')
      ? `<a class="btn btn-primary btn-sm cg-main" href="${href}"${target}>${primaryLabel(state)}</a>`
      : `<button type="button" class="btn btn-primary btn-sm cg-main"${state === 'loading' ? ' disabled' : ''}>${primaryLabel(state)}</button>`;
    gate.innerHTML =
      `<span class="pl-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="3"/><rect x="7.5" y="6" width="9" height="3.5" rx="1"/><path d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01"/><path d="M16 16v2"/></svg></span>` +
      `<p class="cg-title">${STR.gateTitle}</p>` +
      `<p class="cg-body">${body}</p>` +
      `<div class="cg-btns">${mainHtml}` +
      `<span class="cg-or">${STR.gateOr}</span>` +
      `<a class="btn btn-ghost btn-sm" href="${playLink(isEmbed() ? 'embed-gate' : 'gate')}" target="_blank" rel="noopener">${STR.appBtn}</a></div>` +
      `<p class="cg-note">${STR.appNote}</p>`;
    const main = gate.querySelector('button.cg-main');
    if (main) main.addEventListener('click', () => primaryAction(gateState()));
  }

  function addAppCard(resultCard) {
    if (!resultCard || resultCard.querySelector('.calc-app-card')) return;
    const card = document.createElement('div');
    card.className = 'calc-app-card';
    card.innerHTML =
      `<p class="cac-title">${STR.title}</p>` +
      `<p class="cac-body">${STR.body}</p>` +
      `<a class="btn btn-primary btn-sm" href="${playLink(isEmbed() ? 'embed' : 'calc')}" target="_blank" rel="noopener">${STR.btn}</a>`;
    resultCard.appendChild(card);
  }

  // Bar at the bottom of a phone screen with the live result, as in the app.
  function addResultBar(resultCard) {
    if (!resultCard || document.querySelector('.calc-live-bar')) return null;
    const bar = document.createElement('button');
    bar.type = 'button';
    bar.className = 'calc-live-bar';
    bar.innerHTML = '<span class="lb-k"></span><span class="lb-v"></span><span class="lb-d">' + STR.details + ' ▾</span>';
    bar.addEventListener('click', () => resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    document.body.appendChild(bar);
    const form = document.querySelector('form.calc-form');
    function place() {
      const r = resultCard.getBoundingClientRect();
      const f = form ? form.getBoundingClientRect() : r;
      const below = r.top > window.innerHeight - 40;        // result not on screen yet
      const inForm = f.bottom > 0 && f.top < window.innerHeight;
      bar.classList.toggle('on', below && inForm && window.innerWidth < 900);
    }
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    return { bar, place };
  }

  function fillBar(ui, resultCard) {
    if (!ui) return;
    const k = resultCard.querySelector('.result-hero .label');
    const v = resultCard.querySelector('.result-hero .value') || resultCard.querySelector('.result-hero');
    ui.bar.querySelector('.lb-k').textContent = k ? k.textContent.trim() : '';
    ui.bar.querySelector('.lb-v').textContent = v ? v.textContent.trim() : '';
    ui.place();
  }

  let liveRun = () => {};

  // Public helper: wire a calculator. Until the visitor opens it (1 credit)
  // the result stays hidden behind the gate; after that the result is
  // computed right away and again on every change.
  window.BE.wireCalc = function wireCalc(recalcFn, staleIds) {
    const btn = document.getElementById('calcBtn');
    const resultCard = lockedCard();
    const form = (btn && btn.closest('form')) || document.querySelector('form.calc-form');
    let ui = null;
    let open = false;
    let timer = null;
    function run() {
      if (!open) return;
      try { recalcFn(); setHint(null); } catch (e) { console.error(e); }
      if (resultCard) resultCard.setAttribute('data-ready', 'true');
      fillBar(ui, resultCard);
    }
    function schedule() { if (!open) return; clearTimeout(timer); timer = setTimeout(run, 80); }
    liveRun = schedule;

    function openCalc() {
      open = true;
      markOpen();
      ui = addResultBar(resultCard);
      run();
      render();
      if (resultCard) {
        const r = resultCard.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.6 || r.bottom < 0) resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    unlockFn = async function () {
      const mains = [btn, ...document.querySelectorAll('.calc-gate .cg-main')].filter(Boolean);
      mains.forEach(b => { b.disabled = true; b.textContent = STR.calcBusy; });
      let r = null;
      try { r = await Auth.spend(calcName()); } catch (_) {}
      mains.forEach(b => { b.disabled = false; });
      if (!r) { render(); setHint(STR.netError, true); return; }
      if (r.status === 401) { setAcct(null); location.href = Auth.loginUrl(); return; }
      if (r.status === 402) { setAcct({ loggedIn: true, credits: 0 }); return; }
      if (!r.ok) { render(); setHint(STR.netError, true); return; }
      openCalc();
    };

    if (btn) btn.addEventListener('click', () => { if (!btn.disabled) primaryAction(gateState()); });
    if (form) {
      form.addEventListener('input', schedule);
      form.addEventListener('change', schedule);
      form.addEventListener('click', (e) => { if (e.target.closest('.chip, button, .toggle-row, label')) schedule(); });
      form.addEventListener('submit', (e) => { e.preventDefault(); if (open) run(); else primaryAction(gateState()); });
    }
    (staleIds || []).forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', schedule);
    });
    addAppCard(resultCard);
    // Already opened earlier in this visit (e.g. after a reload): no new credit.
    if (isOpen()) setTimeout(openCalc, 0); else render();
  };

  // Older calcs call these after a change: they simply recompute (once open).
  window.BE.markStaleOn = function markStaleOn(selector) {
    document.querySelectorAll(selector).forEach(el => {
      el.addEventListener('change', () => liveRun());
      el.addEventListener('click', () => liveRun());
    });
  };
  window.BE.markStale = function markStale() { liveRun(); };

  // Free calcs (data-no-lock) compute live by themselves: give them the app card.
  document.addEventListener('DOMContentLoaded', () => {
    render();
    const free = document.querySelector('.calc-result[data-no-lock="true"]');
    if (free && !document.getElementById('calcBtn')) addAppCard(free);
  });

  if (Auth) Auth.me().then(setAcct); else setAcct(null);

  // Expose string table for calcs that need it (e.g. for a "no result yet" state)
  window.BE.STR = STR;

  // =====================================================================
  // AI Shopping List — generates a practical bouwmarkt list via Gemini
  //   Calculators call BE.wireShoppingList(calcType, getInputs, getResults, title)
  //   where getInputs/getResults return a plain object with the current state.
  //   De server schrijft de credits af (en boekt terug als de AI faalt).
  // =====================================================================
  const AI_SHOP_API = 'https://api.buildexact.app/ai-shopping.php';
  const AI_SHOP_COST = 3;

  const AI_STR = isNl ? {
    btn:         `🛒 Boodschappenlijst (−${AI_SHOP_COST} credits)`,
    btnBusy:     'Lijst wordt gemaakt…',
    needCredits: `Je hebt ${AI_SHOP_COST} credits nodig voor een boodschappenlijst.`,
    error:       'Kon de lijst niet maken. Probeer het later opnieuw.',
  } : {
    btn:         `🛒 Shopping list (−${AI_SHOP_COST} credits)`,
    btnBusy:     'Generating list…',
    needCredits: `You need ${AI_SHOP_COST} credits for a shopping list.`,
    error:       "Couldn't create the list. Please try again later.",
  };

  const SHOPLIST_KEY_PREFIX = 'be_shoplist_v1_';
  const SHOPLIST_PAGE = isNl ? '/nl/shopping-list/' : '/shopping-list/';

  function makeShoplistId() {
    // Short URL-safe id based on timestamp + random
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  window.BE.wireShoppingList = function wireShoppingList(calcType, getInputs, getResults, titleBuilder) {
    const result = document.querySelector('.calc-result:not([data-no-lock="true"])');
    if (!result) return;

    // Button leeft onder .result-rows en wordt pas zichtbaar als result "ready" is
    const wrap = document.createElement('div');
    wrap.className = 'ai-shop-trigger';
    wrap.innerHTML = `<button type="button" class="btn btn-ghost ai-shop-btn">${AI_STR.btn}</button><p class="ai-shop-msg" style="display:none;"></p>`;
    const rows = result.querySelector('.result-rows') || result;
    rows.parentNode.insertBefore(wrap, rows.nextSibling);

    const btn = wrap.querySelector('.ai-shop-btn');
    const msg = wrap.querySelector('.ai-shop-msg');

    function showMsg(text) {
      msg.style.display = 'block';
      msg.style.color = 'var(--err)';
      msg.textContent = text;
    }

    btn.addEventListener('click', async () => {
      msg.style.display = 'none';
      const results = (typeof getResults === 'function') ? getResults() : {};
      if (!results || !Object.keys(results).length) return;

      if (acct && !acct.loggedIn) { location.href = Auth.loginUrl(); return; }
      if (acct && acct.credits < AI_SHOP_COST) { showMsg(AI_STR.needCredits); return; }

      btn.disabled = true;
      const originalLabel = btn.textContent;
      btn.textContent = AI_STR.btnBusy;

      try {
        const title = (typeof titleBuilder === 'function') ? titleBuilder() : '';
        const r = await fetch(AI_SHOP_API, {
          method: 'POST',
          credentials: 'include',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            calcType,
            title,
            inputs:  (typeof getInputs === 'function') ? getInputs() : {},
            results,
          }),
        });
        const data = await r.json().catch(() => ({}));
        if (typeof data.credits === 'number') Auth.setCredits(data.credits);

        if (r.status === 401) { location.href = Auth.loginUrl(); return; }
        if (r.status === 402) { showMsg(AI_STR.needCredits); return; }

        if (data.ok && Array.isArray(data.items)) {
          // Save list in localStorage onder een nieuwe UUID + open shopping-list pagina
          const id = makeShoplistId();
          const payload = {
            title,
            calcType,
            createdAt: Date.now(),
            items: data.items.map(it => ({...it, checked: false})),
            tips:  data.tips || [],
          };
          try { localStorage.setItem(SHOPLIST_KEY_PREFIX + id, JSON.stringify(payload)); } catch (_) {}
          window.location.href = SHOPLIST_PAGE + '?id=' + encodeURIComponent(id);
        } else {
          // Server heeft teruggeboekt; saldo opnieuw ophalen.
          Auth.refresh();
          showMsg(AI_STR.error);
        }
      } catch (e) {
        Auth.refresh();
        showMsg(AI_STR.error);
      } finally {
        btn.disabled = false;
        btn.textContent = originalLabel;
      }
    });
  };
})();

