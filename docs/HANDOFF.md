# wind-chime 專案交接

## 目標與使用情境
- **鐵風鈴短冊（Iron Wind Chime）**：以南部鐵風鈴與素色和紙短冊為靈感的極簡純靜態 Web App。
- 發送端挑選 6 種自然低彩度和紙色與一句簡短不肉麻的問候（上限 60 字），編進 URL hash（`#`）分享；接收端 1 秒開啟，輕撥風鈴或開啟微風，WebAudio 即時合成清澈鐵器泛音餘韻並觸發物理阻尼擺動與短冊 3D 翻面浮現問候。無字時亦可純粹聽風鈴靜心。
- **裝置定位**：全裝置可用，行動裝置單手直握優先（主按鈕 ≥ 44×44px），桌面滑鼠／鍵盤與橫屏皆已驗收。

## 使用者已確認的偏好、專案例外及原因
- **全權自主開發與發布授權**：使用者已由總控明確授權直接開工、本機 Git 提交、推送 GitHub 並啟用 Pages、送入公開目錄投遞箱與標準收尾。
- **Beta 試作標記**：首版為 `v001 · Beta`（`version.js` 維持 `const RELEASE = 'v001';` 以相容共用工具，頁首顯示 `v001 · Beta by TaiOne`）。
- **R053 分享歸類**：屬互動／帶參數卡片型 App，因此主畫面底部 dock 保留「寫短冊」（含複製連結與原生分享）按鈕，並在「？」偏好區亦提供「複製目前風鈴連結」。
- **多份主畫面圖示**：本工具只保存極簡偏好（語系、音色、靜音），問候內容走 URL hash，不具多組紀錄隔離需求，故不另加多份安裝教學。
- **無聲音訊防休眠**：完全不使用無聲音訊保活、背景噪音振盪器或 Wake Lock。

## 檔案分工、資料保存、版本與快取機制
- `index.html` / `style.css` / `app.js`：主畫面 SVG 鐵風鈴、3D 和紙短冊、耦合阻尼擺物理引擎、WebAudio 泛音合成（`classic` / `deep` / `crisp`）、URL hash 編解碼（`color`/`p`、`text`/`m`、`voice`）、撰寫與分享對話框、全域錯誤逃生列。
- `locales.js`：完整 18 語系翻譯（含 `en`、`zh-TW` 精修短句與 18 語系系統說明外殼）。
- `site.js` / `download.js` / `versions.js` / `sw.js` / `manifest.webmanifest`：沿用 `webapp-kit` 標準（瀏覽器自動更新、安裝版手動更新、快取隔離、GoatCounter 固定路徑 `/wind-chime/`、按需載入歷史版本）。
- **資料保存**：僅以 `localStorage` 的 `getItem`/`setItem`/`removeItem`（全包 `try/catch`）保存 `wind-chime.prefs.v1`（`schemaVersion: 1`, `voice`, `muted`）與 `wind-chime.language`；**絕不**將接收到的他人短句寫入 `localStorage`、`document.title` 或統計。
- **版本**：`v002`（畫面顯示 `v002 · Beta`）。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/offline.mjs`（或 `node tools/prepare-preview.mjs`）產生零依賴 `offline.html`。
- 離線白名單：僅保留 `#feedback`（`https://peterkuo.github.io/webApps/feedback/?...`）與 `#moreApps`（`https://peterkuo.github.io/webApps/`）兩條點擊才外開的連結，已通過 `tools/verify.mjs` 與 `tools/history.mjs` 檢查。
- 授權與素材：100% TaiOne 原創程式、SVG 與零依賴 `tools/icons.mjs` 繪製圖示，MIT License；WebAudio 即時合成零音檔，零外部 CDN。詳見 `docs/RIGHTS.md`。

## 本次更新的通用偏好與範本同步狀態
- 2026-12-25：新建自 `webapp-kit` 最新範本，完整閱讀 `AGENTS.md`、`design.md`、`languages.md`、`legal.md`、`publishing.md`、`docs/TASTE.md`，已寫入 `.webapp-kit` 基準與 `docs/WEBAPP-RULES.md` 快照。
- 修正範本中 `site.js` 對首個 `<dialog>` 的假設（改查 `#helpDialog` 與 `#composeDialog` 未送出草稿保護）。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **Local 測試清單（`webApps.html`）**：待下方指令登記並刷新確認。
- **GitHub 公開目錄（`webApps`）**：待 GitHub 建倉節流冷卻結束、推送並確認 Pages 上線後，執行 `publish-app.mjs wind-chime --publish --auto-queue` 送入投遞箱。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫自動化檢查：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs wind-chime --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs wind-chime
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 預期儲存庫：`https://github.com/peterkuo/wind-chime`（公開，分支 `main`，Pages 來源 `main` 根目錄）
- 預期正式網址：`https://peterkuo.github.io/wind-chime/`
- 目前狀態：等待 `gh-throttle.mjs` 冷卻結束後建立並發布。

## 如何查核線上版本與本機待發布內容
- 正式站發布後比對 `git rev-parse HEAD`、`git ls-remote origin refs/heads/main`，並查核正式網址 `index.html`、`version.js`、`offline.html`、`history/index.json`（HTTP 200）。

## 統計、搜尋驗證及索引狀態
- GoatCounter 端點已設定為固定路徑 `/wind-chime/`，排除 query 與 hash；本機預覽與離線版不啟用。
- 正式站驗證與搜尋索引狀態：尚未發布／尚未驗證。

## 已測項目與結果、實機待測項目
- **v002 修繕（2026-12-26，依 `docs/REVIEW.md` 完成 Top 3 與關鍵 Bug）**：
  - Top Layer 回饋（R098）：`#toast` 改為 `popover="manual"`，並於 `#composeDialog` 與 `#helpDialog` 新增 inline status（`#composeStatus`、`#helpStatus`、`#helpShareUrlWrap`）與按鈕短暫 `已複製 ✓` 回饋；按 `#copyLinkBtn` 同步掛上主舞台預覽。
  - 防誤清與草稿邊界（R099）：`#blankBtn` 改為僅清空對話框草稿不偷洗主舞台與 `location.hash`；區分他人來信（`slipIsIncoming`）回寄預設空白草稿；套用或關閉未編輯對話框時清空 `#noteInput` 讓 `canApplyUpdate()` 恢復正常。
  - 背面翻回與互動物理：解除 `#slipText` 全面封鎖（無拖曳且未選字時輕點即可翻回正面，並強化 `click` 時 `ensureAudio()` 解鎖）；補齊全域 `Space` / `Enter` 敲響快捷鍵；`scheduleNextGust()` 升級為 65% 無聲輕風微晃 + 35% 陣風清響（連續最多 4 次無聲）；補齊 32–60 字直排短冊自適應字級（`is-long` / `is-dense`）與 `.sample-chip` 恢復 44px 觸控高度（R100）。
  - 已重建 `offline.html` 並全數通過：`node --test tools/verify.mjs` **19/19 PASS**、`stability-lint.mjs wind-chime --strict` **PASS（0 error, 0 warn）**、`stability-smoke.mjs wind-chime` **PASS（5/5 gates）**。
- `node --test tools/verify.mjs`：**19/19 PASS**
- `stability-lint.mjs wind-chime --strict`：**PASS（0 error(s), 0 warn(s)）**
- `stability-smoke.mjs wind-chime`：**PASS（5/5 gates）**
- 無頭 Edge 深度檢查（`1280×800` 桌機、`390×844` 手機直屏、`844×390` 手機橫屏）：**11/11 PASS，0 console/page error**（含 `v001 · Beta by TaiOne` 署名、全按鈕 ≥ 44×44px、`#color=ai&text=...` 封緘印記 SVG 顯示與直排中文翻面、`de` 橫屏與 `ar` RTL 無水平溢位、Compose 6 色票與 3 範例短語、Help `#feedback` 與 `#moreApps` 連結、`file://offline.html` 互動與離線標記）。
- 視覺截圖人工複核：已檢視桌機空白態、手機封緘態、手機翻面直排中文態、寫短冊彈窗與 `icons/app-192.png`，並修正懸線頂端漸層淡出、圓形霰紋圖示與 `SVGElement.hidden` 顯示缺陷。
- **待實機測試項目**：iPhone Safari 實機音色、靜音開關行為、觸控長按選字與複製、加入主畫面獨立安裝模式與手動更新按鈕、Android Chrome 安裝提示。

## 已知限制與下一步
- 下一步：待 GitHub 建倉冷卻結束（`gh-throttle.mjs`），建立公開儲存庫 `peterkuo/wind-chime`、推送 `main`、啟用 Pages、驗證線上 200、送入公開目錄投遞箱、刷新 Local 清單、更新本檔紀錄並釋放寫入鎖。
- 日後轉正（移除 `Beta`）前須先通過 5 角色黑盒假人驗貨（Persona QA）。

- 2026-12-27 (v003): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v004 wave4 WIND-CHIME-P2-001

短冊按 Unicode 碼點計數與限制。 Chrome 本機模擬，未驗實機或獨立複驗。 證據見 _codex-review/lifecycle-20261229/phase6/wave4/T2/wind-chime.json。未提交或發布。

## v004 靜態覆核

縮減手機安全區外留白、語言選單移入說明頂端、剪貼簿拒絕時嘗試選取複製，仍失敗走原替代流程、明確指定說明視窗。Chrome 桌機與手機模擬、網頁與離線回測，未用真實硬體。見 _codex-review/lifecycle-20261229/phase9/T2/wind-chime.json，待獨立複驗，未提交或發布。

## v004 實景窗邊背景與構圖鎖定升級（已通過評審團 2.1 `95 / 100`）
- 原封接入 `R230` 核准母版 `./real-backdrop.js`（`mode: 'dom', anchor: 'top', domContactShadow: false`，`stageEl` 精準綁定 `#chimeStage .stage-anchor`，`dialog` 綁定 `#helpDialog`，背景設定面板錨定於 `#helpDialog` 首屏頂端），避免底部出現桌面落影圓斑並確保移動縮放時不牽動 `<header>`、`.dock`、`#statusHint`、`#toast` 與雙 `<dialog>`。
- `style.css` 新增 `html.rb-dom-active` 背景透明化與明暗色調（`data-rb-tone="light"|"dark"`）毛玻璃膠囊襯底，讓鐵風鈴與和紙短冊自然懸掛於實景窗前照片上且控制列清晰易讀；錯誤逃生重置同步清除 `wind-chime.backdropCfg`。
- `tools/history.mjs` 與 `tools/verify.mjs` 補齊 `indexedDB.open(` 封存前綴隔離驗證；`locales.js` 全 18 語系（對齊 `real-backdrop.js` 實際按鈕名稱）、`index.html` 預設英文與 `sw.js` 離線快取清單同步更新。
- 驗證與評審紀錄：`node --test tools/verify.mjs` **19/19 PASS**、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 PASS**、獨立唯讀評審團 2.1（`R227 r2`）總體質 **`95 / 100`**、實景環境融合 **`96 / 100`**（**0 P0 / 0 P1**）。
