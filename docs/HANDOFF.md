# es-iva-trimestre 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ES Quarterly IVA & M130（中文：西班牙季度 IVA 與 Modelo 130；西文：IVA y Modelo 130 Trimestral）
- **Slug / Repo**：`es-iva-trimestre` / `https://github.com/peterkuo/es-iva-trimestre`（Public，分支 `main`）
- **正式網址**：`https://peterkuo.github.io/es-iva-trimestre/`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ES`**（`data-region="ES"`）。
- **語系政策**：依 `webapp-kit/languages.md` 開發與 Beta 期原則，UI 支援 `es` + `en`（其餘首選語系回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用西班牙（ES）。
- **目前版本**：`v003 · Beta`（`version.js` 為 `v003`，頁首純文字顯示 `v003 · Beta by TaiOne`）。

## A 軌 `calculator-kit` 同位取代紀錄（v003）
- **R0 驗證狀態**：`check-law-spec.mjs es-iva-trimestre --require-r0-verified` 通過（`R0-VERIFIED`，2 筆官方來源、5 組 spot checks、2 筆核驗日誌）。
- **架構換代**：
  - 單倉自含產出 `calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/{descriptor.json, calculator-kit.lock.json, calc-kit.css, runtime/*}`、`tools/oracles/index.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`（共 16 檔，零外部 `webapp-kit` 依賴）。
  - `calc.js` 改由 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)` 驅動（精確 BigInt 分／歐元釐計算），導出標準 `LAW_META`（`region: "ES"`、`reviewDue: "2027-01-15"`、`authority`、`officialUrl`）與 `checkReviewDue()`，並於 `app.js` 補上 `#reviewBanner` 低調黃條（消除 R130/R196 兩項 lint warn）。
  - 保留舊版 `calc.js` 為 `tools/legacy-calc-baseline.cjs` 供三方對拍回歸驗證。
  - **零功能閹割 Parity Matrix**：1T–4T 申報期、21%/10%/4%/0% EU B2B 銷售額、進項稅率快捷與 `Manual €` 自動切換、RETA、0%/7%/15% IRPF 預扣、`5% gastos de difícil justificación` 開關、`IVA a compensar`、2T–4T YTD 累計、SVG 分配條、`Copy summary`、`Reset + Undo`、`?` 彈窗內 `#share` / `#moreApps` / 語系選單與離線單檔全數保留。
- **儲存鍵無損遷移與回退**：
  - 保留 `es-iva-trimestre.language`。
  - `es-iva-trimestre.state.v1` → `es-iva-trimestre.state.v2` 採唯讀無損遷移；每次合法寫入同步維護 `v1` 無損鏡像，支援「升 v2 → 編輯 → 退回 v1 → 編輯 → 再升 v2」雙向零遺失；毀損或未來版本 `v2` 不會被覆寫。
- **草稿防呆與視覺修繕**：
  - 全部 12 個金額欄位皆接入 `CalculatorKit.parseStrictInputNumber`（拒空值、負數、歐式逗號小數、超過 2 位小數與超上限），非法時顯示行內 `role="alert"`、標記 `aria-invalid`、主卡不隱藏改為撤回輸出 `—` 並停用 `#copySummary`。
  - 依 `docs/REVIEW.md` 將 `0% Exempt / EU B2B` 精簡為 `0% EU B2B`（西文 `0% UE / exento`）並允許標籤換行，消除 `390×844` 手機端省略號截斷。
- **隱私與安全**：`privacy.share: "none"`（`shareFields: []`），`#share` 僅分享乾淨網址，絕不洩漏私密帳務。

## 法規跨年與待辦提醒（重要！）
- **架構換代與法規跨年分離（SOP 第 5 步）**：本版 `v003` 先在既有 `es-2025-2026-base` 制度參數下完成同位取代（M303 21%/10%/4%/0% 完全對齊 `docs/LAW-SPEC.md`；M130 維持 20% 預繳與 5%／€2,000 上限基準）。
- **已查獲新頒布法規待 R0 雙核跟進**：西班牙 **Real Decreto-ley 43/2026**（2026-11-25 刊載 BOE，2026-12-22 國會追認、2026-12-24 公告）已修正 Modelo 130：
  - **2026 年度（含 4T 2026）**：*gastos de difícil justificación* 暫時由 5%／2.000 € 調升至 **10%／3.000 €**（休達 15%）。
  - **2027-01-01 起**：前一年淨營業額 < 250.000 € 之估計直接制業者，Modelo 130 預繳率由 **20% 降至 19%**（部分 < 85.000 € 符合條件者可豁免）。
  - 已透過 `audit.mjs submit` 投遞共通待審區，請法規 R0 窗口擴充 `docs/LAW-SPEC.md` 納入 Modelo 130 並執行雙核後再行獨立升版更新費率。

## 已測項目與結果（v003）
- `check-law-spec.mjs es-iva-trimestre --require-r0-verified`：PASS（`R0-VERIFIED`）
- `node tools/prepare-preview.mjs`：`Preview v003`，重建零 CDN `offline.html`
- `node --test tools/verify.mjs tools/migration-diff.test.mjs`：**25/25 PASS**
  - 三方對拍（舊引擎 × `calculator-kit` × 獨立 BigInt Oracle）：**1,224 組**（`oracleVerifiedCount: 1224`、`dualEngineMatchedCount: 1208`、**`legacyBugsFixedCount: 16`**、0 退步、0 雙方皆錯、0 未決差異；抓出並修正舊版 IEEE-754 浮點 `21.50 × 21% = 4.51 → 4.52` 等 16 筆邊界進位缺陷）
  - 獨立 Oracle 案例：11/11 PASS
  - 故意破壞突變測試：6/6 攔截
  - `v1 ↔ v2` 雙向無損遷移與回退演練：PASS
  - `LAW_META` 與 `reviewDue`（2027-01-15）邊界測試：PASS
- `verify-calc-app.mjs es-iva-trimestre --require-law-spec --smoke`：PASS（`oracleCount: 11`、`r230Checks: 5`、`stability-lint --strict`: **0 error / 0 warn / 1 info**、`stability-smoke`: **8/8 gates**）
- 無頭 Chrome 雙端實測與截圖自評（評審團 2.1：**93 / 100**，0 P0 / 0 P1）：
  - `1280×800` 與 `390×844` 零溢位、全部可見控件 ≥ 44×44px（`tinyCount: 0`）、`0% EU B2B` 無截斷（`sales0Truncated: false`）
  - `-50` 非法草稿行內警告、輸出撤回 `—`、主卡不跳動、停用 `#copySummary`
  - `?lang=es` 與 `?` 彈窗 R098 頂層 `#toast` 正常顯示、含 RDL 43/2026 說明
  - `file://offline.html` 計算 `€2,949.00` 零錯誤；瀏覽器實測 `v1 → v2` 自動遷移載入無損（`€2,429.00`）
  - `consoleErrors: []`、`pageErrors: []`

## GitHub 發布紀錄
- 2026-12-26（v001）：首發建倉與 Pages 部署（`https://peterkuo.github.io/es-iva-trimestre/`）。
- 2026-12-27（v002）：補齊 R105/R154 CSS 防護。
- 2027-01-01（v003）：A 軌 `calculator-kit` 同位取代完成、通過全套自動化與雙端視覺驗收，待提交推送並以 `publish-app.mjs es-iva-trimestre --sync --queue` 投遞 `directory-queue`。
