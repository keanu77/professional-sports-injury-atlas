# HANDOFF - 2026-11-29 08:25 Asia/Taipei

本檔是交接入口；`.Codex/HANDOFF.md` 指向本檔。上一版（2026-11-20）全文在 `git show 56c6aff:.claude/HANDOFF.md`，其中的發布門檻細節仍然有效。

## 接手位置

```sh
cd "/Users/ethanstudio/Documents/Vibe coding/professional-sports injury/output/site-quality-20261118/implementation"
export PATH="/Users/ethanstudio/.local/share/mise/installs/node/24.14.0/bin:$PATH"
```

- 分支：`content/shoulder-fifteen-20261129`，由 `feat/site-quality-20261118`（`56c6aff`）分出，**已推送**到 origin，還沒有開 PR。
- 遠端本輪讀得：`feat/site-quality-20261118` = `56c6aff`，`main` = `4bfef22`。main 沒有這條線的內容，PR 的 base 應該用 `feat/site-quality-20261118`。
- 正式站 <https://injury.sportsmedicine.tw/> 本輪讀得 `/version.json` = `efd5aa5aca4b6754b1ca4a6440b2aed20d7a67ad`，仍是 203 支影片，**沒有動**。
- 預覽站 <https://0f2f369f.sports-injury-atlas.pages.dev>（Cloudflare Pages 預覽環境，分支別名 `preview-shoulder-20261129`），`/version.json` = `cf6063468734e81ceb855923c06ca97b76ba5871`，218 支，全站 noindex。
- 原 checkout `/Users/ethanstudio/Documents/Vibe coding/professional-sports injury` 停在 `feat/repo-launch-20261020`，有既有未提交檔案，保持原樣，不 reset、不 clean。

## 進度

- 目錄 **218 支影片**（7 核心案例、211 觀察影片）。本輪新增肩部 15 支，原有 203 支沒有改動。
- 最後的應用 commit：`cf60634` feat: link the SLAP article from dislocation-related labral events。之後都是文件 commit。

## 本次 Session 完成

- [x] 新增 15 個肩關節唇、肩關節不穩定與旋轉肌袖事件（`7ded654`）。擁有者指示林哲瑄不放，事件與來源都沒有收錄。
- [x] 搜尋同義詞（關節唇／盂唇／labrum、旋轉肌袖／rotator cuff）與 4 位選手中文別名（`7ded654`）。
- [x] 延伸閱讀連到主站〈退化性旋轉肌撕裂的保守治療〉與〈SLAP 肩盂唇撕裂〉（`7ded654`）。擁有者指示「連專文」後，伴隨脫臼或半脫位的 5 筆關節唇事件也連 SLAP 專文，10 筆關節唇事件現在全部都有（`cf60634`）。
- [x] 擁有者指示後推送分支，並部署預覽站（不是正式站）。
- [x] 在預覽站對全部 218 支做實播：218 支都有通過的紀錄，其中 5 支原有影片第二次才通過。紀錄在 `docs/reviews/2026-11-29-shoulder-integration/preview-playback.json` 與 `playback/receipt.json`。
- [x] 在原 checkout 執行 `git worktree prune`，清掉 8 筆 `/private/tmp` 的失效 worktree 紀錄，分支都還在。

## 當前狀態

- 未 commit 變更：無。
- 以下都在 `cf60634`、乾淨工作樹上執行：型別檢查 455 檔 0 錯誤；單元測試 126 檔 1,810 項通過；內容檢查通過；瀏覽器測試（CI 指定的 10 個規格檔，桌機加手機）264 通過、0 失敗；預覽建置 292 頁、218 支影片。
- 實播登錄檔 `docs/reviews/current-playback.v1.json` **仍是 pending，沒有改動**。

## 下一個 Session 的前 3 步

1. **核對版本與工作樹**：預期分支乾淨且與 origin 同步、正式站仍是 `efd5aa5`、預覽站是 `cf60634`。

   ```sh
   git status --short --branch
   git log -5 --oneline
   curl -fsS https://injury.sportsmedicine.tw/version.json
   curl -fsS https://0f2f369f.sports-injury-atlas.pages.dev/version.json
   ```

2. **請擁有者決定是否開 PR**：推送已完成，開 PR 還沒有確認。base 用 `feat/site-quality-20261118`。

   ```sh
   gh pr create --base feat/site-quality-20261118 --head content/shoulder-fifteen-20261129
   ```

3. **請擁有者審閱實播紀錄後再綁定登錄檔**：要填的值在 `docs/reviews/2026-11-29-shoulder-integration/preview-playback.json` 的 `registryBindingDraft`，做法見 `docs/reviews/2026-11-18-site-quality/current-playback.md` 第 3 節。紀錄只在 7 天內有效，最早一筆在 2026-12-06T00:03:56Z 到期；過期就要對同一個預覽站重跑：

   ```sh
   node scripts/public-launch/verify-expansion-playback.mjs https://0f2f369f.sports-injury-atlas.pages.dev artifacts/playback-current.json --resume --source-commit cf6063468734e81ceb855923c06ca97b76ba5871
   ```

## 已知 Blocker / Bug

1. **有未 commit 檔案時建置與內容檢查必定失敗**（`decision18-batch-dirty-path-outside-allowlist`）。
   - 影響：`npm run content:check`、`npm run build:public-preview`、所有 `test:e2e:public`，以及 3 個 follow-up 單元測試。
   - 做法：先 commit 再驗證；還不能 commit 時，把工作樹 clone 到暫存區、複製變更後在複本內 commit 再跑。
2. **正式發布門檻仍未通過**：
   - 依賴安全：picomatch `GHSA-fc5q-39xc-vjpf` 只有本地防護，本輪沒有重查上游。
   - 實播登錄檔仍是 pending，等擁有者審閱後綁定。這個檔被 `scripts/public-launch/release-authorization.ts:53` 列為 2026-11-19 授權的受保護證據並綁定雜湊（該授權已使用），動手前先讀該檔與 `current-playback.md` 第 3 節。
   - 真人讀者測試：`docs/reviews/2026-11-18-followup/reader-testing/results.json` 仍是 0 人。
   - A01/T03 的核心時間窗與 20 份教材的專業審閱。
   - 2026-11-19 的一次性發布例外已使用，`scripts/public-launch/release-authorization.ts:165` 會拒絕重用。
3. **預覽建置沒有 `_headers` 與 `_redirects`** @ `scripts/public-launch/check-artifact.ts:347`
   - 這兩個檔只在正式發布的成品檢查寫入。本輪部署預覽時把預覽成品複製到 repo 外，再從 `src/lib/ui/public-security-policy.ts` 的 `PUBLIC_HEADERS` 寫出 `_headers`，內容與正式成品相同。
   - 部署指令（本輪實際使用，從 repo 根目錄執行，wrangler 4.125.0）：`wrangler pages deploy <複本目錄> --project-name=sports-injury-atlas --branch=preview-shoulder-20261129 --commit-hash=<完整 SHA> --commit-message=<ASCII 訊息>`。分支名稱不是 `main` 才會進預覽環境。
4. **實播時播放框架偶爾重新載入** @ `scripts/public-launch/verify-expansion-playback.mjs:219`
   - 現象：`frame.waitForFunction: Execution context was destroyed`，本輪 218 支有 5 支，都是有起播時間點的影片，重試即通過。
   - 做法：用 `--resume` 加單一 slug 重試；紀錄檔會保留失敗與成功兩筆。
5. **李政厚影片在 IP 位址來源會嵌入失敗** @ `/videos/jung-hoo-lee-2024-left-shoulder/`
   - `http://127.0.0.1` 時 YouTube 回報錯誤 150；預覽站的自有網域正常播放。只影響本機用 IP 位址測試。
6. **實播 runner 的批次名單沒有新批次** @ `scripts/public-launch/verify-expansion-playback.mjs:58`
   - `--curry-three`、`--shoulder-fifteen` 不能用，只能逐支指定 slug 或跑全部。
7. **CI 清單以外的瀏覽器測試有 76 項既有失敗**（public-preview 模式）。
   - `56c6aff` 與 `7ded654` 的失敗清單完全相同，多數是審閱模式專用，另有期望值停在 193 或 200 支的規格檔，例如 `e2e/decision-39-ux.spec.ts:20`。`cf60634` 沒有重跑這份完整清單。
8. **15 個事件是 AI 助理的來源查核，不是醫師審閱。**
   - 影片沒有看過全片，片型依標題與上傳者說明判定；15 筆回場日都留空。
   - 5 筆伴隨脫臼的關節唇事件，來源都沒有寫撕裂位置或類型；註記寫明不代表屬於 SLAP 型。

## 關鍵檔案

- `src/data/videos/shoulder-fifteen.v1.json`：15 支影片的目錄資料。
- `src/data/videos/event-shoulder-fifteen.v1.json`：事件、時間軸與來源。
- `src/data/videos/observation-resources.v1.json`：延伸閱讀專文與每筆事件的註記。
- `docs/reviews/2026-11-29-shoulder-integration/README.md`：收錄範圍、查核方式與邊界；同目錄有查核、媒體、驗證、預覽部署與實播紀錄。
- `research/candidates/2026-11-29-shoulder-labrum-rotator-cuff.json`：候選研究，含備選影片與沒有收錄的理由。
- `src/lib/videos/expansion.ts`：`shoulderFifteenSchema` 綁定影片、日期與片長。
- `tests/unit/shoulder-fifteen.test.ts`、`e2e/shoulder-fifteen.spec.ts`：本批測試。

## 環境 / 部署注意事項

- 需要跑的 migration：無。需要補的環境變數：無。
- 未完成的部署步驟：正式站沒有部署；預覽部署 `0f2f369f-7276-4134-afe4-6469fed2ff37` 會留在 Cloudflare，不需要時由擁有者決定是否刪除。
- 資料檔的 `checkedAt` 會和 UTC 今天比對，台灣凌晨要填 UTC 日期。
- 背景指令結束後 shell 的 cwd 可能跳回原 checkout，下指令前用絕對路徑回到工作樹。
- `wrangler pages deployment list` 的輸出含帳號識別碼，不要貼出或寫進文件。
- 不輸出任何憑證或帳號資訊；不為驗證送出真實投稿或有效播放事件；不使用 Zeabur。
- 醫師定稿一字不改；醫療敘述保留不確定性；骨壓力性損傷一律寫作「骨壓力性損傷（BSI）」。
