'use strict';

// Spanish Freelancer (Autónomo) Quarterly Modelo 303 (IVA) + Modelo 130 (IRPF) Engine
// Powered deterministically by self-contained calculator-kit (BigInt minor-unit DAG + LAW_META).
// Official sources:
// - IVA (Ley 37/1992 / AEAT Modelo 303): General 21%, Reducido 10%, Superreducido 4%, Exento/ROI 0%
// - Modelo 130 (LIRPF / RIRPF Art. 109-110): pre-RDL 43/2026 baseline (20% advance, 5% cap €2,000/yr)

const _calcKit = typeof CalculatorKit !== 'undefined'
  ? CalculatorKit
  : (typeof require === 'function' ? require('./calc-kit.js') : null);
const _calcDesc = typeof CalculatorDescriptor !== 'undefined'
  ? CalculatorDescriptor
  : (typeof require === 'function' ? require('./calc-descriptor.js') : null);

if (!_calcKit || !_calcDesc) {
  throw new Error('Missing calculator-kit runtime or descriptor for es-iva-trimestre');
}

const _engine = _calcKit.createCalculatorEngine(_calcDesc);

const LAW_META = Object.freeze({
  region: _calcDesc.LAW_META.region,
  jurisdiction: _calcDesc.LAW_META.jurisdiction,
  taxYear: _calcDesc.LAW_META.taxYear,
  effectiveFrom: _calcDesc.LAW_META.effectiveFrom,
  effectiveTo: _calcDesc.LAW_META.effectiveTo,
  reviewDue: _calcDesc.LAW_META.reviewDue,
  authority: _calcDesc.LAW_META.authority,
  officialUrl: _calcDesc.LAW_META.officialUrl,
  checkedAt: _calcDesc.LAW_META.checkedAt,
  timeZone: _calcDesc.LAW_META.timeZone,
  sources: Object.freeze([..._calcDesc.LAW_META.sources]),
  exclusions: Object.freeze([..._calcDesc.LAW_META.exclusions]),
  assumptions: Object.freeze([..._calcDesc.LAW_META.assumptions])
});

const QUARTER_DEADLINES = Object.freeze({
  '1T': { months: 'Jan–Mar', monthsEs: 'ene–mar', windowEn: '1–20 Apr', windowEs: '1–20 abr' },
  '2T': { months: 'Apr–Jun', monthsEs: 'abr–jun', windowEn: '1–20 Jul', windowEs: '1–20 jul' },
  '3T': { months: 'Jul–Sep', monthsEs: 'jul–sep', windowEn: '1–20 Oct', windowEs: '1–20 oct' },
  '4T': { months: 'Oct–Dec', monthsEs: 'oct–dic', windowEn: '1–30 Jan', windowEs: '1–30 ene' }
});

const FIELD_LIMITS = Object.freeze({
  sales21: { min: 0, max: 10_000_000, maxMinor: '1000000000' },
  sales10: { min: 0, max: 10_000_000, maxMinor: '1000000000' },
  sales4: { min: 0, max: 10_000_000, maxMinor: '1000000000' },
  sales0: { min: 0, max: 10_000_000, maxMinor: '1000000000' },
  expenseBase: { min: 0, max: 10_000_000, maxMinor: '1000000000' },
  manualIvaSoportado: { min: 0, max: 2_500_000, maxMinor: '250000000' },
  retaCuota: { min: 0, max: 50_000, maxMinor: '5000000' },
  priorIvaCredit: { min: 0, max: 1_000_000, maxMinor: '100000000' },
  priorYtdIncome: { min: 0, max: 30_000_000, maxMinor: '3000000000' },
  priorYtdExpenses: { min: 0, max: 30_000_000, maxMinor: '3000000000' },
  priorYtdRetentions: { min: 0, max: 10_000_000, maxMinor: '1000000000' },
  priorM130Paid: { min: 0, max: 10_000_000, maxMinor: '1000000000' }
});

const DIFFICULTY_RATE = 0.05;
const DIFFICULTY_ANNUAL_CAP = 2000;
const M130_RATE = 0.20;

const VALID_QUARTERS = ['1T', '2T', '3T', '4T'];
const VALID_VAT_MODES = ['21', '10', '4', 'manual'];
const VALID_IRPF_RATES = [0, 7, 15];

function round2(n) {
  if (!Number.isFinite(n)) return 0;
  const neg = n < 0;
  const abs = Math.abs(n);
  const fixedStr = abs.toFixed(12);
  const [intPart, fracPart = ''] = fixedStr.split('.');
  const fracPadded = fracPart.padEnd(4, '0');
  const cents = BigInt(intPart) * 100n + BigInt(fracPadded.slice(0, 2));
  const remStr = fracPadded.slice(2);
  const scale = 10n ** BigInt(remStr.length);
  const rem = BigInt(remStr || '0');
  const rounded = rem * 2n >= scale ? cents + 1n : cents;
  const signed = neg ? -rounded : rounded;
  return Number(signed) / 100;
}

function minorToEur(bigVal) {
  return _calcKit.toSafeIntegerOrThrow(bigVal) / 100;
}

function clampMoney(value, fallback, min = 0, max = 10_000_000) {
  if (value === null || value === undefined || value === '') return fallback;
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return round2(Math.min(max, Math.max(min, num)));
}

function normalizeConfig(raw = {}) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const quarter = Object.hasOwn(QUARTER_DEADLINES, obj.quarter) ? obj.quarter : '1T';
  const sales21 = clampMoney(obj.sales21, 9000, 0, FIELD_LIMITS.sales21.max);
  const sales10 = clampMoney(obj.sales10, 0, 0, FIELD_LIMITS.sales10.max);
  const sales4 = clampMoney(obj.sales4, 0, 0, FIELD_LIMITS.sales4.max);
  const sales0 = clampMoney(obj.sales0, 0, 0, FIELD_LIMITS.sales0.max);
  const expenseBase = clampMoney(obj.expenseBase, 1200, 0, FIELD_LIMITS.expenseBase.max);
  const expenseVatMode = VALID_VAT_MODES.includes(String(obj.expenseVatMode))
    ? String(obj.expenseVatMode)
    : '21';
  const defaultManualSop = minorToEur(_calcKit.divRoundBigInt(BigInt(Math.round(expenseBase * 100)) * 21n, 100n, 'HALF_UP'));
  const manualIvaSoportado = clampMoney(obj.manualIvaSoportado, defaultManualSop, 0, FIELD_LIMITS.manualIvaSoportado.max);
  const retaCuota = clampMoney(obj.retaCuota, 900, 0, FIELD_LIMITS.retaCuota.max);
  const irpfRate = VALID_IRPF_RATES.includes(Number(obj.irpfRate)) ? Number(obj.irpfRate) : 0;
  const useDifficulty5 = obj.useDifficulty5 === undefined ? true : Boolean(obj.useDifficulty5);
  const priorIvaCredit = clampMoney(obj.priorIvaCredit, 0, 0, FIELD_LIMITS.priorIvaCredit.max);
  const priorYtdIncome = clampMoney(obj.priorYtdIncome, 0, 0, FIELD_LIMITS.priorYtdIncome.max);
  const priorYtdExpenses = clampMoney(obj.priorYtdExpenses, 0, 0, FIELD_LIMITS.priorYtdExpenses.max);
  const priorYtdRetentions = clampMoney(obj.priorYtdRetentions, 0, 0, FIELD_LIMITS.priorYtdRetentions.max);
  const priorM130Paid = clampMoney(obj.priorM130Paid, 0, 0, FIELD_LIMITS.priorM130Paid.max);

  return {
    quarter,
    sales21,
    sales10,
    sales4,
    sales0,
    expenseBase,
    expenseVatMode,
    manualIvaSoportado,
    retaCuota,
    irpfRate,
    useDifficulty5,
    priorIvaCredit,
    priorYtdIncome,
    priorYtdExpenses,
    priorYtdRetentions,
    priorM130Paid
  };
}

function toEngineMoneyString(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val ?? '');
  return round2(num).toFixed(2);
}

function toEngineInputs(config) {
  return {
    quarter: config.quarter,
    sales21: toEngineMoneyString(config.sales21),
    sales10: toEngineMoneyString(config.sales10),
    sales4: toEngineMoneyString(config.sales4),
    sales0: toEngineMoneyString(config.sales0),
    expenseBase: toEngineMoneyString(config.expenseBase),
    expenseVatMode: String(config.expenseVatMode),
    manualIvaSoportado: toEngineMoneyString(config.manualIvaSoportado),
    retaCuota: toEngineMoneyString(config.retaCuota),
    irpfRate: String(config.irpfRate),
    useDifficulty5: Boolean(config.useDifficulty5),
    priorIvaCredit: toEngineMoneyString(config.priorIvaCredit),
    priorYtdIncome: toEngineMoneyString(config.priorYtdIncome),
    priorYtdExpenses: toEngineMoneyString(config.priorYtdExpenses),
    priorYtdRetentions: toEngineMoneyString(config.priorYtdRetentions),
    priorM130Paid: toEngineMoneyString(config.priorM130Paid)
  };
}

function parseStrictMoneyDraft(key, rawStr) {
  const lim = FIELD_LIMITS[key];
  if (!lim) return { status: 'invalid', value: null, reason: 'unknown-field' };
  const parsed = _calcKit.parseStrictInputNumber(String(rawStr ?? ''), {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: true,
    allowSpaceGrouping: false,
    signed: false,
    min: 0n,
    max: BigInt(lim.maxMinor)
  });
  if (parsed.status !== 'ok') return parsed;
  return { status: 'ok', value: minorToEur(parsed.value), minor: parsed.value };
}

function evaluateStrict(rawInputs = {}, options = {}) {
  return _engine.evaluate(rawInputs, options);
}

function checkReviewDue(now = new Date()) {
  return _calcKit.checkLawReviewDue(LAW_META, now);
}

function computeQuarterlyTaxes(rawConfig = {}, options = {}) {
  const config = normalizeConfig(rawConfig);
  const evalRes = _engine.evaluate(toEngineInputs(config), options);
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    throw new Error('Calculator engine failed on normalized config: ' + (evalRes.reason || evalRes.status));
  }
  const o = evalRes.snapshot.outputs;
  return {
    config,
    deadline: QUARTER_DEADLINES[config.quarter],
    ruleSetId: evalRes.ruleSetId,
    evaluationDate: evalRes.evaluationDate,
    reviewNotice: evalRes.reviewNotice,
    salesTotalBase: minorToEur(o.salesTotalBase),
    ivaRep21: minorToEur(o.ivaRep21),
    ivaRep10: minorToEur(o.ivaRep10),
    ivaRep4: minorToEur(o.ivaRep4),
    ivaRepercutido: minorToEur(o.ivaRepercutido),
    ivaSoportado: minorToEur(o.ivaSoportado),
    m303NetRaw: minorToEur(o.m303NetRaw),
    m303Due: minorToEur(o.m303Due),
    m303CarryForward: minorToEur(o.m303CarryForward),
    m303Status: o.m303Status,
    m303LawStatus: o.m303LawStatus,
    ytdIncome: minorToEur(o.ytdIncome),
    ytdDirectExpenses: minorToEur(o.ytdDirectExpenses),
    preliminaryYield: minorToEur(o.preliminaryYield),
    difficultyAllowance: minorToEur(o.difficultyAllowance),
    netYieldYtd: minorToEur(o.netYieldYtd),
    irpf20Gross: minorToEur(o.irpf20Gross),
    currentRetentions: minorToEur(o.currentRetentions),
    totalRetentionsYtd: minorToEur(o.totalRetentionsYtd),
    m130Raw: minorToEur(o.m130Raw),
    m130Due: minorToEur(o.m130Due),
    m130Status: o.m130Status,
    totalReserveDue: minorToEur(o.totalReserveDue),
    quarterExpensesTotal: minorToEur(o.quarterExpensesTotal),
    quarterNetCash: minorToEur(o.quarterNetCash),
    grossBilled: minorToEur(o.grossBilled),
    irpfTotalQuarter: minorToEur(o.irpfTotalQuarter),
    effectiveRatePct: minorToEur(o.effectiveRateBps),
    shares: {
      netPct: minorToEur(o.netPctBps),
      expPct: minorToEur(o.expPctBps),
      ivaPct: minorToEur(o.ivaPctBps),
      irpfPct: minorToEur(o.irpfPctBps),
      hasData: Boolean(o.hasData)
    }
  };
}

// Lossless, idempotent v1 <-> v2 state migration helpers (supports bidirectional rollback drills).
function isValidStateV2(candidate) {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return false;
  if (candidate.schemaVersion !== 2) return false;
  if (!VALID_QUARTERS.includes(candidate.quarter)) return false;
  if (!VALID_VAT_MODES.includes(String(candidate.expenseVatMode))) return false;
  if (!VALID_IRPF_RATES.includes(Number(candidate.irpfRate))) return false;
  if (typeof candidate.useDifficulty5 !== 'boolean') return false;
  for (const [key, lim] of Object.entries(FIELD_LIMITS)) {
    const v = candidate[key];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < lim.min || v > lim.max) return false;
  }
  return true;
}

function transformV1ToV2(parsedV1) {
  const normalized = normalizeConfig(parsedV1);
  return {
    ...normalized,
    schemaVersion: 2
  };
}

function projectV2ToV1(v2State) {
  if (!isValidStateV2(v2State)) return { lossless: false, v1State: null };
  const normalized = normalizeConfig(v2State);
  return {
    lossless: true,
    v1State: {
      ...normalized,
      schemaVersion: 1
    }
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    QUARTER_DEADLINES,
    FIELD_LIMITS,
    DIFFICULTY_RATE,
    DIFFICULTY_ANNUAL_CAP,
    M130_RATE,
    round2,
    minorToEur,
    normalizeConfig,
    parseStrictMoneyDraft,
    evaluateStrict,
    checkReviewDue,
    computeQuarterlyTaxes,
    isValidStateV2,
    transformV1ToV2,
    projectV2ToV1
  };
}
