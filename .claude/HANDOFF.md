# HANDOFF - 2026-12-25 20:20 Asia/Taipei

本檔是交接入口；`.Codex/HANDOFF.md` 指向本檔。上一版全文在 `git show 25023d6:.claude/HANDOFF.md`。

## 先讀這段

- **`main` 已經跟上正式站**。回場報告、神經傷害影片、英文版三條線在 2026-12-25 經 PR #19 進 `main`；Kilde 修正與發布紀錄經 PR #20 進 `main`（`25023d6`）。目前沒有開著的 PR。
- **正式站是 `ff61131`**（2026-12-25T01:44Z 部署）。`main` 與它相比只多了部署紀錄與交接檔，網站內容相同。
- **這個工作樹比 `origin/main` 多一個本機 commit**，只改了這份交接檔，還沒有推送（推送與開 PR 要先問擁有者）。處理方式見「下一個 Session 的前 3 步」第 1 步。
- **實播登錄檔是 `pending`**。這次發布用了擁有者同意的單次例外，例外已失效。下一次發布一定會再被實播檢查擋下，原因見 Blocker 1 與 2，先讀再動手。
- 每次 commit 與 push 之前先跑 `git status -sb` 確認分支。push 時寫明來源與目的，例如 `git push origin "${SHA}:refs/heads/<分支>"`；zsh 下變數後面接冒號要加大括號。
- 不要在共用工作樹任意切換分支、reset 或 clean；另一個工作階段可能還會回來。

## 接手位置

```sh
cd "/Users/ethanstudio/Documents/Vibe coding/professional-sports injury/output/site-quality-20261118/implementation"
export PATH="/Users/ethanstudio/.local/share/mise/installs/node/24.14.0/bin:$PATH"
git status -sb && git fetch origin && git log -3 --oneline origin/main
curl -fsS https://injury.sportsmedicine.tw/version.json
git log --oneline origin/main..HEAD
```

- 工作樹的本機分支叫 `content/return-reports-20261103`（沒有上游，名稱是歷史遺留），內容用 `git merge --ff-only origin/main` 跟著 `main` 走。2026-12-25 已快轉到 `25023d6`，依賴已是最新；落後時先快轉，鎖定檔有變再 `npm ci`。
- PR #20 <https://github.com/keanu77/professional-sports-injury-atlas/pull/20> 在 2026-12-25T12:10Z 以 merge commit 合併，`main` = `25023d6`，檔案樹與 PR 的最後一個 commit `cf19f84` 相同。合併後 `main` 的 CI（run 51782957277）`review` 與 `public-ui` 都通過。
- 原 checkout `/Users/ethanstudio/Documents/Vibe coding/professional-sports injury` 停在 `feat/repo-launch-20261020`，有既有未提交檔案，保持原樣，不 reset、不 clean。

## 進度

- 目錄 238 支影片（7 核心案例、231 觀察影片），中英文各 311 頁。
- 正式站 `ff61131`，Cloudflare production `3a8bd8f2-57f9-4388-9af4-4468d924164a`。回復目標是前一個部署 `5d6fcf37-3a09-4a2b-8fa8-66e5ea74502d`（`5db20b4`）。

## 本次 Session 完成

- [x] 擁有者回覆「1,2,3都做」：讓 `main` 跟上正式站、Kilde 上線、更新共用工作樹。
- [x] PR #19（`sync/english-atlas-main-20261225`）以 merge commit 合併，`main` = `8f61ec2`，合併後 `main` 的 CI 通過。合併結果與正式站當時的版本 `5db20b4` 相比只差 6 個檔案（依賴版本、CI 設定、交接檔）；預覽成品 1,497 個檔案中 1,495 個逐檔相同，另 2 個只差 commit 編號。
- [x] Kilde 修正：把 `3904aae` 併到新的 `main` 上（`285bd3b`），發布前重讀兩篇美聯社來源，修正一處歸屬措辭並更新查核日（`b88c6ce`）。
- [x] 預覽部署、238 支實播、擁有者同意單次例外、發布檢查、部署正式站、線上驗證。全部紀錄在 `docs/reviews/2026-12-25-kilde-release/`。
- [x] PR #20 合併（`25023d6`）。
- [x] 共用工作樹快轉到 `25023d6` 並重裝依賴，依賴稽核、內容檢查與單元測試（130 檔 1,849 項）通過。
- [x] 每日排程的依賴稽核在 2026-12-25 恢復通過（先前因修正前的 `main` 連續失敗）。

## 當前狀態

- 未 commit 變更：無。本機分支比 `origin/main` 多一個只改 `.claude/HANDOFF.md` 的 commit，未推送。
- 線上驗證（2026-12-25T01:46Z）：`version.json` 是 `ff61131`；部署網址上 1,494 個檔案與成品逐檔相同；Kilde 中英文頁顯示新內容、沒有舊句子；Kilde 影片在正式站實播通過（播放統計請求已攔截）；sitemap 620 個網址。
- 還在線上的預覽部署：`38d3ee2d-fa41-4b96-bbb2-29d6e1ef7fcc`（`preview-kilde-20261225`，`b88c6ce`）。刪除要先問擁有者。
- 遠端還留著已併入 `main` 的分支（`content/return-reports-20261103-release`、`content/sports-nerve-videos-20261210`、`feat/english-atlas-20261210`、`content/kilde-nerve-20261211`、`sync/english-atlas-main-20261225`、`content/kilde-nerve-release-20261225`），以及六個 10 到 11 月的舊分支（沒有檢查內容是否還需要）。刪除要先問擁有者。

## 下一個 Session 的前 3 步

1. **確認狀態並處理本機的交接檔 commit**：跑「接手位置」那段指令。`git log --oneline origin/main..HEAD` 應該只列出一個改交接檔的 commit。問擁有者要不要把它開 PR 併進 `main`；同意就從它開分支、推送、開 PR、等 CI 再合併。在它進 `main` 之前，`origin/main` 若有新 commit，`git merge --ff-only origin/main` 會失敗，改用 `git merge origin/main`。`main` 若因新公告變紅，做法見 Blocker 7。
2. **確認 Zack Kelly 的 MLB 播放器是否恢復**：

   ```sh
   curl -s -o /dev/null -w '%{http_code}\n' https://statics.streamable.com/lib/hls.min.js
   ```

   回 200 就用實播程式單獨重跑這一支確認。仍是 403 就請擁有者決定 `/videos/zack-kelly-2023-ulnar-nerve/` 怎麼處理（等待、改成只提供原始連結、或下架），這是內容決定，不要自己改。

3. **請擁有者決定 34 支指定時間點影片的長期做法**。這個情況從 2026-12-10 持續到現在，每次發布都會擋在實播檢查。可以先用真實的桌機與手機各看幾支，確認讀者實際看到什麼，再決定是改播放方式、接受為已知限制並寫進檢查程式，還是維持每次個別決定。

## 已知 Blocker / Bug

1. **34 支 YouTube 影片在桌機無法從指定時間點播放**。按下播放後播放器顯示播放中，但位置停在 0、沒有載入影像；另外 54 支同樣有起播時間的影片正常。正式站與預覽站都一樣。名單在 `docs/reviews/2026-12-25-kilde-release/pending.json`，與 2026-12-10 的名單相同。原因沒有查出來，也沒有用真人裝置確認過。
   - 2026-12-10 是用 Chrome 的 iPhone 13 模擬補上播放紀錄。2026-12-25 用 Playwright 的 `devices["iPhone 13"]` 重跑全部失敗：模擬環境把跨網域的播放框架算成三分之一大小，播放鈕點不到，連正常的影片也一樣。這是模擬設定的問題，不要拿來當成手機不能播的證據。
2. **Zack Kelly 的 MLB 嵌入播放器失效** @ `/videos/zack-kelly-2023-ulnar-nerve/`
   - MLB 嵌入頁載入的 `https://statics.streamable.com/lib/hls.min.js` 回 403，播放器報 `Hls is not defined`，按播放沒有反應。單獨開啟嵌入頁也一樣，媒體檔本身還在。2026-12-10 還能播。
3. **實播例外是單次的** @ `scripts/public-launch/current-playback.ts`
   - `PLAYBACK_EXCEPTIONS` 有兩筆（2026-12-10、2026-12-25），都已因部署紀錄存在而失效。要再用例外，必須有擁有者當次的明確同意，新增一筆並釘住新的授權檔雜湊與預覽站網址；不能改舊的那兩筆。
   - 執行方式是 `ATLAS_PLAYBACK_EXCEPTION=<代號> npm run release:public`，有效期 24 小時。
4. **有未 commit 檔案時建置與內容檢查必定失敗**（`decision18-batch-dirty-path-outside-allowlist`）。先 commit 再驗證；還不能 commit 時，把工作樹 clone 到別處、在複本內 commit 再跑。
5. **發布檢查會把片型標籤與片段逐字對照審閱紀錄** @ `scripts/public-launch/check-release.ts`
   - 改 `src/data/video-content-types.v1.json` 的 `tags` 或 `segments` 都要同時提供新的審閱紀錄列。做法參考 `docs/reviews/2026-11-30-bsi-terminology/classification-binding.json`。
6. **每次改發布輸入都要重新收集實播紀錄並重綁**。流程在 `docs/reviews/2026-11-18-site-quality/current-playback.md`。預覽建置沒有 `_headers`，要從 `src/lib/ui/public-security-policy.ts` 的 `PUBLIC_HEADERS` 另外寫出；部署要從 repo 根目錄執行，Functions 才會一起上傳。
7. **依賴稽核會被新公布的公告擋下，與分支內容無關**。`scripts/security/check-dependencies.mjs` 沒有例外機制，開發依賴也算；2026-12 的兩週內發生三次。開 PR 或合併前先跑 `npm run security:check`。
   - `package.json` 的 `overrides` 釘了 Vite 8.3.8 與 domutils 4.1.2。domutils 超出 css-select 宣告的 `^3.2.2`，日後 svgo 或 css-select 出新版時要回頭檢查能不能拿掉。
   - 稽核還剩 5 筆中風險（`css-what`、`css-select`、`svgo`、`astro`、`semver`），不在擋下的門檻內。`semver` 有相容的修正版。Dependabot 對 `css-what` 的更新會一直失敗，因為 Astro 7.4.12 的依賴鏈限制了版本。
8. **PR 在 GitHub CI 上會遇到的事**：Playwright 在 PR 事件會把歷史變成淺層複本（已用 `captureGitInfo` 關掉）；Playwright 會吃掉伺服器啟動失敗的最後幾行輸出；Lighthouse 需要先放寬 Ubuntu 24.04 的沙箱限制。修正都已在 `main`。
9. **投稿表單的手機版無障礙檢查偶發失敗** @ `e2e/contributions.spec.ts:284`，`target-size` 指向兩個 radio，原因沒有查。
10. **Cloudflare 在自訂網域的每頁 HTML 加上四個 `agent:` meta 標籤**，成品與 pages.dev 網址都沒有。2026-12-11 問過擁有者是否為自己開啟的功能，還沒有回覆。
11. **四支手肘影片的上傳者不是權利方**：Rondo、Bogut、Lloris、Zumaya，日後下架機率較高。`npm run video:health` 會抓到。
12. **尚未完成、但發布檢查程式沒有列為條件的項目**：肩部 15 筆、手肘 20 筆、用詞修正與 Kilde 修正都是 AI 助理所做，不是醫師逐筆審閱；影片沒有人看過全片；真人讀者測試仍是 0 人；A01/T03 的核心時間窗與 20 份教材未審閱。
13. **`wrangler pages deployment delete` 在非互動環境不加 `--force` 不會刪除**，結束代碼仍是 0。`--force` 也會刪掉還掛著別名的部署，執行前先用清單核對每個 ID 的環境、分支與來源 commit。
14. **暫存區（`/private/tmp` 底下）的檔案放幾天會被系統清掉**。跨日的工作先推送，或把複本放在暫存區以外。

## 關鍵檔案

- `docs/reviews/2026-12-25-kilde-release/`：這次發布的授權、實播紀錄、待確認清單、部署與驗證。
- `docs/reviews/2026-12-11-kilde-nerve/`：Kilde 修正的來源查核與發布前的措辭修正。
- `docs/reviews/current-playback.v1.json`：實播登錄檔，目前是 `pending`。
- `scripts/public-launch/current-playback.ts`、`check-release.ts`、`check-artifact.ts`：實播檢查與單次例外。
- `scripts/public-launch/verify-expansion-playback.mjs`：實播程式。整份目錄跑一輪大約 25 分鐘。

## 環境 / 部署注意事項

- 需要跑的 migration：無。需要補的環境變數：無。未完成的部署步驟：無。
- `wrangler whoami`、`wrangler pages project list` 與 `wrangler pages deployment list` 的輸出含帳號資訊（部署清單的 `Build` 欄位帶帳號代碼），導到檔案後只取需要的欄位，不要貼出或寫進文件。
- 預覽建置（`build:public-preview`）輸出在 `artifacts/public-preview/`，不是 `dist/`；`release:public` 才輸出 `dist/`。
- 2026-11-19 的發布例外與 2026-12-10、2026-12-25 的實播例外都已使用，不得重用。
- 資料檔的 `checkedAt` 會和 UTC 今天比對，台灣凌晨要填 UTC 日期。
- 背景指令結束後 shell 的 cwd 會跳回原 checkout，下指令前用絕對路徑回到工作樹。
- 不輸出任何憑證或帳號資訊；不為驗證送出真實投稿或有效播放事件；不使用 Zeabur。
- 醫師定稿一字不改；醫療敘述保留不確定性；骨壓力性損傷一律寫作「骨壓力性損傷（BSI）」。
