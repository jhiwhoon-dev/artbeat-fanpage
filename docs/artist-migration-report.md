# 아티스트 등록부 변환 리포트

> `node scripts/artists/report.mjs`로 생성 (2026-12-07). 이 리포트는 **확인용**이며 데이터는 바뀌지 않았습니다.
> 기존 영상의 `covered_group` 태그(이름)를 `src/data/artists.json`의 고유 ID로 옮긴다고 가정했을 때의 결과입니다.

## 요약

| 구분 | 태그 수 | 비율 | 설명 |
|---|---:|---:|---|
| 확실 | 3294 | 53.8% | ID 하나로 정해지고, 영상 제목에도 아티스트 이름이 있음 |
| 제목 근거 없음 | 2817 | 46.0% | ID 하나로 정해지지만 제목에 이름이 없음 (해시태그만 있는 쇼츠 등). 대부분 정상 |
| **약한 일치 (오인식 의심)** | 11 | 0.2% | 이름이 더 긴 단어 안에만 있음 (예: '화사한', '키가'). 조사가 붙은 경우·해시태그에 붙여 쓴 경우는 제외 |
| **동명이인 (선택 필요)** | 3 | 0.0% | 같은 이름의 아티스트가 둘 이상 |
| **등록부에 없음** | 0 | 0.0% | artists.json에 해당 이름이 없음 |
| 합계 | 6125 | | 영상 6573개, 콜라보는 아티스트별로 따로 셈 |

등록부: 원곡 주체 288개, 사람 176명 (검토 전 176명).

## 1. 사전(covered_groups.json)에서 정리된 것

- 같은 이름이 두 번 등록돼 있던 항목: `소연`, `화사`, `i-dle`, `NCT WISH` → 등록부에서는 하나로 합침
- 서로 다른 아티스트가 같은 별칭을 쓰던 경우: `위너`(WINNER, WOODZ), `비비지`(VIVIZ, 이하이)
  - WOODZ의 `위너`, 이하이의 `비비지`는 오기로 보고 등록부에서 뺌 (확인 필요)
- 같은 대상의 두 표기를 하나로 합침: 현아 / HyunA, 채령 / CHAERYEONG, 걸스플래닛999 / Girls Planet 999
- 태그에는 쓰이는데 사전에 없던 이름(유닛·콜라보 참여자 등)도 모두 등록부에 추가

## 2. 동명이인 — 어느 쪽인지 골라야 함

등록부에서 같은 별칭을 쓰는 아티스트:

- `예지` → `yezi` YEZI (FIESTAR) / `yeji` 예지 (ITZY)

| 태그 → 후보 | 영상 |
|---|---|
| 예지 → yezi / yeji | [KATfif7haiQ](https://www.youtube.com/watch?v=KATfif7haiQ) [방구석 여기서요?] 수진&소연 X 유리&민주 X 예지&류진 - Reflection \| 커<br>[2yfc0CzHW8U](https://www.youtube.com/watch?v=2yfc0CzHW8U) 수진&소연 X 유리&민주 X 예지&류진 - Reflection \| 커버댄스 Dance Co<br>[g2bT5-rDlNg](https://www.youtube.com/watch?v=g2bT5-rDlNg) [AB] 수진&소연 X 유리&민주 X 예지&류진 - Reflection \| 커버댄스 Dan |

## 3. 확인 필요로 표시한 아티스트

| 아티스트 | 메모 | 해당 영상 |
|---|---|---|
| `afterschool` AFTERSCHOOL | 소속 관계 표시용으로 추가 (커버 태그에는 아직 없음) | - |
| `block-b` Block B | 소속 관계 표시용으로 추가 (커버 태그에는 아직 없음) | - |
| `evan` EVAN | ENHYPEN 희승이 2026-03 탈퇴 후 솔로 활동명 EVAN으로 활동 | [05dfBDu40jE](https://www.youtube.com/watch?v=05dfBDu40jE) 갈 길 잃은 카감과 그걸 찾아내는 너ㅋㅋ #DeathofMe #ARTBE<br>[T9tVtnG6r4w](https://www.youtube.com/watch?v=T9tVtnG6r4w) 성장캐의 표본🌱 #DeathofMe #ARTBEAT #방구석여기서요<br>[gZIhXH3tu_Q](https://www.youtube.com/watch?v=gZIhXH3tu_Q) [방구석 여기서요?] 에반 EVAN - Death of Me \| 커버댄스 |
| `fiestar` FIESTAR | 소속 관계 표시용으로 추가 (커버 태그에는 아직 없음) | - |
| `fin-k-l` Fin.K.L | 소속 관계 표시용으로 추가 (커버 태그에는 아직 없음) | - |
| `produce-101` PRODUCE 101 | 별칭에 PRODUCE X 101(남자)이 섞여 있음. 시즌(101 여자 / 101 시즌2 남자 / X 101 / JAPAN)별로 나눌지 확인 필요 | [nUHTZH1ZZcc](https://www.youtube.com/watch?v=nUHTZH1ZZcc) 늘 궁금했던 실루엣과 그 정체 공개까지!!🫢 'PRODUCE X 101<br>[6TM8PdRibYo](https://www.youtube.com/watch?v=6TM8PdRibYo) 유카 화이팅!! 'PRODUCE 101 JAPAN - LEAP HIGH'<br>[Hu4WZjCXESw](https://www.youtube.com/watch?v=Hu4WZjCXESw) 'Produce101 - Bang Bang' Dance Cover #민서<br>[ucJgN9snwmg](https://www.youtube.com/watch?v=ucJgN9snwmg) [100만공약_AB] PRODUCE X 101 - _지마 (X1-MA) <br>[KrFEijPgetY](https://www.youtube.com/watch?v=KrFEijPgetY) [100만공약_여기서요?] 감독님의 PRODUCE X 101 - _지마 |
| `wonder-girls` Wonder Girls | 소속 관계 표시용으로 추가 (커버 태그에는 아직 없음) | - |
| `woodz` WOODZ | 별칭 '위너'는 WINNER와 겹쳐서 제거함 (원래 사전: WOODZ aliases ['위너'] — 확인 필요) | - |
| `yezi` YEZI (FIESTAR) | 예지(ITZY)와 동명이인. 사전의 'YEZI'로 태그된 영상 4개는 제목이 모두 'YEJI'라 ITZY 예지의 곡으로 보임 — 옮길 때 yeji로 바꾸는 것을 제안 | [lw3GazwbfSg](https://www.youtube.com/watch?v=lw3GazwbfSg) YEJI X GISELLE X JULIE - Toxic \| 커버댄스 Da<br>[wJmbLz-YOqo](https://www.youtube.com/watch?v=wJmbLz-YOqo) [AB PRODUCER] YEJI X GISELLE X JULIE - T<br>[jRBASO0eKok](https://www.youtube.com/watch?v=jRBASO0eKok) #정희 'YEJI - 'Air' Dance Cover #Jeonghee<br>[o39OARNEv20](https://www.youtube.com/watch?v=o39OARNEv20) #세영 #서아 'YEJI - 'Air' Dance Cover #Seyou |
| `bada-lee` 바다 (댄서) | S.E.S. 바다와 동명이인. 태그된 영상 4개가 모두 SDF 메가크루 무대라 댄서 바다로 추정 — 확인 필요 | [0cHzZBTvdSk](https://www.youtube.com/watch?v=0cHzZBTvdSk) 리틀 바다가 되어보겠습니다 #SDF #MEGACREW #ARTBEAT #<br>[rCidR3v3CEc](https://www.youtube.com/watch?v=rCidR3v3CEc) 납치하려다 천 벗기는 순간 기절😵 #SDF #MEGACREW #ARTB<br>[_tdgQGCHVzU](https://www.youtube.com/watch?v=_tdgQGCHVzU) 발목 부상 있는 사람 맞아요?ㄷㄷ #SDF #MEGACREW #ARTBE<br>[hSt-s78TWi0](https://www.youtube.com/watch?v=hSt-s78TWi0) [방구석 여기서요?] Smoke + like JENNIE (SDF 바다  |
| `soyeon` 소연 | 사전에 같은 이름이 두 번 등록돼 있었음. 전소연(i-dle)인지 다른 소연인지 확인 필요 | [vcBSMAjgLr0](https://www.youtube.com/watch?v=vcBSMAjgLr0) 중간에 의상 체인지 나만 설레? ‘SOYEON - ice blue rab<br>[KATfif7haiQ](https://www.youtube.com/watch?v=KATfif7haiQ) [방구석 여기서요?] 수진&소연 X 유리&민주 X 예지&류진 - Refl<br>[2yfc0CzHW8U](https://www.youtube.com/watch?v=2yfc0CzHW8U) 수진&소연 X 유리&민주 X 예지&류진 - Reflection \| 커버댄<br>[g2bT5-rDlNg](https://www.youtube.com/watch?v=g2bT5-rDlNg) [AB] 수진&소연 X 유리&민주 X 예지&류진 - Reflection  |
| `lee-hi` 이하이 | 별칭 '비비지'는 VIVIZ와 겹쳐서 제거함 (원래 사전: 이하이 aliases ['비비지'] — 확인 필요) | [yS0nPVXNjao](https://www.youtube.com/watch?v=yS0nPVXNjao) 🛜 에겐녀들의 바라밤🫶🏻 #세영 #헤림 #세이하이 #Seyoung <br>[BI2-QU00Q_Y](https://www.youtube.com/watch?v=BI2-QU00Q_Y) [방구석 여기서요?] 이하이 LEE HI - 한숨 BREATHE \| Ho |

## 4. 약한 일치 — 오인식 의심

아티스트 이름이 제목의 다른 단어 안에만 들어 있는 경우입니다. 실제로 그 아티스트의 곡이 맞는지 확인해 주세요.

| 영상 | 제목 | 태그 → 아티스트 |
|---|---|---|
| [37rYpc9d4S4](https://www.youtube.com/watch?v=37rYpc9d4S4) | 저 키가 몇인것 같아요? #AngelBite #용현 #Yonghyeon | 키 → `key` |
| [lzzAoszN1lk](https://www.youtube.com/watch?v=lzzAoszN1lk) | 이 실루엣의 주인공은 누구일까요~? 'ALPHA DRIVE ONE - FREAK ALARM' Dance Cover #??? | IVE → `ive` |
| [m6lIr-usc24](https://www.youtube.com/watch?v=m6lIr-usc24) | Give me the L-O-V-E #xoxz #유빈 #Yubin | IVE → `ive` |
| [yS0nPVXNjao](https://www.youtube.com/watch?v=yS0nPVXNjao) | 🛜 에겐녀들의 바라밤🫶🏻 #세영 #헤림 #세이하이 #Seyoung #Hyerim #SEHY | 이하이 → `lee-hi` |
| [zbIvUUj9vCo](https://www.youtube.com/watch?v=zbIvUUj9vCo) | 마지막에 미모 공격은 미친 겁니까?(positive) #깨어 #ARTBEAT #battle | IVE → `ive` |
| [K3hpqsxrgOQ](https://www.youtube.com/watch?v=K3hpqsxrgOQ) | 화사한 봄에 더 빛나는 그녀들 #sourpatch #릴레이댄스 #RelayDance | 화사 → `hwasa` |
| [-zronsQ-dHI](https://www.youtube.com/watch?v=-zronsQ-dHI) | 헐 케플러다!! 그리고 배틀 비하인드~🔥 [여기서요? 브이로그 \| S14 ep.2] AB Relay VLOG | Kep1er → `kep1er` |
| [CiJwDu0Jh1M](https://www.youtube.com/watch?v=CiJwDu0Jh1M) | 하이텐션 폭발! 월요병을 책임지는 슈퍼 히어로들의 등장?💝 #슈퍼그럼요 #shorts | TEN → `ten` |
| [Z1ultaMglos](https://www.youtube.com/watch?v=Z1ultaMglos) | #abAB 새로운 컨텐츠? 폭망일까🥺 \| Again By AB | TEN → `ten` |
| [npr3bsfT1mk](https://www.youtube.com/watch?v=npr3bsfT1mk) | [AB] 갓청하님과 함께 한 '벌써 12시' 리액션 \| Chungha - Gotta go dance cover with Chu | 청하 → `chungha` |
| [XSqXlPqzp9A](https://www.youtube.com/watch?v=XSqXlPqzp9A) | [AB VLOG] 시은이의 '오마이걸반하나 - 바나나 알러지 원숭이' 댄스 비디오 촬영 브이로그 \| SiEun VLOG \| 전 | 오마이걸 → `oh-my-girl` |

## 5. 등록부에 없는 이름

없음.

## 6. 사람 — 본명·소속 기간 검토

초안은 공개된 정보를 바탕으로 채웠지만 검토 전입니다. 맞으면 `verified`를 `true`로, 틀리면 고쳐 주세요. 기간은 `YYYY-MM`, 현재 소속이면 `to`가 비어 있습니다.

| 사람 | 본명 | 소속 (기간) | 솔로 |
|---|---|---|---|
| ⬜ `heeseung` EVAN / EVAN | 이희승 (Lee Hee-seung) | ENHYPEN (2020-11 ~ 2026-03) | `evan` |
| ⬜ `rm` RM / RM | 김남준 (Kim Nam-joon) | 방탄소년단 (2013-06 ~ 현재) | - |
| ⬜ `gaeul` 가을 / GAEUL | 김가을 (Kim Ga-eul) | IVE (2021-12 ~ 현재) | - |
| ⬜ `kyungmin` 경민 / KYUNGMIN | 이경민 (Lee Kyung-min) | 투어스 (2024-01 ~ 현재) | - |
| ⬜ `kim-garam` 김가람 / KIM GARAM | 김가람 (Kim Ga-ram) | LE SSERAFIM (2022-05 ~ 2022-07) | - |
| ⬜ `kim-minju` 김민주 / KIM MINJU | 김민주 (Kim Min-ju) | IZ*ONE (2018-10 ~ 2021-04) | `kim-minju` |
| ⬜ `kim-chaewon` 김채원 / KIM CHAEWON | 김채원 (Kim Chae-won) | IZ*ONE (2018-10 ~ 2021-04)<br>LE SSERAFIM (2022-05 ~ 현재) | - |
| ⬜ `natty` 나띠 / NATTY | 아낫차야 수풋티퐁 (Anatchaya Suputtipong) | KISS OF LIFE (2023-07 ~ 현재) | - |
| ⬜ `nayeon` 나연 / NAYEON | 임나연 (Im Na-yeon) | TWICE (2015-10 ~ 현재) | `nayeon` |
| ⬜ `ni-ki` 니키 / NI-KI | 니시무라 리키 (Nishimura Riki) | ENHYPEN (2020-11 ~ 현재) | - |
| ⬜ `ningning` 닝닝 / NINGNING | 닝이줘 (Ning Yizhuo) | aespa (2020-11 ~ 현재) | - |
| ⬜ `danielle` 다니엘 / DANIELLE | 다니엘 마쉬 (Danielle Marsh) | NewJeans (2022-07 ~ 2025-12) | - |
| ⬜ `dayoung` 다영 / DAYOUNG | 임다영 (Im Da-young) | 우주소녀 (2016-02 ~ 현재) | `dayoung` |
| ⬜ `dahyun` 다현 / DAHYUN | 김다현 (Kim Da-hyun) | TWICE (2015-10 ~ 현재) | - |
| ⬜ `dawn` 던 / DAWN | 김효종 (Kim Hyo-jong) | 펜타곤 (2016-10 ~ 2018-11)<br>TROUBLE MAKER (2017-10 ~ 현재) | `dawn` |
| ⬜ `dk` 도겸 / DK | 이석민 (Lee Seok-min) | 세븐틴 (2015-05 ~ 현재)<br>부석순 (2018-03 ~ 현재) | - |
| ⬜ `do-kyungsoo` 도경수 / D.O. | 도경수 (Do Kyung-soo) | EXO (2012-04 ~ 현재) | `do-kyungsoo` |
| ⬜ `dohoon` 도훈 / DOHOON | 김도훈 (Kim Do-hoon) | 투어스 (2024-01 ~ 현재) | - |
| ⬜ `dino` 디노 / DINO | 이찬 (Lee Chan) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `the8` 디에잇 / THE 8 | 서명호 (Xu Minghao) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `rami` 라미 / RAMI | 신하람 (Shin Ha-ram) | BABYMONSTER (2023-11 ~ 현재) | - |
| ⬜ `renjun` 런쥔 / RENJUN | 황인준 (Huang Renjun) | NCT (2016-08 ~ 현재)<br>NCT DREAM (2016-08 ~ 현재) | - |
| ⬜ `rei` 레이 / REI | 나오이 레이 (Naoi Rei) | IVE (2021-12 ~ 현재) | - |
| ⬜ `rora` 로라 / RORA | 노윤서 (No Yun-seo) | BABYMONSTER (2023-11 ~ 현재) | - |
| ⬜ `rose` 로제 / ROSÉ | 박채영 (Park Chae-young) | BLACKPINK (2016-08 ~ 현재) | `rose` |
| ⬜ `ruka` 루카 / RUKA | 카와이 루카 (Kawai Ruka) | BABYMONSTER (2023-11 ~ 현재) | - |
| ⬜ `ryujin` 류진 / RYUJIN | 신류진 (Shin Ryu-jin) | ITZY (2019-02 ~ 현재) | `ryujin` |
| ⬜ `lee-know` 리노 / LEE KNOW | 이민호 (Lee Min-ho) | Stray Kids (2018-03 ~ 현재)<br>DANCERACH (2018-03 ~ 현재) | - |
| ⬜ `lisa` 리사 / LISA | 라리사 마노반 (Lalisa Manobal) | BLACKPINK (2016-08 ~ 현재) | `lisa` |
| ⬜ `lia` 리아 / LIA | 최지수 (Choi Ji-su) | ITZY (2019-02 ~ 현재) | - |
| ⬜ `riwoo` 리우 / RIWOO | 이리우 (Lee Ri-woo) | BOYNEXTDOOR (2023-05 ~ 현재) | - |
| ⬜ `liz` 리즈 / LIZ | 김지원 (Kim Ji-won) | IVE (2021-12 ~ 현재) | - |
| ⬜ `mark-lee` 마크 / MARK | 이민형 (Mark Lee) | NCT (2016-04 ~ 2026-04)<br>NCT 127 (2016-07 ~ 2026-04)<br>NCT DREAM (2016-08 ~ 2018-12)<br>NCT DREAM (2020-08 ~ 2026-04)<br>SuperM (2019-08 ~ 현재) | `mark-lee` |
| ⬜ `momo` 모모 / MOMO | 히라이 모모 (Hirai Momo) | TWICE (2015-10 ~ 현재)<br>MISAMO (2023-07 ~ 현재) | - |
| ⬜ `moka` 모카 / MOKA | **비어 있음** | ILLIT (2024-03 ~ 현재) | - |
| ⬜ `moonbin` 문빈 / MOONBIN | 문빈 (Moon Bin) | ASTRO (2016-02 ~ 2023-04) | `moonbin` |
| ⬜ `mina` 미나 / MINA | 묘이 미나 (Myoi Mina) | TWICE (2015-10 ~ 현재)<br>MISAMO (2023-07 ~ 현재) | - |
| ⬜ `miyeon` 미연 / MIYEON | 조미연 (Cho Mi-yeon) | i-dle (2018-05 ~ 현재) | `miyeon` |
| ⬜ `mingyu` 민규 / MINGYU | 김민규 (Kim Min-gyu) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `minnie` 민니 / MINNIE | 니차 욘따라락 (Nicha Yontararak) | i-dle (2018-05 ~ 현재) | `minnie` |
| ⬜ `minju-illit` 민주 / MINJU | 박민주 (Park Min-ju) | ILLIT (2024-03 ~ 현재) | - |
| ⬜ `minji` 민지 / MINJI | 김민지 (Kim Min-ji) | NewJeans (2022-07 ~ 현재) | - |
| ⬜ `jay-park` 박재범 / Jay Park | 박재범 (Park Jae-beom) | 2PM (2008-09 ~ 2009-09) | `jay-park` |
| ⬜ `bang-chan` 방찬 / BANG CHAN | 방찬 (Christopher Bang) | Stray Kids (2018-03 ~ 현재) | - |
| ⬜ `baekhyun` 백현 / BAEKHYUN | 변백현 (Byun Baek-hyun) | EXO (2012-04 ~ 현재)<br>SuperM (2019-08 ~ 현재) | `baekhyun` |
| ⬜ `vernon` 버논 / VERNON | 최한솔 (Hansol Vernon Chwe) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `beomgyu` 범규 / BEOMGYU | 최범규 (Choi Beom-gyu) | 투모로우바이투게더 (2019-03 ~ 현재) | - |
| ⬜ `bailey` 베일리 / BAILEY | 베일리 드루 석 (Bailey Drew Sok) | ALLDAY PROJECT (2025-06 ~ 현재) | `bailey` |
| ⬜ `belle` 벨 / BELLE | 심혜원 (Shim Hye-won) | KISS OF LIFE (2023-07 ~ 현재) | - |
| ⬜ `v-bts` 뷔 / V | 김태형 (Kim Tae-hyung) | 방탄소년단 (2013-06 ~ 현재) | - |
| ⬜ `b-i` 비아이 / B.I | 김한빈 (Kim Han-bin) | iKON (2015-09 ~ 2019-06) | `b-i` |
| ⬜ `sana` 사나 / SANA | 미나토자키 사나 (Minatozaki Sana) | TWICE (2015-10 ~ 현재)<br>MISAMO (2023-07 ~ 현재) | - |
| ⬜ `sakura` 사쿠라 / SAKURA | 미야와키 사쿠라 (Miyawaki Sakura) | IZ*ONE (2018-10 ~ 2021-04)<br>LE SSERAFIM (2022-05 ~ 현재) | - |
| ⬜ `sanha` 산하 / SANHA | 윤산하 (Yoon San-ha) | ASTRO (2016-02 ~ 현재) | `sanha` |
| ⬜ `sunmi` 선미 / SUNMI | 이선미 (Lee Sun-mi) | Wonder Girls (2007-02 ~ 2010-01)<br>Wonder Girls (2015-08 ~ 2017-02) | `sunmi` |
| ⬜ `sunoo` 선우 / SUNOO | 김선우 (Kim Sun-woo) | ENHYPEN (2020-11 ~ 현재) | - |
| ⬜ `sungchan` 성찬 / SUNGCHAN | 정성찬 (Jung Sung-chan) | NCT (2020-10 ~ 2023-05)<br>RIIZE (2023-09 ~ 현재) | - |
| ⬜ `sungho` 성호 / SUNGHO | 박성호 (Park Sung-ho) | BOYNEXTDOOR (2023-05 ~ 현재) | - |
| ⬜ `sunghoon` 성훈 / SUNGHOON | 박성훈 (Park Sung-hoon) | ENHYPEN (2020-11 ~ 현재) | - |
| ⬜ `soyeon-idle` 소연 / SOYEON | 전소연 (Jeon So-yeon) | i-dle (2018-05 ~ 현재) | `soyeon` |
| ⬜ `sohee` 소희 / SOHEE | 이소희 (Lee So-hee) | RIIZE (2023-09 ~ 현재) | - |
| ⬜ `mino` 송민호 / MINO | 송민호 (Song Min-ho) | WINNER (2014-08 ~ 현재) | `mino` |
| ⬜ `shotaro` 쇼타로 / SHOTARO | 오사키 쇼타로 (Osaki Shotaro) | NCT (2020-10 ~ 2023-05)<br>RIIZE (2023-09 ~ 현재) | - |
| ⬜ `soobin` 수빈 / SOOBIN | 최수빈 (Choi Soo-bin) | 투모로우바이투게더 (2019-03 ~ 현재) | - |
| ⬜ `soojin` 수진 / SOOJIN | 서수진 (Seo Soo-jin) | i-dle (2018-05 ~ 2021-08) | `soojin` |
| ⬜ `suga` 슈가 / SUGA | 민윤기 (Min Yoon-gi) | 방탄소년단 (2013-06 ~ 현재) | `suga` |
| ⬜ `stella` 스텔라 / STELLA | **비어 있음** | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `seulgi` 슬기 / SEULGI | 강슬기 (Kang Seul-gi) | Red Velvet (2014-08 ~ 현재)<br>아이린&슬기 (2020-07 ~ 현재) | `seulgi` |
| ⬜ `seungkwan` 승관 / SEUNGKWAN | 부승관 (Boo Seung-kwan) | 세븐틴 (2015-05 ~ 현재)<br>부석순 (2018-03 ~ 현재) | - |
| ⬜ `seungmin` 승민 / SEUNGMIN | 김승민 (Kim Seung-min) | Stray Kids (2018-03 ~ 현재) | - |
| ⬜ `seunghan` 승한 / SEUNGHAN | 홍승한 (Hong Seung-han) | RIIZE (2023-09 ~ 2024-10) | - |
| ⬜ `shinyu` 신유 / SHINYU | 신정환 (Shin Jung-hwan) | 투어스 (2024-01 ~ 현재) | - |
| ⬜ `asa` 아사 / ASA | 에노모토 아사 (Enomoto Asa) | BABYMONSTER (2023-11 ~ 현재) | - |
| ⬜ `irene` 아이린 / IRENE | 배주현 (Bae Joo-hyun) | Red Velvet (2014-08 ~ 현재)<br>아이린&슬기 (2020-07 ~ 현재) | `irene` |
| ⬜ `i-n` 아이엔 / I.N | 양정인 (Yang Jeong-in) | Stray Kids (2018-03 ~ 현재) | - |
| ⬜ `iu` 아이유 / IU | 이지은 (Lee Ji-eun) | - | `iu` |
| ⬜ `ahyeon` 아현 / AHYEON | 정아현 (Jung Ah-hyeon) | BABYMONSTER (2024-04 ~ 현재) | - |
| ⬜ `an-yujin` 안유진 / AN YUJIN | 안유진 (An Yu-jin) | IZ*ONE (2018-10 ~ 2021-04)<br>IVE (2021-12 ~ 현재) | `an-yujin` |
| ⬜ `annie` 애니 / ANNIE | 문서윤 (Moon Seo-yoon) | ALLDAY PROJECT (2025-06 ~ 현재) | - |
| ⬜ `anton` 앤톤 / ANTON | 이찬영 (Anton Lee) | RIIZE (2023-09 ~ 현재) | - |
| ⬜ `s-coups` 에스쿱스 / S.COUPS | 최승철 (Choi Seung-cheol) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `a-na` 에이나 / A-NA | **비어 있음** | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `yeonjun` 연준 / YEONJUN | 최연준 (Choi Yeon-jun) | 투모로우바이투게더 (2019-03 ~ 현재) | `yeonjun` |
| ⬜ `youngseo` 영서 / YOUNGSEO | 이영서 (Lee Young-seo) | ALLDAY PROJECT (2025-06 ~ 현재) | - |
| ⬜ `youngjae-tws` 영재 / YOUNGJAE | 최영재 (Choi Young-jae) | 투어스 (2024-01 ~ 현재) | - |
| ⬜ `ye-on` 예온 / YE-ON | **비어 있음** | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `yeji` 예지 / YEJI | 황예지 (Hwang Ye-ji) | ITZY (2019-02 ~ 현재) | `yeji` |
| ⬜ `yezi` 예지 / YEZI | **비어 있음** | FIESTAR (2012-08 ~ 현재) | `yezi` |
| ⬜ `woozi` 우지 / WOOZI | 이지훈 (Lee Ji-hoon) | 세븐틴 (2015-05 ~ 현재) | `woozi` |
| ⬜ `woojin-skz` 우진 / WOOJIN | 김우진 (Kim Woo-jin) | Stray Kids (2018-03 ~ 2019-10) | - |
| ⬜ `woochan` 우찬 / WOOCHAN | 조우찬 (Jo Woo-chan) | ALLDAY PROJECT (2025-06 ~ 현재) | - |
| ⬜ `woonhak` 운학 / WOONHAK | 김운학 (Kim Woon-hak) | BOYNEXTDOOR (2023-05 ~ 현재) | - |
| ⬜ `wonbin` 원빈 / WONBIN | 박원빈 (Park Won-bin) | RIIZE (2023-09 ~ 현재) | - |
| ⬜ `wonwoo` 원우 / WONWOO | 전원우 (Jeon Won-woo) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `wonhee` 원희 / WONHEE | 이원희 (Lee Won-hee) | ILLIT (2024-03 ~ 현재) | - |
| ⬜ `winter` 윈터 / WINTER | 김민정 (Kim Min-jeong) | aespa (2020-11 ~ 현재)<br>GOT the beat (2022-01 ~ 현재) | `winter` |
| ⬜ `yuna-itzy` 유나 / YUNA | 신유나 (Shin Yu-na) | ITZY (2019-02 ~ 현재) | - |
| ⬜ `yuri-snsd` 유리 / YURI | 권유리 (Kwon Yu-ri) | 소녀시대 (2007-08 ~ 현재) | `yuri` |
| ⬜ `yooa` 유아 / YooA | 유시아 (Yoo Si-a) | 오마이걸 (2015-04 ~ 현재) | `yooa` |
| ⬜ `yuha` 유하 / YUHA | **비어 있음** | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `yunah` 윤아 / YUNAH | 노윤아 (No Yun-a) | ILLIT (2024-03 ~ 현재) | - |
| ⬜ `eunseok` 은석 / EUNSEOK | 송은석 (Song Eun-seok) | RIIZE (2023-09 ~ 현재) | - |
| ⬜ `iroha` 이로하 / IROHA | **비어 있음** | ILLIT (2024-03 ~ 현재) | - |
| ⬜ `leeseo` 이서 / LEESEO | 이현서 (Lee Hyun-seo) | IVE (2021-12 ~ 현재) | - |
| ⬜ `ian-h2h` 이안 / IAN | **비어 있음** | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `lee-chaeyeon` 이채연 / LEE CHAE YEON | 이채연 (Lee Chae-yeon) | IZ*ONE (2018-10 ~ 2021-04) | `lee-chaeyeon` |
| ⬜ `leehan` 이한 / LEEHAN | **비어 있음** | BOYNEXTDOOR (2023-05 ~ 현재) | - |
| ⬜ `lee-hyori` 이효리 / LEE HYORI | 이효리 (Lee Hyo-ri) | Fin.K.L (1998-05 ~ 현재) | `lee-hyori` |
| ⬜ `jang-wonyoung` 장원영 / JANG WONYOUNG | 장원영 (Jang Won-young) | IZ*ONE (2018-10 ~ 2021-04)<br>IVE (2021-12 ~ 현재) | - |
| ⬜ `jaemin` 재민 / JAEMIN | 나재민 (Na Jae-min) | NCT (2016-08 ~ 현재)<br>NCT DREAM (2016-08 ~ 현재) | - |
| ⬜ `jaehyun-bnd` 재현 / JAEHYUN | 명재현 (Myung Jae-hyun) | BOYNEXTDOOR (2023-05 ~ 현재) | - |
| ⬜ `jeon-somi` 전소미 / SOMI | 전소미 (Jeon So-mi) | 아이오아이 (2016-05 ~ 2017-01) | `jeon-somi` |
| ⬜ `jungkook` 정국 / JUNG KOOK | 전정국 (Jeon Jung-kook) | 방탄소년단 (2013-06 ~ 현재) | `jungkook` |
| ⬜ `jeongyeon` 정연 / JEONGYEON | 유정연 (Yoo Jeong-yeon) | TWICE (2015-10 ~ 현재) | - |
| ⬜ `jungwon` 정원 / JUNGWON | 양정원 (Yang Jung-won) | ENHYPEN (2020-11 ~ 현재) | - |
| ⬜ `jeonghan` 정한 / JEONGHAN | 윤정한 (Yoon Jeong-han) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `jeno` 제노 / JENO | 이제노 (Lee Je-no) | NCT (2016-08 ~ 현재)<br>NCT DREAM (2016-08 ~ 현재) | `jeno` |
| ⬜ `jennie` 제니 / JENNIE | 김제니 (Kim Jennie) | BLACKPINK (2016-08 ~ 현재) | `jennie` |
| ⬜ `jay-enhypen` 제이 / JAY | 박종성 (Park Jong-seong) | ENHYPEN (2020-11 ~ 현재) | - |
| ⬜ `jake` 제이크 / JAKE | 심재윤 (Sim Jae-yun) | ENHYPEN (2020-11 ~ 현재) | - |
| ⬜ `j-hope` 제이홉 / j-hope | 정호석 (Jung Ho-seok) | 방탄소년단 (2013-06 ~ 현재) | `j-hope` |
| ⬜ `joshua` 조슈아 / JOSHUA | 홍지수 (Joshua Hong) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `jo-yuri` 조유리 / JO YURI | 조유리 (Jo Yu-ri) | IZ*ONE (2018-10 ~ 2021-04) | `jo-yuri` |
| ⬜ `juun` 주은 / JUUN | **비어 있음** | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `jun-svt` 준 / JUN | 문준휘 (Wen Junhui) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `julie` 쥴리 / JULIE | 한쥴리 (Julie Han) | KISS OF LIFE (2023-07 ~ 현재) | `julie` |
| ⬜ `g-dragon` 지드래곤 / G-DRAGON | 권지용 (Kwon Ji-yong) | BIGBANG (2006-08 ~ 현재) | `g-dragon` |
| ⬜ `jimin` 지민 / JIMIN | 박지민 (Park Ji-min) | 방탄소년단 (2013-06 ~ 현재) | `jimin` |
| ⬜ `jisung` 지성 / JISUNG | 박지성 (Park Ji-sung) | NCT (2016-08 ~ 현재)<br>NCT DREAM (2016-08 ~ 현재) | - |
| ⬜ `jisoo` 지수 / JISOO | 김지수 (Kim Ji-soo) | BLACKPINK (2016-08 ~ 현재) | `jisoo` |
| ⬜ `jiwoo-h2h` 지우 / JIWOO | **비어 있음** | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `giselle` 지젤 / GISELLE | 우치나가 에리 (Uchinaga Aeri) | aespa (2020-11 ~ 현재) | `giselle` |
| ⬜ `zico` 지코 / ZICO | 우지호 (Woo Ji-ho) | Block B (2011-04 ~ 현재) | `zico` |
| ⬜ `jihyo` 지효 / JIHYO | 박지효 (Park Ji-hyo) | TWICE (2015-10 ~ 현재) | `jihyo` |
| ⬜ `jihoon-tws` 지훈 / JIHOON | 한지훈 (Han Ji-hoon) | 투어스 (2024-01 ~ 현재) | - |
| ⬜ `jin-bts` 진 / JIN | 김석진 (Kim Seok-jin) | 방탄소년단 (2013-06 ~ 현재) | - |
| ⬜ `tzuyu` 쯔위 / TZUYU | 저우쯔위 (Chou Tzu-yu) | TWICE (2015-10 ~ 현재) | - |
| ⬜ `changbin` 창빈 / CHANGBIN | 서창빈 (Seo Chang-bin) | Stray Kids (2018-03 ~ 현재) | - |
| ⬜ `chaeryeong` 채령 / CHAERYEONG | 이채령 (Lee Chae-ryeong) | ITZY (2019-02 ~ 현재) | `chaeryeong` |
| ⬜ `chaeyoung` 채영 / CHAEYOUNG | 손채영 (Son Chae-young) | TWICE (2015-10 ~ 현재) | - |
| ⬜ `chenle` 천러 / CHENLE | 종천러 (Zhong Chenle) | NCT (2016-08 ~ 현재)<br>NCT DREAM (2016-08 ~ 현재) | - |
| ⬜ `chungha` 청하 / CHUNG HA | 김찬미 (Kim Chan-mi) | 아이오아이 (2016-05 ~ 2017-01) | `chungha` |
| ⬜ `yena` 최예나 / YENA | 최예나 (Choi Ye-na) | IZ*ONE (2018-10 ~ 2021-04) | `yena` |
| ⬜ `chuu` 츄 / CHUU | 김지우 (Kim Ji-woo) | 이달의 소녀 (2017-12 ~ 2022-11) | `chuu` |
| ⬜ `chiquita` 치키타 / CHIQUITA | **비어 있음** | BABYMONSTER (2023-11 ~ 현재) | - |
| ⬜ `carmen` 카르멘 / CARMEN | null (Nyoman Ayu Carmenita) | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `karina` 카리나 / KARINA | 유지민 (Yu Ji-min) | aespa (2020-11 ~ 현재)<br>GOT the beat (2022-01 ~ 현재) | `karina` |
| ⬜ `kai` 카이 / KAI | 김종인 (Kim Jong-in) | EXO (2012-04 ~ 현재)<br>SuperM (2019-08 ~ 현재) | `kai` |
| ⬜ `kazuha` 카즈하 / KAZUHA | 나카무라 카즈하 (Nakamura Kazuha) | LE SSERAFIM (2022-05 ~ 현재) | - |
| ⬜ `key` 키 / KEY | 김기범 (Kim Ki-bum) | SHINee (2008-05 ~ 현재) | `key` |
| ⬜ `tarzzan` 타잔 / TARZZAN | 이채원 (Lee Chae-won) | ALLDAY PROJECT (2025-06 ~ 현재) | - |
| ⬜ `taemin` 태민 / TAEMIN | 이태민 (Lee Tae-min) | SHINee (2008-05 ~ 현재)<br>SuperM (2019-08 ~ 현재) | `taemin` |
| ⬜ `taesan` 태산 / TAESAN | 한태산 (Han Tae-san) | BOYNEXTDOOR (2023-05 ~ 현재) | - |
| ⬜ `taeyang` 태양 / TAEYANG | 동영배 (Dong Young-bae) | BIGBANG (2006-08 ~ 현재) | `taeyang` |
| ⬜ `taeyeon` 태연 / TAEYEON | 김태연 (Kim Tae-yeon) | 소녀시대 (2007-08 ~ 현재)<br>GOT the beat (2022-01 ~ 현재) | `taeyeon` |
| ⬜ `taeyong` 태용 / TAEYONG | 이태용 (Lee Tae-yong) | NCT (2016-04 ~ 현재)<br>NCT 127 (2016-07 ~ 현재)<br>SuperM (2019-08 ~ 현재) | `taeyong` |
| ⬜ `taehyun` 태현 / TAEHYUN | 강태현 (Kang Tae-hyun) | 투모로우바이투게더 (2019-03 ~ 현재) | - |
| ⬜ `ten` 텐 / TEN | 치타폰 리찟차이야뽄꾼 (Chittaphon Leechaiyapornkul) | NCT (2016-04 ~ 현재)<br>SuperM (2019-08 ~ 현재) | `ten` |
| ⬜ `pharita` 파리타 / PHARITA | **비어 있음** | BABYMONSTER (2023-11 ~ 현재) | - |
| ⬜ `felix` 필릭스 / FELIX | 이용복 (Felix Lee) | Stray Kids (2018-03 ~ 현재)<br>DANCERACH (2018-03 ~ 현재) | - |
| ⬜ `haneul-kol` 하늘 / HANEUL | 원하늘 (Won Ha-neul) | KISS OF LIFE (2023-07 ~ 현재) | - |
| ⬜ `hanni` 하니 / HANNI | 팜하니 (Pham Ngoc Han) | NewJeans (2022-07 ~ 현재) | - |
| ⬜ `han-skz` 한 / HAN | 한지성 (Han Ji-sung) | Stray Kids (2018-03 ~ 현재) | - |
| ⬜ `hanjin` 한진 / HANJIN | 한진 (Han Zhen) | 투어스 (2024-01 ~ 현재) | - |
| ⬜ `haerin` 해린 / HAERIN | 강해린 (Kang Hae-rin) | NewJeans (2022-07 ~ 현재) | - |
| ⬜ `haewon` 해원 / HAEWON | 오해원 (Oh Hae-won) | NMIXX (2022-02 ~ 현재) | `haewon` |
| ⬜ `haechan` 해찬 / HAECHAN | 이동혁 (Lee Dong-hyuck) | NCT (2016-04 ~ 현재)<br>NCT 127 (2016-07 ~ 현재)<br>NCT DREAM (2016-08 ~ 현재)<br>NCT DOJAEJUNG (2023-04 ~ 현재) | `haechan` |
| ⬜ `huh-yunjin` 허윤진 / HUH YUNJIN | 허윤진 (Huh Yun-jin) | LE SSERAFIM (2022-05 ~ 현재) | - |
| ⬜ `hyuna` 현아 / HyunA | 김현아 (Kim Hyun-a) | Wonder Girls (2007-02 ~ 2007-07)<br>4Minute (2009-06 ~ 2016-06)<br>TROUBLE MAKER (2011-12 ~ 현재) | `hyuna` |
| ⬜ `hyunjin` 현진 / HYUNJIN | 황현진 (Hwang Hyun-jin) | Stray Kids (2018-03 ~ 현재)<br>DANCERACH (2018-03 ~ 현재) | - |
| ⬜ `hyein` 혜인 / HYEIN | 이혜인 (Lee Hye-in) | NewJeans (2022-07 ~ 현재) | - |
| ⬜ `hoshi` 호시 / HOSHI | 권순영 (Kwon Soon-young) | 세븐틴 (2015-05 ~ 현재)<br>부석순 (2018-03 ~ 현재) | `hoshi` |
| ⬜ `hong-eunchae` 홍은채 / HONG EUNCHAE | 홍은채 (Hong Eun-chae) | LE SSERAFIM (2022-05 ~ 현재) | - |
| ⬜ `hwasa` 화사 / HWASA | 안혜진 (Ahn Hye-jin) | 마마무 (2014-06 ~ 현재) | `hwasa` |
| ⬜ `hyolyn` 효린 / HYOLYN | 김효정 (Kim Hyo-jung) | 씨스타 (2010-06 ~ 2017-06)<br>씨스타19 (2011-05 ~ 현재) | `hyolyn` |
| ⬜ `hueningkai` 휴닝카이 / HUENINGKAI | 휴닝카이 (Kai Kamal Huening) | 투모로우바이투게더 (2019-03 ~ 현재) | - |

## 7. 성별이 비어 있는 아티스트

`a2o-lite`(19), `a2o-soul`(1), `artbeat-v`(8), `bellie`(1), `cj`, `daily-direction`(1), `deewunn`(1), `dj-tjaey`(1), `el-cherry-scom`, `nick-and-sammy`(1), `ourbirthday`(3), `produce-101`(5), `shasha`(1), `sia-jiwoo`(1), `produce101-sixc`(10), `soomile`(1), `tobii`(1), `unchild`(3), `xum`(2), `produce101-gotcha`(5), `swf-directors-war`(6), `seo-eve`(1), `girls-on-top`(2), `street-world-fighter`, `woo-jee-won`(1), `leebada`(2), `produce101-crayons`(4), `hitgs`(25)

괄호 안은 태그된 횟수. 성별 비율 통계에서 "미분류"로 집계됩니다.

## 참고: 제목에 이름이 없는 태그가 많은 아티스트 (상위 20)

대부분 해시태그만 있는 쇼츠라 정상입니다. 수가 비정상적으로 많으면 자동 태깅 규칙을 확인해 볼 만합니다.

`aespa` 212 · `hearts2hearts` 127 · `le-sserafim` 124 · `babymonster` 117 · `ive` 111 · `enhypen` 101 · `allday-project` 92 · `kiss-of-life` 86 · `riize` 80 · `boynextdoor` 74 · `illit` 73 · `tws` 72 · `nct-dream` 71 · `cortis` 60 · `kiiikiii` 58 · `stray-kids` 57 · `meovv` 55 · `fromis-9` 54 · `newjeans` 51 · `ateez` 48
