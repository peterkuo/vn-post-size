# vn-post-size 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `vn-post-size` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓越南國內電商賣家與寄件人，在手機上 1 秒算出 VNPost / Viettel Post / GHTK 的體積重（`L×W×H÷6000`）與實際重量取大值，避免紙箱過大被加收體積重或觸發超規／大件（cồng kềnh / BBS）費用。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`VN`)**：專為越南國內快遞（VNPost / Viettel Post / GHTK）規格設計，公開清單標記 `data-region="VN"`。
- **語系規則**：Beta 期介面語系維持 `vi`（越南文）＋ `en`（英文），其餘語系回退 `en`；`tools/directory-names.json` 維持全 18 語系。
- **雙導流與極簡底線**：`#moreApps` 固定放「？」彈窗底部（與 `#feedback` 並列）；本工具屬純個人／賣家計算器，依 R053 將 `#share` 放「？」彈窗頂端，守住主頁極簡。
- **100% 本機試算＋明確免責**：所有尺寸重量僅存本機 `localStorage`，零上傳、零外部 CDN，並於結果區與「？」頁面明示免責聲明與 2025–2026 官方常數來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「VNPost / Viettel Post / GHTK domestic parcel volumetric weight (L*W*H/6000) vs actual weight and oversized limit checker」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜越南三大快遞除數與大件門檻差異｜VNPost 定義體積超過 6,000 cm³/kg 為輕拋貨（`÷6000`，單邊 ≤150 cm、長＋最大周長 ≤300 cm、≤30 kg）；Viettel Post 航空快遞用 `÷6000`、陸運／省際常用 `÷4000–5000`，且三邊和 `L+W+H ≥ 100 cm` 或 `>15 kg` 即進大件級距；GHTK Express 上限為單邊 `100 cm`／`20 kg`（`÷6000`），超過須改用 BBS 大件服務（`÷4000`、上限 `150 cm / 50 kg`）。｜預設採三家業者快選鈕＋除數快切（`÷6000 / ÷5000 / ÷4000`），選業者自動套用預設 `6000`，同時允許使用者切換除數以對應陸運／BBS。
- `2026-12-27`｜離線封存與 `localStorage` 隔離｜`tools/history.mjs` 的 `fixedHTML` 嚴格檢查只能使用 `localStorage.getItem/setItem/removeItem`，且 `offline.html` 不可含 `#moreApps` 與 `#feedback` 以外之任何 `href`/`src`。｜SVG 圖示與等角立體箱皆純內聯繪製，狀態只用標準 `localStorage.getItem`/`setItem` 包 `try/catch`。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜加入「避免體積重最大高度（Max H）」提示｜電商賣家常可裁矮紙箱高度來貼近商品；算出 `floor((actualKg * divisor) / (L * W))` 讓使用者一眼知道把箱高壓低幾公分即可省下體積重加價。

### 🚫 故意不做／已否決方案
- 不內建越南 63 省市互寄動態運費表（各家每季隨燃油與促銷調整資費表且地區組合龐大，易誤導為最終結帳金額；專注於體積重與尺寸超規精準檢核）。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）

- 2026-12-28 · 越南包裹 150、151、0、1 cm 交替檢查，無效時停止顯示與複製。VNPost 規格頁未載生效日，保留 null，不推定民營業者各合約之條款。 法規複查日依適用地區日曆判定，與法定失效日分開。
