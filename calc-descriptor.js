'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "es-iva-trimestre",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ES",
    "jurisdiction": "ES-AEAT",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Agencia Tributaria (AEAT)",
    "officialUrl": "https://sede.agenciatributaria.gob.es/Sede/procedimientoini/G414.shtml",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Madrid",
    "sources": [
      "Ley 37/1992 del IVA & AEAT Modelo 303 (21% general, 10% reducido, 4% superreducido, 0% exento/ROI)",
      "AEAT Tipos impositivos del IVA: https://sede.agenciatributaria.gob.es/Sede/iva.html",
      "LIRPF / RIRPF Art. 109-110 Modelo 130 pre-RDL 43/2026 baseline (20% YTD advance, 5% gastos de dificil justificacion capped at 2,000 EUR/yr)"
    ],
    "exclusions": [
      "Excludes prorrata de IVA, recargo de equivalencia, regional IGIC/IPSI regimes, and asset depreciation schedules",
      "Modelo 130 preserves pre-RDL 43/2026 baseline (5% / 2,000 EUR cap, 20% advance) pending R0 LAW-SPEC expansion & dual-audit of Real Decreto-ley 43/2026 (BOE 25 Nov 2026: 10% / 3,000 EUR cap for FY 2026; 19% for 2027 prior turnover < 250,000 EUR)"
    ],
    "assumptions": [
      "Standard quarterly autoliquidacion in EUR rounded half-up to 2 decimal places per tax line"
    ]
  },
  "ruleSets": [
    {
      "id": "es-2025-2026-base",
      "from": "2025-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "es2025_2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "quarter",
      "type": "enum",
      "options": [
        "1T",
        "2T",
        "3T",
        "4T"
      ],
      "default": "1T",
      "privacy": "public",
      "required": true
    },
    {
      "id": "sales21",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "9000.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "sales10",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "sales4",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "sales0",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "expenseBase",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "1200.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "expenseVatMode",
      "type": "enum",
      "options": [
        "21",
        "10",
        "4",
        "manual"
      ],
      "default": "21",
      "privacy": "public",
      "required": true
    },
    {
      "id": "manualIvaSoportado",
      "type": "money",
      "min": "0",
      "max": "250000000",
      "default": "252.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "retaCuota",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "900.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "irpfRate",
      "type": "enum",
      "options": [
        "0",
        "7",
        "15"
      ],
      "default": "0",
      "privacy": "public",
      "required": true
    },
    {
      "id": "useDifficulty5",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "priorIvaCredit",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorYtdIncome",
      "type": "money",
      "min": "0",
      "max": "3000000000",
      "default": "0.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorYtdExpenses",
      "type": "money",
      "min": "0",
      "max": "3000000000",
      "default": "0.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorYtdRetentions",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorM130Paid",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-1t-services",
      "kind": "synthetic",
      "values": {
        "quarter": "1T",
        "sales21": "9000.00",
        "sales10": "0.00",
        "sales4": "0.00",
        "sales0": "0.00",
        "expenseBase": "1200.00",
        "expenseVatMode": "21",
        "manualIvaSoportado": "252.00",
        "retaCuota": "900.00",
        "irpfRate": "0",
        "useDifficulty5": true,
        "priorIvaCredit": "0.00",
        "priorYtdIncome": "0.00",
        "priorYtdExpenses": "0.00",
        "priorYtdRetentions": "0.00",
        "priorM130Paid": "0.00"
      }
    }
  ],
  "params": {
    "es2025_2026": {
      "ivaGeneralPct": "21",
      "ivaReducedPct": "10",
      "ivaSuperReducedPct": "4",
      "difficultyRatePct": "5",
      "difficultyAnnualCapMinor": "200000",
      "m130RatePct": "20",
      "expenseVatRates": {
        "4": {
          "pct": "4"
        },
        "10": {
          "pct": "10"
        },
        "21": {
          "pct": "21"
        },
        "manual": {
          "pct": "0"
        }
      },
      "irpfRates": {
        "0": {
          "pct": "0"
        },
        "7": {
          "pct": "7"
        },
        "15": {
          "pct": "15"
        }
      },
      "quarters": {
        "1T": {
          "months": "Jan-Mar",
          "monthsEs": "ene-mar",
          "windowEn": "1-20 Apr",
          "windowEs": "1-20 abr"
        },
        "2T": {
          "months": "Apr-Jun",
          "monthsEs": "abr-jun",
          "windowEn": "1-20 Jul",
          "windowEs": "1-20 jul"
        },
        "3T": {
          "months": "Jul-Sep",
          "monthsEs": "jul-sep",
          "windowEn": "1-20 Oct",
          "windowEs": "1-20 oct"
        },
        "4T": {
          "months": "Oct-Dec",
          "monthsEs": "oct-dic",
          "windowEn": "1-30 Jan",
          "windowEs": "1-30 ene"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "sales21_10",
      "op": "math.add",
      "args": [
        "$in.sales21",
        "$in.sales10"
      ]
    },
    {
      "id": "sales4_0",
      "op": "math.add",
      "args": [
        "$in.sales4",
        "$in.sales0"
      ]
    },
    {
      "id": "salesTotalBase",
      "op": "math.add",
      "args": [
        "$n.sales21_10",
        "$n.sales4_0"
      ]
    },
    {
      "id": "ivaRep21",
      "op": "math.mulDivRound",
      "args": [
        "$in.sales21",
        "$p.ivaGeneralPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ivaRep10",
      "op": "math.mulDivRound",
      "args": [
        "$in.sales10",
        "$p.ivaReducedPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ivaRep4",
      "op": "math.mulDivRound",
      "args": [
        "$in.sales4",
        "$p.ivaSuperReducedPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ivaRep21_10",
      "op": "math.add",
      "args": [
        "$n.ivaRep21",
        "$n.ivaRep10"
      ]
    },
    {
      "id": "ivaRepercutido",
      "op": "math.add",
      "args": [
        "$n.ivaRep21_10",
        "$n.ivaRep4"
      ]
    },
    {
      "id": "isManualExpenseVat",
      "op": "logic.eq",
      "args": [
        "$in.expenseVatMode",
        {
          "literal": "manual"
        }
      ]
    },
    {
      "id": "expenseVatPct",
      "op": "lookup.exact",
      "args": [
        "$p.expenseVatRates",
        "$in.expenseVatMode"
      ],
      "field": "pct"
    },
    {
      "id": "ivaSoportadoAuto",
      "op": "math.mulDivRound",
      "args": [
        "$in.expenseBase",
        "$n.expenseVatPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ivaSoportado",
      "op": "logic.if",
      "args": [
        "$n.isManualExpenseVat",
        "$in.manualIvaSoportado",
        "$n.ivaSoportadoAuto"
      ]
    },
    {
      "id": "m303AfterSop",
      "op": "math.sub",
      "args": [
        "$n.ivaRepercutido",
        "$n.ivaSoportado"
      ]
    },
    {
      "id": "m303NetRaw",
      "op": "math.sub",
      "args": [
        "$n.m303AfterSop",
        "$in.priorIvaCredit"
      ]
    },
    {
      "id": "m303Due",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.m303NetRaw"
      ]
    },
    {
      "id": "m303Neg",
      "op": "math.sub",
      "args": [
        {
          "int": "0"
        },
        "$n.m303NetRaw"
      ]
    },
    {
      "id": "m303CarryForward",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.m303Neg"
      ]
    },
    {
      "id": "m303IsPos",
      "op": "logic.gt",
      "args": [
        "$n.m303NetRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "m303IsNeg",
      "op": "logic.lt",
      "args": [
        "$n.m303NetRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "m303StatusNonPos",
      "op": "logic.if",
      "args": [
        "$n.m303IsNeg",
        {
          "literal": "compensate"
        },
        {
          "literal": "zero"
        }
      ]
    },
    {
      "id": "m303Status",
      "op": "logic.if",
      "args": [
        "$n.m303IsPos",
        {
          "literal": "pay"
        },
        "$n.m303StatusNonPos"
      ]
    },
    {
      "id": "m303LawStatusNonPos",
      "op": "logic.if",
      "args": [
        "$n.m303IsNeg",
        {
          "literal": "a_compensar"
        },
        {
          "literal": "cero"
        }
      ]
    },
    {
      "id": "m303LawStatus",
      "op": "logic.if",
      "args": [
        "$n.m303IsPos",
        {
          "literal": "a_ingresar"
        },
        "$n.m303LawStatusNonPos"
      ]
    },
    {
      "id": "quarterExpensesTotal",
      "op": "math.add",
      "args": [
        "$in.expenseBase",
        "$in.retaCuota"
      ]
    },
    {
      "id": "ytdIncome",
      "op": "math.add",
      "args": [
        "$n.salesTotalBase",
        "$in.priorYtdIncome"
      ]
    },
    {
      "id": "ytdDirectExpenses",
      "op": "math.add",
      "args": [
        "$n.quarterExpensesTotal",
        "$in.priorYtdExpenses"
      ]
    },
    {
      "id": "preliminaryYield",
      "op": "math.sub",
      "args": [
        "$n.ytdIncome",
        "$n.ytdDirectExpenses"
      ]
    },
    {
      "id": "prelimPos",
      "op": "logic.gt",
      "args": [
        "$n.preliminaryYield",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "applyDiff5",
      "op": "logic.and",
      "args": [
        "$in.useDifficulty5",
        "$n.prelimPos"
      ]
    },
    {
      "id": "diff5Uncapped",
      "op": "math.mulDivRound",
      "args": [
        "$n.preliminaryYield",
        "$p.difficultyRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "diff5Capped",
      "op": "math.min",
      "args": [
        "$p.difficultyAnnualCapMinor",
        "$n.diff5Uncapped"
      ]
    },
    {
      "id": "difficultyAllowance",
      "op": "logic.if",
      "args": [
        "$n.applyDiff5",
        "$n.diff5Capped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "netYieldYtd",
      "op": "math.sub",
      "args": [
        "$n.preliminaryYield",
        "$n.difficultyAllowance"
      ]
    },
    {
      "id": "netYieldPos",
      "op": "logic.gt",
      "args": [
        "$n.netYieldYtd",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "irpf20Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.netYieldYtd",
        "$p.m130RatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "irpf20Gross",
      "op": "logic.if",
      "args": [
        "$n.netYieldPos",
        "$n.irpf20Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "irpfRatePct",
      "op": "lookup.exact",
      "args": [
        "$p.irpfRates",
        "$in.irpfRate"
      ],
      "field": "pct"
    },
    {
      "id": "currentRetentions",
      "op": "math.mulDivRound",
      "args": [
        "$n.salesTotalBase",
        "$n.irpfRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalRetentionsYtd",
      "op": "math.add",
      "args": [
        "$n.currentRetentions",
        "$in.priorYtdRetentions"
      ]
    },
    {
      "id": "m130AfterRet",
      "op": "math.sub",
      "args": [
        "$n.irpf20Gross",
        "$n.totalRetentionsYtd"
      ]
    },
    {
      "id": "m130Raw",
      "op": "math.sub",
      "args": [
        "$n.m130AfterRet",
        "$in.priorM130Paid"
      ]
    },
    {
      "id": "m130Due",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.m130Raw"
      ]
    },
    {
      "id": "m130IsPay",
      "op": "logic.gt",
      "args": [
        "$n.m130Due",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "netYieldNonPos",
      "op": "logic.lte",
      "args": [
        "$n.netYieldYtd",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "m130StatusNonPay",
      "op": "logic.if",
      "args": [
        "$n.netYieldNonPos",
        {
          "literal": "loss"
        },
        {
          "literal": "covered"
        }
      ]
    },
    {
      "id": "m130Status",
      "op": "logic.if",
      "args": [
        "$n.m130IsPay",
        {
          "literal": "pay"
        },
        "$n.m130StatusNonPay"
      ]
    },
    {
      "id": "totalReserveDue",
      "op": "math.add",
      "args": [
        "$n.m303Due",
        "$n.m130Due"
      ]
    },
    {
      "id": "grossBilled",
      "op": "math.add",
      "args": [
        "$n.salesTotalBase",
        "$n.ivaRepercutido"
      ]
    },
    {
      "id": "quarterCashIn",
      "op": "math.sub",
      "args": [
        "$n.grossBilled",
        "$n.currentRetentions"
      ]
    },
    {
      "id": "expPlusSop",
      "op": "math.add",
      "args": [
        "$n.quarterExpensesTotal",
        "$n.ivaSoportado"
      ]
    },
    {
      "id": "quarterCashOut",
      "op": "math.add",
      "args": [
        "$n.expPlusSop",
        "$n.totalReserveDue"
      ]
    },
    {
      "id": "quarterNetCash",
      "op": "math.sub",
      "args": [
        "$n.quarterCashIn",
        "$n.quarterCashOut"
      ]
    },
    {
      "id": "netPositive",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.quarterNetCash"
      ]
    },
    {
      "id": "irpfTotalQuarter",
      "op": "math.add",
      "args": [
        "$n.m130Due",
        "$n.currentRetentions"
      ]
    },
    {
      "id": "ivaCashOut",
      "op": "math.add",
      "args": [
        "$n.m303Due",
        "$n.ivaSoportado"
      ]
    },
    {
      "id": "outflowPart1",
      "op": "math.add",
      "args": [
        "$n.netPositive",
        "$n.quarterExpensesTotal"
      ]
    },
    {
      "id": "outflowPart2",
      "op": "math.add",
      "args": [
        "$n.ivaCashOut",
        "$n.irpfTotalQuarter"
      ]
    },
    {
      "id": "totalOutflow",
      "op": "math.add",
      "args": [
        "$n.outflowPart1",
        "$n.outflowPart2"
      ]
    },
    {
      "id": "hasData",
      "op": "logic.gt",
      "args": [
        "$n.totalOutflow",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "outflowDenom",
      "op": "logic.if",
      "args": [
        "$n.hasData",
        "$n.totalOutflow",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "netPctBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.netPositive",
        {
          "int": "10000"
        },
        "$n.outflowDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "expPctBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.quarterExpensesTotal",
        {
          "int": "10000"
        },
        "$n.outflowDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ivaPctBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.ivaCashOut",
        {
          "int": "10000"
        },
        "$n.outflowDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "irpfPctBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.irpfTotalQuarter",
        {
          "int": "10000"
        },
        "$n.outflowDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasSales",
      "op": "logic.gt",
      "args": [
        "$n.salesTotalBase",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "salesDenom",
      "op": "logic.if",
      "args": [
        "$n.hasSales",
        "$n.salesTotalBase",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "effTaxLoad1",
      "op": "math.add",
      "args": [
        "$n.totalReserveDue",
        "$n.currentRetentions"
      ]
    },
    {
      "id": "effTaxLoad",
      "op": "math.add",
      "args": [
        "$n.effTaxLoad1",
        "$in.retaCuota"
      ]
    },
    {
      "id": "effectiveRateRawBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.effTaxLoad",
        {
          "int": "10000"
        },
        "$n.salesDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasSales",
        "$n.effectiveRateRawBps",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "salesTotalBase",
      "ref": "$n.salesTotalBase",
      "type": "money"
    },
    {
      "id": "ivaRep21",
      "ref": "$n.ivaRep21",
      "type": "money"
    },
    {
      "id": "ivaRep10",
      "ref": "$n.ivaRep10",
      "type": "money"
    },
    {
      "id": "ivaRep4",
      "ref": "$n.ivaRep4",
      "type": "money"
    },
    {
      "id": "ivaRepercutido",
      "ref": "$n.ivaRepercutido",
      "type": "money"
    },
    {
      "id": "ivaSoportado",
      "ref": "$n.ivaSoportado",
      "type": "money"
    },
    {
      "id": "m303NetRaw",
      "ref": "$n.m303NetRaw",
      "type": "money"
    },
    {
      "id": "m303Due",
      "ref": "$n.m303Due",
      "type": "money"
    },
    {
      "id": "m303CarryForward",
      "ref": "$n.m303CarryForward",
      "type": "money"
    },
    {
      "id": "m303Status",
      "ref": "$n.m303Status",
      "type": "text"
    },
    {
      "id": "m303LawStatus",
      "ref": "$n.m303LawStatus",
      "type": "text"
    },
    {
      "id": "ytdIncome",
      "ref": "$n.ytdIncome",
      "type": "money"
    },
    {
      "id": "ytdDirectExpenses",
      "ref": "$n.ytdDirectExpenses",
      "type": "money"
    },
    {
      "id": "preliminaryYield",
      "ref": "$n.preliminaryYield",
      "type": "money"
    },
    {
      "id": "difficultyAllowance",
      "ref": "$n.difficultyAllowance",
      "type": "money"
    },
    {
      "id": "netYieldYtd",
      "ref": "$n.netYieldYtd",
      "type": "money"
    },
    {
      "id": "irpf20Gross",
      "ref": "$n.irpf20Gross",
      "type": "money"
    },
    {
      "id": "currentRetentions",
      "ref": "$n.currentRetentions",
      "type": "money"
    },
    {
      "id": "totalRetentionsYtd",
      "ref": "$n.totalRetentionsYtd",
      "type": "money"
    },
    {
      "id": "m130Raw",
      "ref": "$n.m130Raw",
      "type": "money"
    },
    {
      "id": "m130Due",
      "ref": "$n.m130Due",
      "type": "money"
    },
    {
      "id": "m130Status",
      "ref": "$n.m130Status",
      "type": "text"
    },
    {
      "id": "totalReserveDue",
      "ref": "$n.totalReserveDue",
      "type": "money"
    },
    {
      "id": "quarterExpensesTotal",
      "ref": "$n.quarterExpensesTotal",
      "type": "money"
    },
    {
      "id": "quarterNetCash",
      "ref": "$n.quarterNetCash",
      "type": "money"
    },
    {
      "id": "grossBilled",
      "ref": "$n.grossBilled",
      "type": "money"
    },
    {
      "id": "irpfTotalQuarter",
      "ref": "$n.irpfTotalQuarter",
      "type": "money"
    },
    {
      "id": "netPctBps",
      "ref": "$n.netPctBps",
      "type": "integer",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "expPctBps",
      "ref": "$n.expPctBps",
      "type": "integer",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "ivaPctBps",
      "ref": "$n.ivaPctBps",
      "type": "integer",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "irpfPctBps",
      "ref": "$n.irpfPctBps",
      "type": "integer",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "hasData",
      "ref": "$n.hasData",
      "type": "boolean"
    },
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "integer",
      "scale": 2,
      "unit": "%"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "totalReserveDue",
          "quarterNetCash"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "chart"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "ES-LAW-M303-CASE-1",
      "ES-LAW-M303-CASE-2",
      "ES-LAW-M303-CASE-3",
      "ES-LAW-M303-CASE-4",
      "ES-LAW-M303-CASE-5",
      "ES-M303-M130-MIXED-VAT",
      "ES-M130-DIFF5-CAP-2000",
      "ES-M130-RETENTION-15PCT",
      "ES-M130-YTD-2T",
      "ES-M303-IEEE754-HALF-UP-2150"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
