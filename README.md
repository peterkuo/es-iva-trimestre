# ES Quarterly IVA & M130 (`es-iva-trimestre`)

**Live App**: https://peterkuo.github.io/es-iva-trimestre/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable quarterly tax reserve calculator for Spanish freelancers (*autónomos*) in Spain (`ES` region only). Computes **Modelo 303** (IVA repercutido at 21% / 10% / 4% minus deductible IVA soportado) and **Modelo 130** (20% IRPF advance in *Estimación Directa Simplificada*, including RETA social security, 5% *gastos de difícil justificación* capped at €2,000/yr, and client IRPF withholdings 0% / 7% / 15%).

> **Disclaimer**: Local estimate only (Spain AEAT 2025–2026 constants). Not official tax, accounting, or legal advice. Always verify final filings on Sede Electrónica AEAT or with a qualified *gestor*.

## Features

- **Total Quarterly Reserve (`M303 + M130`)**: Instantly shows how much cash to set aside for Hacienda, alongside estimated net cash left after taxes and RETA, and the exact AEAT filing window (`1T–3T: 1–20 Apr/Jul/Oct`, `4T: 1–30 Jan`).
- **Modelo 303 (IVA)**: Supports sales split across `21%` (General), `10%` (Reducido), `4%` (Superreducido), and `0%` (Exempt / EU B2B), plus quick rate selection (`21% / 10% / 4%`) or manual € entry for *IVA soportado* and prior-quarter *IVA a compensar*.
- **Modelo 130 (IRPF 20%)**: Deducts business expenses, quarterly RETA (*cuota de autónomos*), the 5% *gastos de difícil justificación* allowance (toggleable in `?`), and client IRPF withholdings (`0% / 7% / 15%`), with optional YTD cumulative inputs in `?` for 2T–4T.
- **100% Local & Offline**: All figures stay in your browser `localStorage`. Zero external CDN dependencies, zero input tracking, works standalone via `offline.html`.
- **Languages**: Supports Spanish (`es`) and English (`en`) UI in Beta (`ES` region-specific).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/es-iva-trimestre/`. The request uses a fixed title and a random cache buster, excluding URL parameters, fragments, user inputs, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy; use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
