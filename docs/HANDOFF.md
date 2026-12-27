# es-iva-trimestre 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ES Quarterly IVA & M130（中文：西班牙季度 IVA 與 Modelo 130；西文：IVA y Modelo 130 Trimestral）
- **Slug / Repo**：`es-iva-trimestre` / `peterkuo/es-iva-trimestre`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ES`**（Spain / `data-region="ES"`）。
- **語系政策**：依 `webapp-kit/languages.md` 開發與 Beta 期原則，產品內文 UI 支援 `es` + `en`（其餘首選語系回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用西班牙（ES）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生 `icons/app-{180,192,512}.png`、`node tools/prepare-preview.mjs` 確認 `v001` 並建置零 CDN 單檔 `offline.html`。
- `offline.html` 完整保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）兩項白名單外部連結與完整 MIT License；`#share` 依 R053 置於「？」說明彈窗頂端，主頁絕不放 `#moreApps`。

## 本機預覽與測試指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-iva-trimestre --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-iva-trimestre
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**已完成本機 Git 初始化（`main`）與完整驗收提交；待「GH 發布員」統一建倉、推送 `origin/main`、啟用 GitHub Pages、線上驗收並投遞 `directory-queue`（附 `data-region="ES"` 與 `Beta` 標籤）。**
- **預期正式網址**：`https://peterkuo.github.io/es-iva-trimestre/`（公開 Public Repo `peterkuo/es-iva-trimestre`，`main` `/` 根目錄 Pages 部署）
- **Local 測試清單**：已透過 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add es-iva-trimestre "ES Quarterly IVA & M130"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192`、`512`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 Modelo 303 `21%/10%/4%/0%` 銷項／進項／負值結轉、Modelo 130 20% 預繳、5% 困難舉證上限 €2,000/yr、15% 預扣、YTD 累計、`es`+`en` 語系回退、18 語系 `directory-names.json`、`#moreApps` / `#feedback` 白名單、SW 與預覽白名單一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-iva-trimestre --strict`：PASS（`0 error(s), 0 warn(s)`）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-iva-trimestre`（於 `concurrency-gate` 槽位保護下執行）：PASS（`5/5 gates`：clean-load、corrupt-storage、3 viewports overflow、offline-mode、rapid-clicks）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` `?lang=es`、`390x844` 21 顆可見控件觸控尺寸 ≥ 44×44px 與中心點無遮擋、Reset + Undo、`?` 彈窗 `#share` 與 `#moreApps`、`file://offline.html`）：ALL PASS（0 錯誤、0 溢位）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明確標示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 官方常數依據（2025–2026）：AEAT Modelo 303（Ley 37/1992 del IVA：`21%` General / `10%` Reducido / `4%` Superreducido / `0%` Exento·UE）、Modelo 130（LIRPF / RIRPF Art. 109–110 *Estimación Directa Simplificada*：20% 季度累計淨利預繳、5% *gastos de difícil justificación* 上限 2.000 €/年、0%/7%/15% 預扣與 1T–4T 申報期 `1–20 abr/jul/oct` 及 `1–30 ene`）。

## 已知限制與下一步
- 不含特定區域例外或複雜資產折舊／比例分攤（*prorrata de IVA*）細項，僅涵蓋自由工作者標準日常試算情境。
- 下一步：由 GH 發布員排隊建倉與推送；未來轉正（移除 `Beta`）前須補齊 18 語系 UI 翻譯與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T23:11:43.640Z
- **GitHub 儲存庫**：https://github.com/peterkuo/es-iva-trimestre（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/es-iva-trimestre/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs es-iva-trimestre --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
