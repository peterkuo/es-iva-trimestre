# LAW-SPEC: Spain 2026 Quarterly VAT Return (Modelo 303 — IVA 21% / 10% / 4%) (`es-iva-trimestre`)

## 1. Metadata & Effective Window
- **App Slug**: `es-iva-trimestre`
- **Jurisdiction**: Spain (ES — Agencia Tributaria / AEAT)
- **Statute / Scheme**: Ley 37/1992 del IVA & Modelo 303 — Standard 21%, Reduced 10%, Super-Reduced 4% VAT Rates; Quarterly Settlement = IVA Repercutido (Output) - IVA Soportado Deducible (Input)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Agencia Tributaria (AEAT / agenciatributaria.es) | Modelo 303 — IVA Autoliquidación Trimestral (IVA devengado / repercutido menos IVA deducible / soportado) | https://sede.agenciatributaria.gob.es/Sede/procedimientoini/G414.shtml |
| S2 | Agencia Tributaria (AEAT) | Tipos impositivos del IVA (21 % general, 10 % reducido, 4 % superreducido) | https://sede.agenciatributaria.gob.es/Sede/iva.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `netSalesEur` | number | `>= 0` | `10000` | Quarterly net taxable sales (*base imponible*) in EUR. |
| `vatRatePct` | enum | `21` \| `10` \| `4` \| `0` | `21` | Applicable Spanish IVA rate. |
| `deductibleInputVatEur` | number | `>= 0` | `500` | Total deductible *IVA soportado* on quarterly business purchases. |
| `priorQuarterCreditEur` | number | `>= 0` | `0` | Carried-forward negative IVA credit (*cuotas a compensar de periodos anteriores*). |

### 3.2 Core Statutory Constants (2026 Ley del IVA, S1, S2)
1. **IVA Rates**: **`21%`** general, **`10%`** reduced, **`4%`** super-reduced, **`0%`** exempt.
2. **Modelo 303 Result**: `resultEur = ivaRepercutido - deductibleInputVatEur - priorQuarterCreditEur` (`> 0` payable *a ingresar*; `< 0` credit *a compensar* or Q4 refund *a devolver*).

### 3.3 Exact Calculation Algorithm
```text
ivaRepercutidoEur = round2(netSalesEur * (vatRatePct / 100))
modelo303ResultEur = round2(ivaRepercutidoEur - deductibleInputVatEur - priorQuarterCreditEur)
status = (modelo303ResultEur > 0) ? 'a_ingresar' : ((modelo303ResultEur < 0) ? 'a_compensar' : 'cero')
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (21% IVA on €10,000 sales, €500 input IVA -> repercutido €2,100, payable €1,600.00)**: `netSalesEur=10000, vatRatePct=21, deductibleInputVatEur=500, ivaRepercutidoEur=2100, modelo303ResultEur=1600, status=a_ingresar` (S1, S2).
2. **Case 2 (10% reduced IVA on €10,000 sales, €0 input -> €1,000.00 payable)**: `netSalesEur=10000, vatRatePct=10, deductibleInputVatEur=0, ivaRepercutidoEur=1000, modelo303ResultEur=1000` (S2).
3. **Case 3 (4% super-reduced IVA on €10,000 sales, €0 input -> €400.00 payable)**: `netSalesEur=10000, vatRatePct=4, deductibleInputVatEur=0, ivaRepercutidoEur=400, modelo303ResultEur=400` (S2).
4. **Case 4 (Negative Modelo 303: €1,050 output IVA - €1,500 input IVA -> -€450.00 a compensar)**: `netSalesEur=5000, vatRatePct=21, deductibleInputVatEur=1500, modelo303ResultEur=-450, status=a_compensar` (S1).
5. **Case 5 (Prior-quarter credit applied: €2,100 output - €600 input - €500 prior credit -> €1,000.00 payable)**: `netSalesEur=10000, vatRatePct=21, deductibleInputVatEur=600, priorQuarterCreditEur=500, modelo303ResultEur=1000` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain 2026 Modelo 303 quarterly IVA (21%/10%/4%, repercutido minus soportado and prior credits) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B4 ES-FR | `verified-enacted-in-force` | MATCH (LOW): calc.js computeQuarterlyTaxes matches 2026 21%/10%/4%/0% IVA rates and Modelo 303 netting across all 5 spot checks. | S1, S2 |
