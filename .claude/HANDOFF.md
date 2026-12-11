# HANDOFF - 2026-12-11 19:07 Asia/Taipei

本檔是交接入口；`.Codex/HANDOFF.md` 指向本檔。上一版全文在 `git show 2815cd0:.claude/HANDOFF.md`。

## 先讀這段：這個 repo 同時有其他工作階段在發布

2026-12-02 08:20（台灣時間），另一個工作階段在這個工作樹執行了 `checkout -b content/return-reports-20261103`，之後在別處接續提交並發布了三批內容，都疊在手肘分支的 `06a54fb` 之上：

| 分支（origin）                            | 最新 commit             | 內容                           |
| ----------------------------------------- | ----------------------- | ------------------------------ |
| `content/return-reports-20261103-release` | `944401b`（2026-12-03） | 238 支的回場報告               |
| `content/sports-nerve-videos-20261210`    | `bcfa256`（2026-12-10） | 運動相關神經傷害影片與教學主題 |
| `feat/english-atlas-20261210`             | `5db20b4`（2026-12-10） | 英文版                         |

寫這份交接的工作階段（手肘批次與用詞修正）沒有做也沒有驗證這三批內容。這三個分支上的 `.claude/HANDOFF.md` 都還是 2026-11-30 的舊版，接手時以各分支的 `docs/reviews/` 紀錄為準。

- **每次 commit 與 push 之前先跑 `git status -sb` 確認分支**。這次有一個 commit（`06a54fb`）因為分支被換掉而落在別的分支名稱上。
- push 時寫明來源與目的，例如 `git push origin <SHA>:refs/heads/<分支>`，不要依賴目前所在分支。
- 不要在這個工作樹任意切換分支、reset 或 clean；另一個工作階段可能還會回來。

## 接手位置

```sh
cd "/Users/ethanstudio/Documents/Vibe coding/professional-sports injury/output/site-quality-20261118/implementation"
export PATH="/Users/ethanstudio/.local/share/mise/installs/node/24.14.0/bin:$PATH"
git status -sb
```

- 工作樹目前在本機分支 `content/return-reports-20261103`（沒有上游），內容是手肘分支的最新 commit。
- 手肘分支 `content/elbow-twenty-20261129`：已推送，內容到本交接檔的 commit 為止，包含讓 CI 通過的三個修正。對 `main` 的 PR 是 #17。
- 正式站 <https://injury.sportsmedicine.tw/>：2026-12-11 的 `/version.json` = `5db20b4405537655dd95e5beec6498910275203b`（`feat/english-atlas-20261210`），由其他工作階段發布。
- 這個工作階段的正式部署：`6ba5cc1`，Cloudflare production `889d0909-cd97-4417-9dd4-a69cb616d848`，2026-12-01T23:12:53Z 上線，約一個半小時後被回場報告那次發布（`3c6a676`）取代。
- 遠端 `main` = `4bfef22`，落後正式站很多。
- 原 checkout `/Users/ethanstudio/Documents/Vibe coding/professional-sports injury` 停在 `feat/repo-launch-20261020`，有既有未提交檔案，保持原樣，不 reset、不 clean。

## 進度

- 目錄 238 支影片（7 核心案例、231 觀察影片）。
- 手肘分支最後的應用 commit：`90fc2e8`；發布綁定 `6ba5cc1`；發布紀錄 `06a54fb`。

## 本次 Session 完成

- [x] 擁有者回覆「1.放上正式站 2.改 3.開」。
- [x] 其餘「疲勞性骨折」條目改為「骨壓力性損傷（BSI）」：Badosa 2023、Nadal 2022（肋骨）、Woods 2008、Judge 2026 四個事件，以及 Nadal 2022（腹部）、Wightman 2023 兩筆說明文字（`543c7e2`、`90fc2e8`）。紀錄在 `docs/reviews/2026-11-30-bsi-terminology/`。
- [x] 搜尋加入 BSI 同義詞，用「疲勞性骨折」仍找得到同樣五個事件；四個事件的延伸閱讀改連主站 BSI 專文。
- [x] 238 支上正式站（`6ba5cc1`）並完成線上驗證：部署網址 942 個檔案、自訂網域 310 頁與成品一致；正式站實播 22 支。紀錄在 `docs/reviews/2026-12-01-release/`。
- [x] 開 PR #17，並修好它在 GitHub CI 上的三個失敗（見 Blocker 12）。

## 當前狀態

- 未 commit 變更：無。
- `6ba5cc1`：單元測試 128 檔 1,843 項通過；型別檢查 459 檔 0 錯誤；內容檢查、計畫綁定 45 份、品牌資產、語意收據、依賴稽核都通過；`npm run release:public` 通過（311 頁）。
- 瀏覽器測試（CI 清單 12 個規格檔）326 通過、30 略過、0 失敗，在暫存複本跑，應用輸入與 `6ba5cc1` 相同。
- PR #17 <https://github.com/keanu77/professional-sports-injury-atlas/pull/17>：`content/elbow-twenty-20261129` → `main`，未合併。CI 在 `c8e1a17` 兩個工作都通過（GitHub 上的瀏覽器測試 326 通過、30 略過）；之後只有交接檔的 commit，最新結果以 `gh pr checks 17` 為準。
- 正式站現況（`5db20b4`）首頁仍列出 238 支，手肘頁面與 BSI 用詞都在（2026-12-11 抽查四頁）。

## 下一個 Session 的前 3 步

1. **確認分支與版本**：

   ```sh
   git status -sb
   git log -3 --oneline
   curl -fsS https://injury.sportsmedicine.tw/version.json
   gh pr list --head content/elbow-twenty-20261129
   ```

2. **請擁有者決定 PR 怎麼收**：手肘分支的 PR 合併後 `main` 會到手肘發布為止；要讓 `main` 跟上正式站，還要再合上面表格的三個分支（最新的 `feat/english-atlas-20261210` 已包含前兩個）。可以另開疊在上面的 PR，或把現有 PR 關掉改從最新分支開。合併與否都要等擁有者說。
3. **請擁有者決定四個預覽部署是否刪除**：`98bc09ae`（`90fc2e8`）、`a67696b1`（`543c7e2`）、`31d86961`（`53c45b7`）、`0f2f369f`（`cf60634`）。其他工作階段另有自己的預覽部署。

## 已知 Blocker / Bug

1. **有未 commit 檔案時建置與內容檢查必定失敗**（`decision18-batch-dirty-path-outside-allowlist`）。
   - 做法：先 commit 再驗證；還不能 commit 時，把工作樹 clone 到暫存區、複製變更後在複本內 commit 再跑。
2. **發布檢查會把片型標籤與片段逐字對照審閱紀錄** @ `scripts/public-launch/check-release.ts:428`
   - 改任何 `src/data/video-content-types.v1.json` 的 `tags` 或 `segments`（含片段註記的文字）都要同時提供新的審閱紀錄列，否則 `npm run release:public` 會停下。這次因此多做一輪預覽與實播。
   - `tests/unit/bsi-terminology.test.ts` 現在有相同的比對，單元測試階段就會失敗。做法參考 `docs/reviews/2026-11-30-bsi-terminology/classification-binding.json`。
3. **每次改發布輸入都要重新收集實播紀錄並重綁**。做法照 `docs/reviews/2026-11-18-site-quality/current-playback.md` 與 `docs/reviews/2026-12-01-release/binding.json`。預覽建置沒有 `_headers`，要從 `src/lib/ui/public-security-policy.ts` 的 `PUBLIC_HEADERS` 另外寫出。
4. **實播時播放框架偶爾重新載入** @ `scripts/public-launch/verify-expansion-playback.mjs:219`
   - 現象：`Execution context was destroyed`，每輪 2 到 5 支，重試通過；這次有一支試了三次。用 `--resume` 加單一 slug 重試，或直接對整份目錄跑 `--resume`。
5. **投稿表單的手機版無障礙檢查偶發失敗** @ `e2e/contributions.spec.ts:284`
   - `target-size` 指向兩個 radio；這個工作階段出現 1 次，單獨重跑 8 次都通過。原因沒有查。
6. **Cloudflare 在自訂網域的每頁 HTML 加上四個 `agent:` meta 標籤**。成品與 pages.dev 網址都沒有。`/.well-known/search` 在 2026-12-02 回 200（2026-11-29 是 503），內容沒有檢查。要請擁有者確認是否為自己開啟的功能。
7. **李政厚影片在 IP 位址來源會嵌入失敗**，只影響 `http://127.0.0.1` 的本機測試。
8. **實播 runner 的批次名單沒有新批次** @ `scripts/public-launch/verify-expansion-playback.mjs:58`，只能逐支指定 slug 或跑全部。
9. **CI 清單以外的瀏覽器測試有既有失敗**（public-preview 模式），這幾批都沒有重跑完整清單。
10. **四支手肘影片的上傳者不是權利方**：Rondo、Bogut、Lloris、Zumaya。日後下架機率較高，`npm run video:health` 會抓到。
11. **尚未完成、但發布檢查程式沒有列為條件的項目**：
    - 肩部 15 筆、手肘 20 筆與這次的用詞修正都是 AI 助理所做，不是醫師逐筆審閱；影片沒有人看過全片。
    - 真人讀者測試仍是 0 人；A01/T03 的核心時間窗與 20 份教材未審閱。
12. **PR 在 GitHub CI 上會遇到的三件事**（手肘分支已修，疊在後面的三個分支還沒有這些修正）：
    - Playwright 在 PR 事件會執行 `git fetch origin <base> --depth=1`，把完整歷史變成淺層複本，建置時的 Decision 18 收據來源檢查因此失敗（`decision18-batch-commit-path-outside-allowlist`，約兩千個路徑）。只在「GitHub 的 PR 加上由 Playwright 啟動建置」時發生，本機與容器都重現不出來。修正是 `playwright.config.ts` 的 `captureGitInfo: { commit: false, diff: false }`（`23f6353`）。
    - Playwright 會吃掉伺服器啟動失敗時的最後幾行輸出。要看真正的錯誤，把建置輸出導到 repo 以外的檔案再上傳為 CI 產物。
    - Lighthouse 步驟用 chrome-launcher 啟動 Playwright 下載的 Chromium，Ubuntu 24.04 會擋它的沙箱。CI 在該步驟前加了 `sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0`（`c8e1a17`）。
    - `ws` 的高風險公告（GHSA-37g9-w4hg-h9qr）在 2026-12 公布，手肘分支用與後續分支相同的鎖定檔內容更新（`a287718`）。稽核還剩 4 筆中風險（css-what、css-select、svgo、astro），不在擋下的門檻內，沒有處理。

## 關鍵檔案

- `docs/reviews/2026-12-01-release/`：這次正式發布的授權綁定、預覽實播、部署、線上驗證；被取代的第一輪紀錄也在裡面。
- `docs/reviews/2026-11-30-bsi-terminology/`：用詞修正的前後文字、來源原文用詞、片型補充綁定、驗證結果。
- `docs/reviews/2026-11-29-elbow-integration/`：手肘批次的收錄範圍與來源查核。
- `src/lib/videos/search-aliases.ts`：別名與同義詞（含 BSI 一組）。
- `src/data/videos/observation-resources.v1.json`：延伸閱讀專文與每筆事件的註記。
- `tests/unit/bsi-terminology.test.ts`、`e2e/bsi-terminology.spec.ts`：用詞與片型綁定的測試。

## 環境 / 部署注意事項

- 需要跑的 migration：無。需要補的環境變數：無。未完成的部署步驟：無。
- 回復目標：這個工作階段部署前的正式版是 `98dd9647-98e4-45c6-a251-38e58d747853`（`cb578f1`，218 支）。正式站現況的回復安排以另一個工作階段的紀錄為準。
- wrangler 的登入憑證過期時先跑一次 `wrangler whoami` 再重試。`wrangler whoami` 與 `wrangler pages deployment list` 的輸出含帳號資訊，導到檔案，不要貼出或寫進文件。
- zsh 不會把未加引號的變數拆成多個參數；要傳一串規格檔給 Playwright 時用 bash 腳本。
- 2026-11-19 的一次性發布例外已使用，不得重用。
- 資料檔的 `checkedAt` 會和 UTC 今天比對，台灣凌晨要填 UTC 日期。
- 背景指令結束後 shell 的 cwd 會跳回原 checkout，下指令前用絕對路徑回到工作樹。
- 不輸出任何憑證或帳號資訊；不為驗證送出真實投稿或有效播放事件；不使用 Zeabur。
- 醫師定稿一字不改；醫療敘述保留不確定性；骨壓力性損傷一律寫作「骨壓力性損傷（BSI）」。
