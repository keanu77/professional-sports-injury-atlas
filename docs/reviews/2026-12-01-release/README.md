# 2026-12-01 手肘批次與用詞修正正式發布

**已部署並完成線上驗證**：[正式站](https://injury.sportsmedicine.tw)，版本 `6ba5cc19e7e56da4241812fd60f34c5edee978e5`，Cloudflare production `889d0909-cd97-4417-9dd4-a69cb616d848`。正式成品 311 頁、238 支影片。

擁有者在得知手肘批次已推送、預覽站 238 支實播都有通過紀錄之後，對三個問題回覆「1.放上正式站 2.改 3.開」：放上正式站、把其餘「疲勞性骨折」條目改為「骨壓力性損傷（BSI）」、開 PR。

## 這次發布的內容

- 20 個手肘事件（`53c45b7`，紀錄在 [2026-11-29-elbow-integration](../2026-11-29-elbow-integration/README.md)）。
- 其餘條目改用「骨壓力性損傷（BSI）」（`543c7e2`、`90fc2e8`，紀錄在 [2026-11-30-bsi-terminology](../2026-11-30-bsi-terminology/README.md)）。

## 走一般發布流程，沒有使用例外

- 2026-11-19 的一次性例外沒有重用，`ATLAS_RELEASE_AUTHORIZATION` 沒有設定。依賴安全稽核各級別 0 筆。
- 全站當期實播在預覽站 `90fc2e8` 完成，登錄檔 `docs/reviews/current-playback.v1.json` 綁定該版本。
- `src/data/public-launch.v1.json` 只更新發布輸入雜湊，審閱者、核可引文、時間、病人教材與案例雜湊都沒有變動。紀錄見 [binding.json](binding.json)。

## 第一次發布檢查被擋下

第一輪在 `543c7e2` 完成預覽與 238 支實播並綁定（`9436331`）後，`npm run release:public` 在發布檢查停下：Tiger Woods 的片段註記改了用詞，與 2026-09-21 的片型審閱紀錄不一致。當時沒有建置，也沒有部署。

修正（`90fc2e8`）是讓該條目改引用一份補充綁定紀錄，原審閱檔沒有修改。這個修正動到發布輸入，所以預覽與 238 支實播在 `90fc2e8` 重做一次，再重新綁定（`6ba5cc1`）。兩版預覽的 312 頁只差 60 個列表頁上的建置日期，238 個影片頁逐位元組相同。被取代的那一輪紀錄保留在 `playback-543c7e2/` 與 `preview-playback-543c7e2.json`。

擁有者是在看過前一輪（`53c45b7`）的實播摘要後同意發布。改完用詞後重跑的兩輪實播結果，在發布前沒有再給擁有者看過，是發布後才回報。

## 紀錄

- [binding.json](binding.json)：授權引文、輸入雜湊、與前一正式版的差異檔案、被取代的綁定。
- [preview-playback.json](preview-playback.json)：預覽站部署與 238 支實播摘要；原始紀錄在 `playback/receipt.json`。
- [deployment.json](deployment.json)：部署識別與回復目標。
- [verification.json](verification.json)：發布前檢查、發布檢查、成品比對與線上驗證。
- [production-playback.json](production-playback.json)：正式站上 20 支新影片與 2 支改過用詞的影片的實播原始紀錄，播放統計請求已攔截。

回復目標是前一正式部署 `98dd9647-98e4-45c6-a251-38e58d747853`（`cb578f1`，218 支）。

## 實播結果

238 支都有播放成功的紀錄：234 支第一次成功，4 支既有影片重試後成功，其中 JJ Watt 2019 試了三次。失敗訊息都是實播程式的播放框架重新載入（`Execution context was destroyed`），先前幾輪也出現過。「播放成功」指嵌入播放器在該網域啟動且播放位置前進，沒有人看過影片內容，也沒有檢查字幕品質。

## 沒有涵蓋

- 20 個新事件是擁有者授權下由 AI 助理做來源查核，沒有醫師逐筆審閱，也沒有看完整影片；20 筆回場日都留空。
- 用詞修正由 AI 助理依擁有者的用詞規則進行，只重新核對了來源的原文用詞。
- 真人讀者測試仍是 0 人，20 份教材與 A01/T03 核心時間窗仍未審閱；發布檢查程式沒有把這些列為條件。
- 自訂網域的每頁 HTML 仍被 Cloudflare 加上四個 `agent:` meta 標籤，成品與 pages.dev 部署網址都沒有；標籤指向的 `/.well-known/search` 這次回 200（2026-11-29 是 503），沒有檢查它的內容。
