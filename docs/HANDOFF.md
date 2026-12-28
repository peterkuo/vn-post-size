# vn-post-size 接手紀錄

## 專案定位與地區標記
- **產品名稱**：VN Post Volumetric Weight（中文：越南國內快遞體積重試算）
- **Slug / 預期 Repo**：`vn-post-size` / `peterkuo/vn-post-size`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`VN`**（Vietnam，公開清單 `webApps` 標記 `data-region="VN"`）。
- **語系政策**：Beta 期產品內文 UI 僅提供目標國母語（`vi`）與英文（`en`），其餘首選語系回退 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附越南地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。
- **雙導流按鈕配置**：`#moreApps`（`https://peterkuo.github.io/webApps/`）固定放「？」彈窗底部（與 `#feedback` 並列）；依 R053 純個人／賣家試算工具規範，`#share` 放「？」彈窗頂端。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生圖示（`icons/app-180.png`、`192.png`、`512.png`）。
- 已執行 `node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`（僅保留 `#moreApps` 與 `#feedback` 精確白名單外部連結，含完整 MIT License）。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs vn-post-size --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs vn-post-size
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**已完成本機乾淨提交，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**。
- **預計 GitHub 儲存庫**：`https://github.com/peterkuo/vn-post-size`（Public，主分支 `main`）
- **預計 Pages 正式網址**：`https://peterkuo.github.io/vn-post-size/`（`main` `/` 根目錄部署，HTTPS 強制）
- **Local 測試清單**：已透過 `catalog.mjs --add vn-post-size "VN Post Volumetric Weight"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180/192/512 原創 PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步建置零 CDN `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 體積重 `÷6000/÷5000/÷4000` 與 VNPost / Viettel Post / GHTK 超規／大件邊界測試、`(A)` 類 `vi`+`en` 語系回退、18 語系 `directory-names.json`、`#moreApps` + `#feedback` 白名單、SW 快取一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs vn-post-size --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs vn-post-size`（於 `concurrency-gate.mjs --max 3` 保護下執行）：PASS（5/5 gates）

## 免責與 2025–2026 官方常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026 越南國內快遞業者公開規範）：
  - **VNPost / EMS**：`L×W×H ÷ 6000`，單邊 ≤ 150 cm，`L+2(W+H) ≤ 300 cm`，標準上限 30 kg。
  - **Viettel Post**：航空／快遞 `÷ 6000`（陸運／省際常用 `÷ 4000–5000`），三邊和 `L+W+H ≥ 100 cm` 或 `> 15 kg` 觸發大件／cồng kềnh（最大 150 cm / 30 kg）。
  - **GHTK**：Express `÷ 6000`（單邊 ≤ 100 cm、≤ 20 kg），超限須轉 BBS 大件服務（`÷ 4000`，最高 150 cm / 50 kg）。

## 已知限制與下一步
- 實務上各家業者可能採 0.5 kg 進位或偏遠／特別貨品附加費，本試算以公開體積重與超規門檻為基準。
- **下一步**：由常駐「GH 發布員」依序執行 `gh repo create`、推送 `main`、啟用 Pages 與投遞 `directory-queue`（`data-region="VN"`、`Beta` 標籤）。轉正（移除 `Beta`）前可補齊 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

- 2026-12-27 (v001): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## 2026-12-28 · v001 Beta · VN 首發前修繕（待獨立複驗與 GH 發布員）

- 越南包裹 150、151、0、1 cm 交替檢查，無效時停止顯示與複製。VNPost 規格頁未載生效日，保留 null，不推定民營業者各合約之條款。
- 語言選單移至說明，修正手機安全區、欄寬與桌機配置。年度資料見 calc.js 的 LAW_META，依 UTC+7 判斷複查日期，到期顯示黃條並保留試算。
- verify 與 regression 共 21 項通過，嚴格 lint 0 錯誤 0 警告，smoke 8/8。Edge 桌機 1280×800、手機 390×844 模擬與操作截圖評審 2.1 得 94/100，零 P0／P1。R203 見下。
- R105、R110、R099、R053、R203 通過。輸入尺寸和實重即算，31 公斤超重與尺寸警示分開。P2 包裝建議高度僅列整數。
- 保留原始 docs/REVIEW.md 作為早期設計紀錄。維持雙語 Beta、公開名稱 18 語，僅本機交付，待同一提交獨立通過後由 GH 發布員處理。
