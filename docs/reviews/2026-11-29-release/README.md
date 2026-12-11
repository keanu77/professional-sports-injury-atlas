# 2026-11-29 肩部批次正式發布

**已部署並完成線上驗證**：[正式站](https://injury.sportsmedicine.tw)，版本 `cb578f140570b3057935985c22adfbcf5a7ae0cc`，Cloudflare production `98dd9647-98e4-45c6-a251-38e58d747853`。正式成品 291 頁、218 支影片。

擁有者在得知分支已推送、預覽站 218 支實播都有通過紀錄、以及尚未完成的項目後，回覆「可以放到正式站」。

## 這次走一般發布流程，沒有使用例外

- 2026-11-19 的一次性例外沒有重用，`ATLAS_RELEASE_AUTHORIZATION` 沒有設定。
- 依賴安全稽核在 2026-11-29 重跑已通過（各級別 0 筆），不需要例外。
- 全站當期實播在預覽站 `cf60634` 完成，登錄檔 `docs/reviews/current-playback.v1.json` 改為 ready。
- `src/data/public-launch.v1.json` 只更新發布輸入雜湊，審閱者、核可引文、時間、病人教材與案例雜湊都沒有變動，做法與 2026-10-20、2026-10-21 兩次發布相同。紀錄見 [binding.json](binding.json)。

## 紀錄

- [binding.json](binding.json)：授權引文、輸入雜湊、與前一正式版的差異檔案。
- [deployment.json](deployment.json)：部署識別與回復目標。
- [verification.json](verification.json)：發布前檢查、發布檢查、成品比對與線上驗證。
- [production-playback.json](production-playback.json)：正式站上 15 支新影片與 1 支對照的實播原始紀錄，播放統計請求已攔截。

回復目標是前一正式部署 `9a38af65-df01-4d12-83d8-df61b0f4e4d8`（`efd5aa5`，203 支）。

## 沒有涵蓋

15 個新事件是擁有者授權下由 AI 助理做來源查核，沒有醫師逐筆審閱，也沒有看完整影片。真人讀者測試仍是 0 人，20 份教材與 A01/T03 核心時間窗仍未審閱；發布檢查程式沒有把這些列為條件。

線上驗證時發現自訂網域的每頁 HTML 被 Cloudflare 加上四個 `agent:` meta 標籤，成品與 pages.dev 部署網址都沒有，不是這次發布加入的；標籤指向的 `/.well-known/search` 當時回 503。
