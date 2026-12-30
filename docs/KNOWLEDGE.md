# wind-chime 專案知識庫

> 最後壓縮日期：2026-12-25（首版建置整理）
> 本檔為 `wind-chime` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 把一只安靜的南部鐵風鈴與素色和紙短冊放進瀏覽器：不靠音檔、不靠伺服器、沒有肉麻心靈雞湯；指尖輕撥或微風拂過，清澈鐵器泛音餘韻散開、短冊翻轉浮現一句克制的問候，也能留白單純聽風靜心。

### 🏛️ 不可動憲法原則
- **零音檔、零無聲音訊防休眠**：一律用 WebAudio 即時合成鐵器泛音，絕不夾帶 mp3/wav 或用靜音迴圈撐住裝置。
- **極致克制與反雞湯品味**：守住 `TASTE.md`，無 emoji 主圖示、無說教彈窗、無霓虹塑料感、範例短語維持台灣日常不肉麻語氣。
- **100% 零上傳 URL hash 隱私**：和紙色與問候短句只編進 URL `#` fragment，絕不放進 query string、`document.title`、統計或他人裝置的 `localStorage`。
- **一秒開啟、單手拇指友善**：所有主按鈕 ≥ 44×44px，無字時直接可聽，有字時輕撥即翻面且保留原生文字選取與複製。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-25`（任務總控轉達）：「最後，想做的全都做。自己排程，一個對話負責一個 app。直接開工，git，gh 收尾，archive。全程自己判斷。不要問我。」
- `2026-12-30`（`real-backdrop-framing` 定案摘要）：允許使用者匯入自己的真實環境照片（窗景或桌面，支援選檔、手機拍照、拖放與貼上圖片）作為背景，進入構圖調整模式移動／縮放器物或照片並調整景深柔焦，鎖定後讓器物自然融入真實場景，純本機 IndexedDB 保存不上傳。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-25`｜**`version.js` 與 `Beta` 標記分離**｜共用庫 `sw.js`、`prepare-preview.mjs`、`publish.mjs` 與 `verify.mjs` 皆強制驗證 `version.js` 為 `^const RELEASE = 'v\d{3,}';$`，因此 `version.js` 保持 `v001`，由 `app.js` 在頁首渲染為 `v001 · Beta`（不可點擊純文字 `v001 · Beta by TaiOne`）。｜轉正時移除 ` · Beta` 字串並依規升版。
- `2026-12-25`｜**iOS / 行動瀏覽器自動播放限制**｜瀏覽器禁止未經手勢觸發就播放聲音，因此接收端打開含短句連結時先以無聲微晃提示「輕撥風鈴，聽聲翻面」，由使用者第一下輕觸同時解鎖 `AudioContext`、敲響泛音並翻面短冊。｜若手機開啟靜音鍵，畫面仍正常擺動翻面並顯示低調靜音狀態。
- `2026-12-25`｜**`tools/history.mjs` 對 `localStorage` 的靜態限制**｜封存工具會把 `localStorage.(getItem|setItem|removeItem)(` 重寫成隔離 key，且拒絕其他任何裸 `localStorage` 呼叫（例如 `localStorage.clear()`）。｜因此 `app.js` 只使用這三個方法且全部包在 `try/catch` 內。
- `2026-12-25`｜**R042 離線外部連結白名單**｜`index.html` 與 `offline.html` 在說明頁底部同時保留 `#feedback`（回報許願箱）與 `#moreApps`（TaiOne 的其他應用程式），皆設定 `target="_blank" rel="noopener noreferrer"`，並於 `tools/verify.mjs` 與 `tools/history.mjs` 精確放行這兩條前綴，其餘外部 `href`/`src` 維持嚴格禁止。｜確保不破離線安全底線。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-25`｜**R053 分享入口放主畫面底部 dock**｜鐵風鈴短冊屬互動／帶參數問候卡片型 App，因此主畫面保留三個單手按鍵：微風／聲音／寫短冊（含複製連結與原生分享），守住 80/20 極簡。｜捨棄主頁多排色票與常駐輸入框。
- `2026-12-25`｜**雙體阻尼擺＋扭轉翻面物理**｜以 `bellAngle` 與 `slipAngle` 耦合彈簧阻尼模型搭配 `twistAngle` 扭轉彈簧驅動 CSS 3D `rotateY`，能量歸零後自動停止 `requestAnimationFrame` 且背景分頁暫停，兼顧真實鐵鈴餘韻與省電。｜捨棄無限 CSS keyframe 搖晃。
- `2026-12-25`｜**直排 CJK／橫排拉丁自動切換**｜繁簡中與日文短語於短冊上採用 `writing-mode: vertical-rl` 展現傳統短冊美感；歐語系、阿語 RTL 與緊湊橫屏（`max-height: 500px`）自動切回橫排置中，避免長字或 RTL 破版。
- `2026-12-25`｜**南部鐵器三音色泛音合成**｜使用雙微差拍音（`1.000` + `1.0022`）與非整數高次泛音（`2.004`, `2.758`, `3.914`, `5.182`）加 14ms 帶通噪音敲擊點模擬真實鑄鐵鈴舌敲擊，搭配 `DynamicsCompressorNode` 與 6 聲部上限防連點爆音。

### 踩坑與解法（防重踩）
- `2026-12-25`｜`site.js` 原範本用 `document.querySelector('dialog').open` 判斷說明視窗是否開啟，當頁內新增 `#composeDialog` 在 `#helpDialog` 前面時會誤判。｜改用 `document.getElementById('helpDialog')`，且 `canApplyUpdate()` 檢查 `!composeDialog.open && !noteInput.value.trim()` 保護未送出文字。
- `2026-12-25`｜拖曳撥動風鈴後同時觸發 `pointerup` 與 `click` 會造成雙重敲響。｜加入 `suppressNextBellClick` 旗標，拖曳放開後吞掉緊接著的 `click`。
- `2026-12-25`｜3D 翻轉至背面（`.slip-back`）後位於正面的 `#slipTrigger` 會因 `backface-visibility: hidden` 無法點擊翻回。｜於 `.slip-back` 補掛指標事件並檢查 `window.getSelection()` 非空時不翻面，兼顧點空白翻回與長按選字複製。
- `2026-12-25`｜對 `<svg>` 元素設定 `svgEl.hidden = false` 不會移除 HTML `hidden` 屬性（`SVGElement` 非 `HTMLElement`），導致封緘印記仍為 `display: none`。｜一律改用 `svgEl.toggleAttribute('hidden', cond)`。`[promote:global]`
- `2026-12-25`｜`webapp-kit/template/tools/smoke.mjs` 第 202 行將 `URL` 物件傳入 `pathToFileURL(offlinePath)`，在 Node 24 CI 會拋 `ERR_INVALID_ARG_TYPE`。｜改用 `offlinePath.href`（並回報共通規範修正範本）。`[promote:global]`

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-25`｜**不做 `url()` 於 `style.css`**：`tools/verify.mjs` 禁止 CSS 出現 `@import` 與 `url()`，紙紋感一律改用純 CSS `repeating-linear-gradient` 與 SVG。
- `2026-12-25`｜**不做無聲音訊保活／背景連續噪音**：違反 `design.md` 規範且耗電。
- `2026-12-25`｜**不將接收到的短句寫入 `localStorage`**：避免誤留他人私密問候在共用裝置。

## 📥 第四層：近期討論收件區（待壓縮）

- `2026-12-30`｜**`real-backdrop-framing` 懸掛式實景融合**：鐵風鈴採 `mode: 'dom', anchor: 'top', domContactShadow: false`，僅對 `#chimeStage .stage-anchor` 套用構圖位移縮放，不繪製桌面底部落影圓斑，`html.rb-dom-active` 下將背景設為 `transparent` 並依 `data-rb-tone` 為頂部標題與底部 `.dock` 加上半透明毛玻璃襯底。
