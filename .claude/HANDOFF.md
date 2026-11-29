# HANDOFF - 2026-11-29 14:50 Asia/Taipei

本檔是交接入口；`.Codex/HANDOFF.md` 指向本檔。上一版（2026-11-20）全文在 `git show 56c6aff:.claude/HANDOFF.md`。

## 接手位置

```sh
cd "/Users/ethanstudio/Documents/Vibe coding/professional-sports injury/output/site-quality-20261118/implementation"
export PATH="/Users/ethanstudio/.local/share/mise/installs/node/24.14.0/bin:$PATH"
```

- 分支：`content/shoulder-fifteen-20261129`，由 `feat/site-quality-20261118`（`56c6aff`）分出，已推送到 origin，還沒有開 PR。
- 正式站 <https://injury.sportsmedicine.tw/>：`/version.json` = `cb578f140570b3057935985c22adfbcf5a7ae0cc`，**218 支影片**，Cloudflare production `98dd9647-98e4-45c6-a251-38e58d747853`，2026-11-29 發布。
- 回復目標：前一正式部署 `9a38af65-df01-4d12-83d8-df61b0f4e4d8`（`efd5aa5`，203 支）。
- 預覽站 <https://0f2f369f.sports-injury-atlas.pages.dev>（`cf60634`，全站 noindex）仍在，是否刪除由擁有者決定。
- 遠端本輪讀得：`feat/site-quality-20261118` = `56c6aff`，`main` = `4bfef22`。兩者都比正式站舊；PR 的 base 應該用 `feat/site-quality-20261118`。
- 原 checkout `/Users/ethanstudio/Documents/Vibe coding/professional-sports injury` 停在 `feat/repo-launch-20261020`，有既有未提交檔案，保持原樣，不 reset、不 clean。

## 進度

- 目錄 218 支影片（7 核心案例、211 觀察影片），已在正式站。
- 最後的應用 commit：`cf60634`。`cb578f1` 只綁定發布輸入雜湊與實播登錄檔，是正式站的版本。之後都是文件 commit。

## 本次 Session 完成

- [x] 新增 15 個肩關節唇、肩關節不穩定與旋轉肌袖事件（`7ded654`）。擁有者指示林哲瑄不放。
- [x] 搜尋同義詞與 4 位選手中文別名（`7ded654`）。
- [x] 延伸閱讀連到主站兩篇專文；10 筆關節唇事件都連〈SLAP 肩盂唇撕裂〉（`7ded654`、`cf60634`）。
- [x] 推送分支，部署預覽站，在預覽站完成 218 支實播（`149a63b` 的紀錄）。
- [x] 擁有者回覆「可以放到正式站」後，走一般發布流程發布到正式站並完成線上驗證（`cb578f1`）。紀錄在 `docs/reviews/2026-11-29-release/`。

## 當前狀態

- 未 commit 變更：無。
- `cb578f1`、乾淨工作樹：型別檢查 455 檔 0 錯誤；單元測試 126 檔 1,810 項通過；內容檢查通過；`npm run release:public` 通過（安全稽核 0 筆、發布檢查、291 頁建置、成品檢查）。
- 瀏覽器測試 264 通過、0 失敗，是在 `cf60634` 的預覽建置上跑的；`cb578f1` 只改綁定檔，沒有重跑。
- 線上：pages.dev 部署網址 882 個檔案與成品逐檔相同；自訂網域 290 頁 HTML 去掉 Cloudflare 加入的標籤後與成品相同；15 支新影片在正式站實播通過，播放統計請求已攔截。

## 下一個 Session 的前 3 步

1. **核對版本與工作樹**：預期分支乾淨且與 origin 同步、正式站是 `cb578f1`。

   ```sh
   git status --short --branch
   git log -5 --oneline
   curl -fsS https://injury.sportsmedicine.tw/version.json
   ```

2. **請擁有者決定是否開 PR**：推送已完成，開 PR 還沒有確認。正式站的內容目前只在這個分支上。

   ```sh
   gh pr create --base feat/site-quality-20261118 --head content/shoulder-fifteen-20261129
   ```

3. **請擁有者決定預覽站是否保留，並回報 Cloudflare 的 `agent:` 標籤**：見 Blocker 3。刪除預覽部署前要先取得確認。

## 已知 Blocker / Bug

1. **有未 commit 檔案時建置與內容檢查必定失敗**（`decision18-batch-dirty-path-outside-allowlist`）。
   - 影響：`npm run content:check`、`npm run build:public-preview`、所有 `test:e2e:public`，以及 3 個 follow-up 單元測試。
   - 做法：先 commit 再驗證；還不能 commit 時，把工作樹 clone 到暫存區、複製變更後在複本內 commit 再跑。
2. **下次發布要重新收集實播紀錄並重綁輸入雜湊**。
   - `scripts`、`src`、`public`、`functions` 等任何發布輸入一改，`docs/reviews/current-playback.v1.json` 與 `src/data/public-launch.v1.json` 的雜湊就不符，`npm run release:public` 會擋下。實播紀錄另有 7 天效期，這批最早一筆在 2026-12-06T00:03:56Z 到期。
   - 做法：照 `docs/reviews/2026-11-18-site-quality/current-playback.md`，以及本輪的 `docs/reviews/2026-11-29-release/binding.json`。預覽建置沒有 `_headers`，部署預覽時要從 `src/lib/ui/public-security-policy.ts` 的 `PUBLIC_HEADERS` 另外寫出。
   - 預覽部署指令（從 repo 根目錄，wrangler 4.125.0）：`wrangler pages deploy <複本目錄> --project-name=sports-injury-atlas --branch=<不是 main 的名稱> --commit-hash=<完整 SHA> --commit-message=<ASCII 訊息>`。正式部署是 `--branch=main` 加 `dist`，只能在 `npm run release:public` 通過且擁有者確認後執行。
3. **Cloudflare 在自訂網域的每頁 HTML 加上四個 `agent:` meta 標籤**。
   - 成品與 pages.dev 部署網址都沒有，不是 repo 的內容。標籤指向 `https://injury.sportsmedicine.tw/.well-known/search`，2026-11-29 檢查時回 503。
   - 影響：比對線上 HTML 與成品的雜湊時要先去掉這四個標籤。這是 Cloudflare 帳號端的設定，本輪沒有查也沒有改，要請擁有者確認是否為自己開啟的功能。
4. **實播時播放框架偶爾重新載入** @ `scripts/public-launch/verify-expansion-playback.mjs:219`
   - 現象：`frame.waitForFunction: Execution context was destroyed`，218 支有 5 支，都是有起播時間點的影片，重試即通過。
   - 做法：用 `--resume` 加單一 slug 重試；紀錄檔會保留失敗與成功兩筆。
5. **李政厚影片在 IP 位址來源會嵌入失敗** @ `/videos/jung-hoo-lee-2024-left-shoulder/`
   - 只影響用 `http://127.0.0.1` 的本機測試；預覽站與正式站都正常播放。
6. **實播 runner 的批次名單沒有新批次** @ `scripts/public-launch/verify-expansion-playback.mjs:58`
   - `--curry-three`、`--shoulder-fifteen` 不能用，只能逐支指定 slug 或跑全部。
7. **CI 清單以外的瀏覽器測試有 76 項既有失敗**（public-preview 模式）。
   - `56c6aff` 與 `7ded654` 的失敗清單完全相同，之後沒有重跑這份完整清單。
8. **尚未完成、但發布檢查程式沒有列為條件的項目**：
   - 15 個新事件是 AI 助理的來源查核，不是醫師逐筆審閱；影片沒有看過全片；15 筆回場日都留空。
   - 真人讀者測試 `docs/reviews/2026-11-18-followup/reader-testing/results.json` 仍是 0 人。
   - A01/T03 的核心時間窗與 20 份教材的專業審閱。

## 關鍵檔案

- `docs/reviews/2026-11-29-release/`：本次發布的授權綁定、部署、驗證與正式站實播紀錄。
- `docs/reviews/2026-11-29-shoulder-integration/`：15 事件的收錄範圍、來源查核、預覽部署與 218 支實播紀錄。
- `docs/reviews/current-playback.v1.json`：當期實播登錄檔，現在是 ready，綁定 `cf60634`。
- `src/data/public-launch.v1.json`：醫療核可檔，本輪只改 `inputTreeDigest`。
- `src/data/videos/shoulder-fifteen.v1.json`、`event-shoulder-fifteen.v1.json`：15 支影片與事件資料。
- `src/data/videos/observation-resources.v1.json`：延伸閱讀專文與每筆事件的註記。
- `tests/unit/shoulder-fifteen.test.ts`、`e2e/shoulder-fifteen.spec.ts`：本批測試。

## 環境 / 部署注意事項

- 需要跑的 migration：無。需要補的環境變數：無。
- 未完成的部署步驟：無。正式站與分支 `cb578f1` 一致。
- 2026-11-19 的一次性發布例外已使用，本輪沒有重用，也不需要：依賴安全稽核 2026-11-29 重跑為 0 筆。
- 資料檔的 `checkedAt` 會和 UTC 今天比對，台灣凌晨要填 UTC 日期。
- 背景指令結束後 shell 的 cwd 可能跳回原 checkout，下指令前用絕對路徑回到工作樹。
- `wrangler pages deployment list` 的輸出含帳號識別碼，不要貼出或寫進文件。
- 不輸出任何憑證或帳號資訊；不為驗證送出真實投稿或有效播放事件；不使用 Zeabur。
- 醫師定稿一字不改；醫療敘述保留不確定性；骨壓力性損傷一律寫作「骨壓力性損傷（BSI）」。
