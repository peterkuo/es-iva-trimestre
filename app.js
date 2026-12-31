'use strict';

const el = id => document.getElementById(id);
const storageKey = 'es-iva-trimestre.language';
const legacyStateKey = 'es-iva-trimestre.state.v1';
const stateKey = 'es-iva-trimestre.state.v2';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  quarter: '1T',
  sales21: 9000,
  sales10: 0,
  sales4: 0,
  sales0: 0,
  expenseBase: 1200,
  expenseVatMode: '21',
  manualIvaSoportado: 252,
  retaCuota: 900,
  irpfRate: 0,
  useDifficulty5: true,
  priorIvaCredit: 0,
  priorYtdIncome: 0,
  priorYtdExpenses: 0,
  priorYtdRetentions: 0,
  priorM130Paid: 0
});

const MONEY_INPUT_KEYS = Object.freeze({
  sales21: 'sales21',
  sales10: 'sales10',
  sales4: 'sales4',
  sales0: 'sales0',
  expenseBase: 'expenseBase',
  soportadoInput: 'manualIvaSoportado',
  retaCuota: 'retaCuota',
  priorIvaCredit: 'priorIvaCredit',
  priorYtdIncome: 'priorYtdIncome',
  priorYtdExpenses: 'priorYtdExpenses',
  priorYtdRetentions: 'priorYtdRetentions',
  priorM130Paid: 'priorM130Paid'
});

const invalidDrafts = new Map();
let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

// Non-destructive v1 -> v2 load & migration; preserves invalid/future v2 untouched.
function loadState() {
  try {
    const rawV2 = localStorage.getItem(stateKey);
    if (rawV2 !== null) {
      const parsedV2 = JSON.parse(rawV2);
      if (isValidStateV2(parsedV2)) {
        return normalizeConfig(parsedV2);
      }
      // Corrupt or future schema v2: fall back safely in memory without overwriting storage.
      return normalizeConfig(DEFAULT_STATE);
    }
    const rawV1 = localStorage.getItem(legacyStateKey);
    if (!rawV1) return normalizeConfig(DEFAULT_STATE);
    const parsedV1 = JSON.parse(rawV1);
    if (!parsedV1 || typeof parsedV1 !== 'object') return normalizeConfig(DEFAULT_STATE);
    const migrated = transformV1ToV2(parsedV1);
    if (isValidStateV2(migrated)) {
      const payload = JSON.stringify(migrated);
      localStorage.setItem(stateKey, payload);
      return normalizeConfig(migrated);
    }
    return normalizeConfig(DEFAULT_STATE);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

// Save v2 atomically and keep v1 lossless mirror updated so rollback never loses edits.
function saveState() {
  if (invalidDrafts.size > 0) return;
  try {
    const v2 = transformV1ToV2(state);
    if (!isValidStateV2(v2)) return;
    localStorage.setItem(stateKey, JSON.stringify(v2));
    const projected = projectV2ToV1(v2);
    if (projected.lossless && projected.v1State) {
      localStorage.setItem(legacyStateKey, JSON.stringify(projected.v1State));
    }
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount) {
  const sign = amount < -0.005 ? '−' : '';
  const abs = Math.abs(amount);
  return sign + '€' + abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatFieldError(key, reason, code) {
  const lim = FIELD_LIMITS[key];
  const t = messages[code];
  const maxStr = lim ? lim.max.toLocaleString('en-US') : '10,000,000';
  if (reason === 'excess-precision') return t.errDecimals;
  return t.errRange.replace('{max}', maxStr);
}

function syncReviewBanner(code) {
  const banner = el('reviewBanner');
  if (!banner) return;
  const notice = typeof checkReviewDue === 'function' ? checkReviewDue(new Date()) : { due: false };
  const isDue = Boolean(notice && notice.due);
  banner.hidden = !isDue;
  if (isDue) {
    banner.textContent = messages[code].reviewOverdue.replace('{date}', LAW_META.reviewDue);
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'es-iva-trimestre', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  syncReviewBanner(code);
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function renderSplitBar(res, retracted = false) {
  const svg = el('splitSvg');
  if (!svg) return;
  const W = 600;
  const H = 28;
  if (retracted || !res || !res.shares.hasData) {
    svg.replaceChildren(svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: '#ebe8dd' }));
    return;
  }
  const segments = [
    { pct: res.shares.netPct, color: '#2f5746' },
    { pct: res.shares.expPct, color: '#8c8778' },
    { pct: res.shares.ivaPct, color: '#9a5b13' },
    { pct: res.shares.irpfPct, color: '#a63429' }
  ];
  const nodes = [];
  let x = 0;
  for (const seg of segments) {
    const w = (seg.pct / 100) * W;
    if (w > 0.2) {
      nodes.push(svgEl('rect', { x: x.toFixed(2), y: 0, width: w.toFixed(2), height: H, fill: seg.color }));
      x += w;
    }
  }
  svg.replaceChildren(...nodes);
}

function syncDraftErrors(code) {
  for (const [id, key] of Object.entries(MONEY_INPUT_KEYS)) {
    const input = el(id);
    if (!input) continue;
    const errId = id + 'DraftError';
    const existing = el(errId);
    if (!invalidDrafts.has(id)) {
      if (existing) existing.remove();
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-errormessage');
      continue;
    }
    const info = invalidDrafts.get(id);
    const msg = formatFieldError(key, info.reason, code);
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-errormessage', errId);
    if (existing) {
      existing.textContent = msg;
      continue;
    }
    const note = document.createElement('small');
    note.id = errId;
    note.className = 'draft-error';
    note.setAttribute('role', 'alert');
    note.textContent = msg;
    const anchor = input.closest('.stepper') || input;
    anchor.insertAdjacentElement('afterend', note);
  }
}

function renderRetractedOutputs(t) {
  const pill = el('statusPill');
  pill.dataset.status = 'warn';
  pill.textContent = t.invalidInputStatus;
  el('totalReserve').textContent = '—';
  el('reserveBreakdown').textContent = '';
  el('netAfterTax').textContent = '—';
  el('salesTotalNote').textContent = '—';
  el('m303Status').dataset.tone = 'warn';
  el('m303Status').textContent = t.invalidInputStatus;
  el('m303Total').textContent = '—';
  el('m303Rep').textContent = '—';
  el('m303Sop').textContent = '—';
  el('m303PriorRow').hidden = true;
  el('m303CarryNote').hidden = true;
  el('m130Status').dataset.tone = 'warn';
  el('m130Status').textContent = t.invalidInputStatus;
  el('m130Total').textContent = '—';
  el('m130NetYield').textContent = '—';
  el('m130Gross20').textContent = '—';
  el('m130RetRow').hidden = true;
  el('m130PriorRow').hidden = true;
  el('pctNet').textContent = '—';
  el('pctExp').textContent = '—';
  el('pctIva').textContent = '—';
  el('pctIrpf').textContent = '—';
  el('effectiveRate').textContent = '';
  renderSplitBar(null, true);
  el('copySummary').disabled = true;
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = computeQuarterlyTaxes(state);
  state = res.config;

  // Active button states
  for (const btn of document.querySelectorAll('[data-quarter]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.quarter === state.quarter));
  }
  for (const btn of document.querySelectorAll('[data-vat-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.vatMode === state.expenseVatMode));
  }
  for (const btn of document.querySelectorAll('[data-irpf]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.irpf) === state.irpfRate));
  }
  for (const btn of document.querySelectorAll('[data-diff5]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.diff5 === '1') === state.useDifficulty5));
  }

  el('deadlineNote').textContent = t.deadlineText
    .replace('{window}', code === 'es' ? res.deadline.windowEs : res.deadline.windowEn)
    .replace('{months}', code === 'es' ? res.deadline.monthsEs : res.deadline.months);

  // Sync numeric inputs without disrupting focused typing or invalid draft edits
  const inputMap = {
    sales21: state.sales21,
    sales10: state.sales10,
    sales4: state.sales4,
    sales0: state.sales0,
    expenseBase: state.expenseBase,
    soportadoInput: res.ivaSoportado,
    retaCuota: state.retaCuota,
    priorIvaCredit: state.priorIvaCredit,
    priorYtdIncome: state.priorYtdIncome,
    priorYtdExpenses: state.priorYtdExpenses,
    priorYtdRetentions: state.priorYtdRetentions,
    priorM130Paid: state.priorM130Paid
  };
  for (const [id, val] of Object.entries(inputMap)) {
    const node = el(id);
    if (node && document.activeElement !== node && !invalidDrafts.has(id)) {
      node.value = String(val);
    }
  }

  syncDraftErrors(code);
  if (invalidDrafts.size > 0) {
    renderRetractedOutputs(t);
    return;
  }

  el('copySummary').disabled = false;

  // Hero card
  const pill = el('statusPill');
  pill.dataset.status = res.totalReserveDue > 0 ? 'pay' : 'clear';
  pill.textContent = res.totalReserveDue > 0 ? t.statusPay : t.statusClear;

  el('totalReserve').textContent = formatEur(res.totalReserveDue);
  el('reserveBreakdown').textContent = t.reserveSplit
    .replace('{iva}', formatEur(res.m303Due))
    .replace('{irpf}', formatEur(res.m130Due));

  el('netAfterTax').textContent = formatEur(res.quarterNetCash);
  el('salesTotalNote').textContent = formatEur(res.salesTotalBase);

  // Modelo 303 card
  const m303Pill = el('m303Status');
  if (res.m303Status === 'pay') {
    m303Pill.dataset.tone = 'warn';
    m303Pill.textContent = t.m303Pay;
    el('m303Total').textContent = formatEur(res.m303Due);
  } else if (res.m303Status === 'compensate') {
    m303Pill.dataset.tone = 'ok';
    m303Pill.textContent = t.m303Comp;
    el('m303Total').textContent = formatEur(-res.m303CarryForward);
  } else {
    m303Pill.dataset.tone = 'ok';
    m303Pill.textContent = t.m303Zero;
    el('m303Total').textContent = formatEur(0);
  }
  el('m303Rep').textContent = '+' + formatEur(res.ivaRepercutido);
  el('m303Sop').textContent = '−' + formatEur(res.ivaSoportado);
  el('m303PriorRow').hidden = state.priorIvaCredit <= 0;
  el('m303PriorVal').textContent = '−' + formatEur(state.priorIvaCredit);
  const carryNote = el('m303CarryNote');
  carryNote.hidden = res.m303CarryForward <= 0;
  if (res.m303CarryForward > 0) {
    carryNote.textContent = t.m303CarryNote.replace('{amt}', formatEur(res.m303CarryForward));
  }

  // Modelo 130 card
  const m130Pill = el('m130Status');
  if (res.m130Status === 'pay') {
    m130Pill.dataset.tone = 'danger';
    m130Pill.textContent = t.m130Pay;
  } else if (res.m130Status === 'loss') {
    m130Pill.dataset.tone = 'ok';
    m130Pill.textContent = t.m130Loss;
  } else {
    m130Pill.dataset.tone = 'ok';
    m130Pill.textContent = t.m130Covered;
  }
  el('m130Total').textContent = formatEur(res.m130Due);
  el('m130NetYield').textContent = formatEur(res.netYieldYtd);
  el('m130Gross20').textContent = formatEur(res.irpf20Gross);
  el('m130RetRow').hidden = res.totalRetentionsYtd <= 0;
  el('m130RetVal').textContent = '−' + formatEur(res.totalRetentionsYtd);
  el('m130PriorRow').hidden = state.priorM130Paid <= 0;
  el('m130PriorVal').textContent = '−' + formatEur(state.priorM130Paid);

  // Allocation bar & legend
  el('pctNet').textContent = res.shares.netPct.toFixed(0) + '%';
  el('pctExp').textContent = res.shares.expPct.toFixed(0) + '%';
  el('pctIva').textContent = res.shares.ivaPct.toFixed(0) + '%';
  el('pctIrpf').textContent = res.shares.irpfPct.toFixed(0) + '%';
  el('effectiveRate').textContent = res.salesTotalBase > 0
    ? `${res.effectiveRatePct.toFixed(1)}% (AEAT + RETA)`
    : '';
  renderSplitBar(res, false);
}

function setField(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

function wireMoneyInput(id, key, onValid) {
  const input = el(id);
  if (!input) return;
  input.oninput = () => {
    const raw = input.value;
    const parsed = parseStrictMoneyDraft(key, raw);
    if (parsed.status === 'ok') {
      invalidDrafts.delete(id);
      if (typeof onValid === 'function') onValid(parsed.value);
      else setField({ [key]: parsed.value });
    } else {
      invalidDrafts.set(id, { raw, reason: parsed.reason || parsed.status });
      render();
    }
  };
  input.onblur = () => {
    if (invalidDrafts.has(id)) return;
    if (id === 'soportadoInput') {
      const res = computeQuarterlyTaxes(state);
      input.value = String(res.ivaSoportado);
    } else {
      input.value = String(state[key]);
    }
  };
}

for (const btn of document.querySelectorAll('[data-quarter]')) {
  btn.onclick = () => setField({ quarter: btn.dataset.quarter });
}
for (const btn of document.querySelectorAll('[data-vat-mode]')) {
  btn.onclick = () => {
    if (btn.dataset.vatMode !== 'manual') invalidDrafts.delete('soportadoInput');
    setField({ expenseVatMode: btn.dataset.vatMode });
  };
}
for (const btn of document.querySelectorAll('[data-irpf]')) {
  btn.onclick = () => setField({ irpfRate: Number(btn.dataset.irpf) });
}
for (const btn of document.querySelectorAll('[data-diff5]')) {
  btn.onclick = () => setField({ useDifficulty5: btn.dataset.diff5 === '1' });
}

el('sales21Down').onclick = () => { invalidDrafts.delete('sales21'); setField({ sales21: Math.max(0, state.sales21 - 500) }); };
el('sales21Up').onclick = () => { invalidDrafts.delete('sales21'); setField({ sales21: state.sales21 + 500 }); };
el('expenseDown').onclick = () => { invalidDrafts.delete('expenseBase'); setField({ expenseBase: Math.max(0, state.expenseBase - 100) }); };
el('expenseUp').onclick = () => { invalidDrafts.delete('expenseBase'); setField({ expenseBase: state.expenseBase + 100 }); };
el('retaDown').onclick = () => { invalidDrafts.delete('retaCuota'); setField({ retaCuota: Math.max(0, state.retaCuota - 50) }); };
el('retaUp').onclick = () => { invalidDrafts.delete('retaCuota'); setField({ retaCuota: state.retaCuota + 50 }); };

wireMoneyInput('sales21', 'sales21');
wireMoneyInput('sales10', 'sales10');
wireMoneyInput('sales4', 'sales4');
wireMoneyInput('sales0', 'sales0');
wireMoneyInput('expenseBase', 'expenseBase');
wireMoneyInput('retaCuota', 'retaCuota');
wireMoneyInput('priorIvaCredit', 'priorIvaCredit');
wireMoneyInput('priorYtdIncome', 'priorYtdIncome');
wireMoneyInput('priorYtdExpenses', 'priorYtdExpenses');
wireMoneyInput('priorYtdRetentions', 'priorYtdRetentions');
wireMoneyInput('priorM130Paid', 'priorM130Paid');
wireMoneyInput('soportadoInput', 'manualIvaSoportado', val => {
  setField({ expenseVatMode: 'manual', manualIvaSoportado: val });
});

el('copySummary').onclick = async () => {
  if (invalidDrafts.size > 0) return;
  const code = currentLang();
  const t = messages[code];
  const res = computeQuarterlyTaxes(state);
  const windowStr = code === 'es' ? res.deadline.windowEs : res.deadline.windowEn;
  const text = t.summaryTemplate
    .replace('{q}', state.quarter)
    .replace('{window}', windowStr)
    .replace('{sales}', formatEur(res.salesTotalBase))
    .replace('{exp}', formatEur(res.quarterExpensesTotal))
    .replace('{m303}', res.m303CarryForward > 0 ? formatEur(-res.m303CarryForward) + ' (' + t.m303Comp + ')' : formatEur(res.m303Due))
    .replace('{m130}', formatEur(res.m130Due))
    .replace('{total}', formatEur(res.totalReserveDue))
    .replace('{net}', formatEur(res.quarterNetCash));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  invalidDrafts.clear();
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  invalidDrafts.clear();
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
