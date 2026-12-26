# es-iva-trimestre 專案知識庫

> 任何接手 AI 必先完整讀完第一、二層，且嚴禁擅改第一層真人原話與憲法條款。

## 🎯 願景、憲法與真人原話（神聖不可動）
- **專案定位**：為西班牙自由工作者（*autónomos*）打造的極簡離線季度稅金預留試算器（`(A)` 類硬地區限定，`data-region="ES"`），一次算出 **Modelo 303（IVA 21%/10%/4% 銷項減進項）** 與 **Modelo 130（IRPF 20% 預繳）** 應預留給 Hacienda 的現金與實際稅後可用淨額。
- **品味與隱私底線**：依 `webapp-kit/docs/TASTE.md`，極簡無印風格、純 SVG 圖示與 `tabular-nums` 等寬數字、零 CDN、零上傳、所有帳務數字只存本機 `localStorage`；雙導流按鈕固定為「？」彈窗頂端 `#share` 與「？」彈窗底部 `#moreApps`（絕不放主頁）。

## 💡 給人看的技術真相與決策依據
- **Modelo 303 與 Modelo 130 的核心差異**：
  - **Modelo 303（IVA）是單季結算**，賣給歐盟 B2B 或免稅項目（0% IVA）不計入 IVA Repercutido，但**仍計入 Modelo 130 的應稅收入**；因此主畫面保留 `0% Exento / UE` 欄位，避免自由工作者漏算 IRPF 預留金。
  - **RETA（Cuota de autónomos）與 5% *gastos de difícil justificación*** 沒有進項 IVA（不減 M303），但 100% 扣減 Modelo 130 的淨利基數；在 *Estimación Directa Simplificada* 下，5% 困難舉證扣除法定年度上限為 **2.000 €/年**（可在「？」設定中切換開關）。
  - **Modelo 130 法定為年初至今累計制（YTD）**：為守住 80/20 首屏 1 秒可用原則，主畫面預設以當季輸入直接試算（即 1T 情境），將進階的 `IVA a compensar` 與 `2T–4T 前期累計 YTD 欄位`收進「？」設定區，不干擾日常操作。

## ⭐ 核心決策與踩坑解法
- `soportadoInput` 支援「點 `21% / 10% / 4%` 自動換算」與「直接輸入進項稅額自動切回 `Manual €`」，避免隱藏／切換多個 DOM 元素造成手機版跳動或孤兒控件問題。
- `#toast` 搭配 `<dialog>` 必加 `popover="manual"`（R098），確保複製摘要或 Reset Undo 提示不會被頂層對話框遮罩蓋住。

## 📥 近期收件區
- 2026-12-27：v001 · Beta 初版建立，通過靜態與無頭煙霧驗收，待 GH 發布員統一建倉與上線。
