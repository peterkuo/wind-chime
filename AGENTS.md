# wind-chime 專案規則

此為獨立的 GitHub Pages 純靜態 Web App「鐵風鈴短冊」（Iron Wind Chime）。先讀共用庫 `../webapp-kit/AGENTS.md` 及其共用章節（`design.md`、`languages.md`、`legal.md`、`publishing.md`、`docs/TASTE.md`）。無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案使用繁體中文溝通，公開 README 與預設 HTML 使用英文。

- 開工順序：`README.md` → `docs/HANDOFF.md` → `docs/KNOWLEDGE.md`（必先讀完第一層與第二層，絕不擅改真人原話與憲法）→ `docs/RIGHTS.md` → Git 狀態。嚴格隔離不讀其他專案。
- 開發預覽：`node tools/prepare-preview.mjs` 準備版號與 `offline.html`（`version.js` 嚴格保持 `const RELEASE = 'v001';` 格式，頁首顯示 `v001 · Beta by TaiOne`），再跑 `node --test tools/verify.mjs` 與共用庫 `stability-lint.mjs`、`stability-smoke.mjs`。
- 發布：`node tools/publish.mjs` 沿用已預覽版號，透過共用庫 `publish-app.mjs wind-chime --publish --auto-queue` 送入公開目錄投遞箱。

## 本專案特有設計與例外

- **零音檔 WebAudio 合成**：以 `AudioContext` 即時合成南部鐵風鈴泛音餘韻與微弱拍音（`classic` / `deep` / `crisp`），絕不使用音檔、無聲音訊防休眠或背景常駐振盪器。
- **URL hash 隱私問候**：和紙色（`color`/`p`）、短句（`text`/`m`，上限 60 字）與音色（`voice`）僅編進 URL `#` fragment，絕不上傳、不寫入 `document.title` 或統計；接收端不將他人短句寫入 `localStorage`。
- **R053 分享配置**：屬互動／帶參數卡片型 App，因此主畫面底部 dock 保留「寫短冊」（Compose / Copy link / Share）核心入口，同時「？」設定區亦提供複製當前風鈴連結。
- **R042 離線白名單**：`tools/verify.mjs` 與 `tools/history.mjs` 的離線檢查僅放行 `#feedback`（`https://peterkuo.github.io/webApps/feedback/?...`）與 `#moreApps`（`https://peterkuo.github.io/webApps/`）兩條使用者主動點擊才會外開的連結，其餘外部 `href`/`src` 一律禁止。
- **Beta 標記**：首版標記為 `v001 · Beta`（`version.js` 維持 `v001` 以相容共用庫工具；畫面顯示 `v001 · Beta`）。待日後通過 5 角色黑盒假人驗貨（Persona QA）並拍板轉正後，才移除 `Beta` 並編下一版。
- **多份主畫面圖示**：本工具只保存極簡偏好（語系、音色、靜音），問候內容走 URL hash，不具多組紀錄隔離需求，故不另加多份安裝教學，改於交接說明。
