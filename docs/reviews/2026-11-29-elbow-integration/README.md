# 手肘 20 事件收錄

擁有者指示：「都收，除了徐若熙，改成「骨壓力性損傷（BSI）」」。本輪把 20 個手肘相關事件各自綁定一支 YouTube 影片，加入既有目錄；本機候選由 218 增至 **238**（7 核心案例、231 觀察影片）。徐若熙事件與其來源沒有收錄。既有的 Jofra Archer 條目依同一指示改用「骨壓力性損傷（BSI）」。

這次的事件內容由 AI 助理逐一對照來源頁面，**不是醫師審閱，也不是擁有者逐筆審核**。`event-content-check.json` 的 `checkerIsPhysician` 為 `false`。

## 收錄事件

| 事件                    | 來源所述傷勢                                            | 影片來源與片型                                |
| ----------------------- | ------------------------------------------------------- | --------------------------------------------- |
| 大谷翔平 2023           | 右肘尺側副韌帶撕裂；手術，醫師聲明沒有稱為 Tommy John   | ABC7，新聞報導與專業解說，2:54                |
| Bryce Harper 2022       | 右肘尺側副韌帶撕裂；PRP 注射後仍接受 Tommy John 手術    | AP Archive，回場紀錄與事後說明，1:02          |
| Gerrit Cole 2025        | 右肘 Tommy John 手術，美聯社報導同時置入 internal brace | MLB，新聞報導，5:21                           |
| Stephen Strasburg 2010  | 右肘韌帶撕裂；Tommy John 手術                           | MLBglobal，受傷瞬間與傷後反應，2:07           |
| 柳賢振 2022             | 左肘尺側副韌帶慢性損傷；Tommy John 手術                 | Toronto Blue Jays，回場紀錄與賽事紀錄，4:36   |
| 前田健太 2021           | 右肘尺側副韌帶損傷；Tommy John 手術並加 internal brace  | 本人頻道，事後說明，13:09                     |
| Spencer Strider 2024    | 右肘尺側副韌帶修補並加 internal brace；本人說明有骨碎片 | 11Alive，事後說明，12:51                      |
| Trevor Story 2023       | 右肘尺側副韌帶 internal brace 手術                      | CBS Sports，新聞報導，7:16                    |
| 田中將大 2014           | 右肘尺側副韌帶部分撕裂；PRP 注射與復健，沒有手術        | YESNetwork，事後說明，2:49                    |
| 達比修有 2025           | 右肘尺側副韌帶修補加 internal brace，同時修補屈肌腱     | Marty Caswell MartyTimeTV，事後說明，10:55    |
| Brock Purdy 2023        | 右肘尺側副韌帶撕裂；internal brace 修補                 | KPIX，新聞報導，1:42                          |
| Paul George 2021        | 右肘尺側副韌帶撕裂；休息處理，沒有手術                  | ESPN，新聞報導，3:01                          |
| Rajon Rondo 2011        | 左肘關節脫臼；復位後同場回到場上                        | Thepitchtalkshow，受傷瞬間與傷後反應，2:26    |
| Andrew Bogut 2010       | 右肘脫臼、右手骨折與手腕扭傷                            | Bogut Archives，事件回顧與受傷瞬間，3:03      |
| Hugo Lloris 2019        | 肘關節脫臼合併韌帶損傷；不需要手術                      | WeLoveFootball，受傷瞬間與傷後反應，2:20      |
| Giancarlo Stanton 2025  | 雙側手肘肌腱傷勢；PRP 注射                              | New York Post Sports，專業解說，6:01          |
| Ben Roethlisberger 2019 | 右肘手術；本人事後表示五條屈肌腱中有三條撕裂            | Brian Sutterer MD，專業解說，6:23             |
| Ray Lewis 2012          | 右肱三頭肌完全撕裂（部位歸在上臂與前臂）                | 本人頻道，事件回顧與事後說明，3:02            |
| Neeraj Chopra 2019      | 投擲側右肘關節鏡手術，取出骨碎片                        | N1 Media，新聞報導，1:02                      |
| Joel Zumaya 2010        | 右肘鷹嘴突無移位骨折                                    | Crackers and Cheese，受傷瞬間與傷後反應，2:10 |

## 查核範圍

- **事件內容**：診斷、左右側別與日期逐一對照 [event-content-check.json](event-content-check.json) 所列來源。42 個來源中 38 個直接讀原始頁面，4 個（ESPN 三則、ABC7 一則）透過擷取工具的引文摘要閱讀，檔內以 `readMethod` 區分。
- **影片**：[metadata.json](metadata.json) 是 YouTube oEmbed 的標題、發布者與原始封面。[media.json](media.json) 記錄未登入公開播放頁回報的片長、發布日、可嵌入旗標與字幕軌清單。**沒有播放任何一支影片**，也沒有審閱全片或字幕品質。
- **片型**：依發布者、標題與上傳者自己的說明判定。Strasburg、Rondo、Bogut、Lloris、Zumaya 五支比賽畫面另外看過 YouTube 公開的影片縮圖序列前段（每 2 秒一格、解析度低），才標記「受傷瞬間」；沒有補造觀看時間窗。
- **回場日**：20 筆都留空。來源提到的手術、啟用與回歸場次寫在時間軸，沒有另外核對出賽紀錄。
- **受傷日**：只有來源把受傷指向單一場次的 10 筆有受傷日；其餘 10 筆（多為慢性或沒有單一受傷場次）留空。

## 沒有採用來源說法以外的內容

- 大谷翔平：醫師聲明沒有公布術式名稱，本頁沒有寫成 Tommy John 或 internal brace。
- Gerrit Cole：球團新聞稿只寫 Tommy John 手術，internal brace 出自美聯社對本人說明的報導，兩者分開標示。
- 柳賢振：影片標題的 444 天與上一場勝投的間隔相符，不是距離手術日的天數，頁面有說明。
- Hugo Lloris：球團公告沒有寫明左右側，本頁不寫側別；影片字幕中手臂骨折的猜測不是球團說法。
- Andrew Bogut：手術處理的是右手骨折，來源沒有說明肘關節是否另行手術。
- Giancarlo Stanton：球團沒有公布正式診斷名稱，「網球肘」是總教練的比喻；第三輪 PRP 是否如期進行沒有核對。
- Ben Roethlisberger：球團沒有公布受損結構，屈肌腱撕裂是本人事後的說法；第三方解說發布於這些說明之前。
- Ray Lewis：來源沒有說明撕裂位置；手術是報導中的預定安排。
- Neeraj Chopra：手術日期在兩個來源之間差一天，時間軸只寫到月份；來源沒有提到韌帶的處置。
- Joel Zumaya：來源沒有說明骨折成因與是否手術。

## 非權利方上傳

Rondo、Bogut、Lloris、Zumaya 四支影片的上傳者不是聯盟、球隊或新聞機構，沒有找到權利方或新聞機構發布的可嵌入片源。擁有者在看過標示後決定收錄。這四支日後被下架的機率較高，頁面的片型說明已註明。

## 本輪實作

- 新增獨立 `elbow-twenty.v1.json`、`event-elbow-twenty.v1.json` 批次，不改寫既有批次。
- 搜尋加入「尺側副韌帶、UCL、ulnar collateral ligament」與「Tommy John、尺側副韌帶重建」兩組同義詞，並新增柳賢振、前田健太、田中將大、達比修有、Cole、Strasburg、Stanton、Rondo、Lloris 的別名。尺神經與尺側副韌帶沒有互相對應。
- 使用 YouTube 原始預設封面，保留來源 URL 與 SHA-256。
- 延伸閱讀連到主站六篇專文：尺側副韌帶損傷、肘關節脫臼、網球肘、高爾夫球肘、PRP 注射後復健、骨壓力性損傷（BSI）。六個網址在 2026-11-29 都回應 HTTP 200。來源有尺側副韌帶或 Tommy John 的 12 筆連尺側副韌帶專文；有脫臼的 3 筆連肘關節脫臼專文；提到 PRP 的 3 筆加連 PRP 復健專文。

## 用詞修正

依擁有者指示，Jofra Archer（2020）條目的「疲勞性骨折」改為「骨壓力性損傷（BSI）」，並保留 ECB 公告的原文用詞 stress fracture；延伸閱讀改連主站的 BSI 專文。日期、來源網址與查核日沒有變動。修改前後的內容記在 [terminology-corrections.json](terminology-corrections.json)。

目錄裡還有其他地方使用「疲勞性骨折」，不在這次指示範圍內，沒有修改：Paula Badosa 2023、Rafael Nadal 2022（肋骨）、Tiger Woods 2008（含一份教材草稿）、Aaron Judge 2026（含影片頁的一句固定文字）四個事件，以及 Rafael Nadal 2022（腹部）與 Jake Wightman 2023 兩筆的說明文字。

2026-11-30 更新：擁有者同意後，上述條目已一併修改，紀錄在 [2026-11-30-bsi-terminology](../2026-11-30-bsi-terminology/README.md)。

## 沒有收錄

擁有者排除：徐若熙（2022）。尚未查核來源的備選見 `research/candidates/2026-11-29-elbow-ucl-dislocation-tendon.json` 的 `notIntegrated`。

## 預覽部署與實播

擁有者回覆「commit、推送並部署預覽站」後，本批以 `53c45b7` 提交並推送，部署到 Cloudflare Pages 的預覽環境：<https://31d86961.sports-injury-atlas.pages.dev>（全站 noindex，播放統計停用）。

在預覽站用實播程式跑完整份目錄：238 支都有播放成功的紀錄，其中 234 支第一次就成功，4 支既有影片重試後成功，20 支新影片都是第一次成功。「播放成功」指嵌入播放器在這個網域啟動且播放位置前進，沒有人看過影片內容。細節見 [preview-playback.json](preview-playback.json)，原始紀錄在 [playback/receipt.json](playback/receipt.json)。

## 發布邊界

分支 `content/elbow-twenty-20261129` 已推送，還沒有開 PR。正式站仍是 `cb578f1`（218 支），沒有變動。`docs/reviews/current-playback.v1.json` 與 `src/data/public-launch.v1.json` 仍綁定 218 支的版本；要上正式站，需要擁有者同意後用這次的實播紀錄重綁，紀錄最早一筆在 2026-12-06T12:24:28Z 到期。驗證結果見 `validation.json`。
