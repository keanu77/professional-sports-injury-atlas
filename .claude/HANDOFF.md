# HANDOFF - 2026-12-24 08:24 Asia/Taipei

本檔是交接入口；`.Codex/HANDOFF.md` 指向本檔。上一版全文在 `git show 8f72053:.claude/HANDOFF.md`。

## 先讀這段：正式站的內容還沒有全部在 `main`

正式站目前的內容來自其他工作階段的分支，這些分支都疊在手肘分支的 `06a54fb` 之上，還沒有合併到 `main`：

| 分支（origin）                            | 最新 commit             | 內容                                                     |
| ----------------------------------------- | ----------------------- | -------------------------------------------------------- |
| `content/return-reports-20261103-release` | `944401b`（2026-12-03） | 238 支的回場報告                                         |
| `content/sports-nerve-videos-20261210`    | `bcfa256`（2026-12-10） | 運動相關神經傷害影片與教學主題                           |
| `feat/english-atlas-20261210`             | `5db20b4`（2026-12-10） | 英文版；包含上面兩個分支，正式站目前就是這個 commit      |
| `content/kilde-nerve-20261211`            | `3904aae`（2026-12-11） | 在英文版之上多一個 commit（Kilde 2024 案例），未上正式站 |

寫這份交接的工作階段（手肘批次、用詞修正、PR #17、PR #18）沒有做也沒有驗證這四個分支的內容。它們的 `.claude/HANDOFF.md` 是舊版，接手時以各分支的 `docs/reviews/` 紀錄為準。

- **每次 commit 與 push 之前先跑 `git status -sb` 確認分支**。2026-12-02 有一個 commit（`06a54fb`）因為另一個工作階段在這個工作樹換了分支，落在別的分支名稱上。
- push 時寫明來源與目的，例如 `git push origin "${SHA}:refs/heads/<分支>"`。zsh 下變數後面接冒號要加大括號。
- 不要在這個工作樹任意切換分支、reset 或 clean；另一個工作階段可能還會回來。

## 接手位置

```sh
cd "/Users/ethanstudio/Documents/Vibe coding/professional-sports injury/output/site-quality-20261118/implementation"
export PATH="/Users/ethanstudio/.local/share/mise/installs/node/24.14.0/bin:$PATH"
git status -sb
```

- 寫這份交接檔時遠端 `main` = `82a97f3`：2026-12-17T18:37Z 以 merge commit 合併 PR #17（手肘分支 `content/elbow-twenty-20261129` 的 `8f72053`），檔案樹與 `8f72053` 相同。
- PR #18 <https://github.com/keanu77/professional-sports-injury-atlas/pull/18>：`fix/deps-vite-20261218` → `main`。內容是讓依賴稽核通過的三項升級（Vite 8.3.8、parse5 8.1.1、domutils 4.1.2）與這份交接檔。擁有者在 2026-12-24 同意「CI 過就合併」。這份交接檔寫於合併之前，合併結果以 `gh pr view 18` 為準。
- 工作樹目前在本機分支 `content/return-reports-20261103`（沒有上游），停在 `8f72053`，沒有 PR #18 的變更。PR #18 是在暫存複本做的，沒有動這個工作樹。
- 正式站 <https://injury.sportsmedicine.tw/>：2026-12-24 的 `/version.json` = `5db20b4405537655dd95e5beec6498910275203b`，由其他工作階段在 2026-12-10 發布。2026-12-02 之後這個工作階段沒有部署任何東西。
- 原 checkout `/Users/ethanstudio/Documents/Vibe coding/professional-sports injury` 停在 `feat/repo-launch-20261020`，有既有未提交檔案，保持原樣，不 reset、不 clean。

## 進度

- 目錄 238 支影片（7 核心案例、231 觀察影片）。
- 手肘批次與「骨壓力性損傷（BSI）」用詞修正：2026-12-01T23:12Z 以 `6ba5cc1` 上正式站，2026-12-17 經 PR #17 進 `main`。

## 本次 Session 完成

- [x] 擁有者回覆「1.合併 。 2.刪除」。
- [x] 合併 PR #17（`gh pr merge 17 --merge`，merge commit `82a97f3`）。合併前確認 Cloudflare Pages 專案沒有接 Git、工作流程沒有部署步驟，合併不會動到正式站。用 merge commit 是因為上表四個分支都疊在這個 PR 的 commit 上。
- [x] 刪除這個工作階段建立的四個預覽部署：`98bc09ae`（`90fc2e8`）、`a67696b1`（`543c7e2`）、`31d86961`（`53c45b7`）、`0f2f369f`（`cf60634`）。刪除後部署網址與分支別名都回 404，正式站版本不變。其他工作階段的預覽部署沒有動。
- [x] 合併後 `main` 的 `review` 檢查失敗，原因是 Vite 新公布的重大公告（見 Blocker 13）。擁有者選「推送並開 PR」，開了 PR #18（`a8b1431`）。
- [x] PR #18 開出後又有三筆高風險公告（parse5、domutils、連帶的 css-select）。擁有者選「加進去，CI 過就合併」，升級加進 PR #18（`71eb345`）。

## 當前狀態

- 未 commit 變更：無。
- PR #18 的應用 commit：`a8b1431`（Vite）與 `71eb345`（parse5、domutils）。
  - `a8b1431` 在 2026-12-19 的 GitHub CI 兩個工作都通過；2026-12-23 重跑時 `review` 被新公告擋下，才有第二個 commit。最新結果以 `gh pr checks 18` 為準。
  - `71eb345` 在暫存複本驗證：依賴稽核高風險 0、重大 0；CI `review` 工作的步驟（瀏覽器安裝以外）全部通過，型別檢查 0 錯誤，單元測試 128 檔 1,843 項；直接執行 svgo 並啟用用到選擇器的外掛可以運作。
  - `build:public-preview` 312 頁。升級前後的成品逐檔比對：946 個檔案中 944 個位元組相同，另外 2 個（`version.json`、`PREVIEW_ONLY.json`）只差 commit 編號。Vite 那一步在 2026-12-18 比對過，結果相同。
- 正式站抽查（2026-12-18）：手肘 20 頁與 Woods、Judge 共 22 頁都回 200；六個改過用詞的事件頁都顯示「骨壓力性損傷（BSI）」，沒有舊用詞。

## 下一個 Session 的前 3 步

1. **確認分支、版本與 PR #18 的 CI**：

   ```sh
   git status -sb
   git fetch origin && git log -3 --oneline origin/main
   curl -fsS https://injury.sportsmedicine.tw/version.json
   gh pr checks 18
   ```

2. **確認 PR #18 的結果**：`gh pr view 18`。已合併就看 `gh run list --branch main` 那次 CI；還沒合併就看 `gh pr checks 18` 卡在哪一步。在它合併之前，`main` 的必要檢查 `review` 對任何 PR 都會失敗。如果又是新公告，做法見 Blocker 13。
3. **請擁有者決定要不要讓 `main` 跟上正式站**。做法是對 `feat/english-atlas-20261210`（或再多一個 commit 的 `content/kilde-nerve-20261211`）開 PR。這些分支要先併入 `main` 才有 CI 修正與依賴升級；2026-12-18 用 `git merge-tree` 試算，英文版分支與 `82a97f3` 可以無衝突合併。併入會改到 `package.json` 與鎖定檔，屬於發布輸入，下次發布前要照 Blocker 3 重綁。

## 已知 Blocker / Bug

1. **有未 commit 檔案時建置與內容檢查必定失敗**（`decision18-batch-dirty-path-outside-allowlist`）。
   - 做法：先 commit 再驗證；還不能 commit 時，把工作樹 clone 到暫存區、複製變更後在複本內 commit 再跑。
2. **發布檢查會把片型標籤與片段逐字對照審閱紀錄** @ `scripts/public-launch/check-release.ts:428`
   - 改任何 `src/data/video-content-types.v1.json` 的 `tags` 或 `segments`（含片段註記的文字）都要同時提供新的審閱紀錄列，否則 `npm run release:public` 會停下。
   - `tests/unit/bsi-terminology.test.ts` 有相同的比對，單元測試階段就會失敗。做法參考 `docs/reviews/2026-11-30-bsi-terminology/classification-binding.json`。
3. **每次改發布輸入都要重新收集實播紀錄並重綁**。做法照 `docs/reviews/2026-11-18-site-quality/current-playback.md` 與 `docs/reviews/2026-12-01-release/binding.json`。預覽建置沒有 `_headers`，要從 `src/lib/ui/public-security-policy.ts` 的 `PUBLIC_HEADERS` 另外寫出。
4. **實播時播放框架偶爾重新載入** @ `scripts/public-launch/verify-expansion-playback.mjs:219`
   - 現象：`Execution context was destroyed`，每輪 2 到 5 支，重試通過。用 `--resume` 加單一 slug 重試，或直接對整份目錄跑 `--resume`。
5. **投稿表單的手機版無障礙檢查偶發失敗** @ `e2e/contributions.spec.ts:284`
   - `target-size` 指向兩個 radio；出現過 1 次，單獨重跑 8 次都通過。原因沒有查。
6. **Cloudflare 在自訂網域的每頁 HTML 加上四個 `agent:` meta 標籤**。成品與 pages.dev 網址都沒有。`/.well-known/search` 在 2026-12-02 回 200（2026-11-29 是 503），內容沒有檢查。2026-12-11 問過擁有者是否為自己開啟的功能，還沒有回覆。
7. **李政厚影片在 IP 位址來源會嵌入失敗**，只影響 `http://127.0.0.1` 的本機測試。
8. **實播 runner 的批次名單沒有新批次** @ `scripts/public-launch/verify-expansion-playback.mjs:58`，只能逐支指定 slug 或跑全部。
9. **CI 清單以外的瀏覽器測試有既有失敗**（public-preview 模式），這幾批都沒有重跑完整清單。
10. **四支手肘影片的上傳者不是權利方**：Rondo、Bogut、Lloris、Zumaya。日後下架機率較高，`npm run video:health` 會抓到。
11. **尚未完成、但發布檢查程式沒有列為條件的項目**：
    - 肩部 15 筆、手肘 20 筆與用詞修正都是 AI 助理所做，不是醫師逐筆審閱；影片沒有人看過全片。
    - 真人讀者測試仍是 0 人；A01/T03 的核心時間窗與 20 份教材未審閱。
12. **PR 在 GitHub CI 上會遇到的事**（修正已隨 PR #17 進 `main`；上表四個分支還沒有）：
    - Playwright 在 PR 事件會執行 `git fetch origin <base> --depth=1`，把完整歷史變成淺層複本，建置時的 Decision 18 收據來源檢查因此失敗（`decision18-batch-commit-path-outside-allowlist`，約兩千個路徑）。只在「GitHub 的 PR 加上由 Playwright 啟動建置」時發生，本機與容器都重現不出來。修正是 `playwright.config.ts` 的 `captureGitInfo: { commit: false, diff: false }`。
    - Playwright 會吃掉伺服器啟動失敗時的最後幾行輸出。要看真正的錯誤，把建置輸出導到 repo 以外的檔案再上傳為 CI 產物。
    - Lighthouse 步驟用 chrome-launcher 啟動 Playwright 下載的 Chromium，Ubuntu 24.04 會擋它的沙箱。CI 在該步驟前加了 `sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0`。
13. **依賴稽核會被新公布的公告擋下，與分支內容無關**。CI 的 `review` 與排程工作 `dependency-security.yml` 都會因此變紅。兩週內發生三次；`scripts/security/check-dependencies.mjs` 沒有例外機制，開發依賴也算。開 PR 或合併前先跑一次 `npm run security:check`。
    - 2026-12-11 是 `ws`（GHSA-37g9-w4hg-h9qr，已隨 PR #17 修正）。
    - 2026-12-17 是 Vite 8.3.0 到 8.3.6（GHSA-p4f5-76q4-ffq7，重大，開發伺服器可從網路連到時可被遠端執行程式）。`package.json` 的 `overrides` 把 Vite 釘在 8.3.6，所以要改釘版，不是只更新鎖定檔；PR #18 改為 8.3.8。正式站是靜態檔案，不受影響。
    - 2026-12-19 之後是 parse5 7.0.0 到 8.1.0（GHSA-wp8c-jm64-5g84）與 domutils 4.0.2 以下（GHSA-42h4-gpjh-8xhf、GHSA-67qx-9g9r-35qr），都是高風險，都只在建置與檢查腳本使用。PR #18 把 parse5 升到 8.1.1（大版本，程式不用改），並用 `overrides` 把 domutils 強制到 4.1.2。domutils 只經由 astro → svgo → css-select 6.0.0 進來，而 css-select 宣告的範圍是 `^3.2.2`，所以這個釘版超出它的範圍；日後 svgo 或 css-select 出新版時要回頭檢查能不能拿掉。
    - 稽核還剩 5 筆中風險（`css-what`、`css-select`、`svgo`、`astro`、`semver`），不在擋下的門檻內，沒有處理。`semver` 有不破壞相容的修正版 7.8.6。
14. **`wrangler pages deployment delete` 在非互動環境不加 `--force` 不會刪除**：確認提示會自動回答 no，結束代碼仍是 0。`--force` 同時允許刪除還掛著別名的部署，所以執行前先用 `wrangler pages deployment list --json` 核對每個 ID 的環境、分支與來源 commit。清單一次只列 25 筆。
15. **暫存區（`/private/tmp` 底下）的檔案放幾天會被系統清掉**，目錄還在但檔案不見，暫存複本會變成「不是 git 儲存庫」。2026-12-24 因此重做了一個還沒推送的 commit。跨日的工作先推送，或把複本放在暫存區以外。

## 關鍵檔案

- `docs/reviews/2026-12-01-release/`：`6ba5cc1` 正式發布的授權綁定、預覽實播、部署、線上驗證。裡面引用的預覽網址已隨預覽部署刪除而失效，紀錄保留。
- `docs/reviews/2026-11-30-bsi-terminology/`：用詞修正的前後文字、來源原文用詞、片型補充綁定、驗證結果。
- `docs/reviews/2026-11-29-elbow-integration/`：手肘批次的收錄範圍與來源查核。
- `src/lib/videos/search-aliases.ts`：別名與同義詞（含 BSI 一組）。
- `src/data/videos/observation-resources.v1.json`：延伸閱讀專文與每筆事件的註記。
- `tests/unit/bsi-terminology.test.ts`、`e2e/bsi-terminology.spec.ts`：用詞與片型綁定的測試。

## 環境 / 部署注意事項

- 需要跑的 migration：無。需要補的環境變數：無。未完成的部署步驟：無。
- 正式站現況的回復安排以發布它的工作階段的紀錄為準。這個工作階段自己的部署是 `889d0909-cd97-4417-9dd4-a69cb616d848`（`6ba5cc1`），它之前的正式版是 `98dd9647-98e4-45c6-a251-38e58d747853`（`cb578f1`，218 支）；兩者在 2026-12-18 都還在。
- wrangler 的登入憑證過期時先跑一次 `wrangler whoami` 再重試。`wrangler whoami`、`wrangler pages project list` 與 `wrangler pages deployment list` 的輸出含帳號資訊，導到檔案，不要貼出或寫進文件。
- zsh 不會把未加引號的變數拆成多個參數；要傳一串規格檔給 Playwright 時用 bash 腳本。
- 預覽建置（`build:public-preview`）輸出在 `artifacts/public-preview/`，不是 `dist/`。
- 2026-11-19 的一次性發布例外已使用，不得重用。
- 資料檔的 `checkedAt` 會和 UTC 今天比對，台灣凌晨要填 UTC 日期。
- 背景指令結束後 shell 的 cwd 會跳回原 checkout，下指令前用絕對路徑回到工作樹。
- 不輸出任何憑證或帳號資訊；不為驗證送出真實投稿或有效播放事件；不使用 Zeabur。
- 醫師定稿一字不改；醫療敘述保留不確定性；骨壓力性損傷一律寫作「骨壓力性損傷（BSI）」。
