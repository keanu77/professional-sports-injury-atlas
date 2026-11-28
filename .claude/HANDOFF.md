# HANDOFF - 2026-11-29 02:55 Asia/Taipei

本檔是交接入口；`.Codex/HANDOFF.md` 指向本檔。上一版（2026-11-20）全文在 `git show 56c6aff:.claude/HANDOFF.md`，其中的發布門檻細節仍然有效。

## 接手位置

```sh
cd "/Users/ethanstudio/Documents/Vibe coding/professional-sports injury/output/site-quality-20261118/implementation"
export PATH="/Users/ethanstudio/.local/share/mise/installs/node/24.14.0/bin:$PATH"
```

- 分支：`content/shoulder-fifteen-20261129`，由 `feat/site-quality-20261118`（`56c6aff`）分出，**尚未推送**。
- 遠端本輪讀得：`feat/site-quality-20261118` = `56c6aff`，`main` = `4bfef22`。main 沒有這條線的內容，PR 的 base 應該用 `feat/site-quality-20261118`。
- 正式站 <https://injury.sportsmedicine.tw/> 本輪讀得 `/version.json` = `efd5aa5aca4b6754b1ca4a6440b2aed20d7a67ad`，仍是 203 支影片。本分支沒有部署。
- 原 checkout `/Users/ethanstudio/Documents/Vibe coding/professional-sports injury` 停在 `feat/repo-launch-20261020`，有既有未提交檔案，保持原樣，不 reset、不 clean。

## 進度

- 目錄 **218 支影片**（7 核心案例、211 觀察影片）。本輪新增肩部 15 支，原有 203 支沒有改動。
- 最後的應用 commit：`7ded654` feat: add fifteen source-checked shoulder events and expand catalog to 218 videos。之後都是文件 commit。

## 本次 Session 完成

- [x] 新增 15 個肩關節唇、肩關節不穩定與旋轉肌袖事件（`7ded654`）。擁有者指示林哲瑄不放，事件與來源都沒有收錄。
- [x] 搜尋同義詞（關節唇／盂唇／labrum、旋轉肌袖／rotator cuff）與 4 位選手中文別名（`7ded654`）。
- [x] 延伸閱讀連到主站〈退化性旋轉肌撕裂的保守治療〉與〈SLAP 肩盂唇撕裂〉（`7ded654`）。
- [x] 驗證紀錄（`f92945b`）與本機實播預檢紀錄（`182c44c`）。
- [x] 在原 checkout 執行 `git worktree prune`，清掉 8 筆 `/private/tmp` 的失效 worktree 紀錄，分支都還在。

## 當前狀態

- 未 commit 變更：無。
- 型別檢查：455 檔 0 錯誤。單元測試：126 檔 1,810 項通過。內容檢查：通過。
- 瀏覽器測試（CI 指定的 10 個規格檔，桌機加手機）：264 通過、0 失敗，於 `7ded654`。
- 預覽建置：292 頁、218 支影片，於 `7ded654`，僅供預覽、不可部署。
- 本機實播預檢：15 支新影片都在本站播放器開始播放。這不是發布用證據。

## 下一個 Session 的前 3 步

1. **核對版本與工作樹**：預期分支乾淨、正式站仍是 `efd5aa5`。

   ```sh
   git status --short --branch
   git log -5 --oneline
   curl -fsS https://injury.sportsmedicine.tw/version.json
   npm run security:containment:check
   ```

2. **取得擁有者確認後推送並開 PR**：推送與開 PR 都要先確認，base 用 `feat/site-quality-20261118`。

   ```sh
   git push -u origin content/shoulder-fifteen-20261129
   ```

3. **建立自有 HTTPS 預覽後做正式實播**：先讀 `docs/reviews/2026-11-18-site-quality/current-playback.md` 第 1、2 節；預覽部署要擁有者確認，部署指令本輪沒有驗證過，不要憑印象下。預覽的 `/version.json` 必須是 `7ded654`，再執行：

   ```sh
   node scripts/public-launch/verify-expansion-playback.mjs https://<預覽網域> artifacts/playback-current.json --resume --source-commit 7ded6541f907881a28da76b4042b79daf454b56d
   ```

## 已知 Blocker / Bug

1. **有未 commit 檔案時建置與內容檢查必定失敗**（`decision18-batch-dirty-path-outside-allowlist`）。
   - 影響：`npm run content:check`、`npm run build:public-preview`、所有 `test:e2e:public`，以及 3 個 follow-up 單元測試。
   - 做法：先 commit 再驗證；還不能 commit 時，把工作樹 clone 到暫存區、複製變更後在複本內 commit 再跑。
2. **發布門檻仍未通過**，和上一版交接相同：
   - 依賴安全：picomatch `GHSA-fc5q-39xc-vjpf` 只有本地防護，本輪沒有重查上游。
   - 全數實播：`docs/reviews/current-playback.v1.json` 仍是 pending，現在要涵蓋 218 支。
   - 真人讀者測試：`docs/reviews/2026-11-18-followup/reader-testing/results.json` 仍是 0 人。
   - A01/T03 的核心時間窗與 20 份教材的專業審閱。
   - 2026-11-19 的一次性發布例外已使用，`scripts/public-launch/release-authorization.ts:165` 會拒絕重用。
3. **李政厚影片在 IP 位址來源會嵌入失敗** @ `/videos/jung-hoo-lee-2024-left-shoulder/`
   - 現象：`http://127.0.0.1` 時 YouTube 回報錯誤 150；`http://localhost` 與網域形式來源正常。
   - 建議：正式實播時特別看這一支。若在自有網域也失敗，備選片是 JTBC News `X-4db-e-U38`（已列在研究候選檔）。
4. **實播 runner 的批次名單沒有新批次** @ `scripts/public-launch/verify-expansion-playback.mjs:58`
   - `--curry-three`、`--shoulder-fifteen` 不能用，只能逐支指定 slug 或跑全部。
5. **CI 清單以外的瀏覽器測試有 76 項既有失敗**（public-preview 模式）。
   - `56c6aff` 與本分支失敗清單完全相同，多數是審閱模式專用，另有期望值停在 193 或 200 支的規格檔，例如 `e2e/decision-39-ux.spec.ts:20`。
6. **15 個事件是 AI 助理的來源查核，不是醫師審閱。**
   - 影片沒有看過全片，片型依標題與上傳者說明判定；15 筆回場日都留空。
   - 待擁有者確認：伴隨脫臼或半脫位的關節唇事件目前沒有連 SLAP 專文，是否要連。

## 關鍵檔案

- `src/data/videos/shoulder-fifteen.v1.json`：15 支影片的目錄資料。
- `src/data/videos/event-shoulder-fifteen.v1.json`：事件、時間軸與來源。
- `docs/reviews/2026-11-29-shoulder-integration/README.md`：收錄範圍、查核方式與邊界；同目錄有查核、媒體、驗證與實播預檢紀錄。
- `research/candidates/2026-11-29-shoulder-labrum-rotator-cuff.json`：候選研究，含備選影片與沒有收錄的理由。
- `src/lib/videos/expansion.ts`：`shoulderFifteenSchema` 綁定影片、日期與片長。
- `src/lib/videos/search-aliases.ts`：新增的別名與傷勢同義詞。
- `tests/unit/shoulder-fifteen.test.ts`、`e2e/shoulder-fifteen.spec.ts`：本批測試。

## 環境 / 部署注意事項

- 需要跑的 migration：無。需要補的環境變數：無。
- 未完成的部署步驟：本分支完全沒有部署。
- 資料檔的 `checkedAt` 會和 UTC 今天比對，台灣凌晨要填 UTC 日期。
- 背景指令結束後 shell 的 cwd 可能跳回原 checkout，下指令前用絕對路徑回到工作樹。
- 不輸出任何憑證或帳號資訊；不為驗證送出真實投稿或有效播放事件；不使用 Zeabur。
- 醫師定稿一字不改；醫療敘述保留不確定性；骨壓力性損傷一律寫作「骨壓力性損傷（BSI）」。
