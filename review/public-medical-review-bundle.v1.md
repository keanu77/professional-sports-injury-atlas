# 公開上線醫療審閱資料

狀態：等待擁有者審閱。此檔案是審閱資料，尚未形成醫師核准決定。

請對下列三篇傷害總覽與 2026-q3 季度更新提出核准、修正或拒絕；核准記錄須另載明醫師姓名、資格及審閱時間。26 個案例保留既有審閱欄位與內容 digest。

Canonical JSON SHA-256: `6cf016664a749c07f6fcc90b8680deb76155978d32bc8c7cdab1f4895c69ed52`

JSON: `review/public-medical-review-bundle.v1.json`

Public launch review-set SHA-256: `af44a1944115c65278096f04c1140481fb40d5c49e8f69385edc20217e9f0e82`

Launch policy SHA-256: `47c0c1104e5ddc93e4c64586122df6c00412180e546bb1f33b545ac2f0a532f1`

## 傷害總覽全文與來源

### 阿基里斯腱斷裂 (achilles-rupture)

檔案：`src/content/injuries/achilles-rupture.json`

Clinical SHA-256: `4a6ed09ba6c1a3bea8d5889b94be2bf4f1b11f4b9dcbedd9bb6342572485ac3a`

將職業籃球事件影片的可見線索，與急性阿基里斯腱斷裂的臨床診斷、治療和回場脈絡清楚分開。

#### scope

本總覽用職業籃球影片做事件觀察教學；阿基里斯腱斷裂的診斷與治療原則來自專業學會文件，而非影片推論。

#### basicAnatomyAndDefinition

阿基里斯腱連接小腿後側肌群與跟骨，是蹬地與踝關節蹠屈的重要結構；急性斷裂表示肌腱連續性受破壞。

#### commonObservedMechanisms

影片中可能看到無明顯外部接觸下的突然停步、蹬地失敗、回頭查看後側小腿或無法繼續比賽，但這些只是非診斷性的外觀。

#### whatVideoCannotProve

影片不能確認肌腱是否斷裂、斷裂位置或完整程度，也不能排除腓腸肌、比目魚肌或其他後側小腿病變。

#### diagnosisContext

診斷需依病史與臨床檢查，並在需要時結合影像；比賽影片不能取代直接檢查。

#### treatmentContext

手術與非手術治療都可能適用，選擇需考量病人特徵、功能需求、風險與共同決策，且通常搭配早期功能性復健策略。

#### rtpContext

回場需依肌腱癒合、力量、耐力、跳躍與運動專項功能綜合評估；本總覽不提供固定月份、分期表或個人化處方。

#### 逐項主張與引用

- overview-achilles-claim-01 (scope): 本總覽用職業籃球影片做事件觀察教學；阿基里斯腱斷裂的診斷與治療原則來自專業學會文件，而非影片推論。 [overview-achilles-source-01]

- overview-achilles-claim-02 (basicAnatomyAndDefinition): 阿基里斯腱連接小腿後側肌群與跟骨，是蹬地與踝關節蹠屈的重要結構；急性斷裂表示肌腱連續性受破壞。 [overview-achilles-source-01]

- overview-achilles-claim-03 (commonObservedMechanisms): 影片中可能看到無明顯外部接觸下的突然停步、蹬地失敗、回頭查看後側小腿或無法繼續比賽，但這些只是非診斷性的外觀。 [overview-achilles-source-01]

- overview-achilles-claim-04 (whatVideoCannotProve): 影片不能確認肌腱是否斷裂、斷裂位置或完整程度，也不能排除腓腸肌、比目魚肌或其他後側小腿病變。 [overview-achilles-source-01]

- overview-achilles-claim-05 (diagnosisContext): 診斷需依病史與臨床檢查，並在需要時結合影像；比賽影片不能取代直接檢查。 [overview-achilles-source-01]

- overview-achilles-claim-06 (treatmentContext): 手術與非手術治療都可能適用，選擇需考量病人特徵、功能需求、風險與共同決策，且通常搭配早期功能性復健策略。 [overview-achilles-source-01]

- overview-achilles-claim-07 (rtpContext): 回場需依肌腱癒合、力量、耐力、跳躍與運動專項功能綜合評估；本總覽不提供固定月份、分期表或個人化處方。 [overview-achilles-source-01]

Evidence IDs: overview-achilles-source-01

#### 完整來源記錄

```json
[
  {
    "id": "overview-achilles-source-01",
    "type": "teaching-evidence",
    "title": "Position Statement on the Management of Acute Achilles Tendon Ruptures",
    "publisher": "American Orthopaedic Foot & Ankle Society",
    "independenceGroup": "american-orthopaedic-foot-ankle-society",
    "originReportId": null,
    "url": "https://www.aofas.org/docs/default-source/research-and-policy/position-statements/positionstatement_acuteachillesruptures_nov2024.pdf",
    "publishedAt": "2024-11-19",
    "accessedAt": "2026-08-08",
    "supports": [
      "scope",
      "basicAnatomyAndDefinition",
      "commonObservedMechanisms",
      "whatVideoCannotProve",
      "diagnosisContext",
      "treatmentContext",
      "rtpContext"
    ]
  }
]
```

### 前十字韌帶損傷 (acl)

檔案：`src/content/injuries/acl.json`

Clinical SHA-256: `c494e448275217a1e12ee367312888e4d8b6632e20798f344fb5030de51bc307`

以公開比賽影片做事件觀察，並以臨床指南界定前十字韌帶損傷的診斷、治療與回場脈絡。

#### scope

本總覽供專業教學使用：影片只用來描述比賽事件與可見動作，前十字韌帶診斷與照護原則則由專業指南支持。

#### basicAnatomyAndDefinition

前十字韌帶位於膝關節內，協助限制脛骨相對股骨的前移與旋轉不穩；其損傷可為部分或完全斷裂。

#### commonObservedMechanisms

比賽影片中常可見急停、變向、落地或接觸後膝部失衡等事件外觀，但可見外觀不等於已確定的受傷機轉。

#### whatVideoCannotProve

單一影片不能證明前十字韌帶是否斷裂、損傷分級、合併半月板或軟骨損傷，也不能取代病史、理學檢查與影像。

#### diagnosisContext

臨床診斷需整合受傷史、膝關節檢查與適當影像；影片只能補充事件脈絡，不能單獨建立診斷。

#### treatmentContext

治療選擇需依個別活動需求、功能性不穩、合併損傷與共同決策評估，不能由新聞報導或事件影片直接推定。

#### rtpContext

回場是以膝部功能、症狀、心理準備與運動需求綜合判斷的個別決策；本總覽不提供固定時程或復健處方。

#### 逐項主張與引用

- overview-acl-claim-01 (scope): 本總覽供專業教學使用：影片只用來描述比賽事件與可見動作，前十字韌帶診斷與照護原則則由專業指南支持。 [overview-acl-source-01, overview-acl-source-02]

- overview-acl-claim-02 (basicAnatomyAndDefinition): 前十字韌帶位於膝關節內，協助限制脛骨相對股骨的前移與旋轉不穩；其損傷可為部分或完全斷裂。 [overview-acl-source-01]

- overview-acl-claim-03 (commonObservedMechanisms): 比賽影片中常可見急停、變向、落地或接觸後膝部失衡等事件外觀，但可見外觀不等於已確定的受傷機轉。 [overview-acl-source-01, overview-acl-source-02]

- overview-acl-claim-04 (whatVideoCannotProve): 單一影片不能證明前十字韌帶是否斷裂、損傷分級、合併半月板或軟骨損傷，也不能取代病史、理學檢查與影像。 [overview-acl-source-01]

- overview-acl-claim-05 (diagnosisContext): 臨床診斷需整合受傷史、膝關節檢查與適當影像；影片只能補充事件脈絡，不能單獨建立診斷。 [overview-acl-source-01]

- overview-acl-claim-06 (treatmentContext): 治療選擇需依個別活動需求、功能性不穩、合併損傷與共同決策評估，不能由新聞報導或事件影片直接推定。 [overview-acl-source-01, overview-acl-source-02]

- overview-acl-claim-07 (rtpContext): 回場是以膝部功能、症狀、心理準備與運動需求綜合判斷的個別決策；本總覽不提供固定時程或復健處方。 [overview-acl-source-02]

Evidence IDs: overview-acl-source-01, overview-acl-source-02

#### 完整來源記錄

```json
[
  {
    "id": "overview-acl-source-01",
    "type": "teaching-evidence",
    "title": "Management of Anterior Cruciate Ligament Injuries: Evidence-Based Clinical Practice Guideline",
    "publisher": "American Academy of Orthopaedic Surgeons",
    "independenceGroup": "american-academy-of-orthopaedic-surgeons",
    "originReportId": null,
    "url": "https://new.aaos.org/globalassets/quality-and-practice-resources/anterior-cruciate-ligament-injuries/aclcpg.pdf",
    "publishedAt": "2022-08-22",
    "accessedAt": "2026-08-08",
    "supports": [
      "scope",
      "basicAnatomyAndDefinition",
      "commonObservedMechanisms",
      "whatVideoCannotProve",
      "diagnosisContext",
      "treatmentContext"
    ]
  },
  {
    "id": "overview-acl-source-02",
    "type": "teaching-evidence",
    "title": "Aspetar clinical practice guideline on rehabilitation after anterior cruciate ligament reconstruction",
    "publisher": "British Journal of Sports Medicine",
    "independenceGroup": "british-journal-of-sports-medicine",
    "originReportId": null,
    "url": "https://bjsm.bmj.com/content/57/9/500",
    "publishedAt": "2023-02-02",
    "accessedAt": "2026-08-08",
    "supports": [
      "scope",
      "commonObservedMechanisms",
      "treatmentContext",
      "rtpContext"
    ]
  }
]
```

### 踝關節扭傷 (ankle-sprain)

檔案：`src/content/injuries/ankle-sprain.json`

Clinical SHA-256: `5ce20b8f7ed8077929af47792318c35a8b745d5bccdd3367c831ff83dc5f58b7`

以比賽影片觀察踝部事件，並以臨床實務指南界定診斷、處置與回場的專業脈絡。

#### scope

本總覽聚焦職業籃球中的急性踝部事件；影片用於可見事件教學，診斷與照護內容則依臨床實務指南。

#### basicAnatomyAndDefinition

踝關節外側韌帶群協助抵抗足部內翻與維持穩定；外側踝扭傷是相關韌帶受到不同程度的拉伸或撕裂。

#### commonObservedMechanisms

比賽畫面可能呈現落地踩到他人腳部、足部翻轉或接觸後失衡；角度不足時應將機轉標示為不明。

#### whatVideoCannotProve

影片不能判定韌帶分級，也不能排除骨折、脛腓聯合損傷或其他周邊組織損傷。

#### diagnosisContext

診斷應整合症狀、觸診、活動度、負重能力、穩定度測試及有指徵時的影像，而非依影片外觀下結論。

#### treatmentContext

治療需依損傷嚴重度與個別功能調整，通常包含保護、漸進負重及神經肌肉與平衡訓練的臨床決策。

#### rtpContext

回場應綜合疼痛、活動度、力量、平衡、運動任務表現與運動員信心；本總覽不提供個人化時程或運動劑量。

#### 逐項主張與引用

- overview-ankle-claim-01 (scope): 本總覽聚焦職業籃球中的急性踝部事件；影片用於可見事件教學，診斷與照護內容則依臨床實務指南。 [overview-ankle-source-01]

- overview-ankle-claim-02 (basicAnatomyAndDefinition): 踝關節外側韌帶群協助抵抗足部內翻與維持穩定；外側踝扭傷是相關韌帶受到不同程度的拉伸或撕裂。 [overview-ankle-source-01]

- overview-ankle-claim-03 (commonObservedMechanisms): 比賽畫面可能呈現落地踩到他人腳部、足部翻轉或接觸後失衡；角度不足時應將機轉標示為不明。 [overview-ankle-source-01]

- overview-ankle-claim-04 (whatVideoCannotProve): 影片不能判定韌帶分級，也不能排除骨折、脛腓聯合損傷或其他周邊組織損傷。 [overview-ankle-source-01]

- overview-ankle-claim-05 (diagnosisContext): 診斷應整合症狀、觸診、活動度、負重能力、穩定度測試及有指徵時的影像，而非依影片外觀下結論。 [overview-ankle-source-01]

- overview-ankle-claim-06 (treatmentContext): 治療需依損傷嚴重度與個別功能調整，通常包含保護、漸進負重及神經肌肉與平衡訓練的臨床決策。 [overview-ankle-source-01]

- overview-ankle-claim-07 (rtpContext): 回場應綜合疼痛、活動度、力量、平衡、運動任務表現與運動員信心；本總覽不提供個人化時程或運動劑量。 [overview-ankle-source-01]

Evidence IDs: overview-ankle-source-01

#### 完整來源記錄

```json
[
  {
    "id": "overview-ankle-source-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://www.orthopt.org/uploads/content_files/files/jospt.2021.0302.pdf",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "scope",
      "basicAnatomyAndDefinition",
      "commonObservedMechanisms",
      "whatVideoCannotProve",
      "diagnosisContext",
      "treatmentContext",
      "rtpContext"
    ]
  }
]
```

## 2026-q3 季度更新全文

檔案：`src/content/updates/2026-q3.json`

Clinical SHA-256: `71376bfc2f90fa8097ad11d1fff00b0fd504110f6cb6f8f77fcc992dea1b1718`

完整期間、摘要及新增／更新／退役／無法觀看清單如下。季度更新原始結構沒有獨立文獻欄位；其案例來源完整列在下一節，依 caseId 對應。

```json
{
  "schemaVersion": 1,
  "id": "2026-q3",
  "period": {
    "year": 2026,
    "quarter": 3,
    "startDate": "2026-07-01",
    "endDate": "2026-09-30"
  },
  "summary": "2026 年第三季初始基線：納入 26 筆已完成來源綁定、目前等待醫療審閱的 NBA 傷害案例。",
  "addedCases": [
    {
      "caseId": "CASE-NBAACHILLES-2019-005",
      "currentClinicalDigest": "be755b6759f6ffa39a645ac322cddf39698064eca6cf6c185611162d9be83f21",
      "currentVideoSourceDigest": "ff223d9cca9620d9f54f6381b5cea4abb93f39b15089d103c9f9662c9dafdd7e"
    },
    {
      "caseId": "CASE-NBAACHILLES-2020-008",
      "currentClinicalDigest": "afefec3f66131af00834ad4eda5af1088c5b70697619a01f3c36cd4b770e09ba",
      "currentVideoSourceDigest": "f5ef34f1246f2c5d2d7967474f72928a2b53bc3121c6962aa5d10b538c55cbbe"
    },
    {
      "caseId": "CASE-NBAACHILLES-2023-010",
      "currentClinicalDigest": "062d9c74e5ea4747e1f4832d5001cc88046eda4882c2f97ef39479be0702afdc",
      "currentVideoSourceDigest": "c8538fc093360100e64563e8132adb0eb8d723896e9a161e1c79e0e59e1841d2"
    },
    {
      "caseId": "CASE-NBAACHILLES-2025-014",
      "currentClinicalDigest": "c65564de33d8e10b968ed19779ee92f150df03c896619a9aeed50dcad7af2b10",
      "currentVideoSourceDigest": "03a52c97afcab7052b669aac546ae04631ff896fd3220217a88ec4976baf7f1f"
    },
    {
      "caseId": "CASE-NBAACHILLES-2025-015",
      "currentClinicalDigest": "702d6a52c3fcb26819b1510197a1ffa5e573e35b3dbaddaa107976252e221a0b",
      "currentVideoSourceDigest": "4496ca2b585d2a38717afbcaab086af11f01d718b7bef8263e1508b4381d7207"
    },
    {
      "caseId": "CASE-NBAACHILLES-2025-016",
      "currentClinicalDigest": "42bea5d660ce308618596bce9bb4121bfff4f1db4ab77822998df36dc94eed4c",
      "currentVideoSourceDigest": "76239fb9b8846de425fc26cc9c8bcce49653741d9f27f7758252873f0223e9bb"
    },
    {
      "caseId": "CASE-NBAACHILLES-2025-017",
      "currentClinicalDigest": "6ba5b730b9ae097e9bb7831b782a8066485ed932bdc5a7a608d2cbe6ab18cd9b",
      "currentVideoSourceDigest": "74e3964cff644105e1ba770f38f89236759b9df11d464616a65ccf490975100d"
    },
    {
      "caseId": "CASE-NBAACL-2021-009",
      "currentClinicalDigest": "bc69d3efacdf2256447570d29c58ae39f47553140efc844f161eee2387c2df5e",
      "currentVideoSourceDigest": "2349eaa91df751b46a80932a5740349aea4b29273ecb9a199e52d760386970bb"
    },
    {
      "caseId": "CASE-NBAACL-2021-010",
      "currentClinicalDigest": "027b788055b6382c0177803796ac33495e1e7b8fed1096542597ae38802135df",
      "currentVideoSourceDigest": "5b9edfbce5eb265d6bafd9cc3c2bcf60ee25bf5974aa63059ca8d187fb85c3e8"
    },
    {
      "caseId": "CASE-NBAACL-2021-015",
      "currentClinicalDigest": "9c74169cab091376c47c1a3dc5342f2a8cff79d3dd8d72cf66d5205c8256c06b",
      "currentVideoSourceDigest": "3b853951d8393608ae70ce24e2fed31f40e88f88fe1c8f7ba43a1612b1fbee35"
    },
    {
      "caseId": "CASE-NBAACL-2022-016",
      "currentClinicalDigest": "abc7bfc7dfd93761772ef81c1d89a07d22b86d85784985531f0edf3de2f02702",
      "currentVideoSourceDigest": "21cb3487448a204dda9d30d4c16065a86861690807bcd7d8fa6d2aeb81346772"
    },
    {
      "caseId": "CASE-NBAACL-2022-017",
      "currentClinicalDigest": "3c634fdca7fd7fe7a639b630471ee4a1a2202939a6a1dc396399353a824612ff",
      "currentVideoSourceDigest": "af81847cb99e685a99489468d572b826bd00b562aa6ced8659791997ed6cfcb0"
    },
    {
      "caseId": "CASE-NBAACL-2024-023",
      "currentClinicalDigest": "9adeca47b0a4ccb7bb2f06f07d968742d9e991a806e6a8136da36e394c30899a",
      "currentVideoSourceDigest": "6d5904461a2d5b77302f42152f2079cd39c379ece9ea1dd596c47b9a90402f94"
    },
    {
      "caseId": "CASE-NBAACL-2025-021",
      "currentClinicalDigest": "2db7092e47602edc21d9f2af6fbe1ca93bcb2d9c902db059dc4acfa0d6c30cbc",
      "currentVideoSourceDigest": "d931295870d051f7e5e07a747c3536ca735bb53b56c3debd224031262808b17a"
    },
    {
      "caseId": "CASE-NBAANKLE-2020-001",
      "currentClinicalDigest": "f5d707bb14c73c62798c65b21612bb8e29de1fadb571f936fc54953ad39a394a",
      "currentVideoSourceDigest": "a8f1cd0ba58693a34db8b667093f07662eab8d6f86ab1f1b42844e21851bf340"
    },
    {
      "caseId": "CASE-NBAANKLE-2020-002",
      "currentClinicalDigest": "5351bdcc2e768b4a6dbefc9b25e0263789f40d5d76063a2b67b1caf6ad34ddb5",
      "currentVideoSourceDigest": "69b410330656d2ff0e9edd07cdc25986bce753b74c6bc93c08bbf378b0730241"
    },
    {
      "caseId": "CASE-NBAANKLE-2021-001",
      "currentClinicalDigest": "2be424679b6ca0a508db2f82f34c5149f60cafa4b6ae3a1a80dfa2d926e8e5e7",
      "currentVideoSourceDigest": "7c86b5c14ab7ea278ee43994f594bdec909e6b42aff705f2f6b7e66b17bec58e"
    },
    {
      "caseId": "CASE-NBAANKLE-2021-002",
      "currentClinicalDigest": "87b125a719641a21549e4664e8167d6ccfd7b871ed94f34f5a6afa95deb58737",
      "currentVideoSourceDigest": "fd0531eb665ba2dbdce3be60b48c3a879cb7f587ddf0188843613f3124acf07d"
    },
    {
      "caseId": "CASE-NBAANKLE-2021-003",
      "currentClinicalDigest": "f2481683a618754f1c983c355ee29aaaaddd6cf7ee7bd7fb667927bf9b79b91a",
      "currentVideoSourceDigest": "4053ebe305b20f53005126239d154acd8b7bd8e101f81ebc5345788ca5cc7fe0"
    },
    {
      "caseId": "CASE-NBAANKLE-2022-001",
      "currentClinicalDigest": "22cfe1470e254ac9b62ffec5593242599a2aa705ce1ebc7d14f311042906f6c0",
      "currentVideoSourceDigest": "c63170887380886868a2e72c6cf0ec5776a7df74c5a6839ce36d009cea17b0d8"
    },
    {
      "caseId": "CASE-NBAANKLE-2023-001",
      "currentClinicalDigest": "26e62a6d7a474167ebed2185771e53cd854eb5a54a8c7e20e8b87adff03fce0a",
      "currentVideoSourceDigest": "0d4d492fac7ac1dac84b8497ea28a1381188ec5256961884f13b2610cc1a8303"
    },
    {
      "caseId": "CASE-NBAANKLE-2023-004",
      "currentClinicalDigest": "9464e5a427490784d73e21752e7873047ff24aec98195e06c3a2d3b1d5a0363c",
      "currentVideoSourceDigest": "09b5738f711a50d954cda02bb3cb9f00b01df760ae496e88793244448b19be76"
    },
    {
      "caseId": "CASE-NBAANKLE-2023-008",
      "currentClinicalDigest": "bf7d4d49e1d2eb40a53bc4ac06d3aee34d90e00bc646b7e3f398962b1e912242",
      "currentVideoSourceDigest": "11cdb0328091bac7653344d0d7f73fc1c9243532310b986ff4ab2e17ddbf73c5"
    },
    {
      "caseId": "CASE-NBAANKLE-2024-001",
      "currentClinicalDigest": "8a02ec96731ada49d1dec2cee29e5ea1a8a67f0a6482e0f2077fed6c73c1b73e",
      "currentVideoSourceDigest": "1d10493c554ff449bcdddc336b9e43c3113a8e34bc746700ede9230e0b8afc0a"
    },
    {
      "caseId": "CASE-NBAANKLE-2025-001",
      "currentClinicalDigest": "e741161ff8f7461ad1119dc991b7d2d5cd498055a8b7cfecc3c3b65f0e996907",
      "currentVideoSourceDigest": "604d320f140dbeebc285a9de6f50d031b3fb567e08aadb82757b9d8574ca7f56"
    },
    {
      "caseId": "CASE-NBAANKLE-2025-002",
      "currentClinicalDigest": "0f0bd07f6484dd26645f0090ddf3213c4791d3bf24c0e7b7f5b9f08ff545536d",
      "currentVideoSourceDigest": "0d400734dcc0b75943834e9705ec0601a4e13ef46bcbcecb8089bc3ab79ad4eb"
    }
  ],
  "updatedCases": [],
  "retiredCases": [],
  "unavailableCases": []
}
```

## 26 個案例 digest 摘要與季度更新來源

### Kevin Durant · 2019-06-10 · CASE-NBAACHILLES-2019-005

檔案：`src/content/cases/kevin-durant-achilles-rupture-2019.json`

傷害：achilles-rupture；已確認診斷：Ruptured right Achilles tendon.

Clinical SHA-256: `be755b6759f6ffa39a645ac322cddf39698064eca6cf6c185611162d9be83f21`

Video/source SHA-256: `f74717a1c3b830253e084c40c30d3be348bc4af6c327d32295800d4d717e13da`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "be755b6759f6ffa39a645ac322cddf39698064eca6cf6c185611162d9be83f21"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACHILLES-2019-005",
  "manifestId": "NBA-SOURCE-2026-08-08-001",
  "manifestDigest": "4a25692e27115b6ec16818a64dd6e85778360e4f00e2b3f6a288b4ca5f0ed0bc",
  "entryDigest": "f22491e605eb1767e67ed96ca93086c7112ebf966679e41b8facb8d4d20537ed",
  "sourceReviewDecisionDigest": "dd08a891325f384621f61af9dd14084de579a9b5b86ce2cccecff893827d8464",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-achilles-2019-005-video",
    "type": "video-original",
    "title": "Kevin Durant suffers Achilles injury after hot start, exits Game 5 | 2019 NBA Finals Highlights",
    "publisher": "ESPN",
    "independenceGroup": "espn",
    "originReportId": null,
    "url": "https://www.youtube.com/watch?v=YcSOLHMsJYw",
    "publishedAt": "2019-06-10",
    "accessedAt": "2026-08-08",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-achilles-2019-005-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Kevin Durant confirms he suffered ruptured right Achilles",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/warriors-durant-achilles-injury-update",
    "publishedAt": "2019-06-13",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-achilles-2019-005-event",
    "type": "event-context",
    "title": "Kevin Durant leaves Game 5 with injury",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/kevin-durant-leaves-game-5-with-injury",
    "publishedAt": "2019-06-10",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-achilles-2019-005-teaching-01",
    "type": "teaching-evidence",
    "title": "Position Statement: Management of Acute Achilles Ruptures",
    "publisher": "American Orthopaedic Foot & Ankle Society",
    "independenceGroup": "aofas",
    "originReportId": null,
    "url": "https://www.aofas.org/docs/default-source/research-and-policy/position-statements/positionstatement_acuteachillesruptures_nov2024.pdf",
    "publishedAt": "2024-11-19",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Dwight Powell · 2020-01-21 · CASE-NBAACHILLES-2020-008

檔案：`src/content/cases/dwight-powell-achilles-rupture-2020.json`

傷害：achilles-rupture；已確認診斷：Ruptured right Achilles tendon.

Clinical SHA-256: `afefec3f66131af00834ad4eda5af1088c5b70697619a01f3c36cd4b770e09ba`

Video/source SHA-256: `86c456b48e035548cd2421c8adbb3028404021a2a6c0d36c7d77f59c2c041d89`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "afefec3f66131af00834ad4eda5af1088c5b70697619a01f3c36cd4b770e09ba"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACHILLES-2020-008",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "1121b1f4fc21dc562267ca5a104e66f4a733a5e9639cf0bcba225c1a1f88f217",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-achilles-2020-008-video",
    "type": "video-original",
    "title": "Dwight Powell injury",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/dwight-powell-injury",
    "publishedAt": "2020-01-21",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-achilles-2020-008-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Dwight Powell has surgery on Achilles",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/dwight-powell-has-surgery-achilles",
    "publishedAt": "2020-01-28",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-achilles-2020-008-event",
    "type": "event-context",
    "title": "Dwight Powell injury",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/dwight-powell-injury",
    "publishedAt": "2020-01-21",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-achilles-2020-008-teaching-01",
    "type": "teaching-evidence",
    "title": "Position Statement: Management of Acute Achilles Ruptures",
    "publisher": "American Orthopaedic Foot & Ankle Society",
    "independenceGroup": "aofas",
    "originReportId": null,
    "url": "https://www.aofas.org/docs/default-source/research-and-policy/position-statements/positionstatement_acuteachillesruptures_nov2024.pdf",
    "publishedAt": "2024-11-19",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Brandon Clarke · 2023-03-03 · CASE-NBAACHILLES-2023-010

檔案：`src/content/cases/brandon-clarke-achilles-rupture-2023.json`

傷害：achilles-rupture；已確認診斷：Torn left Achilles.

Clinical SHA-256: `062d9c74e5ea4747e1f4832d5001cc88046eda4882c2f97ef39479be0702afdc`

Video/source SHA-256: `c3dab65c2171d68c2a3aa7fc816ce0cc5988b8485bc583b828305fcec103e5ce`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "062d9c74e5ea4747e1f4832d5001cc88046eda4882c2f97ef39479be0702afdc"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACHILLES-2023-010",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "74c724ef2d554239f43b5df0c2c8137363118b6766e6d0177a15b5fff2ff868d",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-achilles-2023-010-video",
    "type": "video-original",
    "title": "Brandon Clarke leaves the game due to injury",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/brandon-clarke-leaves-the-game-due-to-injury",
    "publishedAt": "2023-03-03",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-achilles-2023-010-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Memphis Grizzlies Medical Update",
    "publisher": "Memphis Grizzlies",
    "independenceGroup": "memphis-grizzlies",
    "originReportId": null,
    "url": "https://www.nba.com/grizzlies/news/memphis-grizzlies-medical-update-030423",
    "publishedAt": "2023-03-04",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-achilles-2023-010-event",
    "type": "event-context",
    "title": "Brandon Clarke leaves the game due to injury",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/brandon-clarke-leaves-the-game-due-to-injury",
    "publishedAt": "2023-03-03",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-achilles-2023-010-teaching-01",
    "type": "teaching-evidence",
    "title": "Position Statement: Management of Acute Achilles Ruptures",
    "publisher": "American Orthopaedic Foot & Ankle Society",
    "independenceGroup": "aofas",
    "originReportId": null,
    "url": "https://www.aofas.org/docs/default-source/research-and-policy/position-statements/positionstatement_acuteachillesruptures_nov2024.pdf",
    "publishedAt": "2024-11-19",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Dejounte Murray · 2025-01-31 · CASE-NBAACHILLES-2025-014

檔案：`src/content/cases/dejounte-murray-achilles-rupture-2025.json`

傷害：achilles-rupture；已確認診斷：Ruptured right Achilles tendon.

Clinical SHA-256: `c65564de33d8e10b968ed19779ee92f150df03c896619a9aeed50dcad7af2b10`

Video/source SHA-256: `3690b4121f62c248f93866706ae6c28085b739c7b02f0ca2ac2c381117009fe2`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "c65564de33d8e10b968ed19779ee92f150df03c896619a9aeed50dcad7af2b10"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACHILLES-2025-014",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "f86897663c4e68cc1449baf8cb9b3cacbbe7c1a28537b03ae8e7f2aa340ed4b7",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-achilles-2025-014-video",
    "type": "video-original",
    "title": "Dejounte Murray suffers lower right leg injury, exits early vs. Celtics",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/dejounte-murray-right-leg-injury-pelicans-celtics-jan-31",
    "publishedAt": "2025-01-31",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-achilles-2025-014-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Pelicans guard Dejounte Murray out for season with torn right Achilles tendon",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/pelicans-murray-injury",
    "publishedAt": "2025-02-02",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-achilles-2025-014-event",
    "type": "event-context",
    "title": "Dejounte Murray suffers lower right leg injury, exits early vs. Celtics",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/dejounte-murray-right-leg-injury-pelicans-celtics-jan-31",
    "publishedAt": "2025-01-31",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-achilles-2025-014-teaching-01",
    "type": "teaching-evidence",
    "title": "Position Statement: Management of Acute Achilles Ruptures",
    "publisher": "American Orthopaedic Foot & Ankle Society",
    "independenceGroup": "aofas",
    "originReportId": null,
    "url": "https://www.aofas.org/docs/default-source/research-and-policy/position-statements/positionstatement_acuteachillesruptures_nov2024.pdf",
    "publishedAt": "2024-11-19",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Damian Lillard · 2025-04-27 · CASE-NBAACHILLES-2025-015

檔案：`src/content/cases/damian-lillard-achilles-rupture-2025.json`

傷害：achilles-rupture；已確認診斷：Torn left Achilles tendon.

Clinical SHA-256: `702d6a52c3fcb26819b1510197a1ffa5e573e35b3dbaddaa107976252e221a0b`

Video/source SHA-256: `d3d9429ae31848708b51df0b07dfc369a68e14df72fd396a7d13efc318a56e54`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "702d6a52c3fcb26819b1510197a1ffa5e573e35b3dbaddaa107976252e221a0b"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACHILLES-2025-015",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "6edd5cb52a8e2f12e89256a96f84d8fc1c0001979804113e93ec2f0289c9b20c",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-achilles-2025-015-video",
    "type": "video-original",
    "title": "Damian Lillard suffers lower left leg injury, exits in 1st quarter of Game 4 vs. Pacers",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/damian-lillard-lower-left-leg-injury-exits-1st-quarter-game-4-pacers",
    "publishedAt": "2025-04-27",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-achilles-2025-015-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Medical Update on Damian Lillard",
    "publisher": "Milwaukee Bucks",
    "independenceGroup": "milwaukee-bucks",
    "originReportId": null,
    "url": "https://www.nba.com/bucks/news/medical-update-on-damian-lillard-3",
    "publishedAt": "2025-04-28",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-achilles-2025-015-event",
    "type": "event-context",
    "title": "Damian Lillard suffers lower left leg injury, exits in 1st quarter of Game 4 vs. Pacers",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/damian-lillard-lower-left-leg-injury-exits-1st-quarter-game-4-pacers",
    "publishedAt": "2025-04-27",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-achilles-2025-015-teaching-01",
    "type": "teaching-evidence",
    "title": "Position Statement: Management of Acute Achilles Ruptures",
    "publisher": "American Orthopaedic Foot & Ankle Society",
    "independenceGroup": "aofas",
    "originReportId": null,
    "url": "https://www.aofas.org/docs/default-source/research-and-policy/position-statements/positionstatement_acuteachillesruptures_nov2024.pdf",
    "publishedAt": "2024-11-19",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Jayson Tatum · 2025-05-12 · CASE-NBAACHILLES-2025-016

檔案：`src/content/cases/jayson-tatum-achilles-rupture-2025.json`

傷害：achilles-rupture；已確認診斷：Ruptured right Achilles tendon.

Clinical SHA-256: `42bea5d660ce308618596bce9bb4121bfff4f1db4ab77822998df36dc94eed4c`

Video/source SHA-256: `b83c0b6396aea0a9f0c7c4c06ab1ece5abaa8a526b3bf5560988f4346f6ae18c`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-10T11:36:08Z",
    "reviewedContentDigest": "42bea5d660ce308618596bce9bb4121bfff4f1db4ab77822998df36dc94eed4c"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACHILLES-2025-016",
  "manifestId": "NBA-SOURCE-2026-08-10-001",
  "manifestDigest": "bd1121d29e6ffda0122d920b6588e378dd2a1d011fa602689ccefa60c2bf86ff",
  "entryDigest": "fa494db9042435914774946b0524a3c51d5249ca57c88dbb777bb83b3bc2d71a",
  "sourceReviewDecisionDigest": "d5b934a3f450b4c3d93bdcd396dc032abe690bb11f1638095ad815e38d3c2ca7",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-achilles-2025-016-video",
    "type": "video-original",
    "title": "Jayson Tatum left Game 4 after suffering a non-contact injury",
    "publisher": "NBA on ESPN",
    "independenceGroup": "nba-on-espn",
    "originReportId": null,
    "url": "https://www.youtube.com/watch?v=xSUKd03LJwE",
    "publishedAt": "2025-05-12",
    "accessedAt": "2026-08-10",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-achilles-2025-016-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Jayson Tatum Injury Update",
    "publisher": "Boston Celtics",
    "independenceGroup": "boston-celtics",
    "originReportId": null,
    "url": "https://www.nba.com/celtics/news/press-release-20250513-jayson-tatum-injury-update",
    "publishedAt": "2025-05-13",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-achilles-2025-016-event",
    "type": "event-context",
    "title": "Jayson Tatum suffers right lower leg injury late in Game 4, exits early vs. Knicks",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/jayson-tatum-right-lower-leg-injury-celtics-knicks-game-4",
    "publishedAt": "2025-05-12",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-achilles-2025-016-teaching-01",
    "type": "teaching-evidence",
    "title": "Position Statement: Management of Acute Achilles Ruptures",
    "publisher": "American Orthopaedic Foot & Ankle Society",
    "independenceGroup": "aofas",
    "originReportId": null,
    "url": "https://www.aofas.org/docs/default-source/research-and-policy/position-statements/positionstatement_acuteachillesruptures_nov2024.pdf",
    "publishedAt": "2024-11-19",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Tyrese Haliburton · 2025-06-22 · CASE-NBAACHILLES-2025-017

檔案：`src/content/cases/tyrese-haliburton-achilles-rupture-2025.json`

傷害：achilles-rupture；已確認診斷：Torn right Achilles tendon.

Clinical SHA-256: `6ba5b730b9ae097e9bb7831b782a8066485ed932bdc5a7a608d2cbe6ab18cd9b`

Video/source SHA-256: `9822891964f99e44f72fdf12b07c25c6414256f7cebd7345df5733d6ccc73cb6`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-10T11:36:08Z",
    "reviewedContentDigest": "6ba5b730b9ae097e9bb7831b782a8066485ed932bdc5a7a608d2cbe6ab18cd9b"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACHILLES-2025-017",
  "manifestId": "NBA-SOURCE-2026-08-10-001",
  "manifestDigest": "bd1121d29e6ffda0122d920b6588e378dd2a1d011fa602689ccefa60c2bf86ff",
  "entryDigest": "848910fc37f9aa8270f879730a13c5d32c9e674cc790feb2d68a52d598f80e94",
  "sourceReviewDecisionDigest": "d5b934a3f450b4c3d93bdcd396dc032abe690bb11f1638095ad815e38d3c2ca7",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-achilles-2025-017-video",
    "type": "video-original",
    "title": "The moment Tyrese Haliburton suffered an injury in Game 7",
    "publisher": "ESPN",
    "independenceGroup": "espn",
    "originReportId": null,
    "url": "https://www.youtube.com/watch?v=azQpbyDBktk",
    "publishedAt": "2025-06-22",
    "accessedAt": "2026-08-10",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-achilles-2025-017-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Indiana Pacers Medical Update",
    "publisher": "Indiana Pacers",
    "independenceGroup": "indiana-pacers",
    "originReportId": null,
    "url": "https://www.nba.com/pacers/news/indiana-pacers-medical-update-tyrese-haliburton-250623",
    "publishedAt": "2025-06-23",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-achilles-2025-017-event",
    "type": "event-context",
    "title": "2025 NBA Finals: Tyrese Haliburton suffers right lower leg injury, exits Game 7",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/tyrese-haliburton-right-leg-injury-pacers-thunder-game-7-2025-nba-finals",
    "publishedAt": "2025-06-22",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-achilles-2025-017-teaching-01",
    "type": "teaching-evidence",
    "title": "Position Statement: Management of Acute Achilles Ruptures",
    "publisher": "American Orthopaedic Foot & Ankle Society",
    "independenceGroup": "aofas",
    "originReportId": null,
    "url": "https://www.aofas.org/docs/default-source/research-and-policy/position-statements/positionstatement_acuteachillesruptures_nov2024.pdf",
    "publishedAt": "2024-11-19",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Markelle Fultz · 2021-01-06 · CASE-NBAACL-2021-009

檔案：`src/content/cases/markelle-fultz-acl-2021.json`

傷害：acl；已確認診斷：Torn ACL in left knee.

Clinical SHA-256: `bc69d3efacdf2256447570d29c58ae39f47553140efc844f161eee2387c2df5e`

Video/source SHA-256: `0c8a769b7ba19571732eda7bc926a978c25d88598252a508dcde44761131837f`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "bc69d3efacdf2256447570d29c58ae39f47553140efc844f161eee2387c2df5e"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACL-2021-009",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "db773859e92bc9fbb83c0971b3d010a1372dcf8b7ab5b8abdc333a066c24196b",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-acl-2021-009-video",
    "type": "video-original",
    "title": "Markelle Fultz goes down with leg injury",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/markelle-fultz-goes-down-with-leg-injury",
    "publishedAt": "2021-01-06",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-acl-2021-009-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Magic Sweep Mini-Series Against Cavs, But Lose Markelle Fultz to Torn ACL",
    "publisher": "Orlando Magic",
    "independenceGroup": "orlando-magic",
    "originReportId": null,
    "url": "https://www.nba.com/magic/news/magic-sweep-mini-series-against-cavs-lose-markelle-fultz-torn-acl-20210106",
    "publishedAt": "2021-01-06",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-acl-2021-009-event",
    "type": "event-context",
    "title": "Markelle Fultz goes down with leg injury",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/markelle-fultz-goes-down-with-leg-injury",
    "publishedAt": "2021-01-06",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-acl-2021-009-teaching-01",
    "type": "teaching-evidence",
    "title": "Management of Anterior Cruciate Ligament Injuries: Evidence-Based Clinical Practice Guideline",
    "publisher": "American Academy of Orthopaedic Surgeons",
    "independenceGroup": "aaos",
    "originReportId": null,
    "url": "https://new.aaos.org/globalassets/quality-and-practice-resources/anterior-cruciate-ligament-injuries/aclcpg.pdf",
    "publishedAt": "2022-08-22",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  },
  {
    "id": "src-nba-acl-2021-009-teaching-02",
    "type": "teaching-evidence",
    "title": "Aspetar clinical practice guideline on rehabilitation after anterior cruciate ligament reconstruction",
    "publisher": "British Journal of Sports Medicine",
    "independenceGroup": "british-journal-of-sports-medicine",
    "originReportId": null,
    "url": "https://bjsm.bmj.com/content/57/9/500",
    "publishedAt": "2023-02-02",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Thomas Bryant · 2021-01-09 · CASE-NBAACL-2021-010

檔案：`src/content/cases/thomas-bryant-acl-2021.json`

傷害：acl；已確認診斷：Partially torn ACL in left knee.

Clinical SHA-256: `027b788055b6382c0177803796ac33495e1e7b8fed1096542597ae38802135df`

Video/source SHA-256: `4d2ff557d5f80693a2efae5da576b278a0827f73dd9f0a0deb437c0b4eadc126`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "027b788055b6382c0177803796ac33495e1e7b8fed1096542597ae38802135df"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACL-2021-010",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "cd1b96124e29f9c20f5cc50305c7b4a22a1c0777435a99b9410be44ffefd68cc",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-acl-2021-010-video",
    "type": "video-original",
    "title": "Thomas Bryant leaves with leg injury",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/thomas-bryant-leaves-with-leg-injury",
    "publishedAt": "2021-01-09",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-acl-2021-010-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Thomas Bryant Injury Update",
    "publisher": "Washington Wizards",
    "independenceGroup": "washington-wizards",
    "originReportId": null,
    "url": "https://www.nba.com/wizards/thomas-bryant-injury-update-1-10-21",
    "publishedAt": "2021-01-10",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-acl-2021-010-event",
    "type": "event-context",
    "title": "Thomas Bryant leaves with leg injury",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/thomas-bryant-leaves-with-leg-injury",
    "publishedAt": "2021-01-09",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-acl-2021-010-teaching-01",
    "type": "teaching-evidence",
    "title": "Management of Anterior Cruciate Ligament Injuries: Evidence-Based Clinical Practice Guideline",
    "publisher": "American Academy of Orthopaedic Surgeons",
    "independenceGroup": "aaos",
    "originReportId": null,
    "url": "https://new.aaos.org/globalassets/quality-and-practice-resources/anterior-cruciate-ligament-injuries/aclcpg.pdf",
    "publishedAt": "2022-08-22",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  },
  {
    "id": "src-nba-acl-2021-010-teaching-02",
    "type": "teaching-evidence",
    "title": "Aspetar clinical practice guideline on rehabilitation after anterior cruciate ligament reconstruction",
    "publisher": "British Journal of Sports Medicine",
    "independenceGroup": "british-journal-of-sports-medicine",
    "originReportId": null,
    "url": "https://bjsm.bmj.com/content/57/9/500",
    "publishedAt": "2023-02-02",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Ricky Rubio · 2021-12-28 · CASE-NBAACL-2021-015

檔案：`src/content/cases/ricky-rubio-acl-2021.json`

傷害：acl；已確認診斷：Torn ACL in left knee.

Clinical SHA-256: `9c74169cab091376c47c1a3dc5342f2a8cff79d3dd8d72cf66d5205c8256c06b`

Video/source SHA-256: `a5e11ccf867290ef0eba9ee498cf646f66e7a7a4ecbdda27b8b97bf1e01e9840`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "9c74169cab091376c47c1a3dc5342f2a8cff79d3dd8d72cf66d5205c8256c06b"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACL-2021-015",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "91575f6d096e475980f878b8268828c16a2589c0a0fb30977eff10817217d34b",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-acl-2021-015-video",
    "type": "video-original",
    "title": "Ricky Rubio suffers apparent knee left injury vs. Pelicans",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/20211228rubioinjury",
    "publishedAt": "2021-12-28",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-acl-2021-015-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Ricky Rubio Status Update",
    "publisher": "Cleveland Cavaliers",
    "independenceGroup": "cleveland-cavaliers",
    "originReportId": null,
    "url": "https://www.nba.com/cavaliers/releases/rubio-status-update-211229",
    "publishedAt": "2021-12-29",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-acl-2021-015-event",
    "type": "event-context",
    "title": "Ricky Rubio suffers apparent knee left injury vs. Pelicans",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/20211228rubioinjury",
    "publishedAt": "2021-12-28",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-acl-2021-015-teaching-01",
    "type": "teaching-evidence",
    "title": "Management of Anterior Cruciate Ligament Injuries: Evidence-Based Clinical Practice Guideline",
    "publisher": "American Academy of Orthopaedic Surgeons",
    "independenceGroup": "aaos",
    "originReportId": null,
    "url": "https://new.aaos.org/globalassets/quality-and-practice-resources/anterior-cruciate-ligament-injuries/aclcpg.pdf",
    "publishedAt": "2022-08-22",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  },
  {
    "id": "src-nba-acl-2021-015-teaching-02",
    "type": "teaching-evidence",
    "title": "Aspetar clinical practice guideline on rehabilitation after anterior cruciate ligament reconstruction",
    "publisher": "British Journal of Sports Medicine",
    "independenceGroup": "british-journal-of-sports-medicine",
    "originReportId": null,
    "url": "https://bjsm.bmj.com/content/57/9/500",
    "publishedAt": "2023-02-02",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Joe Ingles · 2022-01-30 · CASE-NBAACL-2022-016

檔案：`src/content/cases/joe-ingles-acl-2022.json`

傷害：acl；已確認診斷：Torn ACL in left knee.

Clinical SHA-256: `abc7bfc7dfd93761772ef81c1d89a07d22b86d85784985531f0edf3de2f02702`

Video/source SHA-256: `ef3c34322178b50a81041aa5363f2aa0b32a4639d63f1b7d52f8344c40792fb2`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "abc7bfc7dfd93761772ef81c1d89a07d22b86d85784985531f0edf3de2f02702"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACL-2022-016",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "eb6f20e796d38445426a575ca229812845e6f77b9c788c5a78714024abb15e6a",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-acl-2022-016-video",
    "type": "video-original",
    "title": "Joe Ingles injures knee",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/20220130joeinglesinjury",
    "publishedAt": "2022-01-30",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-acl-2022-016-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Joe Ingles Injury Update",
    "publisher": "Utah Jazz",
    "independenceGroup": "utah-jazz",
    "originReportId": null,
    "url": "https://www.nba.com/jazz/news/joe-ingles-injury-update",
    "publishedAt": "2022-01-31",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-acl-2022-016-event",
    "type": "event-context",
    "title": "Joe Ingles injures knee",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/20220130joeinglesinjury",
    "publishedAt": "2022-01-30",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-acl-2022-016-teaching-01",
    "type": "teaching-evidence",
    "title": "Management of Anterior Cruciate Ligament Injuries: Evidence-Based Clinical Practice Guideline",
    "publisher": "American Academy of Orthopaedic Surgeons",
    "independenceGroup": "aaos",
    "originReportId": null,
    "url": "https://new.aaos.org/globalassets/quality-and-practice-resources/anterior-cruciate-ligament-injuries/aclcpg.pdf",
    "publishedAt": "2022-08-22",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  },
  {
    "id": "src-nba-acl-2022-016-teaching-02",
    "type": "teaching-evidence",
    "title": "Aspetar clinical practice guideline on rehabilitation after anterior cruciate ligament reconstruction",
    "publisher": "British Journal of Sports Medicine",
    "independenceGroup": "british-journal-of-sports-medicine",
    "originReportId": null,
    "url": "https://bjsm.bmj.com/content/57/9/500",
    "publishedAt": "2023-02-02",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Danny Green · 2022-05-12 · CASE-NBAACL-2022-017

檔案：`src/content/cases/danny-green-acl-2022.json`

傷害：acl；已確認診斷：Torn ACL in left knee.

Clinical SHA-256: `3c634fdca7fd7fe7a639b630471ee4a1a2202939a6a1dc396399353a824612ff`

Video/source SHA-256: `103124f5058a5745acbe37b0eb9a7709eef4ffd0b540405121a26aefbfd318af`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "3c634fdca7fd7fe7a639b630471ee4a1a2202939a6a1dc396399353a824612ff"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACL-2022-017",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "a4e3c3c13c5eeb024c757f670c6156fe9e0f12d077cb3af5f9289f7e12f5800d",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-acl-2022-017-video",
    "type": "video-original",
    "title": "Sixers' Danny Green exits Game 6 with left knee injury, will not return",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/danny-green-leaves-the-game-due-to-injury",
    "publishedAt": "2022-05-12",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-acl-2022-017-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "76ers' Danny Green suffers torn ACL in left knee",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/76ers-guard-danny-green-exits-game-6-with-left-knee-injury",
    "publishedAt": "2022-05-14",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-acl-2022-017-event",
    "type": "event-context",
    "title": "Sixers' Danny Green exits Game 6 with left knee injury, will not return",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/danny-green-leaves-the-game-due-to-injury",
    "publishedAt": "2022-05-12",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-acl-2022-017-teaching-01",
    "type": "teaching-evidence",
    "title": "Management of Anterior Cruciate Ligament Injuries: Evidence-Based Clinical Practice Guideline",
    "publisher": "American Academy of Orthopaedic Surgeons",
    "independenceGroup": "aaos",
    "originReportId": null,
    "url": "https://new.aaos.org/globalassets/quality-and-practice-resources/anterior-cruciate-ligament-injuries/aclcpg.pdf",
    "publishedAt": "2022-08-22",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  },
  {
    "id": "src-nba-acl-2022-017-teaching-02",
    "type": "teaching-evidence",
    "title": "Aspetar clinical practice guideline on rehabilitation after anterior cruciate ligament reconstruction",
    "publisher": "British Journal of Sports Medicine",
    "independenceGroup": "british-journal-of-sports-medicine",
    "originReportId": null,
    "url": "https://bjsm.bmj.com/content/57/9/500",
    "publishedAt": "2023-02-02",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Moritz Wagner · 2024-12-21 · CASE-NBAACL-2024-023

檔案：`src/content/cases/moritz-wagner-acl-2024.json`

傷害：acl；已確認診斷：Torn ACL in left knee.

Clinical SHA-256: `9adeca47b0a4ccb7bb2f06f07d968742d9e991a806e6a8136da36e394c30899a`

Video/source SHA-256: `5143b2a64dd9534178c7d5951c06507b4aa06652e6a6ca600c03de3f18a56979`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "9adeca47b0a4ccb7bb2f06f07d968742d9e991a806e6a8136da36e394c30899a"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACL-2024-023",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "ff8f7d6da7b63c2e470ac04a4405fe2ab5ffc30e47154147e7a305ff46d2a39e",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-acl-2024-023-video",
    "type": "video-original",
    "title": "Moritz Wagner suffers left knee injury, exits early vs. Heat",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/moritz-wagner-left-knee-injury-heat-magic-dec-21",
    "publishedAt": "2024-12-21",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-acl-2024-023-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Orlando Magic Center Moe Wagner Suffers Torn ACL",
    "publisher": "Orlando Magic",
    "independenceGroup": "orlando-magic",
    "originReportId": null,
    "url": "https://www.nba.com/magic/news/orlando-magic-center-moe-wagner-suffers-torn-acl-injury-update-20241222",
    "publishedAt": "2024-12-22",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-acl-2024-023-event",
    "type": "event-context",
    "title": "Moritz Wagner suffers left knee injury, exits early vs. Heat",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/moritz-wagner-left-knee-injury-heat-magic-dec-21",
    "publishedAt": "2024-12-21",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-acl-2024-023-teaching-01",
    "type": "teaching-evidence",
    "title": "Management of Anterior Cruciate Ligament Injuries: Evidence-Based Clinical Practice Guideline",
    "publisher": "American Academy of Orthopaedic Surgeons",
    "independenceGroup": "aaos",
    "originReportId": null,
    "url": "https://new.aaos.org/globalassets/quality-and-practice-resources/anterior-cruciate-ligament-injuries/aclcpg.pdf",
    "publishedAt": "2022-08-22",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  },
  {
    "id": "src-nba-acl-2024-023-teaching-02",
    "type": "teaching-evidence",
    "title": "Aspetar clinical practice guideline on rehabilitation after anterior cruciate ligament reconstruction",
    "publisher": "British Journal of Sports Medicine",
    "independenceGroup": "british-journal-of-sports-medicine",
    "originReportId": null,
    "url": "https://bjsm.bmj.com/content/57/9/500",
    "publishedAt": "2023-02-02",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Kyrie Irving · 2025-03-03 · CASE-NBAACL-2025-021

檔案：`src/content/cases/kyrie-irving-acl-2025.json`

傷害：acl；已確認診斷：Torn ACL in left knee.

Clinical SHA-256: `2db7092e47602edc21d9f2af6fbe1ca93bcb2d9c902db059dc4acfa0d6c30cbc`

Video/source SHA-256: `4f0f8b278150ac7c407f5ce2fd75ccee04043f3785894c0be5c26f29dc650e45`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "2db7092e47602edc21d9f2af6fbe1ca93bcb2d9c902db059dc4acfa0d6c30cbc"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ACL-2025-021",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "149c643c561b5fe8b03bdf76a5f322c42fd5947b58799ecdafdfaef8cfe7b51e",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-acl-2025-021-video",
    "type": "video-original",
    "title": "Kyrie Irving suffers left knee sprain injury, exits early vs. Kings",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/kyrie-irving-left-knee-sprain-injury-kings-mavericks-march-3",
    "publishedAt": "2025-03-03",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-acl-2025-021-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Kyrie Irving (torn ACL) out for rest of season",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/kyrie-irving-knee-injury-mavericks-kings",
    "publishedAt": "2025-03-05",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-acl-2025-021-event",
    "type": "event-context",
    "title": "Kyrie Irving suffers left knee sprain injury, exits early vs. Kings",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/kyrie-irving-left-knee-sprain-injury-kings-mavericks-march-3",
    "publishedAt": "2025-03-03",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-acl-2025-021-teaching-01",
    "type": "teaching-evidence",
    "title": "Management of Anterior Cruciate Ligament Injuries: Evidence-Based Clinical Practice Guideline",
    "publisher": "American Academy of Orthopaedic Surgeons",
    "independenceGroup": "aaos",
    "originReportId": null,
    "url": "https://new.aaos.org/globalassets/quality-and-practice-resources/anterior-cruciate-ligament-injuries/aclcpg.pdf",
    "publishedAt": "2022-08-22",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  },
  {
    "id": "src-nba-acl-2025-021-teaching-02",
    "type": "teaching-evidence",
    "title": "Aspetar clinical practice guideline on rehabilitation after anterior cruciate ligament reconstruction",
    "publisher": "British Journal of Sports Medicine",
    "independenceGroup": "british-journal-of-sports-medicine",
    "originReportId": null,
    "url": "https://bjsm.bmj.com/content/57/9/500",
    "publishedAt": "2023-02-02",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Ja Morant · 2020-12-28 · CASE-NBAANKLE-2020-001

檔案：`src/content/cases/ja-morant-ankle-sprain-2020.json`

傷害：ankle-sprain；已確認診斷：Memphis reported a left ankle sprain.

Clinical SHA-256: `f5d707bb14c73c62798c65b21612bb8e29de1fadb571f936fc54953ad39a394a`

Video/source SHA-256: `e6da968562b2541ce179b7153541f99523d95d9f7313df5a38692e4af7a5654d`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "f5d707bb14c73c62798c65b21612bb8e29de1fadb571f936fc54953ad39a394a"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2020-001",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "dfdc6d3f7bc1701072fe4bde1c479bb1cfe20d437166f250b72be8e2418f6889",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2020-001-video",
    "type": "video-original",
    "title": "Ja Morant suffers left ankle sprain, exits in wheelchair",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/morant-injures-ankle-exits-in-wheelchair",
    "publishedAt": "2020-12-28",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2020-001-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Ja Morant out 3-5 weeks with Grade 2 ankle sprain",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/ja-morant-out-3-5-weeks-with-grade-2-ankle-sprain",
    "publishedAt": "2020-12-30",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2020-001-event",
    "type": "event-context",
    "title": "Ja Morant suffers left ankle sprain, exits in wheelchair",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/morant-injures-ankle-exits-in-wheelchair",
    "publishedAt": "2020-12-28",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2020-001-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### CJ McCollum · 2020-01-17 · CASE-NBAANKLE-2020-002

檔案：`src/content/cases/cj-mccollum-ankle-sprain-2020.json`

傷害：ankle-sprain；已確認診斷：Portland announced a left ankle sprain.

Clinical SHA-256: `5351bdcc2e768b4a6dbefc9b25e0263789f40d5d76063a2b67b1caf6ad34ddb5`

Video/source SHA-256: `ac6c6ec16096f844fdb677a9874680ca06dd8fefd228e12c5565d2e37529e08a`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "5351bdcc2e768b4a6dbefc9b25e0263789f40d5d76063a2b67b1caf6ad34ddb5"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2020-002",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "29f20a3b517cce71bfba4599a1b0833abe6ab3096c4cd7409e3af90dd8dbad49",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2020-002-video",
    "type": "video-original",
    "title": "CJ McCollum exits after an ankle injury",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/cj-mccollum-exits-after-an-ankle-injury",
    "publishedAt": "2020-01-17",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2020-002-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "CJ McCollum (left ankle sprain) exits early vs. Mavericks",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/cj-mccollum-exits-left-ankle-sprain",
    "publishedAt": "2020-01-18",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2020-002-event",
    "type": "event-context",
    "title": "CJ McCollum exits after an ankle injury",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/cj-mccollum-exits-after-an-ankle-injury",
    "publishedAt": "2020-01-17",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2020-002-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Trae Young · 2021-04-21 · CASE-NBAANKLE-2021-001

檔案：`src/content/cases/trae-young-ankle-sprain-2021.json`

傷害：ankle-sprain；已確認診斷：Atlanta announced a left ankle sprain.

Clinical SHA-256: `2be424679b6ca0a508db2f82f34c5149f60cafa4b6ae3a1a80dfa2d926e8e5e7`

Video/source SHA-256: `d7ec242975b5d755f06a5a82a1a34143054beaab005d56bca956ea72219fb2b2`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "2be424679b6ca0a508db2f82f34c5149f60cafa4b6ae3a1a80dfa2d926e8e5e7"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2021-001",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "cb2b83513cd89aa618916ac61700b97163b7b39fb0943f18e2d41dd6a16eed58",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2021-001-video",
    "type": "video-original",
    "title": "Trae Young goes down with ankle injury, helped off court",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/traeinjuryvsknicks",
    "publishedAt": "2021-04-21",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2021-001-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Hawks' Trae Young diagnosed with a lateral left ankle sprain",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/report-trae-youngs-ankle-injury-not-considered-serious",
    "publishedAt": "2021-04-23",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2021-001-event",
    "type": "event-context",
    "title": "Trae Young goes down with ankle injury, helped off court",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/traeinjuryvsknicks",
    "publishedAt": "2021-04-21",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2021-001-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Kyrie Irving · 2021-06-13 · CASE-NBAANKLE-2021-002

檔案：`src/content/cases/kyrie-irving-ankle-sprain-2021.json`

傷害：ankle-sprain；已確認診斷：Right ankle sprain.

Clinical SHA-256: `87b125a719641a21549e4664e8167d6ccfd7b871ed94f34f5a6afa95deb58737`

Video/source SHA-256: `7fe084c87c8e68a208e077c547716d8e2944d8cda7b51d4afb2c3957801d742b`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "87b125a719641a21549e4664e8167d6ccfd7b871ed94f34f5a6afa95deb58737"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2021-002",
  "manifestId": "NBA-SOURCE-2026-08-08-001",
  "manifestDigest": "4a25692e27115b6ec16818a64dd6e85778360e4f00e2b3f6a288b4ca5f0ed0bc",
  "entryDigest": "6cc42a1e4591fad875bd9b490e9ecf5c314d63af031d938e8209fb345d315180",
  "sourceReviewDecisionDigest": "dd08a891325f384621f61af9dd14084de579a9b5b86ce2cccecff893827d8464",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2021-002-video",
    "type": "video-original",
    "title": "Kyrie Irving sustains 2nd quarter ankle injury, out for rest of Game 3 #Shorts",
    "publisher": "ESPN",
    "independenceGroup": "espn",
    "originReportId": null,
    "url": "https://www.youtube.com/watch?v=FQAPZASQyX0",
    "publishedAt": "2021-06-13",
    "accessedAt": "2026-08-08",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2021-002-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Kyrie Irving exits Game 4 with right ankle sprain",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/kyrie-irving-exits-game-4-with-right-ankle-sprain",
    "publishedAt": "2021-06-13",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2021-002-event",
    "type": "event-context",
    "title": "Kyrie Irving exits Game 4 with right ankle sprain",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/news/kyrie-irving-exits-game-4-with-right-ankle-sprain",
    "publishedAt": "2021-06-13",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2021-002-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### LeBron James · 2021-03-20 · CASE-NBAANKLE-2021-003

檔案：`src/content/cases/lebron-james-ankle-sprain-2021.json`

傷害：ankle-sprain；已確認診斷：High right ankle sprain.

Clinical SHA-256: `f2481683a618754f1c983c355ee29aaaaddd6cf7ee7bd7fb667927bf9b79b91a`

Video/source SHA-256: `7c1f42c74e636d485635cb5cba3605a872972fbbf5b63742664895f37904b27c`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "f2481683a618754f1c983c355ee29aaaaddd6cf7ee7bd7fb667927bf9b79b91a"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2021-003",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "c9d1c68f9edcbdba4c677b5dc1f994779a9d35d756c492ac5a9f823d9b169f6e",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2021-003-video",
    "type": "video-original",
    "title": "LeBron James out indefinitely with high ankle sprain",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/news/lebron-james-leaves-lakers-game-with-right-ankle-injury-will-not-return",
    "publishedAt": "2021-03-20",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2021-003-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "LeBron James out indefinitely with high ankle sprain",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/lebron-james-leaves-lakers-game-with-right-ankle-injury-will-not-return",
    "publishedAt": "2021-03-20",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2021-003-event",
    "type": "event-context",
    "title": "LeBron James out indefinitely with high ankle sprain",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/news/lebron-james-leaves-lakers-game-with-right-ankle-injury-will-not-return",
    "publishedAt": "2021-03-20",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2021-003-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### LaMelo Ball · 2022-11-16 · CASE-NBAANKLE-2022-001

檔案：`src/content/cases/lamelo-ball-ankle-sprain-2022.json`

傷害：ankle-sprain；已確認診斷：Charlotte reported a left ankle sprain.

Clinical SHA-256: `22cfe1470e254ac9b62ffec5593242599a2aa705ce1ebc7d14f311042906f6c0`

Video/source SHA-256: `560615581e8bda7f052500bb1e66b1485e7afbe9d8ad722fdcf2884b966f4c33`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "22cfe1470e254ac9b62ffec5593242599a2aa705ce1ebc7d14f311042906f6c0"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2022-001",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "fa712ba7e930b082b6648645e6fcce7773874407d2371a42f2d4251103f17316",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2022-001-video",
    "type": "video-original",
    "title": "LaMelo Ball leaves game with left ankle injury",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/lamelo-ball-leaves-game-with-left-ankle-injury",
    "publishedAt": "2022-11-16",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2022-001-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Hornets’ LaMelo Ball re-injures ankle after stepping on fan’s foot",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/lamelo-ball-reinjures-ankle-after-stepping-on-fans-foot",
    "publishedAt": "2022-11-17",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2022-001-event",
    "type": "event-context",
    "title": "LaMelo Ball leaves game with left ankle injury",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/lamelo-ball-leaves-game-with-left-ankle-injury",
    "publishedAt": "2022-11-16",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2022-001-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Anthony Edwards · 2023-03-17 · CASE-NBAANKLE-2023-001

檔案：`src/content/cases/anthony-edwards-ankle-sprain-2023.json`

傷害：ankle-sprain；已確認診斷：NBA.com reported a right ankle sprain.

Clinical SHA-256: `26e62a6d7a474167ebed2185771e53cd854eb5a54a8c7e20e8b87adff03fce0a`

Video/source SHA-256: `ac4ab7c700ff401aaef207375635f715c8d44323b61f6c3fac63e290a18e88aa`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "26e62a6d7a474167ebed2185771e53cd854eb5a54a8c7e20e8b87adff03fce0a"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2023-001",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "1143ef138f4838fd6ec7607b504d54bbfbd661a69a2995568b1b465a71cfbcc7",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2023-001-video",
    "type": "video-original",
    "title": "Anthony Edwards helped off court after apparent ankle injury | NBA on ESPN",
    "publisher": "ESPN",
    "independenceGroup": "espn",
    "originReportId": null,
    "url": "https://www.youtube.com/watch?v=V9mtX4mE8wQ",
    "publishedAt": "2023-03-17",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2023-001-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Anthony Edwards sprains right ankle, exits early vs. Bulls",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/anthony-edwards-sprains-right-ankle-exits-early-vs-bulls",
    "publishedAt": "2023-03-18",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2023-001-event",
    "type": "event-context",
    "title": "Anthony Edwards helped off court after apparent ankle injury | NBA on ESPN",
    "publisher": "ESPN",
    "independenceGroup": "espn",
    "originReportId": null,
    "url": "https://www.youtube.com/watch?v=V9mtX4mE8wQ",
    "publishedAt": "2023-03-17",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2023-001-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Anfernee Simons · 2023-02-14 · CASE-NBAANKLE-2023-004

檔案：`src/content/cases/anfernee-simons-ankle-sprain-2023.json`

傷害：ankle-sprain；已確認診斷：Grade 2 right ankle sprain.

Clinical SHA-256: `9464e5a427490784d73e21752e7873047ff24aec98195e06c3a2d3b1d5a0363c`

Video/source SHA-256: `f87994fe2edbfbd86c4b114b3f55efdcb8496dbb8fdea449dcecd283efb9dbd8`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-10T11:36:08Z",
    "reviewedContentDigest": "9464e5a427490784d73e21752e7873047ff24aec98195e06c3a2d3b1d5a0363c"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2023-004",
  "manifestId": "NBA-SOURCE-2026-08-10-001",
  "manifestDigest": "bd1121d29e6ffda0122d920b6588e378dd2a1d011fa602689ccefa60c2bf86ff",
  "entryDigest": "739d6b2d68a10614e8a09af958868c46e7179dabe98e5cafdd2653c9d0603f49",
  "sourceReviewDecisionDigest": "d5b934a3f450b4c3d93bdcd396dc032abe690bb11f1638095ad815e38d3c2ca7",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2023-004-video",
    "type": "video-original",
    "title": "Anfernee Simons helped to locker room after suffering leg injury | NBA on ESPN",
    "publisher": "NBA on ESPN",
    "independenceGroup": "nba-on-espn",
    "originReportId": null,
    "url": "https://www.youtube.com/watch?v=8TIJGIRP634",
    "publishedAt": "2023-02-14",
    "accessedAt": "2026-08-10",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2023-004-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Trail Blazers' Anfernee Simons sidelined with grade 2 ankle sprain",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/blazers-anfernee-simons-injury-update",
    "publishedAt": "2023-02-17",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2023-004-event",
    "type": "event-context",
    "title": "Trail Blazers' Anfernee Simons leaves game with injury",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/anfernee-simons-leaves-the-game-due-to-injury",
    "publishedAt": "2023-02-14",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2023-004-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### LaMelo Ball · 2023-11-26 · CASE-NBAANKLE-2023-008

檔案：`src/content/cases/lamelo-ball-ankle-sprain-2023.json`

傷害：ankle-sprain；已確認診斷：Right ankle strain.

Clinical SHA-256: `bf7d4d49e1d2eb40a53bc4ac06d3aee34d90e00bc646b7e3f398962b1e912242`

Video/source SHA-256: `f3557559ef0d61efeaf0177c97ef2fdddfb7968c90b103f2fc1e747df5313ff6`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "bf7d4d49e1d2eb40a53bc4ac06d3aee34d90e00bc646b7e3f398962b1e912242"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2023-008",
  "manifestId": "NBA-SOURCE-2026-08-08-001",
  "manifestDigest": "4a25692e27115b6ec16818a64dd6e85778360e4f00e2b3f6a288b4ca5f0ed0bc",
  "entryDigest": "9d80dc156b44ae0d107c1a34f9cc3a2340ba258f4180426190c7e9b56cef9b69",
  "sourceReviewDecisionDigest": "dd08a891325f384621f61af9dd14084de579a9b5b86ce2cccecff893827d8464",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2023-008-video",
    "type": "video-original",
    "title": "LaMelo Ball was helped to the locker room after suffering an apparent injury",
    "publisher": "ESPN",
    "independenceGroup": "espn",
    "originReportId": null,
    "url": "https://www.youtube.com/watch?v=RDDGpqOvSdg",
    "publishedAt": "2023-11-26",
    "accessedAt": "2026-08-08",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2023-008-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Hornets' LaMelo Ball carried off with ankle strain, misses rest of game vs. Magic",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/hornets-lamelo-ball-out-right-ankle-strain",
    "publishedAt": "2023-11-27",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2023-008-event",
    "type": "event-context",
    "title": "LaMelo Ball leaves the game with a right ankle injury",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/lamelo-ball-leaves-the-game-with-a-right-leg-injury",
    "publishedAt": "2023-11-26",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2023-008-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Kevin Durant · 2024-12-03 · CASE-NBAANKLE-2024-001

檔案：`src/content/cases/kevin-durant-ankle-sprain-2024.json`

傷害：ankle-sprain；已確認診斷：Left ankle sprain.

Clinical SHA-256: `8a02ec96731ada49d1dec2cee29e5ea1a8a67f0a6482e0f2077fed6c73c1b73e`

Video/source SHA-256: `024737b9b80fb00ce61b6d7352fa09a48c210e03371cbff83ce3544022688043`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "8a02ec96731ada49d1dec2cee29e5ea1a8a67f0a6482e0f2077fed6c73c1b73e"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2024-001",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "df8534f96c72b7fd367c950ca93b7c39ffa9bbd22a7f911bfce651d9a6360db3",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2024-001-video",
    "type": "video-original",
    "title": "Suns forward Kevin Durant suffers left ankle sprain injury vs. Spurs",
    "publisher": "NBA Organization",
    "independenceGroup": "nba-organization",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/kevin-durant-left-ankle-sprain-injury-suns-spurs-dec-3",
    "publishedAt": "2024-12-03",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2024-001-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "12/05/2024 Suns vs Pelicans Game Preview",
    "publisher": "Phoenix Suns",
    "independenceGroup": "phoenix-suns",
    "originReportId": null,
    "url": "https://www.nba.com/suns/news/12-05-2024-suns-vs-pelicans-game-preview",
    "publishedAt": "2024-12-05",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2024-001-event",
    "type": "event-context",
    "title": "Suns forward Kevin Durant suffers left ankle sprain injury vs. Spurs",
    "publisher": "NBA.com",
    "independenceGroup": "nba-com",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/kevin-durant-left-ankle-sprain-injury-suns-spurs-dec-3",
    "publishedAt": "2024-12-03",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2024-001-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### Anthony Edwards · 2025-04-03 · CASE-NBAANKLE-2025-001

檔案：`src/content/cases/anthony-edwards-ankle-sprain-2025.json`

傷害：ankle-sprain；已確認診斷：NBA.com reported that Anthony Edwards sustained an ankle sprain in the game.

Clinical SHA-256: `e741161ff8f7461ad1119dc991b7d2d5cd498055a8b7cfecc3c3b65f0e996907`

Video/source SHA-256: `c221ea55c36e1fbdf5dfb2c44aad06c35795582749fbb743b6612f7f62390f7e`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-08T11:52:39Z",
    "reviewedContentDigest": "e741161ff8f7461ad1119dc991b7d2d5cd498055a8b7cfecc3c3b65f0e996907"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2025-001",
  "manifestId": "NBA-SOURCE-2026-08-06-001",
  "manifestDigest": "8beedf3fcc0c7c498bf08ffb2fbc671759e7a61ed4e04f09afab579b6a86eb4d",
  "entryDigest": "e839dfeca91387dfa59d7b6add14f1ac2c9aa14df1ffae1d6010616edf2833e8",
  "sourceReviewDecisionDigest": "cd40d39d8c3463c0bb2cbdb1125a613cf1100d341bb8c6f4d59456462875ad0c",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2025-001-video",
    "type": "video-original",
    "title": "Anthony Edwards lands awkwardly and heads to the locker room",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/anthony-edwards-ankle-injury-scare-heads-to-locker-room",
    "publishedAt": "2025-04-03",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2025-001-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Nightly Pulse: NBA News & Highlights from April 3",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/nightly-pulse-nba-news-highlights-from-april-3",
    "publishedAt": "2025-04-04",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2025-001-event",
    "type": "event-context",
    "title": "Anthony Edwards lands awkwardly and heads to the locker room",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/anthony-edwards-ankle-injury-scare-heads-to-locker-room",
    "publishedAt": "2025-04-03",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2025-001-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```

### LaMelo Ball · 2025-01-27 · CASE-NBAANKLE-2025-002

檔案：`src/content/cases/lamelo-ball-ankle-sprain-2025.json`

傷害：ankle-sprain；已確認診斷：Charlotte reported a left ankle sprain.

Clinical SHA-256: `0f0bd07f6484dd26645f0090ddf3213c4791d3bf24c0e7b7f5b9f08ff545536d`

Video/source SHA-256: `ae446ccd7c0b532163aac8d3024b854c10273591e50781e6f4497a941c342a0c`

既有審閱欄位（僅轉載，未重新簽核）：

```json
{
  "status": "approved",
  "review": {
    "status": "approved",
    "reviewerName": "吳易澄醫師",
    "reviewerQualification": "復健科專科醫師",
    "reviewedAt": "2026-08-10T11:36:08Z",
    "reviewedContentDigest": "0f0bd07f6484dd26645f0090ddf3213c4791d3bf24c0e7b7f5b9f08ff545536d"
  },
  "classicExceptionApprovedBy": null
}
```

來源綁定：

```json
{
  "candidateId": "CAND-NBA-ANKLE-2025-002",
  "manifestId": "NBA-SOURCE-2026-08-10-001",
  "manifestDigest": "bd1121d29e6ffda0122d920b6588e378dd2a1d011fa602689ccefa60c2bf86ff",
  "entryDigest": "24f6651056db5d64fe7735fb9e9403c3075399ca1c9923a5fe702d9755ee4488",
  "sourceReviewDecisionDigest": "d5b934a3f450b4c3d93bdcd396dc032abe690bb11f1638095ad815e38d3c2ca7",
  "sourcePolicyVersion": "nba-v2"
}
```

完整來源記錄：

```json
[
  {
    "id": "src-nba-ankle-2025-002-video",
    "type": "video-original",
    "title": "LaMelo Ball would go into the locker room after noticeably limping on court.",
    "publisher": "NBA on ESPN",
    "independenceGroup": "nba-on-espn",
    "originReportId": null,
    "url": "https://www.youtube.com/watch?v=zZdndTqOexc",
    "publishedAt": "2025-01-27",
    "accessedAt": "2026-08-10",
    "supports": [
      "general.whatHappened",
      "general.whatIsVisible",
      "video.segmentObservation"
    ]
  },
  {
    "id": "src-nba-ankle-2025-002-diagnosis-01",
    "type": "diagnosis-first-party",
    "title": "Hornets star LaMelo Ball out at least 1 week with left ankle sprain",
    "publisher": "NBA.com",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/news/hornets-lamelo-ball-injury-update",
    "publishedAt": "2025-01-30",
    "accessedAt": "2026-08-07",
    "supports": [
      "injury.confirmedDiagnosis",
      "general.confirmedUpdate"
    ]
  },
  {
    "id": "src-nba-ankle-2025-002-event",
    "type": "event-context",
    "title": "LaMelo Ball suffers left ankle sprain injury, exits early vs. Lakers",
    "publisher": "NBA",
    "independenceGroup": "nba",
    "originReportId": null,
    "url": "https://www.nba.com/watch/video/lamelo-ball-left-ankle-sprain-injury-lakers-hornets-jan-27",
    "publishedAt": "2025-01-27",
    "accessedAt": "2026-08-07",
    "supports": [
      "general.whatHappened"
    ]
  },
  {
    "id": "src-nba-ankle-2025-002-teaching-01",
    "type": "teaching-evidence",
    "title": "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021",
    "publisher": "Journal of Orthopaedic & Sports Physical Therapy",
    "independenceGroup": "journal-of-orthopaedic-sports-physical-therapy",
    "originReportId": null,
    "url": "https://pubmed.ncbi.nlm.nih.gov/33789434/",
    "publishedAt": "2021-04-01",
    "accessedAt": "2026-08-08",
    "supports": [
      "professional.mechanismAnalysis",
      "professional.clinicalLimitations",
      "professional.differentialContext",
      "professional.treatmentAndRtpMeaning"
    ]
  }
]
```
