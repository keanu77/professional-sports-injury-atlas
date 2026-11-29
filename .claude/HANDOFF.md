# HANDOFF - 2026-11-30 01:50 Asia/Taipei

本檔是交接入口；`.Codex/HANDOFF.md` 指向本檔。上一版（正式站發布當下）全文在 `git show 665e3ee:.claude/HANDOFF.md`。

## 接手位置

```sh
cd "/Users/ethanstudio/Documents/Vibe coding/professional-sports injury/output/site-quality-20261118/implementation"
export PATH="/Users/ethanstudio/.local/share/mise/installs/node/24.14.0/bin:$PATH"
```

- 分支：`content/elbow-twenty-20261129`，由 `content/shoulder-fifteen-20261129` 的 `665e3ee` 分出，已推送到 origin，還沒有開 PR。手肘批次的應用 commit 是 `53c45b7`。
- 正式站 <https://injury.sportsmedicine.tw/>：`/version.json` = `cb578f140570b3057935985c22adfbcf5a7ae0cc`，**218 支影片**，Cloudflare production `98dd9647-98e4-45c6-a251-38e58d747853`，2026-11-29 發布。手肘批次不在正式站。
- 回復目標：前一正式部署 `9a38af65-df01-4d12-83d8-df61b0f4e4d8`（`efd5aa5`，203 支）。
- 手肘預覽站 <https://31d86961.sports-injury-atlas.pages.dev>（`53c45b7`，238 支，全站 noindex），別名 <https://preview-elbow-20261129.sports-injury-atlas.pages.dev>。
- 肩部預覽站 <https://0f2f369f.sports-injury-atlas.pages.dev>（`cf60634`）也還在。兩個預覽部署是否刪除由擁有者決定。
- 遠端：`content/shoulder-fifteen-20261129` = `665e3ee`（正式站內容所在，還沒有開 PR），`feat/site-quality-20261118` = `56c6aff`，`main` = `4bfef22`。
- 原 checkout `/Users/ethanstudio/Documents/Vibe coding/professional-sports injury` 停在 `feat/repo-launch-20261020`，有既有未提交檔案，保持原樣，不 reset、不 clean。

## 進度

- 分支的目錄是 238 支影片（7 核心案例、231 觀察影片）；正式站是 218 支。
- 最後的應用 commit：`53c45b7` feat: add twenty source-checked elbow events and expand catalog to 238 videos。之後是文件 commit。

## 本次 Session 完成

- [x] 肩部 15 事件發布到正式站並完成線上驗證（`cb578f1`，紀錄 `665e3ee`）。
- [x] 擁有者回覆「都收，除了徐若熙，改成「骨壓力性損傷（BSI）」」後，新增 20 個手肘事件（`53c45b7`）。42 個來源逐頁核對，紀錄在 `docs/reviews/2026-11-29-elbow-integration/`。
- [x] Jofra Archer 條目改用「骨壓力性損傷（BSI）」，保留 ECB 原文用詞，延伸閱讀改連主站 BSI 專文（`53c45b7`）。
- [x] 搜尋同義詞（尺側副韌帶／UCL、Tommy John）與 9 位選手別名；延伸閱讀新增主站六篇專文（`53c45b7`）。
- [x] 擁有者回覆「commit、推送並部署預覽站」後，提交、推送、部署預覽站，並在預覽站完成 238 支實播。紀錄在 `docs/reviews/2026-11-29-elbow-integration/preview-playback.json`。

## 當前狀態

- 未 commit 變更：無。
- `53c45b7`：單元測試 127 檔 1,835 項通過；型別檢查 457 檔 0 錯誤；內容檢查、計畫綁定 45 份、品牌資產、語意收據、依賴稽核都通過；預覽建置 312 頁、238 支。
- 瀏覽器測試（CI 清單 11 個規格檔）310 通過、30 略過、0 失敗，是提交前在暫存複本跑的；複本與提交內容只差兩個交接檔與驗證紀錄檔。
- 預覽站：`version.json` 是 `53c45b7`；238 支都有播放成功的紀錄（234 支第一次成功，4 支既有影片重試後成功），播放統計請求已攔截。
- 正式站沒有變動。`npm run release:public` 現在會被擋（Blocker 2）。

## 下一個 Session 的前 3 步

1. **核對版本與工作樹**：預期分支乾淨且與 origin 同步、正式站是 `cb578f1`、預覽站是 `53c45b7`。

   ```sh
   git status --short --branch
   git log -5 --oneline
   curl -fsS https://injury.sportsmedicine.tw/version.json
   curl -fsS https://31d86961.sports-injury-atlas.pages.dev/version.json
   ```

2. **請擁有者決定是否把 238 支放上正式站**：同意後照 `docs/reviews/2026-11-29-release/binding.json` 的做法重綁。草稿值在 `docs/reviews/2026-11-29-elbow-integration/preview-playback.json` 的 `registryBindingDraft`（`inputTreeDigest` = `5c64ffb7…`，實播紀錄 sha256 = `22ae98b2…`）。重綁會改 `src/data/public-launch.v1.json`，所以要先確認雜湊再跑 `npm run release:public`，通過後才 `wrangler pages deploy dist --project-name=sports-injury-atlas --branch=main`。實播紀錄最早一筆在 2026-12-06T12:24:28Z 到期。

3. **請擁有者決定其餘「疲勞性骨折」條目是否一併改，以及是否開 PR**：條目有 Paula Badosa 2023、Rafael Nadal 2022（肋骨）、Tiger Woods 2008（含教材草稿）、Aaron Judge 2026（含 `src/pages/videos/[slug].astro:373` 的固定文字），以及 Nadal 2022（腹部）與 Jake Wightman 2023 的說明文字。做法照 `docs/reviews/2026-11-29-elbow-integration/terminology-corrections.json`。注意：改了就是改發布輸入，預覽與實播要重做。

## 已知 Blocker / Bug

1. **有未 commit 檔案時建置與內容檢查必定失敗**（`decision18-batch-dirty-path-outside-allowlist`）。
   - 影響：`npm run content:check`、`npm run build:public-preview`、所有 `test:e2e:public`，以及 3 個 follow-up 單元測試。
   - 做法：先 commit 再驗證；還不能 commit 時，把工作樹 clone 到暫存區、複製變更後在複本內 commit 再跑。
2. **下次發布要重新收集實播紀錄並重綁輸入雜湊**。
   - 手肘批次改了 `src`、`scripts`，`docs/reviews/current-playback.v1.json` 與 `src/data/public-launch.v1.json` 仍綁定 218 支的 `cb578f1`，`npm run release:public` 會擋下。238 支的實播紀錄已收集（`docs/reviews/2026-11-29-elbow-integration/playback/receipt.json`），還沒有綁進登錄檔。
   - 做法：照 `docs/reviews/2026-11-18-site-quality/current-playback.md`，以及 `docs/reviews/2026-11-29-release/binding.json`。預覽建置沒有 `_headers`，部署預覽時要從 `src/lib/ui/public-security-policy.ts` 的 `PUBLIC_HEADERS` 另外寫出。
   - 預覽部署指令（從 repo 根目錄，wrangler 4.125.0）：`wrangler pages deploy <複本目錄> --project-name=sports-injury-atlas --branch=<不是 main 的名稱> --commit-hash=<完整 SHA> --commit-message=<ASCII 訊息>`。正式部署是 `--branch=main` 加 `dist`，只能在 `npm run release:public` 通過且擁有者確認後執行。
3. **Cloudflare 在自訂網域的每頁 HTML 加上四個 `agent:` meta 標籤**。
   - 成品與 pages.dev 部署網址都沒有，不是 repo 的內容。標籤指向 `https://injury.sportsmedicine.tw/.well-known/search`，2026-11-29 檢查時回 503。
   - 影響：比對線上 HTML 與成品的雜湊時要先去掉這四個標籤。這是 Cloudflare 帳號端的設定，沒有查也沒有改，要請擁有者確認是否為自己開啟的功能。
4. **實播時播放框架偶爾重新載入** @ `scripts/public-launch/verify-expansion-playback.mjs:219`
   - 現象：`frame.waitForFunction: Execution context was destroyed`，218 支那次有 5 支，238 支這次有 3 支，重試即通過。這次另有一支需要字幕的核心案例（Kyrie Irving 2021）第一次等不到字幕按鈕逾時，重試通過。
   - 做法：用 `--resume` 加單一 slug 重試；紀錄檔會保留失敗與成功兩筆。
5. **李政厚影片在 IP 位址來源會嵌入失敗** @ `/videos/jung-hoo-lee-2024-left-shoulder/`
   - 只影響用 `http://127.0.0.1` 的本機測試；預覽站與正式站都正常播放。
6. **實播 runner 的批次名單沒有新批次** @ `scripts/public-launch/verify-expansion-playback.mjs:58`
   - `--curry-three`、`--shoulder-fifteen`、手肘批次都不能用批次旗標，只能逐支指定 slug 或跑全部。
7. **CI 清單以外的瀏覽器測試有既有失敗**（public-preview 模式）。
   - `56c6aff` 與 `7ded654` 的 76 項失敗清單完全相同；手肘批次沒有重跑這份完整清單，其中寫死 218 的期望值可能多出新的失敗。
8. **四支手肘影片的上傳者不是權利方**：Rondo、Bogut、Lloris、Zumaya。擁有者看過標示後決定收錄；日後下架機率較高，`npm run video:health` 會抓到。
9. **尚未完成、但發布檢查程式沒有列為條件的項目**：
   - 肩部 15 筆與手肘 20 筆都是 AI 助理的來源查核，不是醫師逐筆審閱；影片沒有播放過全片；35 筆回場日都留空。
   - 真人讀者測試 `docs/reviews/2026-11-18-followup/reader-testing/results.json` 仍是 0 人。
   - A01/T03 的核心時間窗與 20 份教材的專業審閱。

## 關鍵檔案

- `docs/reviews/2026-11-29-elbow-integration/`：手肘批次的收錄範圍、來源查核、用詞修正、驗證結果、預覽部署與 238 支實播紀錄。
- `src/data/videos/elbow-twenty.v1.json`、`event-elbow-twenty.v1.json`：20 支影片與事件資料。
- `src/lib/videos/expansion.ts`（`elbowTwentySchema`）、`src/lib/videos/event-updates.ts`：批次的結構檢查與載入。
- `src/lib/videos/search-aliases.ts`：別名與同義詞。
- `src/data/videos/observation-resources.v1.json`：延伸閱讀專文與每筆事件的註記。
- `tests/unit/elbow-twenty.test.ts`、`e2e/elbow-twenty.spec.ts`：本批測試。
- `docs/reviews/2026-11-29-release/`：正式站 `cb578f1` 的授權綁定、部署、驗證與實播紀錄。
- `output/elbow-research-20261129/candidates.json`（git 忽略）：最初的 21 筆候選與備選。

## 環境 / 部署注意事項

- 需要跑的 migration：無。需要補的環境變數：無。
- 未完成的部署步驟：手肘批次還沒有上正式站，要等擁有者同意並重綁。
- wrangler 的登入憑證過期時，`pages deploy` 會以「需要 CLOUDFLARE_API_TOKEN」失敗；先跑一次 `wrangler whoami` 讓它更新憑證再重試。
- 2026-11-19 的一次性發布例外已使用，不得重用，也不需要：依賴安全稽核 2026-11-29 重跑為 0 筆。
- 資料檔的 `checkedAt` 會和 UTC 今天比對，台灣凌晨要填 UTC 日期。
- 背景指令結束後 shell 的 cwd 會跳回原 checkout，下指令前用絕對路徑回到工作樹。
- `wrangler pages deployment list` 的輸出含帳號識別碼，不要貼出或寫進文件。
- 不輸出任何憑證或帳號資訊；不為驗證送出真實投稿或有效播放事件；不使用 Zeabur。
- 醫師定稿一字不改；醫療敘述保留不確定性；骨壓力性損傷一律寫作「骨壓力性損傷（BSI）」。
