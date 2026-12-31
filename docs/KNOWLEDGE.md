# es-iva-trimestre 專案知識庫

> 任何接手 AI 必先完整讀完第一、二層，且嚴禁擅改第一層真人原話與憲法條款。

## 🎯 願景、憲法與真人原話（神聖不可動）
- **專案定位**：為西班牙自由工作者（*autónomos*）打造的極簡離線季度稅金預留試算器（`(A)` 類硬地區限定，`data-region="ES"`），一次算出 **Modelo 303（IVA 21%/10%/4% 銷項減進項）** 與 **Modelo 130（IRPF 20% 預繳）** 應預留給 Hacienda 的現金與實際稅後可用淨額。
- **品味與隱私底線**：依 `webapp-kit/docs/TASTE.md`，極簡無印風格、純 SVG 圖示與 `tabular-nums` 等寬數字、零 CDN、零上傳、所有帳務數字只存本機 `localStorage`；雙導流按鈕固定為「？」彈窗頂端 `#share` 與「？」彈窗底部 `#moreApps`（絕不放主頁）。

## 💡 給人看的技術真相與決策依據
- **Modelo 303 與 Modelo 130 的核心差異**：
  - **Modelo 303（IVA）是單季結算**，賣給歐盟 B2B 或免稅項目（0% IVA）不計入 IVA Repercutido，但**仍計入 Modelo 130 的應稅收入**；因此主畫面保留 `0% EU B2B`（西文 `0% UE / exento`）欄位，避免自由工作者漏算 IRPF 預留金。
  - **RETA（Cuota de autónomos）與 *gastos de difícil justificación*** 沒有進項 IVA（不減 M303），但 100% 扣減 Modelo 130 的淨利基數；在 *Estimación Directa Simplificada* 下，既有 `es-2025-2026-base` 基準採 **5% / 2.000 €/年上限**（可在「？」設定中切換開關）。
  - **法規異動待雙核（2027-01-01 查證）**：西班牙 **Real Decreto-ley 43/2026**（BOE 2026-11-25、2026-12-22 追認）將 2026 年度（含 4T）*gastos de difícil justificación* 調升為 **10% / 3.000 €**，並自 2027-01-01 起將前年度營業額 < 250.000 € 者之 Modelo 130 預繳率調降至 **19%**。本版 `v003` 依換代 SOP「架構換代與法規跨年分離」保留舊基準並公開揭露提示，待 `docs/LAW-SPEC.md` 擴充納入 Modelo 130 且完成 R0 雙核後再行更新費率。
  - **Modelo 130 法定為年初至今累計制（YTD）**：為守住 80/20 首屏 1 秒可用原則，主畫面預設以當季輸入直接試算（即 1T 情境），將進階的 `IVA a compensar` 與 `2T–4T 前期累計 YTD 欄位`收進「？」設定區，不干擾日常操作。
- **精度真相（為什麼換成 `calculator-kit` BigInt）**：舊版 JS `Math.round((x * 0.21 + Number.EPSILON) * 100) / 100` 在部分 2 位小數邊界會因 IEEE-754 二進位浮點誤差少算 €0.01（如 `€21.50 × 21% = €4.515` 舊版誤算為 `€4.51`，正確 `HALF_UP` 為 `€4.52`）；改用 `calculator-kit` 精確 BigInt 分／釐運算後，1,224 組三方對拍抓出並修正 16 筆此類缺陷。

## ⭐ 核心決策與踩坑解法
- `soportadoInput` 支援「點 `21% / 10% / 4%` 自動換算」與「直接輸入進項稅額自動切回 `Manual €`」，避免隱藏／切換多個 DOM 元素造成手機版跳動或孤兒控件問題。
- `#toast` 搭配 `<dialog>` 必加 `popover="manual"`（R098），確保複製摘要或 Reset Undo 提示不會被頂層對話框遮罩蓋住。
- `offline.html` 與 `history.mjs` 靜態安全掃描會攔截 JS 中任何 `src =` 或 `href =` 字樣（包含一般變數名 `const src = ...`），撰寫 `calc.js` 變數名時應避開 `src` / `href`。
- `CalculatorKit.checkLawReviewDue(LAW_META, now)` 回傳欄位為 `{ due, localDate }`（非 `overdue`），接入 `#reviewBanner` 時務必比對 `notice.due`。
- `engine.mjs` `parseFieldInput` 解析 `descriptor.json` 的 `money` 欄位時：`inputs[].default` 須填**主單位字串**（如 `"9000.00"`），而 `min` / `max` 與 `params` 常數須填**最小單位整數字串**（如 `"1000000000"`、`"200000"`）。
- `es-iva-trimestre.state.v1` 遷移至 `v2` 時保留 `v1` 讀寫無損鏡像，確保任何回退操作零資料遺失。

## 📥 近期收件區
- 2027-01-01（v003）：完成 A 軌 `calculator-kit` 同位取代（1,224 組三方對拍 0 退步／修 16 筆浮點誤差、`stability-lint --strict` 0/0、`stability-smoke` 8/8、雙端截圖自評 93/100），修復手機 `0% EU B2B` 截斷與全欄位非法草稿行內撤回，並投遞 RDL 43/2026 Modelo 130 R0 覆核提案。
