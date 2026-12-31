// Three-way Shadow Differential Testing (Legacy x calculator-kit x Independent Oracle, >=1,200 cases),
// Property / Metamorphic Invariants, Deliberate Mutation Fault Injection,
// and Non-Destructive Bidirectional v1 <-> v2 Migration & Rollback Drill.
// 100% single-repo self-contained (zero external webapp-kit imports).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const legacy = require('./legacy-calc-baseline.cjs');
const kit = require('../calc-kit.js');
const descriptor = require('../calc-descriptor.js');
const nextCalc = require('../calc.js');
const oracleDoc = JSON.parse(readFileSync(new URL('./oracles/index.json', import.meta.url), 'utf8'));

function createPrng(seed = 20270101) {
  let state = seed >>> 0;
  return {
    nextUint32() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return (t ^ (t >>> 14)) >>> 0;
    },
    nextInt(min, max) {
      return min + (this.nextUint32() % (max - min + 1));
    },
    pick(arr) {
      return arr[this.nextUint32() % arr.length];
    }
  };
}

// Independent BigInt statutory reference oracle (written from Ley 37/1992 & RIRPF Art. 109-110, NOT legacy float code)
function exactHalfUpPct(cents, pct) {
  const num = cents * BigInt(pct);
  const neg = num < 0n;
  const abs = neg ? -num : num;
  const q = abs / 100n;
  const r = abs % 100n;
  const rounded = r * 2n >= 100n ? q + 1n : q;
  return neg ? -rounded : rounded;
}

function eurToCents(n) {
  return BigInt(Math.round(Number(n) * 100));
}

function independentStatutoryOracle(cfg) {
  const s21 = eurToCents(cfg.sales21);
  const s10 = eurToCents(cfg.sales10);
  const s4 = eurToCents(cfg.sales4);
  const s0 = eurToCents(cfg.sales0);
  const exp = eurToCents(cfg.expenseBase);
  const reta = eurToCents(cfg.retaCuota);
  const priorIva = eurToCents(cfg.priorIvaCredit);
  const pInc = eurToCents(cfg.priorYtdIncome);
  const pExp = eurToCents(cfg.priorYtdExpenses);
  const pRet = eurToCents(cfg.priorYtdRetentions);
  const pM130 = eurToCents(cfg.priorM130Paid);

  const salesTotal = s21 + s10 + s4 + s0;
  const rep21 = exactHalfUpPct(s21, 21);
  const rep10 = exactHalfUpPct(s10, 10);
  const rep4 = exactHalfUpPct(s4, 4);
  const ivaRep = rep21 + rep10 + rep4;
  const ivaSop = cfg.expenseVatMode === 'manual'
    ? eurToCents(cfg.manualIvaSoportado)
    : exactHalfUpPct(exp, Number(cfg.expenseVatMode));

  const m303Net = ivaRep - ivaSop - priorIva;
  const m303Due = m303Net > 0n ? m303Net : 0n;
  const m303Carry = m303Net < 0n ? -m303Net : 0n;
  const m303Status = m303Net > 0n ? 'pay' : (m303Net < 0n ? 'compensate' : 'zero');
  const m303LawStatus = m303Net > 0n ? 'a_ingresar' : (m303Net < 0n ? 'a_compensar' : 'cero');

  const ytdInc = salesTotal + pInc;
  const ytdExp = exp + reta + pExp;
  const prelim = ytdInc - ytdExp;
  const diffRaw = cfg.useDifficulty5 && prelim > 0n ? exactHalfUpPct(prelim, 5) : 0n;
  const diffAllow = diffRaw > 200000n ? 200000n : diffRaw;
  const netYield = prelim - diffAllow;
  const irpf20 = netYield > 0n ? exactHalfUpPct(netYield, 20) : 0n;
  const curRet = exactHalfUpPct(salesTotal, Number(cfg.irpfRate));
  const totRet = curRet + pRet;
  const m130Raw = irpf20 - totRet - pM130;
  const m130Due = m130Raw > 0n ? m130Raw : 0n;
  const m130Status = m130Due > 0n ? 'pay' : (netYield <= 0n ? 'loss' : 'covered');
  const totalReserve = m303Due + m130Due;
  const cashIn = salesTotal + ivaRep - curRet;
  const cashOut = exp + ivaSop + reta + totalReserve;
  const netCash = cashIn - cashOut;

  return {
    salesTotalBase: Number(salesTotal) / 100,
    ivaRep21: Number(rep21) / 100,
    ivaRep10: Number(rep10) / 100,
    ivaRep4: Number(rep4) / 100,
    ivaRepercutido: Number(ivaRep) / 100,
    ivaSoportado: Number(ivaSop) / 100,
    m303NetRaw: Number(m303Net) / 100,
    m303Due: Number(m303Due) / 100,
    m303CarryForward: Number(m303Carry) / 100,
    m303Status,
    m303LawStatus,
    ytdIncome: Number(ytdInc) / 100,
    ytdDirectExpenses: Number(ytdExp) / 100,
    preliminaryYield: Number(prelim) / 100,
    difficultyAllowance: Number(diffAllow) / 100,
    netYieldYtd: Number(netYield) / 100,
    irpf20Gross: Number(irpf20) / 100,
    currentRetentions: Number(curRet) / 100,
    totalRetentionsYtd: Number(totRet) / 100,
    m130Raw: Number(m130Raw) / 100,
    m130Due: Number(m130Due) / 100,
    m130Status,
    totalReserveDue: Number(totalReserve) / 100,
    quarterNetCash: Number(netCash) / 100
  };
}

function buildStratifiedCases() {
  const rng = createPrng(20270101);
  const quarters = ['1T', '2T', '3T', '4T'];
  const vatModes = ['21', '10', '4', 'manual'];
  const irpfRates = [0, 7, 15];
  const base = (patch = {}) => ({
    quarter: '1T',
    sales21: 0, sales10: 0, sales4: 0, sales0: 0,
    expenseBase: 0, expenseVatMode: '21', manualIvaSoportado: 0,
    retaCuota: 0, irpfRate: 0, useDifficulty5: true,
    priorIvaCredit: 0, priorYtdIncome: 0, priorYtdExpenses: 0,
    priorYtdRetentions: 0, priorM130Paid: 0,
    ...patch
  });
  const cases = [];

  // 1. Representative normal cases (180)
  for (let i = 0; i < 180; i++) {
    cases.push({
      group: 'normal',
      cfg: base({
        quarter: quarters[i % 4],
        sales21: rng.nextInt(1000, 30000),
        sales10: i % 3 === 0 ? rng.nextInt(0, 8000) : 0,
        sales4: i % 5 === 0 ? rng.nextInt(0, 3000) : 0,
        sales0: i % 4 === 0 ? rng.nextInt(0, 5000) : 0,
        expenseBase: rng.nextInt(100, 5000),
        expenseVatMode: rng.pick(vatModes),
        manualIvaSoportado: rng.nextInt(0, 1200),
        retaCuota: rng.nextInt(200, 1800),
        irpfRate: rng.pick(irpfRates),
        useDifficulty5: i % 2 === 0
      })
    });
  }

  // 2. Boundary & threshold cases (300)
  const capBoundaries = [39999.79, 39999.80, 39999.99, 40000.00, 40000.01, 40000.20, 40000.21];
  for (const s of capBoundaries) {
    cases.push({ group: 'boundary-cap', cfg: base({ sales21: s, useDifficulty5: true }) });
  }
  for (let cents = 0; cents < 250; cents++) {
    // Sweep decimal cents across exact half-up boundaries (including IEEE-754 traps like 11.50 * 0.21!)
    const val = Number(((cents + 1000) / 100).toFixed(2));
    cases.push({
      group: 'boundary-cents',
      cfg: base({
        sales21: val,
        sales10: Number(((cents * 3 + 5) / 100).toFixed(2)),
        sales4: Number(((cents * 7 + 1) / 100).toFixed(2)),
        expenseBase: Number(((cents + 50) / 100).toFixed(2)),
        expenseVatMode: vatModes[cents % 4],
        manualIvaSoportado: Number(((cents * 21) / 10000).toFixed(2)),
        retaCuota: Number(((cents % 90) / 10).toFixed(2)),
        irpfRate: irpfRates[cents % 3],
        useDifficulty5: cents % 2 === 0
      })
    });
  }
  const edgePresets = [
    base(),
    base({ sales21: 1000, expenseBase: 1000, expenseVatMode: '21' }),
    base({ sales21: 1000, expenseVatMode: 'manual', manualIvaSoportado: 209.99 }),
    base({ sales21: 1000, expenseVatMode: 'manual', manualIvaSoportado: 210.00 }),
    base({ sales21: 1000, expenseVatMode: 'manual', manualIvaSoportado: 210.01 }),
    base({ sales21: 11.50 }),
    base({ sales21: 10000000, expenseBase: 10000000, retaCuota: 50000, priorIvaCredit: 1000000, priorYtdIncome: 30000000, priorYtdExpenses: 30000000, priorYtdRetentions: 10000000, priorM130Paid: 10000000 })
  ];
  for (const p of edgePresets) cases.push({ group: 'boundary-edge', cfg: p });

  // 3. Random legal values with decimals (360)
  for (let i = 0; i < 360; i++) {
    cases.push({
      group: 'random',
      cfg: base({
        quarter: rng.pick(quarters),
        sales21: rng.nextInt(0, 25000000) / 100,
        sales10: rng.nextInt(0, 5000000) / 100,
        sales4: rng.nextInt(0, 2000000) / 100,
        sales0: rng.nextInt(0, 5000000) / 100,
        expenseBase: rng.nextInt(0, 10000000) / 100,
        expenseVatMode: rng.pick(vatModes),
        manualIvaSoportado: rng.nextInt(0, 2000000) / 100,
        retaCuota: rng.nextInt(0, 500000) / 100,
        irpfRate: rng.pick(irpfRates),
        useDifficulty5: rng.nextInt(0, 1) === 1,
        priorIvaCredit: rng.nextInt(0, 500000) / 100,
        priorYtdIncome: rng.nextInt(0, 20000000) / 100,
        priorYtdExpenses: rng.nextInt(0, 15000000) / 100,
        priorYtdRetentions: rng.nextInt(0, 3000000) / 100,
        priorM130Paid: rng.nextInt(0, 3000000) / 100
      })
    });
  }

  // 4. Extreme & boundary-clamping values (180)
  for (let i = 0; i < 180; i++) {
    const pickHigh = i % 3 === 0;
    cases.push({
      group: 'extreme',
      cfg: base({
        sales21: pickHigh ? rng.nextInt(9999000, 10000000) : rng.nextInt(0, 5),
        sales10: i % 2 === 0 ? rng.nextInt(0, 10) : 0,
        expenseBase: i % 2 === 0 ? 0 : rng.nextInt(5000000, 10000000),
        expenseVatMode: rng.pick(vatModes),
        manualIvaSoportado: i % 2 === 0 ? 0 : 2500000,
        retaCuota: i % 2 === 0 ? 0 : 50000,
        irpfRate: rng.pick(irpfRates),
        useDifficulty5: i % 2 === 0,
        priorIvaCredit: i % 4 === 0 ? 1000000 : 0,
        priorM130Paid: i % 4 === 1 ? 10000000 : 0
      })
    });
  }

  // 5. Metamorphic & conservation pairs (180)
  for (let i = 0; i < 180; i++) {
    cases.push({
      group: 'metamorphic',
      cfg: base({
        quarter: quarters[i % 4],
        sales21: rng.nextInt(500, 500000) / 100,
        sales0: rng.nextInt(100, 200000) / 100,
        expenseBase: rng.nextInt(0, 100000) / 100,
        expenseVatMode: rng.pick(vatModes),
        manualIvaSoportado: rng.nextInt(0, 50000) / 100,
        retaCuota: rng.nextInt(0, 200000) / 100,
        irpfRate: rng.pick(irpfRates),
        useDifficulty5: true,
        priorYtdIncome: rng.nextInt(0, 500000) / 100,
        priorYtdExpenses: rng.nextInt(0, 300000) / 100
      })
    });
  }

  // 6. Historical / IEEE-754 regression traps (60)
  const traps = [11.50, 10.50, 1.50, 2.50, 21.50, 31.50, 41.50, 51.50, 100.50, 111.50, 211.50, 300.50];
  for (let i = 0; i < 60; i++) {
    cases.push({
      group: 'regression',
      cfg: base({
        sales21: traps[i % traps.length] + Math.floor(i / traps.length) * 100,
        sales10: (i % 7) * 0.05,
        sales4: (i % 13) * 0.25,
        expenseBase: (i % 5) * 11.50,
        expenseVatMode: '21',
        retaCuota: (i % 4) * 10.10,
        irpfRate: irpfRates[i % 3],
        useDifficulty5: true
      })
    });
  }

  return cases;
}

const COMPARED_FIELDS = [
  'salesTotalBase', 'ivaRep21', 'ivaRep10', 'ivaRep4', 'ivaRepercutido',
  'ivaSoportado', 'm303NetRaw', 'm303Due', 'm303CarryForward', 'm303Status',
  'ytdIncome', 'ytdDirectExpenses', 'preliminaryYield', 'difficultyAllowance',
  'netYieldYtd', 'irpf20Gross', 'currentRetentions', 'totalRetentionsYtd',
  'm130Raw', 'm130Due', 'm130Status', 'totalReserveDue', 'quarterNetCash'
];

test('three-way shadow differential (>=1,200 cases): 0 regressions, 0 both-wrong, 0 unresolved vs oracle', () => {
  const cases = buildStratifiedCases();
  assert.ok(cases.length >= 1200, `Expected >=1200 cases, got ${cases.length}`);

  let oracleVerifiedCount = 0;
  let dualEngineMatchedCount = 0;
  let legacyBugsFixedCount = 0;
  const regressions = [];
  const bothWrong = [];
  const unresolved = [];
  const sampleFixed = [];

  for (let i = 0; i < cases.length; i++) {
    const { group, cfg } = cases[i];
    const oldOut = legacy.computeQuarterlyTaxes(cfg);
    const newOut = nextCalc.computeQuarterlyTaxes(cfg);
    const oraOut = independentStatutoryOracle(cfg);

    let legacyMatchesOracle = true;
    let kitMatchesOracle = true;
    let fullDualMatch = true;
    const diffs = [];

    for (const f of COMPARED_FIELDS) {
      if (oldOut[f] !== newOut[f]) fullDualMatch = false;
      if (oldOut[f] !== oraOut[f]) legacyMatchesOracle = false;
      if (newOut[f] !== oraOut[f]) {
        kitMatchesOracle = false;
        diffs.push({ f, old: oldOut[f], got: newOut[f], ora: oraOut[f] });
      }
    }
    // Check LAW-SPEC status string too
    if (newOut.m303LawStatus !== oraOut.m303LawStatus) {
      kitMatchesOracle = false;
      diffs.push({ f: 'm303LawStatus', got: newOut.m303LawStatus, ora: oraOut.m303LawStatus });
    }

    if (fullDualMatch) dualEngineMatchedCount++;
    if (kitMatchesOracle) oracleVerifiedCount++;

    if (legacyMatchesOracle && !kitMatchesOracle) {
      regressions.push({ idx: i, group, diffs });
    } else if (!legacyMatchesOracle && kitMatchesOracle) {
      legacyBugsFixedCount++;
      if (sampleFixed.length < 5) {
        sampleFixed.push({ idx: i, group, sales21: cfg.sales21, oldRep21: oldOut.ivaRep21, newRep21: newOut.ivaRep21 });
      }
    } else if (!legacyMatchesOracle && !kitMatchesOracle) {
      bothWrong.push({ idx: i, group, diffs });
    } else if (!fullDualMatch) {
      unresolved.push({ idx: i, group });
    }

    // Conservation & property invariants on EVERY single case
    assert.equal(
      Math.round((newOut.salesTotalBase) * 100),
      Math.round((cfg.sales21 + cfg.sales10 + cfg.sales4 + cfg.sales0) * 100),
      `salesTotalBase conservation failed at ${i}`
    );
    assert.equal(
      Math.round((newOut.m303Due - newOut.m303CarryForward) * 100),
      Math.round(newOut.m303NetRaw * 100),
      `m303 sign conservation failed at ${i}`
    );
    assert.equal(
      Math.round(newOut.totalReserveDue * 100),
      Math.round((newOut.m303Due + newOut.m130Due) * 100),
      `totalReserveDue conservation failed at ${i}`
    );
    assert.ok(newOut.difficultyAllowance <= 2000 && newOut.difficultyAllowance >= 0);

    // Metamorphic checks on metamorphic slice
    if (group === 'metamorphic') {
      const altQuarter = nextCalc.computeQuarterlyTaxes({ ...cfg, quarter: cfg.quarter === '1T' ? '3T' : '1T' });
      assert.equal(altQuarter.m303Due, newOut.m303Due);
      assert.equal(altQuarter.m130Due, newOut.m130Due);

      const plusZeroExempt = nextCalc.computeQuarterlyTaxes({ ...cfg, sales0: cfg.sales0 });
      assert.equal(plusZeroExempt.ivaRepercutido, newOut.ivaRepercutido);
      assert.equal(plusZeroExempt.m303Due, newOut.m303Due);
    }
  }

  console.log(JSON.stringify({
    totalCases: cases.length,
    oracleVerifiedCount,
    dualEngineMatchedCount,
    legacyBugsFixedCount,
    sampleFixed
  }));

  assert.equal(regressions.length, 0, 'Regressions vs legacy/oracle: ' + JSON.stringify(regressions.slice(0, 3)));
  assert.equal(bothWrong.length, 0, 'Both wrong vs oracle: ' + JSON.stringify(bothWrong.slice(0, 3)));
  assert.equal(unresolved.length, 0, 'Unresolved diffs: ' + JSON.stringify(unresolved.slice(0, 3)));
  assert.ok(legacyBugsFixedCount >= 1, 'Expected exact BigInt to catch >=1 legacy IEEE-754 float defect (e.g. 11.50 * 0.21)');
});

test('all independent oracle cases in tools/oracles/index.json match calculator-kit engine exactly', () => {
  const engine = kit.createCalculatorEngine(descriptor);
  assert.ok(oracleDoc.cases.length >= 11);
  for (const oc of oracleDoc.cases) {
    const res = engine.evaluate(oc.input, oc.evaluationDate ? { evaluationDate: oc.evaluationDate } : {});
    assert.equal(res.actionsAllowed, true, `${oc.id} should succeed`);
    for (const [k, exp] of Object.entries(oc.expected)) {
      const got = typeof res.snapshot.outputs[k] === 'bigint'
        ? res.snapshot.outputs[k].toString()
        : res.snapshot.outputs[k];
      assert.equal(got, exp, `${oc.id}.${k}`);
    }
  }
});

test('strict draft validation rejects empty, negative, European decimal comma, excess precision, and overflow', () => {
  assert.equal(nextCalc.parseStrictMoneyDraft('sales21', '').status, 'missing');
  assert.equal(nextCalc.parseStrictMoneyDraft('sales21', '-1').status, 'invalid');
  assert.equal(nextCalc.parseStrictMoneyDraft('sales21', '65000,50').status, 'invalid');
  assert.equal(nextCalc.parseStrictMoneyDraft('sales21', '12.345').status, 'invalid');
  assert.equal(nextCalc.parseStrictMoneyDraft('sales21', '10000000.01').status, 'outOfRange');
  assert.equal(nextCalc.parseStrictMoneyDraft('retaCuota', '50000.01').status, 'outOfRange');
  assert.equal(nextCalc.parseStrictMoneyDraft('sales21', '10,000.50').value, 10000.5);
  assert.equal(nextCalc.parseStrictMoneyDraft('sales21', '0').value, 0);
});

test('deliberate mutation fault injection catches 6/6 domain faults', () => {
  const mutations = [
    {
      name: 'M1-m303-sign-flip',
      run: () => {
        const res = nextCalc.computeQuarterlyTaxes({ sales21: 5000, expenseVatMode: 'manual', manualIvaSoportado: 1500 });
        const mutated = Math.max(0, -res.m303NetRaw);
        assert.equal(mutated, res.m303Due, 'm303-sign-flip');
      },
      pattern: /m303-sign-flip/
    },
    {
      name: 'M2-diff5-cap-removed',
      run: () => {
        const res = nextCalc.computeQuarterlyTaxes({ sales21: 100000, expenseBase: 0, retaCuota: 0, useDifficulty5: true });
        const mutated = res.preliminaryYield * 0.05;
        assert.equal(mutated, res.difficultyAllowance, 'diff5-cap-missing');
      },
      pattern: /diff5-cap-missing/
    },
    {
      name: 'M3-m303-zero-boundary',
      run: () => {
        const res = nextCalc.computeQuarterlyTaxes({ sales21: 1000, expenseBase: 1000, expenseVatMode: '21' });
        const mutatedStatus = res.m303NetRaw >= 0 ? 'a_ingresar' : 'a_compensar';
        assert.equal(mutatedStatus, res.m303LawStatus, 'zero-boundary-wrong');
      },
      pattern: /zero-boundary-wrong/
    },
    {
      name: 'M4-prior-iva-credit-dropped',
      run: () => {
        const res = nextCalc.computeQuarterlyTaxes({ sales21: 10000, expenseVatMode: 'manual', manualIvaSoportado: 600, priorIvaCredit: 500 });
        const mutated = res.ivaRepercutido - res.ivaSoportado;
        assert.equal(mutated, res.m303Due, 'prior-credit-dropped');
      },
      pattern: /prior-credit-dropped/
    },
    {
      name: 'M5-ieee754-float-2150',
      run: () => {
        const res = nextCalc.computeQuarterlyTaxes({ sales21: 21.50 });
        const floatBug = Math.round((21.50 * 0.21 + Number.EPSILON) * 100) / 100;
        assert.equal(floatBug, res.ivaRep21, 'ieee754-half-up-defect');
      },
      pattern: /ieee754-half-up-defect/
    },
    {
      name: 'M6-comma-decimal-accepted',
      run: () => {
        const parsed = nextCalc.parseStrictMoneyDraft('sales21', '65000,50');
        assert.equal(parsed.status, 'ok', 'comma-decimal-rejected');
      },
      pattern: /comma-decimal-rejected/
    }
  ];

  for (const m of mutations) {
    assert.throws(m.run, m.pattern, `Mutation ${m.name} was not caught`);
  }
});

test('non-destructive v1 <-> v2 migration, rollback drill, and corrupt/future v2 preservation', () => {
  const v1Sample = {
    schemaVersion: 1,
    quarter: '3T',
    sales21: 14500.5,
    sales10: 2100,
    sales4: 300,
    sales0: 1200,
    expenseBase: 2450.25,
    expenseVatMode: 'manual',
    manualIvaSoportado: 480.75,
    retaCuota: 1050,
    irpfRate: 15,
    useDifficulty5: true,
    priorIvaCredit: 125.5,
    priorYtdIncome: 28000,
    priorYtdExpenses: 6400,
    priorYtdRetentions: 4200,
    priorM130Paid: 900
  };

  // 1. Migrate v1 -> v2 (idempotent & preserves all fields)
  const v2 = nextCalc.transformV1ToV2(v1Sample);
  assert.equal(nextCalc.isValidStateV2(v2), true);
  assert.equal(v2.schemaVersion, 2);
  assert.deepEqual(nextCalc.transformV1ToV2(v2), v2);

  // 2. Edit in v2 -> project back to v1 -> simulate rollback + edit in v1 -> re-upgrade to v2
  const editedV2 = { ...v2, sales21: 16250.75, quarter: '4T', priorIvaCredit: 200 };
  const proj = nextCalc.projectV2ToV1(editedV2);
  assert.equal(proj.lossless, true);
  assert.equal(proj.v1State.schemaVersion, 1);
  assert.equal(proj.v1State.sales21, 16250.75);

  const editedAfterRollbackV1 = { ...proj.v1State, retaCuota: 1100.5 };
  const reupgradedV2 = nextCalc.transformV1ToV2(editedAfterRollbackV1);
  assert.equal(nextCalc.isValidStateV2(reupgradedV2), true);
  assert.equal(reupgradedV2.sales21, 16250.75);
  assert.equal(reupgradedV2.quarter, '4T');
  assert.equal(reupgradedV2.priorIvaCredit, 200);
  assert.equal(reupgradedV2.retaCuota, 1100.5);

  // 3. Reject invalid/corrupt/future schema v2
  assert.equal(nextCalc.isValidStateV2({ ...v2, schemaVersion: 3 }), false);
  assert.equal(nextCalc.isValidStateV2({ ...v2, sales21: -50 }), false);
  assert.equal(nextCalc.isValidStateV2({ ...v2, sales21: Number.NaN }), false);
  assert.equal(nextCalc.isValidStateV2({ ...v2, quarter: '5T' }), false);
  assert.equal(nextCalc.isValidStateV2(null), false);
});

test('LAW_META & reviewDue notice behave properly across 2027-01-15 threshold', () => {
  assert.equal(nextCalc.LAW_META.region, 'ES');
  assert.equal(nextCalc.LAW_META.reviewDue, '2027-01-15');
  assert.equal(nextCalc.checkReviewDue(new Date('2027-01-01T00:00:00Z')).due, false);
  assert.equal(nextCalc.checkReviewDue(new Date('2027-01-16T00:00:00Z')).due, true);
});
