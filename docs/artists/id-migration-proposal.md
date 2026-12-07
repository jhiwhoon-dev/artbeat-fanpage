# 영상 태그 → ID 변환안

> `node scripts/artists/migrate-ids.mjs`로 생성 (2026-12-07). **확인용**이며 데이터는 바뀌지 않았습니다.
> 확정하면 `--apply`로 `videos.json`에 `covered_artists`와 `role_mapping[].covered_person`만 추가합니다. 기존 이름 칸은 그대로 둡니다.

## 1. covered_artists (영상 → 아티스트 ID)

| 구분 | 수 | 비율 |
|---|---:|---:|
| 태그 조각 전체 | 6127 | |
| 직접 지정 (tag-overrides.json) | 21 | 0.3% |
| ID 하나로 정해짐 | 6106 | 99.7% |
| 동명이인 (선택 필요) | 0 | 0.0% |
| 등록부에 없음 | 0 | 0.0% |

영상 6574개 중 **5914개에 `covered_artists`를 추가**합니다. 태그가 없는 영상 660개는 칸을 만들지 않고, 태그 일부라도 정해지지 않은 영상 0개는 이번에 건너뜁니다.

## 2. role_mapping[].covered_person (파트 → 사람 ID)

원곡 아티스트에 속한 사람(하위 유닛·상위 그룹 포함) 중에서 활동명·영문명·예전 활동명·본명이 `covered_member`와 같은 사람을 찾습니다. 여러 명이면 영상 날짜에 그 그룹에 있던 사람으로 정합니다.

| 구분 | 수 | 비율 |
|---|---:|---:|
| 파트 전체 | 12798 | |
| 직접 지정 (person-overrides.json) | 0 | 0.0% |
| 사람 하나로 정해짐 | 11981 | 93.6% |
| 성을 뺀 이름으로 정해짐 (확인 필요) | 259 | 2.0% |
| 단체 파트·솔로 (사람을 정하지 않음, 정상) | 501 | 3.9% |
| 같은 이름이 둘 이상 | 0 | 0.0% |
| 아티스트의 멤버가 아직 하나도 등록 안 됨 | 23 | 0.2% |
| 멤버는 등록됐지만 그 이름이 없음 (미등록·오타·다른 표기) | 34 | 0.3% |
| 아티스트 태그부터 정해지지 않음 | 0 | 0.0% |

### 성을 뺀 이름으로 정해짐 (확인 필요)

| 태그 | 이름 | 파트 수 | 예시 |
|---|---|---:|---|
| IVE | 원영 → jang-wonyoung | 54 | [hyU_UzhSnuM](https://www.youtube.com/watch?v=hyU_UzhSnuM) [nwciWfArAw8](https://www.youtube.com/watch?v=nwciWfArAw8) [TwfgEY13Svo](https://www.youtube.com/watch?v=TwfgEY13Svo) |
| IVE | 유진 → an-yujin | 54 | [hyU_UzhSnuM](https://www.youtube.com/watch?v=hyU_UzhSnuM) [nwciWfArAw8](https://www.youtube.com/watch?v=nwciWfArAw8) [TwfgEY13Svo](https://www.youtube.com/watch?v=TwfgEY13Svo) |
| IZ*ONE | 유리 → jo-yuri | 20 | [TDE7msXJ99Q](https://www.youtube.com/watch?v=TDE7msXJ99Q) [RXs0SfoA0tg](https://www.youtube.com/watch?v=RXs0SfoA0tg) [6QfkV3iTmqg](https://www.youtube.com/watch?v=6QfkV3iTmqg) |
| IZ*ONE | 채연 → lee-chaeyeon | 19 | [TDE7msXJ99Q](https://www.youtube.com/watch?v=TDE7msXJ99Q) [RXs0SfoA0tg](https://www.youtube.com/watch?v=RXs0SfoA0tg) [6QfkV3iTmqg](https://www.youtube.com/watch?v=6QfkV3iTmqg) |
| IZ*ONE | 원영 → jang-wonyoung | 18 | [TDE7msXJ99Q](https://www.youtube.com/watch?v=TDE7msXJ99Q) [RXs0SfoA0tg](https://www.youtube.com/watch?v=RXs0SfoA0tg) [6QfkV3iTmqg](https://www.youtube.com/watch?v=6QfkV3iTmqg) |
| IZ*ONE | 민주 → kim-minju | 18 | [TDE7msXJ99Q](https://www.youtube.com/watch?v=TDE7msXJ99Q) [RXs0SfoA0tg](https://www.youtube.com/watch?v=RXs0SfoA0tg) [6QfkV3iTmqg](https://www.youtube.com/watch?v=6QfkV3iTmqg) |
| IZ*ONE | 예나 → yena | 18 | [TDE7msXJ99Q](https://www.youtube.com/watch?v=TDE7msXJ99Q) [RXs0SfoA0tg](https://www.youtube.com/watch?v=RXs0SfoA0tg) [6QfkV3iTmqg](https://www.youtube.com/watch?v=6QfkV3iTmqg) |
| IZ*ONE | 유진 → an-yujin | 18 | [TDE7msXJ99Q](https://www.youtube.com/watch?v=TDE7msXJ99Q) [RXs0SfoA0tg](https://www.youtube.com/watch?v=RXs0SfoA0tg) [6QfkV3iTmqg](https://www.youtube.com/watch?v=6QfkV3iTmqg) |
| IZ*ONE | 채원 → kim-chaewon | 17 | [TDE7msXJ99Q](https://www.youtube.com/watch?v=TDE7msXJ99Q) [RXs0SfoA0tg](https://www.youtube.com/watch?v=RXs0SfoA0tg) [6QfkV3iTmqg](https://www.youtube.com/watch?v=6QfkV3iTmqg) |
| WINNER | 민호 → mino | 10 | [0JyNvw4Dn1k](https://www.youtube.com/watch?v=0JyNvw4Dn1k) [64fLQaCdxzE](https://www.youtube.com/watch?v=64fLQaCdxzE) [0zC6kjndCUE](https://www.youtube.com/watch?v=0zC6kjndCUE) |
| PRODUCE 101::크레파스 | 동표 → son-dongpyo | 4 | [UaTNjBiIC6U](https://www.youtube.com/watch?v=UaTNjBiIC6U) [8nZlPswld6U](https://www.youtube.com/watch?v=8nZlPswld6U) [3Dd9uQ_iD1w](https://www.youtube.com/watch?v=3Dd9uQ_iD1w) |
| PRODUCE 101::크레파스 | 형준 → song-hyeongjun | 4 | [UaTNjBiIC6U](https://www.youtube.com/watch?v=UaTNjBiIC6U) [8nZlPswld6U](https://www.youtube.com/watch?v=8nZlPswld6U) [3Dd9uQ_iD1w](https://www.youtube.com/watch?v=3Dd9uQ_iD1w) |
| PRODUCE 101::크레파스 | 민희 → kang-minhee | 4 | [UaTNjBiIC6U](https://www.youtube.com/watch?v=UaTNjBiIC6U) [8nZlPswld6U](https://www.youtube.com/watch?v=8nZlPswld6U) [3Dd9uQ_iD1w](https://www.youtube.com/watch?v=3Dd9uQ_iD1w) |
| BABYMONSTER | 하람 → rami | 1 | [3dDxMKiuo0g](https://www.youtube.com/watch?v=3dDxMKiuo0g) |

### 멤버는 등록됐지만 그 이름이 없음

| 아티스트 ID | 이름 | 파트 수 | 예시 |
|---|---|---:|---|
| nct-u | 세훈 | 25 | [1Jg_tTvwoZg](https://www.youtube.com/watch?v=1Jg_tTvwoZg) [vHp-1oOb-iA](https://www.youtube.com/watch?v=vHp-1oOb-iA) [OYRDBmMaJPQ](https://www.youtube.com/watch?v=OYRDBmMaJPQ) |
| itzy | SGF | 6 | [DkAi2WMT-4I](https://www.youtube.com/watch?v=DkAi2WMT-4I) |
| blackpink | 리아 | 3 | [JJpBzaPYz80](https://www.youtube.com/watch?v=JJpBzaPYz80) [2gzgt8Ciaa8](https://www.youtube.com/watch?v=2gzgt8Ciaa8) [YTzYpZQlAcE](https://www.youtube.com/watch?v=YTzYpZQlAcE) |

### 멤버가 아직 등록 안 된 아티스트

| 아티스트 ID | 이름 | 파트 수 | 예시 |
|---|---|---:|---|
| duckwrth | WE DEM BOYZ | 18 | [MXFUF36ncYg](https://www.youtube.com/watch?v=MXFUF36ncYg) [gobngvj3nfM](https://www.youtube.com/watch?v=gobngvj3nfM) |
| artbeat-v | 유빈 | 1 | [nXI-vCrarsw](https://www.youtube.com/watch?v=nXI-vCrarsw) |
| artbeat-v | 세영 | 1 | [nXI-vCrarsw](https://www.youtube.com/watch?v=nXI-vCrarsw) |
| artbeat-v | 가은 | 1 | [nXI-vCrarsw](https://www.youtube.com/watch?v=nXI-vCrarsw) |
| artbeat-v | 유진 | 1 | [nXI-vCrarsw](https://www.youtube.com/watch?v=nXI-vCrarsw) |
| artbeat-v | 하은 | 1 | [nXI-vCrarsw](https://www.youtube.com/watch?v=nXI-vCrarsw) |

