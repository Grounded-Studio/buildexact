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
//   - Sinds 2026-12-03 zijn alle calculators op de site gratis en onbeperkt,
//     zonder inloggen; het resultaat rekent live mee terwijl je typt.
//   - Credits zijn er alleen nog voor extra's (AI-boodschappenlijst):
//     inloggen (e-mailcode) geeft eenmalig 5 gratis credits, daarna 50 voor €2,99.
//   Vereist window.BEAuth uit main.js (dat vóór dit bestand laadt).
// =====================================================================
(function () {
  const PACK = { size: 50, price: '€ 2,99', firstBonus: 10 };
  const FREE = 5;
  const ANON_FREE = 3;
  const ANON_KEY = 'be_anon_uses_v1';
  const Auth = window.BEAuth;

  const isNl = (document.documentElement.lang || '').toLowerCase().startsWith('nl');
  const CREDITS_URL = isNl ? '/nl/credits/' : '/credits/';
  const STR = isNl ? {
    chipBalance: (n) => `${n} credit${n === 1 ? '' : 's'} over`,
    chipZero:    'Geen credits meer — koop een pakket',
    chipLogin:   `Log in voor ${FREE} gratis credits`,
    chipAnon:    (n) => `Nog ${n} keer gratis, zonder inloggen`,
    calcBtnFree: 'Bereken (gratis)',
    chipLoading: 'Saldo ophalen…',
    calcBtn:     'Bereken (−1 credit)',
    calcBtnBuy:  `Koop ${PACK.size} credits — ${PACK.price}`,
    calcBtnLogin: `Log in — ${FREE} gratis credits`,
    calcBusy:    'Bezig…',
    netError:    'Geen verbinding met de server. Probeer het opnieuw.',
    stale:       'Invoer gewijzigd — klik Bereken opnieuw',
    heroPlaceholder: 'Klik Bereken',
    placeholderMsg: 'Vul in en klik Bereken om je resultaat te zien',
    lockTitle:   'Je credits zijn op',
    lockBody:    `Koop een pakket van ${PACK.size} credits voor ${PACK.price} om door te rekenen op de website. Eenmalig, geen abonnement. Bij je eerste aankoop krijg je er ${PACK.firstBonus} extra.`,
    lockBuy:     `Koop ${PACK.size} credits — ${PACK.price}`,
    installFoot: 'Bewaar, combineer met de andere 24 calculators en maak er een offerte-PDF van in de app. PRO: €5,99 eenmalig, geen abonnement.',
  } : {
    chipBalance: (n) => `${n} credit${n === 1 ? '' : 's'} left`,
    chipZero:    'Out of credits — buy a pack',
    chipLogin:   `Log in for ${FREE} free credits`,
    chipAnon:    (n) => `${n} free ${n === 1 ? 'try' : 'tries'} left, no login`,
    calcBtnFree: 'Calculate (free)',
    chipLoading: 'Loading balance…',
    calcBtn:     'Calculate (−1 credit)',
    calcBtnBuy:  `Buy ${PACK.size} credits — ${PACK.price}`,
    calcBtnLogin: `Log in — ${FREE} free credits`,
    calcBusy:    'Working…',
    netError:    "Couldn't reach the server. Please try again.",
    stale:       'Inputs changed — click Calculate again',
    heroPlaceholder: 'Click Calculate',
    placeholderMsg: 'Fill in and click Calculate to see your result',
    lockTitle:   'Out of credits',
    lockBody:    `Buy a pack of ${PACK.size} credits for ${PACK.price} to keep calculating on the website. One-off, no subscription. Your first purchase comes with ${PACK.firstBonus} extra.`,
    lockBuy:     `Buy ${PACK.size} credits — ${PACK.price}`,
    installFoot: 'Save it, combine it with the other 24 calculators and turn it into a quote PDF in the app. PRO: €5.99 one-time, no subscription.',
  };

  // null = nog onbekend, anders { loggedIn, credits }
  let acct = null;

  function setAcct(me) {
    acct = (me && me.loggedIn) ? { loggedIn: true, credits: me.credits | 0 } : { loggedIn: false, credits: 0 };
    updateAllChips();
  }

  document.addEventListener('be:credits', (e) => {
    acct = { loggedIn: true, credits: e.detail.credits | 0 };
    updateAllChips();
  });

  // Saldo voor pagina's buiten de calculators (credits-pagina's).
  window.BE.credits = {
    balance() { return acct && acct.loggedIn ? acct.credits : 0; },
    loggedIn() { return !!(acct && acct.loggedIn); },
  };

  function calcName() {
    return location.pathname.split('/').filter(Boolean).pop() || '';
  }

  // Free tries before login, counted per calculator in this browser. Without
  // storage (private mode) a visitor simply keeps calculating for free.
  function anonUses() {
    try { return JSON.parse(localStorage.getItem(ANON_KEY) || '{}') || {}; } catch (_) { return null; }
  }
  function anonLeft() {
    const u = anonUses();
    return u ? Math.max(0, ANON_FREE - (u[calcName()] | 0)) : ANON_FREE;
  }
  function useAnon() {
    const u = anonUses();
    if (!u) return;
    u[calcName()] = (u[calcName()] | 0) + 1;
    try { localStorage.setItem(ANON_KEY, JSON.stringify(u)); } catch (_) {}
  }
  const anonMode = () => !!(acct && !acct.loggedIn && anonLeft() > 0);

  // Calculators on the website are free and unlimited (since 2026-12-03):
  // the result updates while you type, a bar at the bottom of the screen
  // shows it on a phone, and under the result a card points to the app.
  // Credits are only used for extras such as the AI shopping list.
  function updateAllChips() {
    const btn = document.getElementById('calcBtn');
    if (btn) btn.hidden = true;
  }

  function setHint(text, isError) {
    const result = document.querySelector('.calc-result:not([data-no-lock="true"])');
    if (!result) return;
    let hint = result.querySelector('.calc-stale-hint');
    if (text) {
      if (!hint) {
        hint = document.createElement('div');
        hint.className = 'calc-stale-hint';
        const rows = result.querySelector('.result-rows') || result.querySelector('.result-hero');
        if (rows) rows.parentNode.insertBefore(hint, rows); else result.appendChild(hint);
      }
      hint.textContent = '⚠️ ' + text;
      hint.classList.toggle('calc-error', !!isError);
    } else if (hint) {
      hint.remove();
    }
  }

  const PLAY = 'https://play.google.com/store/apps/details?id=com.metenweten.bouw';
  const APP_STR = isNl ? {
    title: 'Bewaar dit in een project en maak er een offerte van',
    body: 'Met de gratis BuildExact-app: projecten, materiaallijst, offertes en facturen als PDF. Werkt offline.',
    btn: 'Gratis app in de Play Store',
    details: 'Details',
    embedTitle: 'Zet deze calculator op je eigen website',
    embedBody: 'Gratis voor je klanten of lezers. Kopieer de code en plak hem in je pagina:',
    embedCopy: 'Kopieer code',
    embedCopied: 'Gekopieerd',
    by: 'door BuildExact',
  } : {
    title: 'Save this in a project and turn it into a quote',
    body: 'With the free BuildExact app: projects, material lists, quotes and invoices as PDF. Works offline.',
    btn: 'Get the free app on Google Play',
    details: 'Details',
    embedTitle: 'Put this calculator on your own website',
    embedBody: 'Free for your customers or readers. Copy the code and paste it into your page:',
    embedCopy: 'Copy code',
    embedCopied: 'Copied',
    by: 'by BuildExact',
  };

  function playLink(medium) {
    const ref = 'utm_source=buildexact.app&utm_medium=' + medium + '&utm_campaign=' + (calcName() || 'calculators');
    return PLAY + '&referrer=' + encodeURIComponent(ref);
  }

  function addAppCard(resultCard) {
    if (!resultCard || resultCard.querySelector('.calc-app-card')) return;
    const card = document.createElement('div');
    card.className = 'calc-app-card';
    card.innerHTML =
      `<p class="cac-title">${APP_STR.title}</p>` +
      `<p class="cac-body">${APP_STR.body}</p>` +
      `<a class="btn btn-primary btn-sm" href="${playLink(isEmbed() ? 'embed' : 'calc')}" target="_blank" rel="noopener">${APP_STR.btn}</a>`;
    resultCard.appendChild(card);
  }

  function isEmbed() { return document.documentElement.classList.contains('embed'); }

  // Bar at the bottom of a phone screen with the live result, as in the app.
  function addResultBar(resultCard) {
    if (!resultCard || document.querySelector('.calc-live-bar')) return null;
    const bar = document.createElement('button');
    bar.type = 'button';
    bar.className = 'calc-live-bar';
    bar.innerHTML = '<span class="lb-k"></span><span class="lb-v"></span><span class="lb-d">' + APP_STR.details + ' ▾</span>';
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

  // "Embed this calculator": an iframe snippet that links back to this page.
  function addEmbedBox() {
    if (isEmbed() || document.querySelector('.calc-embed')) return;
    const guide = document.querySelector('.calc-guide .calc-guide-inner') || document.querySelector('.calc-guide');
    if (!guide) return;
    const h1 = document.querySelector('h1');
    const name = h1 ? h1.textContent.split(':')[0].trim() : 'Calculator';
    const url = 'https://buildexact.app' + location.pathname;
    const code = `<iframe src="${url}?embed=1" title="${name}" width="100%" height="980" style="border:0;max-width:760px" loading="lazy"></iframe>\n` +
      `<p style="font-size:13px"><a href="${url}">${name}</a> ${APP_STR.by}</p>`;
    const box = document.createElement('div');
    box.className = 'calc-embed';
    box.innerHTML = `<h2>${APP_STR.embedTitle}</h2><p>${APP_STR.embedBody}</p>` +
      `<textarea readonly rows="4" spellcheck="false"></textarea>` +
      `<button type="button" class="btn btn-ghost btn-sm">${APP_STR.embedCopy}</button>`;
    box.querySelector('textarea').value = code;
    const b = box.querySelector('button');
    b.addEventListener('click', async () => {
      const ta = box.querySelector('textarea');
      try { await navigator.clipboard.writeText(ta.value); } catch (_) { ta.select(); try { document.execCommand('copy'); } catch (__) {} }
      b.textContent = APP_STR.embedCopied;
      setTimeout(() => { b.textContent = APP_STR.embedCopy; }, 2000);
    });
    guide.appendChild(box);
  }

  let liveRun = () => {};

  // Public helper: wire a calculator. The result is computed right away and
  // again on every change (typing, chips, toggles, added rows).
  window.BE.wireCalc = function wireCalc(recalcFn, staleIds) {
    const btn = document.getElementById('calcBtn');
    const resultCard = document.querySelector('.calc-result:not([data-no-lock="true"])');
    const form = (btn && btn.closest('form')) || document.querySelector('form.calc-form');
    const ui = addResultBar(resultCard);
    let timer = null;
    function run() {
      try { recalcFn(); setHint(null); } catch (e) { console.error(e); }
      if (resultCard) resultCard.setAttribute('data-ready', 'true');
      fillBar(ui, resultCard);
    }
    function schedule() { clearTimeout(timer); timer = setTimeout(run, 80); }
    liveRun = schedule;
    if (btn) btn.hidden = true;
    if (form) {
      form.addEventListener('input', schedule);
      form.addEventListener('change', schedule);
      form.addEventListener('click', (e) => { if (e.target.closest('.chip, button, .toggle-row, label')) schedule(); });
      form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
    }
    (staleIds || []).forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', schedule);
    });
    addAppCard(resultCard);
    addEmbedBox();
    setTimeout(run, 0);   // after the page set its (imperial) defaults
  };

  // Older calcs call these after a change: now they simply recompute.
  window.BE.markStaleOn = function markStaleOn(selector) {
    document.querySelectorAll(selector).forEach(el => {
      el.addEventListener('change', () => liveRun());
      el.addEventListener('click', () => liveRun());
    });
  };
  window.BE.markStale = function markStale() { liveRun(); };

  // Free calcs (data-no-lock) compute live by themselves: give them the app card
  // and the embed box too.
  document.addEventListener('DOMContentLoaded', () => {
    updateAllChips();
    const free = document.querySelector('.calc-result[data-no-lock="true"]');
    if (free && !document.getElementById('calcBtn')) { addAppCard(free); addEmbedBox(); }
  });

  if (Auth) Auth.me().then(setAcct);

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

