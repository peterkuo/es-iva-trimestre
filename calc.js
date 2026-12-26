'use strict';

// Spanish Freelancer (Autónomo) Quarterly Modelo 303 (IVA) + Modelo 130 (IRPF) Engine
// Official 2025-2026 AEAT Constants:
// - IVA rates (Ley 37/1992): General 21%, Reducido 10%, Superreducido 4%, Exento/ROI 0%
// - Modelo 130 (LIRPF / RIRPF Art. 109-110): 20% advance on cumulative YTD net yield
// - Estimación Directa Simplificada: 5% gastos de difícil justificación (capped at €2,000/yr)

const QUARTER_DEADLINES = Object.freeze({
  '1T': { months: 'Jan–Mar', monthsEs: 'ene–mar', windowEn: '1–20 Apr', windowEs: '1–20 abr' },
  '2T': { months: 'Apr–Jun', monthsEs: 'abr–jun', windowEn: '1–20 Jul', windowEs: '1–20 jul' },
  '3T': { months: 'Jul–Sep', monthsEs: 'jul–sep', windowEn: '1–20 Oct', windowEs: '1–20 oct' },
  '4T': { months: 'Oct–Dec', monthsEs: 'oct–dic', windowEn: '1–30 Jan', windowEs: '1–30 ene' }
});

const DIFFICULTY_RATE = 0.05;
const DIFFICULTY_ANNUAL_CAP = 2000;
const M130_RATE = 0.20;

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clampMoney(value, fallback, min = 0, max = 10_000_000) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return round2(Math.min(max, Math.max(min, num)));
}

function normalizeConfig(raw = {}) {
  const quarter = Object.hasOwn(QUARTER_DEADLINES, raw.quarter) ? raw.quarter : '1T';
  const sales21 = clampMoney(raw.sales21, 9000);
  const sales10 = clampMoney(raw.sales10, 0);
  const sales4 = clampMoney(raw.sales4, 0);
  const sales0 = clampMoney(raw.sales0, 0);
  const expenseBase = clampMoney(raw.expenseBase, 1200);
  const expenseVatMode = ['21', '10', '4', 'manual'].includes(String(raw.expenseVatMode))
    ? String(raw.expenseVatMode)
    : '21';
  const manualIvaSoportado = clampMoney(raw.manualIvaSoportado, round2(expenseBase * 0.21), 0, 2_500_000);
  const retaCuota = clampMoney(raw.retaCuota, 900, 0, 50_000);
  const irpfRate = [0, 7, 15].includes(Number(raw.irpfRate)) ? Number(raw.irpfRate) : 0;
  const useDifficulty5 = raw.useDifficulty5 === undefined ? true : Boolean(raw.useDifficulty5);
  const priorIvaCredit = clampMoney(raw.priorIvaCredit, 0, 0, 1_000_000);
  const priorYtdIncome = clampMoney(raw.priorYtdIncome, 0, 0, 30_000_000);
  const priorYtdExpenses = clampMoney(raw.priorYtdExpenses, 0, 0, 30_000_000);
  const priorYtdRetentions = clampMoney(raw.priorYtdRetentions, 0, 0, 10_000_000);
  const priorM130Paid = clampMoney(raw.priorM130Paid, 0, 0, 10_000_000);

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

function computeQuarterlyTaxes(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);

  // Modelo 303: IVA Repercutido (21% + 10% + 4%) - IVA Soportado - Prior IVA Credit
  const ivaRep21 = round2(config.sales21 * 0.21);
  const ivaRep10 = round2(config.sales10 * 0.10);
  const ivaRep4 = round2(config.sales4 * 0.04);
  const ivaRepercutido = round2(ivaRep21 + ivaRep10 + ivaRep4);
  const salesTotalBase = round2(config.sales21 + config.sales10 + config.sales4 + config.sales0);

  const ivaSoportado = config.expenseVatMode === 'manual'
    ? config.manualIvaSoportado
    : round2(config.expenseBase * (Number(config.expenseVatMode) / 100));

  const m303NetRaw = round2(ivaRepercutido - ivaSoportado - config.priorIvaCredit);
  const m303Due = m303NetRaw > 0 ? m303NetRaw : 0;
  const m303CarryForward = m303NetRaw < 0 ? round2(-m303NetRaw) : 0;
  const m303Status = m303NetRaw > 0 ? 'pay' : m303NetRaw < 0 ? 'compensate' : 'zero';

  // Modelo 130: 20% IRPF on cumulative YTD net yield (Estimación Directa Simplificada)
  const ytdIncome = round2(salesTotalBase + config.priorYtdIncome);
  const ytdDirectExpenses = round2(config.expenseBase + config.retaCuota + config.priorYtdExpenses);
  const preliminaryYield = round2(ytdIncome - ytdDirectExpenses);

  const difficultyAllowance = config.useDifficulty5 && preliminaryYield > 0
    ? round2(Math.min(DIFFICULTY_ANNUAL_CAP, preliminaryYield * DIFFICULTY_RATE))
    : 0;
  const netYieldYtd = round2(preliminaryYield - difficultyAllowance);
  const irpf20Gross = netYieldYtd > 0 ? round2(netYieldYtd * M130_RATE) : 0;

  const currentRetentions = round2(salesTotalBase * (config.irpfRate / 100));
  const totalRetentionsYtd = round2(currentRetentions + config.priorYtdRetentions);

  const m130Raw = round2(irpf20Gross - totalRetentionsYtd - config.priorM130Paid);
  const m130Due = m130Raw > 0 ? m130Raw : 0;
  const m130Status = m130Due > 0 ? 'pay' : (netYieldYtd <= 0 ? 'loss' : 'covered');

  // Total quarterly reserve & net cash flow
  const totalReserveDue = round2(m303Due + m130Due);
  const quarterExpensesTotal = round2(config.expenseBase + config.retaCuota);
  const quarterCashIn = round2(salesTotalBase + ivaRepercutido - currentRetentions);
  const quarterCashOut = round2(config.expenseBase + ivaSoportado + config.retaCuota + m303Due + m130Due);
  const quarterNetCash = round2(quarterCashIn - quarterCashOut);

  // Allocation breakdown relative to quarter gross billed (salesTotalBase + ivaRepercutido)
  const grossBilled = round2(salesTotalBase + ivaRepercutido);
  const netPositive = Math.max(0, quarterNetCash);
  const irpfTotalQuarter = round2(m130Due + currentRetentions);
  const ivaCashOut = round2(m303Due + ivaSoportado);
  const totalOutflow = round2(netPositive + quarterExpensesTotal + ivaCashOut + irpfTotalQuarter);
  const denom = totalOutflow > 0 ? totalOutflow : 1;

  const shares = {
    netPct: round2((netPositive / denom) * 100),
    expPct: round2((quarterExpensesTotal / denom) * 100),
    ivaPct: round2((ivaCashOut / denom) * 100),
    irpfPct: round2((irpfTotalQuarter / denom) * 100),
    hasData: totalOutflow > 0
  };

  return {
    config,
    deadline: QUARTER_DEADLINES[config.quarter],
    salesTotalBase,
    ivaRep21,
    ivaRep10,
    ivaRep4,
    ivaRepercutido,
    ivaSoportado,
    m303NetRaw,
    m303Due,
    m303CarryForward,
    m303Status,
    ytdIncome,
    ytdDirectExpenses,
    preliminaryYield,
    difficultyAllowance,
    netYieldYtd,
    irpf20Gross,
    currentRetentions,
    totalRetentionsYtd,
    m130Raw,
    m130Due,
    m130Status,
    totalReserveDue,
    quarterExpensesTotal,
    quarterNetCash,
    grossBilled,
    irpfTotalQuarter,
    shares
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    QUARTER_DEADLINES,
    DIFFICULTY_RATE,
    DIFFICULTY_ANNUAL_CAP,
    M130_RATE,
    round2,
    normalizeConfig,
    computeQuarterlyTaxes
  };
}
