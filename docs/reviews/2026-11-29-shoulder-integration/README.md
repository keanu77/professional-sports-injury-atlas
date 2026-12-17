# 肩部 15 事件收錄

擁有者指示：「都放，請你評估根檢查」，並追加「中央社：林哲瑄確定動刀不要放」。本輪把 15 個肩關節唇、肩關節不穩定與旋轉肌袖相關事件各自綁定一支 YouTube 影片，加入既有目錄；本機候選由 203 增至 **218**（7 核心案例、211 觀察影片）。原有 203 筆沒有改動。林哲瑄事件與其來源沒有收錄。

這次的事件內容由 AI 助理逐一對照來源頁面，**不是醫師審閱，也不是擁有者逐筆審核**。`event-content-check.json` 的 `checkerIsPhysician` 為 `false`。

## 收錄事件

| 事件                    | 來源所述傷勢                                  | 影片來源與片型                        |
| ----------------------- | --------------------------------------------- | ------------------------------------- |
| Fernando Tatis Jr. 2021 | 左肩半脫位，關節唇部分撕裂                    | Brian Sutterer MD，專業解說，3:44     |
| 李政厚 2024             | 左肩脫臼合併關節唇撕裂                        | 연합뉴스TV，新聞報導，0:38            |
| Ja Morant 2024          | 右肩半脫位，關節唇撕裂                        | Brian Sutterer MD，專業解說，6:58     |
| Jalen Johnson 2025      | 左肩關節唇撕裂                                | Atlanta Hawks，復健與回場紀錄，6:01   |
| Jude Bellingham 2025    | 左肩復發性脫臼手術                            | 本人頻道，紀錄片，6:52                |
| TJ Dillashaw 2022       | 比賽中左肩脫臼                                | UFC，本人說明，1:50                   |
| Anthony Volpe 2025      | 左肩關節唇撕裂，季後手術                      | New York Post Sports，新聞報導，1:24  |
| Drew Brees 2005         | 右肩脫臼與關節唇撕裂                          | Bussin' With The Boys，本人說明，8:01 |
| Kobe Bryant 2015        | 右肩旋轉肌袖撕裂                              | The Players' Tribune，紀錄片，1:34    |
| Trey Murphy III 2025    | 右肩關節唇撕裂與旋轉肌袖部分撕裂              | WGNO，本人說明，11:07                 |
| Paul George 2019        | 右肩肌腱部分撕裂，左肩關節唇小撕裂            | Brian Sutterer MD，專業解說，8:05     |
| Derek Carr 2025         | 右肩關節唇撕裂，旋轉肌袖退化性變化            | Dan Patrick Show，本人說明，3:03      |
| Félix Bautista 2025     | 右肩旋轉肌袖與關節唇撕裂手術                  | MASN Orioles，本人說明，3:43          |
| Maria Sharapova 2008    | 右肩旋轉肌袖肌腱撕裂，同年手術                | 本人頻道，本人說明，1:26              |
| Cam Newton 2019         | 右肩關節鏡手術，2017 年曾修補旋轉肌袖部分撕裂 | 本人頻道，紀錄片，10:33               |

## 查核範圍

- **事件內容**：診斷、左右側別與日期逐一對照 [event-content-check.json](event-content-check.json) 所列來源。29 個來源中 22 個直接讀原始頁面，7 個（ESPN 三則、NBA.com 與球隊官網四則）透過擷取工具的引文摘要閱讀，檔內以 `readMethod` 區分。
- **影片**：[metadata.json](metadata.json) 是 YouTube oEmbed 的標題、發布者與原始封面。[media.json](media.json) 記錄未登入公開播放頁回報的片長、發布日、可嵌入旗標與字幕軌清單。**沒有播放任何一支影片**，也沒有審閱全片或字幕品質。
- **片型**：依發布者、標題與上傳者自己的說明判定，沒有標記「受傷瞬間」，也沒有補造觀看時間窗。
- **回場日**：15 筆都留空。來源提到的啟用、手術與預估時程寫在時間軸，沒有推定首次出賽日。

## 沒有採用來源說法以外的內容

- Paul George：球團公告是右肩「肌腱部分撕裂」，旋轉肌袖是第三方解說者的用語，頁面分開標示。
- Jude Bellingham：球團公告只寫復發性脫臼手術，沒有列出關節唇或骨性損傷，本頁不補寫。
- Trey Murphy III：球團手術公告只提到關節唇修補，旋轉肌袖部分撕裂的處理方式沒有公布。
- Drew Brees：本輪讀到的來源只支持右肩脫臼與關節唇撕裂，沒有寫入旋轉肌袖。
- Cam Newton：2019 年手術的處理項目球團沒有公布；影片對應該次手術是依發布時間與說明判斷。
- Maria Sharapova：影片沒有文字說明，片中內容未核對。

## 本輪實作

- 新增獨立 `shoulder-fifteen.v1.json`、`event-shoulder-fifteen.v1.json` 批次，不改寫 catalog-200 與 Curry 批次。
- 搜尋加入「關節唇、盂唇、labrum、labral」與「旋轉肌袖、旋轉肌、rotator cuff」兩組同義詞，既有的大谷翔平、Chloe Kim、Pacquiao 事件也會被找到。新增 Tatis、李政厚、Bellingham、Sharapova 的中文別名。
- 使用 YouTube 原始預設封面，保留來源 URL 與 SHA-256。
- 延伸閱讀：有脫臼或半脫位的事件連到既有肩膀脫位專文。來源確認旋轉肌袖撕裂的事件連到〈退化性旋轉肌撕裂的保守治療〉；來源確認關節唇撕裂的 10 筆事件都連到〈SLAP 肩盂唇撕裂〉，並註明來源沒有說明撕裂位置。其中伴隨脫臼或半脫位的 5 筆（Tatis、李政厚、Morant、Brees、Murphy）最初沒有連，擁有者於 2026-11-29 指示「連專文」後加入；這 5 筆的來源重讀後都沒有寫撕裂位置或類型，註記寫明不代表屬於 SLAP 型，脫臼專文仍排在第一筆。

## 沒有收錄

擁有者排除：林哲瑄（2022）。診斷不符或片源不足而未收錄的候選見 `research/candidates/2026-11-29-shoulder-labrum-rotator-cuff.json` 的 `notIntegrated`。

## 本機實播預檢

commit 後用正式流程的同一支 runner（`verify-expansion-playback.mjs`）在本機預覽逐支播放，紀錄在 [local-playback-precheck.json](local-playback-precheck.json)。15 支新影片都在本站播放器實際開始播放，播放統計請求由 runner 攔截，沒有送出。

李政厚那支（연합뉴스TV）在 `http://127.0.0.1` 會被 YouTube 回報嵌入錯誤 150，本站播放器因此收回 iframe；改用 `http://localhost` 與網域形式的測試來源都正常。判斷是上傳者不允許 IP 位址形式的頁面嵌入，正式網域應該可以播放，但要等自有 HTTPS 預覽實測才能確認。

這份預檢**不是發布用的實播證據**：正式 registry 只接受自有 HTTPS 來源，`docs/reviews/current-playback.v1.json` 維持 pending。

## 預覽部署與自有網域實播

擁有者於 2026-11-29 指示「commit and push ,部署」。分支已推送，並把 `cf60634` 的預覽建置部署到 Cloudflare Pages 的預覽環境（不是正式站），紀錄在 [preview-playback.json](preview-playback.json)。

- 預覽網址：<https://0f2f369f.sports-injury-atlas.pages.dev>，`/version.json` 是 `cf60634`。每頁都有 noindex，`robots.txt` 全站禁止，播放統計關閉。
- 上傳內容是 `npm run build:public-preview` 的成品，另外只加上 `_headers`，內容與 2026-11-19 正式成品的 `_headers` 逐位元組相同，所以預覽站套用正式站的內容安全政策。
- 部署後正式站 `/version.json` 仍是 `efd5aa5`。

接著用同一支 runner 對預覽站跑完整目錄。218 支都有通過的實播紀錄，本批 15 支都是第一次就通過，李政厚那支在自有網域正常播放。另有 5 支原有影片（John Tavares、PV Sindhu、Wout van Aert、Jake Wightman、Molly Seidel，都是從指定時間點起播）第一次因播放框架重新載入而沒有讀到進度，YouTube 回報這 5 支都可播放且允許嵌入，同一支 runner 重試後通過。兩次嘗試都保留在 [playback/receipt.json](playback/receipt.json)，沒有手動改狀態。5 個需要字幕的核心案例都有字幕開啟的紀錄，字幕品質沒有審閱。

`docs/reviews/current-playback.v1.json` **沒有改動，仍是 pending**：登錄檔註明要擁有者審閱證據，而且該檔被列為已使用的 2026-11-19 授權的受保護證據。要填入的值（來源 commit、輸入雜湊、目錄雜湊、來源網址、紀錄檔雜湊）已整理在 `preview-playback.json` 的 `registryBindingDraft`。發布檢查只接受 7 天內的紀錄，這批最早一筆在 2026-12-06T00:03:56Z 到期。`playback/receipt.json` 是 runner 的原始輸出，為了維持雜湊沒有用 Prettier 重排。

## 發布邊界

擁有者於 2026-11-29 回覆「可以放到正式站」後，本批已發布到正式站（`cb578f1`，218 支），走一般發布流程，沒有使用例外；紀錄見 [../2026-11-29-release/README.md](../2026-11-29-release/README.md)。上一節寫的「登錄檔仍是 pending」是發布前的狀態，發布時已依擁有者指示綁定為 ready。真人讀者測試與 20 份其他教材核可不在本次範圍，仍未完成。驗證結果見 `validation.json`。
