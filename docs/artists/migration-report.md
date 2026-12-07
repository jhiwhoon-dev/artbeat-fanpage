# 아티스트 등록부 변환 리포트

> `node scripts/artists/report.mjs`로 생성 (2026-12-07). 이 리포트는 **확인용**이며 데이터는 바뀌지 않았습니다.
> 기존 영상의 `covered_group` 태그(이름)를 `src/data/artists/artists.json`의 고유 ID로 옮긴다고 가정했을 때의 결과입니다.

## 요약

| 구분 | 태그 수 | 비율 | 설명 |
|---|---:|---:|---|
| 직접 지정 | 21 | 0.3% | tag-overrides.json에 적은 대로 옮김 (검토 결정) |
| 확실 | 3295 | 53.8% | ID 하나로 정해지고, 영상 제목에도 아티스트 이름이 있음 |
| 제목 근거 없음 | 2811 | 45.9% | ID 하나로 정해지지만 제목에 이름이 없음 (해시태그만 있는 쇼츠 등). 대부분 정상 |
| **약한 일치 (오인식 의심)** | 0 | 0.0% | 이름이 더 긴 단어 안에만 있음 (예: '화사한', '키가'). 조사가 붙은 경우·해시태그에 붙여 쓴 경우는 제외 |
| **동명이인 (선택 필요)** | 0 | 0.0% | 같은 이름의 아티스트가 둘 이상 |
| **등록부에 없음** | 0 | 0.0% | artists.json에 해당 이름이 없음 |
| 합계 | 6127 | | 영상 6574개, 콜라보는 아티스트별로 따로 셈 |

등록부: 원곡 주체 289개, 사람 749명 (검토 전 749명).

## 0. 직접 지정한 태그 (src/data/artists/tag-overrides.json)

| 영상 | 태그 안 이름 | → | 메모 |
|---|---|---|---|
| [37rYpc9d4S4](https://www.youtube.com/watch?v=37rYpc9d4S4) | 키 | `txt` | 오인식: 투모로우바이투게더 곡 |
| [lzzAoszN1lk](https://www.youtube.com/watch?v=lzzAoszN1lk) | IVE | `alpha-drive-one` | 오인식: ALPHA DRIVE ONE 곡 |
| [zbIvUUj9vCo](https://www.youtube.com/watch?v=zbIvUUj9vCo) | IVE | `triples` | 오인식: tripleS 곡 |
| [K3hpqsxrgOQ](https://www.youtube.com/watch?v=K3hpqsxrgOQ) | 화사 | `hitgs` | 오인식: 힛지스 곡 ('화사한'에서 잘못 인식) |
| [CiJwDu0Jh1M](https://www.youtube.com/watch?v=CiJwDu0Jh1M) | TEN | `wjsn-chocome` | 오인식: 우주소녀 쪼꼬미 곡 |
| [XSqXlPqzp9A](https://www.youtube.com/watch?v=XSqXlPqzp9A) | 오마이걸 | `oh-my-girl-banhana` | 오마이걸 반하나 곡 |
| [yS0nPVXNjao](https://www.youtube.com/watch?v=yS0nPVXNjao) | 이하이 | (삭제) | 태그 삭제 |
| [Z1ultaMglos](https://www.youtube.com/watch?v=Z1ultaMglos) | TEN | (삭제) | 태그 삭제 |
| [m6lIr-usc24](https://www.youtube.com/watch?v=m6lIr-usc24) | IVE | `ive` | 확인함: 맞음 |
| [-zronsQ-dHI](https://www.youtube.com/watch?v=-zronsQ-dHI) | Kep1er | `kep1er` | 확인함: 맞음 |
| [npr3bsfT1mk](https://www.youtube.com/watch?v=npr3bsfT1mk) | 청하 | `chungha` | 확인함: 맞음 |
| [lw3GazwbfSg](https://www.youtube.com/watch?v=lw3GazwbfSg) | YEZI | `yeji` | 사전의 YEZI = ITZY 예지 |
| [wJmbLz-YOqo](https://www.youtube.com/watch?v=wJmbLz-YOqo) | YEZI | `yeji` | 사전의 YEZI = ITZY 예지 |
| [jRBASO0eKok](https://www.youtube.com/watch?v=jRBASO0eKok) | YEZI | `yeji` | 사전의 YEZI = ITZY 예지 |
| [o39OARNEv20](https://www.youtube.com/watch?v=o39OARNEv20) | YEZI | `yeji` | 사전의 YEZI = ITZY 예지 |
| [OV7pu6I97Ko](https://www.youtube.com/watch?v=OV7pu6I97Ko) | bellie | `billie-eilish` | 오기: Billie Eilish |
| [nUHTZH1ZZcc](https://www.youtube.com/watch?v=nUHTZH1ZZcc) | PRODUCE 101 | `produce-x-101` | PRODUCE X 101 곡 |
| [ucJgN9snwmg](https://www.youtube.com/watch?v=ucJgN9snwmg) | PRODUCE 101 | `produce-x-101` | PRODUCE X 101 곡 |
| [KrFEijPgetY](https://www.youtube.com/watch?v=KrFEijPgetY) | PRODUCE 101 | `produce-x-101` | PRODUCE X 101 곡 |
| [6TM8PdRibYo](https://www.youtube.com/watch?v=6TM8PdRibYo) | PRODUCE 101 | `produce-101-japan` | PRODUCE 101 JAPAN 곡 |
| [Hu4WZjCXESw](https://www.youtube.com/watch?v=Hu4WZjCXESw) | PRODUCE 101 | `produce-101` | PRODUCE 101 시즌1 곡 (확인함) |

## 1. 사전(covered_groups.json)에서 정리된 것

- 같은 이름이 두 번 등록돼 있던 항목: `소연`, `화사`, `i-dle`, `NCT WISH` → 등록부에서는 하나로 합침
- 서로 다른 아티스트가 같은 별칭을 쓰던 경우: `위너`(WINNER, WOODZ), `비비지`(VIVIZ, 이하이)
  - WOODZ의 `위너`, 이하이의 `비비지`는 오기로 보고 등록부에서 뺌 (확인 필요)
- 같은 대상의 두 표기를 하나로 합침: 현아 / HyunA, 채령 / CHAERYEONG, 걸스플래닛999 / Girls Planet 999
- 태그에는 쓰이는데 사전에 없던 이름(유닛·콜라보 참여자 등)도 모두 등록부에 추가

## 2. 동명이인 — 어느 쪽인지 골라야 함

등록부에서 같은 별칭을 쓰는 아티스트:


## 3. 확인 필요로 표시한 아티스트

| 아티스트 | 메모 | 해당 영상 |
|---|---|---|
| `afterschool` AFTERSCHOOL | 소속 관계 표시용으로 추가 (커버 태그에는 아직 없음) | - |
| `block-b` Block B | 소속 관계 표시용으로 추가 (커버 태그에는 아직 없음) | - |
| `evan` EVAN | ENHYPEN 희승이 2026-03 탈퇴 후 솔로 활동명 EVAN으로 활동 | [05dfBDu40jE](https://www.youtube.com/watch?v=05dfBDu40jE) 갈 길 잃은 카감과 그걸 찾아내는 너ㅋㅋ #DeathofMe #ARTBE<br>[T9tVtnG6r4w](https://www.youtube.com/watch?v=T9tVtnG6r4w) 성장캐의 표본🌱 #DeathofMe #ARTBEAT #방구석여기서요<br>[gZIhXH3tu_Q](https://www.youtube.com/watch?v=gZIhXH3tu_Q) [방구석 여기서요?] 에반 EVAN - Death of Me \| 커버댄스 |
| `fin-k-l` Fin.K.L | 소속 관계 표시용으로 추가 (커버 태그에는 아직 없음) | - |
| `soomile` Soomile | ARTBEAT 멤버 김수환의 활동명 | [CVymb8yIl6U](https://www.youtube.com/watch?v=CVymb8yIl6U) #유진 '수마일 - SMILE (feat. 달지)' Dance Cover |
| `wonder-girls` Wonder Girls | 소속 관계 표시용으로 추가 (커버 태그에는 아직 없음) | - |
| `swf-directors-war` 디렉터스 워 | 스트릿 월드 파이터의 미션명 (아티스트 아님) | [0cHzZBTvdSk](https://www.youtube.com/watch?v=0cHzZBTvdSk) 리틀 바다가 되어보겠습니다 #SDF #MEGACREW #ARTBEAT #<br>[rCidR3v3CEc](https://www.youtube.com/watch?v=rCidR3v3CEc) 납치하려다 천 벗기는 순간 기절😵 #SDF #MEGACREW #ARTB<br>[_tdgQGCHVzU](https://www.youtube.com/watch?v=_tdgQGCHVzU) 발목 부상 있는 사람 맞아요?ㄷㄷ #SDF #MEGACREW #ARTBE<br>[hSt-s78TWi0](https://www.youtube.com/watch?v=hSt-s78TWi0) [방구석 여기서요?] Smoke + like JENNIE (SDF 바다 <br>[Ll4Z8J1KzNY](https://www.youtube.com/watch?v=Ll4Z8J1KzNY) #결경 'BAILEY - CAN'T KILL ME(정민준 & 캐스퍼 ve<br>[GeP7x8IKEPM](https://www.youtube.com/watch?v=GeP7x8IKEPM) #윤수 'Royalty SDF(INGYOO) ver.' Dance cov |
| `bada-lee` 바다 (댄서) | 동명이인: S.E.S. 바다와 다른 사람 (댄서 바다) | [0cHzZBTvdSk](https://www.youtube.com/watch?v=0cHzZBTvdSk) 리틀 바다가 되어보겠습니다 #SDF #MEGACREW #ARTBEAT #<br>[rCidR3v3CEc](https://www.youtube.com/watch?v=rCidR3v3CEc) 납치하려다 천 벗기는 순간 기절😵 #SDF #MEGACREW #ARTB<br>[_tdgQGCHVzU](https://www.youtube.com/watch?v=_tdgQGCHVzU) 발목 부상 있는 사람 맞아요?ㄷㄷ #SDF #MEGACREW #ARTBE<br>[hSt-s78TWi0](https://www.youtube.com/watch?v=hSt-s78TWi0) [방구석 여기서요?] Smoke + like JENNIE (SDF 바다  |
| `street-world-fighter` 스트릿 월드 파이터 | 방송 프로그램 (아티스트 아님) | - |
| `we-dem-boyz` WE DEM BOYZ | 댄스팀. DUCKWRTH 곡을 이 팀의 안무로 커버한 영상의 파트 이름 | - |
| `street-girls-fighter` 스트릿 걸스 파이터 | Mnet 댄스 프로그램. ITZY Weapon 스걸파 버전처럼 크루 안무를 커버한 영상의 파트 이름 | - |

## 4. 약한 일치 — 오인식 의심

아티스트 이름이 제목의 다른 단어 안에만 들어 있는 경우입니다. 실제로 그 아티스트의 곡이 맞는지 확인해 주세요.

| 영상 | 제목 | 태그 → 아티스트 |
|---|---|---|

## 5. 등록부에 없는 이름

없음.

## 6. 사람 — 본명·소속 기간 검토

초안은 공개된 정보를 바탕으로 채웠지만 검토 전입니다. 맞으면 `verified`를 `true`로, 틀리면 고쳐 주세요. 기간은 `YYYY-MM`, 현재 소속이면 `to`가 비어 있습니다.

| 사람 | 본명 | 소속 (기간) | 솔로 |
|---|---|---|---|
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
| ⬜ `dayoung` 다영 / DAYOUNG | 임다영 (Im Da-young) | 우주소녀 (2016-02 ~ 현재)<br>우주소녀 쪼꼬미 (2020-04 ~ 현재) | `dayoung` |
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
| ⬜ `moka` 모카 / MOKA | 사카이 모카 (Sakai Moka) | ILLIT (2024-03 ~ 현재) | - |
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
| ⬜ `stella` 스텔라 / STELLA | 김다현 (Kim Dahyun) | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `seulgi` 슬기 / SEULGI | 강슬기 (Kang Seul-gi) | Red Velvet (2014-08 ~ 현재)<br>아이린&슬기 (2020-07 ~ 현재)<br>GOT the beat (2022-01 ~ 현재) | `seulgi` |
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
| ⬜ `heeseung` 에반 / EVAN | 이희승 (Lee Hee-seung) | ENHYPEN (2020-11 ~ 2026-03) | `evan` |
| ⬜ `s-coups` 에스쿱스 / S.COUPS | 최승철 (Choi Seung-cheol) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `a-na` 에이나 / A-NA | 노유나 (Noh Yuna) | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `yeonjun` 연준 / YEONJUN | 최연준 (Choi Yeon-jun) | 투모로우바이투게더 (2019-03 ~ 현재) | `yeonjun` |
| ⬜ `youngseo` 영서 / YOUNGSEO | 이영서 (Lee Young-seo) | ALLDAY PROJECT (2025-06 ~ 현재) | - |
| ⬜ `youngjae-tws` 영재 / YOUNGJAE | 최영재 (Choi Young-jae) | 투어스 (2024-01 ~ 현재) | - |
| ⬜ `ye-on` 예온 / YE-ON | 김나연 (Kim Nayeon) | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `yeji` 예지 / YEJI | 황예지 (Hwang Ye-ji) | ITZY (2019-02 ~ 현재) | `yeji` |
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
| ⬜ `yuha` 유하 / YUHA | 유하람 (Yoo Haram) | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `yunah` 윤아 / YUNAH | 노윤아 (No Yun-a) | ILLIT (2024-03 ~ 현재) | - |
| ⬜ `eunseok` 은석 / EUNSEOK | 송은석 (Song Eun-seok) | RIIZE (2023-09 ~ 현재) | - |
| ⬜ `iroha` 이로하 / IROHA | 호카조노 이로하 (Hokazono Iroha) | ILLIT (2024-03 ~ 현재) | - |
| ⬜ `leeseo` 이서 / LEESEO | 이현서 (Lee Hyun-seo) | IVE (2021-12 ~ 현재) | - |
| ⬜ `ian-h2h` 이안 / IAN | 정이안 (Jeong Leean) | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `lee-chaeyeon` 이채연 / LEE CHAE YEON | 이채연 (Lee Chae-yeon) | IZ*ONE (2018-10 ~ 2021-04) | `lee-chaeyeon` |
| ⬜ `leehan` 이한 / LEEHAN | 김동현 (Kim Donghyun) | BOYNEXTDOOR (2023-05 ~ 현재) | - |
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
| ⬜ `juun` 주은 / JUUN | 김주은 (Kim Jueun) | Hearts2Hearts (2025-02 ~ 현재) | - |
| ⬜ `jun-svt` 준 / JUN | 문준휘 (Wen Junhui) | 세븐틴 (2015-05 ~ 현재) | - |
| ⬜ `julie` 쥴리 / JULIE | 한쥴리 (Julie Han) | KISS OF LIFE (2023-07 ~ 현재) | `julie` |
| ⬜ `g-dragon` 지드래곤 / G-DRAGON | 권지용 (Kwon Ji-yong) | BIGBANG (2006-08 ~ 현재) | `g-dragon` |
| ⬜ `jimin` 지민 / JIMIN | 박지민 (Park Ji-min) | 방탄소년단 (2013-06 ~ 현재) | `jimin` |
| ⬜ `jisung` 지성 / JISUNG | 박지성 (Park Ji-sung) | NCT (2016-08 ~ 현재)<br>NCT DREAM (2016-08 ~ 현재) | - |
| ⬜ `jisoo` 지수 / JISOO | 김지수 (Kim Ji-soo) | BLACKPINK (2016-08 ~ 현재) | `jisoo` |
| ⬜ `jiwoo-h2h` 지우 / JIWOO | 최지우 (Choi Jiwoo) | Hearts2Hearts (2025-02 ~ 현재) | - |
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
| ⬜ `chiquita` 치키타 / CHIQUITA | 리라차 펀데샤피팟 (Riracha Pondechaphiphat) | BABYMONSTER (2023-11 ~ 현재) | - |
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
| ⬜ `pharita` 파리타 / PHARITA | 파리따 분팍디타위욧 (Pharita Boonpakdeethaveeyod) | BABYMONSTER (2023-11 ~ 현재) | - |
| ⬜ `felix` 필릭스 / FELIX | 이용복 (Felix Lee) | Stray Kids (2018-03 ~ 현재)<br>DANCERACH (2018-03 ~ 현재) | - |
| ⬜ `haneul-kol` 하늘 / HANEUL | 원하늘 (Won Ha-neul) | KISS OF LIFE (2023-07 ~ 현재) | - |
| ⬜ `hanni` 하니 / HANNI | 팜하니 (Pham Ngoc Han) | NewJeans (2022-07 ~ 현재) | - |
| ⬜ `han-skz` 한 / HAN | 한지성 (Han Ji-sung) | Stray Kids (2018-03 ~ 현재) | - |
| ⬜ `hanjin` 한진 / HANJIN | 한진 (Han Zhen) | 투어스 (2024-01 ~ 현재) | - |
| ⬜ `haerin` 해린 / HAERIN | 강해린 (Kang Hae-rin) | NewJeans (2022-07 ~ 현재) | - |
| ⬜ `haewon` 해원 / HAEWON | 오해원 (Oh Hae-won) | NMIXX (2022-02 ~ 현재) | `haewon` |
| ⬜ `haechan` 해찬 / HAECHAN | 이동혁 (Lee Dong-hyuck) | NCT (2016-04 ~ 현재)<br>NCT 127 (2016-07 ~ 현재)<br>NCT DREAM (2016-08 ~ 현재) | `haechan` |
| ⬜ `huh-yunjin` 허윤진 / HUH YUNJIN | 허윤진 (Huh Yun-jin) | LE SSERAFIM (2022-05 ~ 현재) | - |
| ⬜ `hyuna` 현아 / HyunA | 김현아 (Kim Hyun-a) | Wonder Girls (2007-02 ~ 2007-07)<br>4Minute (2009-06 ~ 2016-06)<br>TROUBLE MAKER (2011-12 ~ 현재) | `hyuna` |
| ⬜ `hyunjin` 현진 / HYUNJIN | 황현진 (Hwang Hyun-jin) | Stray Kids (2018-03 ~ 현재)<br>DANCERACH (2018-03 ~ 현재) | - |
| ⬜ `hyein` 혜인 / HYEIN | 이혜인 (Lee Hye-in) | NewJeans (2022-07 ~ 현재) | - |
| ⬜ `hoshi` 호시 / HOSHI | 권순영 (Kwon Soon-young) | 세븐틴 (2015-05 ~ 현재)<br>부석순 (2018-03 ~ 현재) | `hoshi` |
| ⬜ `hong-eunchae` 홍은채 / HONG EUNCHAE | 홍은채 (Hong Eun-chae) | LE SSERAFIM (2022-05 ~ 현재) | - |
| ⬜ `hwasa` 화사 / HWASA | 안혜진 (Ahn Hye-jin) | 마마무 (2014-06 ~ 현재) | `hwasa` |
| ⬜ `hyolyn` 효린 / HYOLYN | 김효정 (Kim Hyo-jung) | 씨스타 (2010-06 ~ 2017-06)<br>씨스타19 (2011-05 ~ 현재) | `hyolyn` |
| ⬜ `hueningkai` 휴닝카이 / HUENINGKAI | 휴닝카이 (Kai Kamal Huening) | 투모로우바이투게더 (2019-03 ~ 현재) | - |
| ⬜ `martin` 마틴 / MARTIN | 에드워즈마틴 (Martin Jonathan Edwards) | CORTIS (2025-08 ~ 현재) | - |
| ⬜ `james-cortis` 제임스 / JAMES | 자오위판 (Chao Yu-fan) | CORTIS (2025-08 ~ 현재) | - |
| ⬜ `juhoon` 주훈 / JUHOON | 김주훈 (Kim Ju-hoon) | CORTIS (2025-08 ~ 현재) | - |
| ⬜ `seonghyeon` 성현 / SEONGHYEON | 엄성현 (Eom Seong-hyeon) | CORTIS (2025-08 ~ 현재) | - |
| ⬜ `keonho` 건호 / KEONHO | 안건호 (Ahn Geon-ho) | CORTIS (2025-08 ~ 현재) | - |
| ⬜ `hongjoong` 홍중 / HONGJOONG | 김홍중 (Kim Hong-joong) | ATEEZ (2018-10 ~ 현재) | - |
| ⬜ `seonghwa` 성화 / SEONGHWA | 박성화 (Park Seong-hwa) | ATEEZ (2018-10 ~ 현재) | - |
| ⬜ `yunho` 윤호 / YUNHO | 정윤호 (Jeong Yun-ho) | ATEEZ (2018-10 ~ 현재) | - |
| ⬜ `yeosang` 여상 / YEOSANG | 강여상 (Kang Yeo-sang) | ATEEZ (2018-10 ~ 현재) | - |
| ⬜ `san-ateez` 산 / SAN | 최산 (Choi San) | ATEEZ (2018-10 ~ 현재) | - |
| ⬜ `mingi` 민기 / MINGI | 송민기 (Song Min-gi) | ATEEZ (2018-10 ~ 현재) | - |
| ⬜ `wooyoung` 우영 / WOOYOUNG | 정우영 (Jung Woo-young) | ATEEZ (2018-10 ~ 현재) | - |
| ⬜ `jongho` 종호 / JONGHO | 최종호 (Choi Jong-ho) | ATEEZ (2018-10 ~ 현재) | - |
| ⬜ `jiyu` 지유 / JIYU | 서지유 (Seo Ji-yu) | KiiiKiii (2025-03 ~ 현재) | - |
| ⬜ `leesol` 이솔 / LEESOL | 이수민 (Lee Su-min) | KiiiKiii (2025-03 ~ 현재) | - |
| ⬜ `sui` 수이 / SUI | 이수빈 (Lee Su-bin) | KiiiKiii (2025-03 ~ 현재) | - |
| ⬜ `haum` 하음 / HAUM | 곽하음 (Kwak Haeum) | KiiiKiii (2025-03 ~ 현재) | - |
| ⬜ `kya` 키야 / KYA | 박지우 (Park Jiwoo) | KiiiKiii (2025-03 ~ 현재) | - |
| ⬜ `saerom` 새롬 / SAEROM | 이새롬 (Lee Sae-rom) | 프로미스나인 (2018-01 ~ 2024-12) | - |
| ⬜ `hayoung` 하영 / HAYOUNG | 송하영 (Song Ha-young) | 프로미스나인 (2018-01 ~ 현재) | - |
| ⬜ `jiwon-fromis` 지원 / JIWON | 박지원 (Park Ji-won) | 프로미스나인 (2018-01 ~ 현재) | - |
| ⬜ `jisun` 지선 / JISUN | 노지선 (Roh Ji-sun) | 프로미스나인 (2018-01 ~ 2024-12) | - |
| ⬜ `seoyeon-fromis` 서연 / SEOYEON | 이서연 (Lee Seo-yeon) | 프로미스나인 (2018-01 ~ 2024-12) | - |
| ⬜ `lee-chaeyoung` 채영 / CHAEYOUNG | 이채영 (Lee Chae-young) | 프로미스나인 (2018-01 ~ 현재) | - |
| ⬜ `nagyung` 나경 / NAGYUNG | 이나경 (Lee Na-gyung) | 프로미스나인 (2018-01 ~ 현재) | - |
| ⬜ `jiheon` 지헌 / JIHEON | 백지헌 (Baek Ji-heon) | 프로미스나인 (2018-01 ~ 현재) | - |
| ⬜ `gyuri` 규리 / GYURI | 장규리 (Jang Gyu-ri) | 프로미스나인 (2018-01 ~ 2022-07) | - |
| ⬜ `sooin` 수인 / SOOIN | 김수인 (Kim Soo-in) | MEOVV (2024-09 ~ 현재) | - |
| ⬜ `gawon` 가원 / GAWON | 이가원 (Lee Ga-won) | MEOVV (2024-09 ~ 현재) | - |
| ⬜ `anna-meovv` 안나 / ANNA | 타나카 안나 (Tanaka Anna) | MEOVV (2024-09 ~ 현재) | - |
| ⬜ `narin` 나린 / NARIN | 나린 (Na Rin) | MEOVV (2024-09 ~ 현재) | - |
| ⬜ `ella-meovv` 엘라 / ELLA | 엘라 그로스 (Ella McKenzie Gross) | MEOVV (2024-09 ~ 현재) | - |
| ⬜ `xiumin` 시우민 / XIUMIN | 김민석 (Kim Min-seok) | EXO (2012-04 ~ 현재) | - |
| ⬜ `suho` 수호 / SUHO | 김준면 (Kim Jun-myeon) | EXO (2012-04 ~ 현재) | - |
| ⬜ `lay` 레이 / LAY | 장이씽 (Zhang Yixing) | EXO (2012-04 ~ 현재) | - |
| ⬜ `chen` 첸 / CHEN | 김종대 (Kim Jong-dae) | EXO (2012-04 ~ 현재) | - |
| ⬜ `chanyeol` 찬열 / CHANYEOL | 박찬열 (Park Chan-yeol) | EXO (2012-04 ~ 현재) | - |
| ⬜ `sehun` 세훈 / SEHUN | 오세훈 (Oh Se-hun) | EXO (2012-04 ~ 현재) | - |
| ⬜ `kris` 크리스 / KRIS | 우이판 (Wu Yifan) | EXO (2012-04 ~ 2014-05) | - |
| ⬜ `luhan` 루한 / LUHAN | 루한 (Lu Han) | EXO (2012-04 ~ 2014-10) | - |
| ⬜ `tao` 타오 / TAO | 황쯔타오 (Huang Zitao) | EXO (2012-04 ~ 2015-08) | - |
| ⬜ `lily` 릴리 / LILY | 박진 (Lily Jin Park) | NMIXX (2022-02 ~ 현재) | - |
| ⬜ `sullyoon` 설윤 / SULLYOON | 설윤아 (Seol Yoon-a) | NMIXX (2022-02 ~ 현재) | - |
| ⬜ `bae-nmixx` 배이 / BAE | 배진솔 (Bae Jin-sol) | NMIXX (2022-02 ~ 현재) | - |
| ⬜ `jiwoo-nmixx` 지우 / JIWOO | 김지우 (Kim Jiwoo) | NMIXX (2022-02 ~ 현재) | - |
| ⬜ `kyujin` 규진 / KYUJIN | 장규진 (Jang Kyu-jin) | NMIXX (2022-02 ~ 현재) | - |
| ⬜ `jinni` 지니 / JINNI | 최윤진 (Choi Yoon-jin) | NMIXX (2022-02 ~ 2022-12) | - |
| ⬜ `yuqi` 우기 / YUQI | 송우기 (Song Yuqi) | i-dle (2018-05 ~ 현재) | - |
| ⬜ `shuhua` 슈화 / SHUHUA | 예슈화 (Yeh Shuhua) | i-dle (2018-05 ~ 현재) | - |
| ⬜ `mai-izna` 마이 / MAI | 토미오카 마이 (Tomioka Mai) | izna (2024-11 ~ 현재) | - |
| ⬜ `bang-jeemin` 방지민 / BANG JEEMIN | 방지민 (Bang Jee-min) | izna (2024-11 ~ 현재) | - |
| ⬜ `koko-izna` 코코 / KOKO | 나라이 코코 (Narai Koko) | izna (2024-11 ~ 현재) | - |
| ⬜ `ryu-sarang` 유사랑 / RYU SARANG | 유사랑 (Ryu Sa-rang) | izna (2024-11 ~ 현재) | - |
| ⬜ `choi-jungeun` 최정은 / CHOI JUNGEUN | 최정은 (Choi Jung-eun) | izna (2024-11 ~ 현재) | - |
| ⬜ `jeong-saebi` 정세비 / JEONG SAEBI | 정세비 (Jeong Sae-bi) | izna (2024-11 ~ 현재) | - |
| ⬜ `yoon-jiyoon` 윤지윤 / YOON JIYOON | 윤지윤 (Yoon Ji-yoon) | izna (2024-11 ~ 2025-08) | - |
| ⬜ `woni` 원이 / WONI | 정원이 (Jeong Woni) | RESCENE (2024-03 ~ 현재) | - |
| ⬜ `liv` 리브 / LIV | 진경은 (Jin Kyung-eun) | RESCENE (2024-03 ~ 현재) | - |
| ⬜ `minami` 미나미 / MINAMI | 이토 미나미 (Ito Minami) | RESCENE (2024-03 ~ 현재) | - |
| ⬜ `may-rescene` 메이 / MAY | 이예빈 (Lee Ye-bin) | RESCENE (2024-03 ~ 현재) | - |
| ⬜ `zena` 제나 / ZENA | 김가영 (Kim Ga-young) | RESCENE (2024-03 ~ 현재) | - |
| ⬜ `choi-yujin` 최유진 / CHOI YUJIN | 최유진 (Choi Yu-jin) | Kep1er (2022-01 ~ 현재) | - |
| ⬜ `mashiro` 마시로 / MASHIRO | 사카모토 마시로 (Sakamoto Mashiro) | Kep1er (2022-01 ~ 2024-07) | - |
| ⬜ `xiaoting` 샤오팅 / XIAOTING | 션샤오팅 (Shen Xiaoting) | Kep1er (2022-01 ~ 현재)<br>Medusa (2021-08 ~ 2021-10) | - |
| ⬜ `kim-chaehyun` 김채현 / KIM CHAEHYUN | 김채현 (Kim Chae-hyun) | Kep1er (2022-01 ~ 현재) | - |
| ⬜ `kim-dayeon` 김다연 / KIM DAYEON | 김다연 (Kim Da-yeon) | Kep1er (2022-01 ~ 현재)<br>Medusa (2021-08 ~ 2021-10) | - |
| ⬜ `hikaru` 히카루 / HIKARU | 에자키 히카루 (Ezaki Hikaru) | Kep1er (2022-01 ~ 현재)<br>Medusa (2021-08 ~ 2021-10) | - |
| ⬜ `bahiyyih` 휴닝바히에 / HUENING BAHIYYIH | 휴닝바히에 (Huening Bahiyyih) | Kep1er (2022-01 ~ 현재) | - |
| ⬜ `seo-youngeun` 서영은 / SEO YOUNGEUN | 서영은 (Seo Young-eun) | Kep1er (2022-01 ~ 2026-03) | - |
| ⬜ `kang-yeseo` 강예서 / KANG YESEO | 강예서 (Kang Ye-seo) | Kep1er (2022-01 ~ 2024-07) | - |
| ⬜ `sion` 시온 / SION | 오시온 (Oh Si-on) | NCT (2024-02 ~ 현재)<br>NCT WISH (2024-02 ~ 현재) | - |
| ⬜ `riku` 리쿠 / RIKU | 마에다 리쿠 (Maeda Riku) | NCT (2024-02 ~ 현재)<br>NCT WISH (2024-02 ~ 현재) | - |
| ⬜ `yushi` 유우시 / YUSHI | 토쿠노 유우시 (Tokuno Yushi) | NCT (2024-02 ~ 현재)<br>NCT WISH (2024-02 ~ 현재) | - |
| ⬜ `jaehee` 재희 / JAEHEE | 김대영 (Kim Dae-young) | NCT (2024-02 ~ 현재)<br>NCT WISH (2024-02 ~ 현재) | - |
| ⬜ `ryo` 료 / RYO | 히로세 료 (Hirose Ryo) | NCT (2024-02 ~ 현재)<br>NCT WISH (2024-02 ~ 현재) | - |
| ⬜ `sakuya` 사쿠야 / SAKUYA | 후지나가 사쿠야 (Fujinaga Sakuya) | NCT (2024-02 ~ 현재)<br>NCT WISH (2024-02 ~ 현재) | - |
| ⬜ `taeil` 태일 / TAEIL | 문태일 (Moon Tae-il) | NCT (2016-04 ~ 2024-08)<br>NCT 127 (2016-07 ~ 2024-08) | - |
| ⬜ `johnny` 쟈니 / JOHNNY | 서영호 (John Suh) | NCT (2017-01 ~ 현재)<br>NCT 127 (2017-01 ~ 현재) | - |
| ⬜ `yuta` 유타 / YUTA | 나카모토 유타 (Nakamoto Yuta) | NCT (2016-07 ~ 현재)<br>NCT 127 (2016-07 ~ 현재) | - |
| ⬜ `doyoung` 도영 / DOYOUNG | 김동영 (Kim Dong-young) | NCT (2016-04 ~ 현재)<br>NCT 127 (2017-01 ~ 현재)<br>NCT DOJAEJUNG (2023-08 ~ 현재) | - |
| ⬜ `jaehyun-nct` 재현 / JAEHYUN | 정윤오 (Jeong Yun-oh) | NCT (2016-04 ~ 현재)<br>NCT 127 (2016-07 ~ 현재)<br>NCT DOJAEJUNG (2023-08 ~ 현재) | - |
| ⬜ `winwin` 윈윈 / WINWIN | 동쓰청 (Dong Sicheng) | NCT (2016-04 ~ 2026-07)<br>NCT 127 (2016-07 ~ 2026-07) | - |
| ⬜ `jungwoo` 정우 / JUNGWOO | 김정우 (Kim Jung-woo) | NCT (2018-01 ~ 현재)<br>NCT 127 (2018-10 ~ 현재)<br>NCT DOJAEJUNG (2023-08 ~ 현재) | - |
| ⬜ `wendy` 웬디 / WENDY | 손승완 (Son Seung-wan) | Red Velvet (2014-08 ~ 현재)<br>GOT the beat (2022-01 ~ 현재) | - |
| ⬜ `joy` 조이 / JOY | 박수영 (Park Soo-young) | Red Velvet (2014-08 ~ 현재) | - |
| ⬜ `yeri` 예리 / YERI | 김예림 (Kim Ye-rim) | Red Velvet (2015-03 ~ 현재) | - |
| ⬜ `sumin` 수민 / SUMIN | 배수민 (Bae Su-min) | STAYC (2020-11 ~ 현재) | - |
| ⬜ `sieun` 시은 / SIEUN | 박시은 (Park Si-eun) | STAYC (2020-11 ~ 현재) | - |
| ⬜ `isa-stayc` 아이사 / ISA | 이채영 (Lee Chae-young) | STAYC (2020-11 ~ 현재) | - |
| ⬜ `seeun` 세은 / SEEUN | 윤세은 (Yoon Se-eun) | STAYC (2020-11 ~ 현재) | - |
| ⬜ `yoon-stayc` 윤 / YOON | 심자윤 (Sim Ja-yoon) | STAYC (2020-11 ~ 현재) | - |
| ⬜ `j-stayc` 재이 / J | 박재이 (Park Jae-i) | STAYC (2020-11 ~ 현재) | - |
| ⬜ `manon` 마농 / MANON | 메렛 마농 배너먼 (Meret Manon Bannerman) | KATSEYE (2024-06 ~ 현재) | - |
| ⬜ `sophia` 소피아 / SOPHIA | 소피아 라포르테자 (Sophia Laforteza) | KATSEYE (2024-06 ~ 현재) | - |
| ⬜ `daniela` 다니엘라 / DANIELA | 다니엘라 아반지니 (Daniela Avanzini) | KATSEYE (2024-06 ~ 현재) | - |
| ⬜ `lara-katseye` 라라 / LARA | 라라 라지 (Lara Raj) | KATSEYE (2024-06 ~ 현재) | - |
| ⬜ `megan` 메간 / MEGAN | 메건 스키엔디엘 (Megan Skiendiel) | KATSEYE (2024-06 ~ 현재) | - |
| ⬜ `yoonchae` 윤채 / YOONCHAE | 정윤채 (Jeung Yoon-chae) | KATSEYE (2024-06 ~ 현재) | - |
| ⬜ `sung-hanbin` 성한빈 / SUNG HANBIN | 성한빈 (Sung Han-bin) | ZEROBASEONE (2023-07 ~ 현재)<br>Say Yes! (2023-02 ~ 2023-04) | - |
| ⬜ `kim-jiwoong` 김지웅 / KIM JIWOONG | 김지웅 (Kim Ji-woong) | ZEROBASEONE (2023-07 ~ 현재)<br>Say Yes! (2023-02 ~ 2023-04) | - |
| ⬜ `zhang-hao` 장하오 / ZHANG HAO | 장하오 (Zhang Hao) | ZEROBASEONE (2023-07 ~ 2026-03) | - |
| ⬜ `seok-matthew` 석매튜 / SEOK MATTHEW | 석매튜 (Seok Matthew) | ZEROBASEONE (2023-07 ~ 현재)<br>Say Yes! (2023-02 ~ 2023-04) | - |
| ⬜ `kim-taerae` 김태래 / KIM TAERAE | 김태래 (Kim Tae-rae) | ZEROBASEONE (2023-07 ~ 현재) | - |
| ⬜ `ricky` 리키 / RICKY | 선취안루이 (Shen Quanrui) | ZEROBASEONE (2023-07 ~ 2026-03) | - |
| ⬜ `kim-gyuvin` 김규빈 / KIM GYUVIN | 김규빈 (Kim Gyu-vin) | ZEROBASEONE (2023-07 ~ 2026-03)<br>En Butter (2023-02 ~ 2023-04) | - |
| ⬜ `park-gunwook` 박건욱 / PARK GUNWOOK | 박건욱 (Park Gun-wook) | ZEROBASEONE (2023-07 ~ 현재)<br>En Butter (2023-02 ~ 2023-04) | - |
| ⬜ `han-yujin` 한유진 / HAN YUJIN | 한유진 (Han Yu-jin) | ZEROBASEONE (2023-07 ~ 2026-03)<br>Say Yes! (2023-02 ~ 2023-04) | - |
| ⬜ `hyojung` 효정 / HYOJUNG | 최효정 (Choi Hyo-jung) | 오마이걸 (2015-04 ~ 현재)<br>오마이걸 반하나 (2018-01 ~ 현재) | - |
| ⬜ `mimi` 미미 / MIMI | 김미현 (Kim Mi-hyun) | 오마이걸 (2015-04 ~ 현재) | - |
| ⬜ `seunghee` 승희 / SEUNGHEE | 현승희 (Hyun Seung-hee) | 오마이걸 (2015-04 ~ 현재) | - |
| ⬜ `jiho-omg` 지호 / JIHO | 김지호 (Kim Ji-ho) | 오마이걸 (2015-04 ~ 2022-05) | - |
| ⬜ `binnie` 유빈 / YUBIN | 배유빈 (Bae Yu-bin) | 오마이걸 (2015-04 ~ 현재)<br>오마이걸 반하나 (2018-01 ~ 현재) | - |
| ⬜ `arin` 아린 / ARIN | 최예원 (Choi Ye-won) | 오마이걸 (2015-04 ~ 현재)<br>오마이걸 반하나 (2018-01 ~ 현재) | - |
| ⬜ `jine` 진이 / JINE | 신혜림 (Shin Hye-rim) | 오마이걸 (2015-04 ~ 2017-10) | - |
| ⬜ `sowon` 소원 / SOWON | 김소정 (Kim So-jung) | 여자친구 (2015-01 ~ 현재) | - |
| ⬜ `yerin` 예린 / YERIN | 정예린 (Jung Ye-rin) | 여자친구 (2015-01 ~ 현재) | - |
| ⬜ `eunha` 은하 / EUNHA | 정은비 (Jung Eun-bi) | 여자친구 (2015-01 ~ 현재)<br>VIVIZ (2022-02 ~ 현재) | - |
| ⬜ `yuju` 유주 / YUJU | 최유나 (Choi Yu-na) | 여자친구 (2015-01 ~ 현재) | - |
| ⬜ `sinb` 신비 / SINB | 황은비 (Hwang Eun-bi) | 여자친구 (2015-01 ~ 현재)<br>VIVIZ (2022-02 ~ 현재) | - |
| ⬜ `umji` 엄지 / UMJI | 김예원 (Kim Ye-won) | 여자친구 (2015-01 ~ 현재)<br>VIVIZ (2022-02 ~ 현재) | - |
| ⬜ `sangyeon` 상연 / SANGYEON | 이상연 (Lee Sang-yeon) | 더보이즈 (2017-12 ~ 현재) | - |
| ⬜ `jacob-tbz` 제이콥 / JACOB | 배준영 (Jacob Bae) | 더보이즈 (2017-12 ~ 현재) | - |
| ⬜ `younghoon` 영훈 / YOUNGHOON | 김영훈 (Kim Young-hoon) | 더보이즈 (2017-12 ~ 현재) | - |
| ⬜ `hyunjae` 현재 / HYUNJAE | 이재현 (Lee Jae-hyun) | 더보이즈 (2017-12 ~ 현재) | - |
| ⬜ `juyeon` 주연 / JUYEON | 이주연 (Lee Ju-yeon) | 더보이즈 (2017-12 ~ 현재) | - |
| ⬜ `kevin-tbz` 케빈 / KEVIN | 문형서 (Kevin Moon) | 더보이즈 (2017-12 ~ 현재) | - |
| ⬜ `new-tbz` 뉴 / NEW | 최찬희 (Choi Chan-hee) | 더보이즈 (2017-12 ~ 현재) | - |
| ⬜ `q-tbz` 큐 / Q | 지창민 (Ji Chang-min) | 더보이즈 (2017-12 ~ 현재) | - |
| ⬜ `ju-haknyeon` 주학년 / JU HAKNYEON | 주학년 (Ju Hak-nyeon) | 더보이즈 (2017-12 ~ 2025-06) | - |
| ⬜ `sunwoo` 선우 / SUNWOO | 김선우 (Kim Sun-woo) | 더보이즈 (2017-12 ~ 현재) | - |
| ⬜ `eric-tbz` 에릭 / ERIC | 손영재 (Eric Sohn) | 더보이즈 (2017-12 ~ 현재) | - |
| ⬜ `hwall` 활 / HWALL | 허현준 (Hur Hyun-jun) | 더보이즈 (2017-12 ~ 2019-10) | - |
| ⬜ `shownu` 셔누 / SHOWNU | 손현우 (Son Hyun-woo) | 몬스타엑스 (2015-05 ~ 현재) | - |
| ⬜ `wonho` 원호 / WONHO | 이호석 (Lee Ho-seok) | 몬스타엑스 (2015-05 ~ 2019-10) | - |
| ⬜ `minhyuk-mx` 민혁 / MINHYUK | 이민혁 (Lee Min-hyuk) | 몬스타엑스 (2015-05 ~ 현재) | - |
| ⬜ `kihyun` 기현 / KIHYUN | 유기현 (Yoo Ki-hyun) | 몬스타엑스 (2015-05 ~ 현재) | - |
| ⬜ `hyungwon` 형원 / HYUNGWON | 채형원 (Chae Hyung-won) | 몬스타엑스 (2015-05 ~ 현재) | - |
| ⬜ `joohoney` 주헌 / JOOHONEY | 이주헌 (Lee Joo-heon) | 몬스타엑스 (2015-05 ~ 현재) | - |
| ⬜ `im-mx` 아이엠 / I.M | 임창균 (Im Chang-kyun) | 몬스타엑스 (2015-05 ~ 현재) | - |
| ⬜ `seohee` 서희 / SEOHEE | 박서희 (Park Seohee) | TUIDE (2026-08 ~ 현재) | - |
| ⬜ `seoyeon-tuide` 서연 / SEOYEON | 박서연 (Park Seoyeon) | TUIDE (2026-08 ~ 현재) | - |
| ⬜ `elena` 엘레나 / ELENA | 엘레나 예나 권 (Elena Yena Kwon) | TUIDE (2026-08 ~ 현재) | - |
| ⬜ `jia-tuide` 지아 / JIA | 박지아 (Park Jia) | TUIDE (2026-08 ~ 현재) | - |
| ⬜ `saki` 사키 / SAKI | 마이타 사키 (Maita Saki) | TUIDE (2026-08 ~ 현재) | - |
| ⬜ `seah` 세아 / SEAH | 박세아 (Park Seah) | TUIDE (2026-08 ~ 현재) | - |
| ⬜ `yi-hani` 이하늬 / YI HANI | 이하늬 (Lee Hani) | TUIDE (2026-08 ~ 현재) | - |
| ⬜ `seola` 설아 / SEOLA | 김현정 (Kim Hyun-jung) | 우주소녀 (2016-02 ~ 현재) | - |
| ⬜ `exy` 엑시 / EXY | 추소정 (Chu So-jung) | 우주소녀 (2016-02 ~ 현재) | - |
| ⬜ `bona` 보나 / BONA | 김지연 (Kim Ji-yeon) | 우주소녀 (2016-02 ~ 현재) | - |
| ⬜ `subin-wjsn` 수빈 / SOOBIN | 박수빈 (Park Su-bin) | 우주소녀 (2016-02 ~ 현재)<br>우주소녀 쪼꼬미 (2020-04 ~ 현재) | - |
| ⬜ `luda` 루다 / LUDA | 이루다 (Lee Lu-da) | 우주소녀 (2016-02 ~ 현재)<br>우주소녀 쪼꼬미 (2020-04 ~ 현재) | - |
| ⬜ `dawon` 다원 / DAWON | 정다원 (Jung Da-won) | 우주소녀 (2016-02 ~ 현재) | - |
| ⬜ `eunseo` 은서 / EUNSEO | 손주연 (Son Ju-yeon) | 우주소녀 (2016-02 ~ 현재) | - |
| ⬜ `yeoreum` 여름 / YEOREUM | 이진숙 (Lee Jin-suk) | 우주소녀 (2016-02 ~ 현재)<br>우주소녀 쪼꼬미 (2020-04 ~ 현재) | - |
| ⬜ `yeonjung` 연정 / YEONJUNG | 유연정 (Yoo Yeon-jung) | 우주소녀 (2016-08 ~ 현재)<br>소녀온탑 (? ~ 현재) | - |
| ⬜ `cheng-xiao` 성소 / CHENG XIAO | 청샤오 (Cheng Xiao) | 우주소녀 (2016-02 ~ 2023-03) | - |
| ⬜ `meiqi` 미기 / MEIQI | 멍메이치 (Meng Meiqi) | 우주소녀 (2016-02 ~ 2023-03) | - |
| ⬜ `xuanyi` 선의 / XUANYI | 우쉬안이 (Wu Xuanyi) | 우주소녀 (2016-02 ~ 2023-03) | - |
| ⬜ `eu-everglow` 이유 / E:U | 박지원 (Park Ji-won) | EVERGLOW (2019-03 ~ 현재) | - |
| ⬜ `sihyeon` 시현 / SIHYEON | 김시현 (Kim Si-hyeon) | EVERGLOW (2019-03 ~ 현재)<br>PRODUCE 48 (2018-06 ~ 2018-08) | - |
| ⬜ `mia-everglow` 미아 / MIA | 한은지 (Han Eun-ji) | EVERGLOW (2019-03 ~ 2025-06) | - |
| ⬜ `onda` 온다 / ONDA | 조세림 (Jo Se-rim) | EVERGLOW (2019-03 ~ 현재) | - |
| ⬜ `aisha` 아샤 / AISHA | 허윤 (Heo Yoon) | EVERGLOW (2019-03 ~ 현재) | - |
| ⬜ `yiren` 이런 / YIREN | 왕이런 (Wang Yiren) | EVERGLOW (2019-03 ~ 2025-06) | - |
| ⬜ `kwon-eunbi` 은비 / EUNBI | 권은비 (Kwon Eun-bi) | IZ*ONE (2018-10 ~ 2021-04)<br>PRODUCE 48 (2018-06 ~ 2018-08) | - |
| ⬜ `hitomi` 히토미 / HITOMI | 혼다 히토미 (Honda Hitomi) | IZ*ONE (2018-10 ~ 2021-04)<br>Say My Name (2024-10 ~ 현재) | - |
| ⬜ `nako` 나코 / NAKO | 야부키 나코 (Yabuki Nako) | IZ*ONE (2018-10 ~ 2021-04) | - |
| ⬜ `kang-hyewon` 혜원 / HYEWON | 강혜원 (Kang Hye-won) | IZ*ONE (2018-10 ~ 2021-04) | - |
| ⬜ `bm` 비엠 / BM | null (Matthew Kim) | 카드 (2017-07 ~ 현재) | - |
| ⬜ `jseph` 제이셉 / J.SEPH | 김태형 (Kim Tae-hyung) | 카드 (2017-07 ~ 현재) | - |
| ⬜ `somin` 소민 / SOMIN | 전소민 (Jeon So-min) | 카드 (2017-07 ~ 현재) | - |
| ⬜ `jiwoo-kard` 지우 / JIWOO | 전지우 (Jeon Ji-woo) | 카드 (2017-07 ~ 현재) | - |
| ⬜ `jinho` 진호 / JINHO | 김진호 (Kim Jin-ho) | 펜타곤 (2016-10 ~ 현재) | - |
| ⬜ `hui` 후이 / HUI | 이회택 (Lee Hoe-taek) | 펜타곤 (2016-10 ~ 현재)<br>En Butter (2023-02 ~ 2023-04) | - |
| ⬜ `hongseok` 홍석 / HONGSEOK | 양홍석 (Yang Hongseok) | 펜타곤 (2016-10 ~ 현재) | - |
| ⬜ `shinwon` 신원 / SHINWON | 고신원 (Koh Shinwon) | 펜타곤 (2016-10 ~ 현재) | - |
| ⬜ `yeo-one` 여원 / YEO ONE | 여창구 (Yeo Chang-gu) | 펜타곤 (2016-10 ~ 현재) | - |
| ⬜ `yan-an` 옌안 / YAN AN | 옌안 (Yan An) | 펜타곤 (2016-10 ~ 현재) | - |
| ⬜ `yuto` 유토 / YUTO | 아다치 유토 (Adachi Yuto) | 펜타곤 (2016-10 ~ 현재) | - |
| ⬜ `kino` 키노 / KINO | 강형구 (Kang Hyung-gu) | 펜타곤 (2016-10 ~ 현재) | - |
| ⬜ `wooseok-ptg` 우석 / WOOSEOK | 정우석 (Jung Woo-seok) | 펜타곤 (2016-10 ~ 현재) | - |
| ⬜ `jay-ikon` 제이 / JAY | 김진환 (Kim Jin-hwan) | iKON (2015-09 ~ 현재) | - |
| ⬜ `yunhyeong` 윤형 / YUNHYEONG | 송윤형 (Song Yun-hyeong) | iKON (2015-09 ~ 현재) | - |
| ⬜ `bobby` 바비 / BOBBY | 김지원 (Kim Ji-won) | iKON (2015-09 ~ 현재) | - |
| ⬜ `dk-ikon` 동혁 / DK | 김동혁 (Kim Dong-hyuk) | iKON (2015-09 ~ 현재) | - |
| ⬜ `junhoe` 준회 / JU-NE | 구준회 (Koo Jun-hoe) | iKON (2015-09 ~ 현재) | - |
| ⬜ `chanwoo` 찬우 / CHAN | 정찬우 (Jung Chan-woo) | iKON (2015-09 ~ 현재) | - |
| ⬜ `chorong` 초롱 / CHORONG | 박초롱 (Park Cho-rong) | Apink (2011-04 ~ 현재) | - |
| ⬜ `bomi` 보미 / BOMI | 윤보미 (Yoon Bo-mi) | Apink (2011-04 ~ 현재) | - |
| ⬜ `eunji-apink` 은지 / EUNJI | 정은지 (Jung Eun-ji) | Apink (2011-04 ~ 현재) | - |
| ⬜ `naeun` 나은 / NAEUN | 손나은 (Son Na-eun) | Apink (2011-04 ~ 현재) | - |
| ⬜ `namjoo` 남주 / NAMJOO | 김남주 (Kim Nam-joo) | Apink (2011-04 ~ 현재) | - |
| ⬜ `hayoung-apink` 하영 / HAYOUNG | 오하영 (Oh Ha-young) | Apink (2011-04 ~ 현재) | - |
| ⬜ `yookyung` 유경 / YOOKYUNG | 홍유경 (Hong Yoo-kyung) | Apink (2011-04 ~ 2013-04) | - |
| ⬜ `minyoung-bg` 민영 / MINYOUNG | 김민영 (Kim Minyoung) | 브레이브걸스 (2016-02 ~ 현재) | - |
| ⬜ `yujeong-bg` 유정 / YUJEONG | 남유정 (Nam Yu-jeong) | 브레이브걸스 (2016-02 ~ 현재) | - |
| ⬜ `eunji-bg` 은지 / EUNJI | 홍은지 (Hong Eun-ji) | 브레이브걸스 (2016-02 ~ 현재) | - |
| ⬜ `yuna-bg` 유나 / YUNA | 이유나 (Lee Yoona) | 브레이브걸스 (2016-02 ~ 현재) | - |
| ⬜ `hayun-bg` 하윤 / HAYUN | 이하윤 (Lee Ha-yun) | 브레이브걸스 (2016-02 ~ 2019-03) | - |
| ⬜ `solar` 솔라 / SOLAR | 김용선 (Kim Yong-sun) | 마마무 (2014-06 ~ 현재) | - |
| ⬜ `moonbyul` 문별 / MOONBYUL | 문별이 (Moon Byul-yi) | 마마무 (2014-06 ~ 현재) | - |
| ⬜ `wheein` 휘인 / WHEEIN | 정휘인 (Jung Whee-in) | 마마무 (2014-06 ~ 현재) | - |
| ⬜ `moon-sua` 문수아 / MOON SUA | 문수아 (Moon Su-a) | Billlie (2021-11 ~ 현재) | - |
| ⬜ `suhyeon-billlie` 수현 / SUHYEON | 김수현 (Kim Suhyun) | Billlie (2021-11 ~ 현재) | - |
| ⬜ `haram-billlie` 하람 / HARAM | 김하람 (Kim Ha-ram) | Billlie (2021-11 ~ 현재) | - |
| ⬜ `tsuki` 츠키 / TSUKI | 후쿠토미 츠키 (Fukutomi Tsuki) | Billlie (2021-11 ~ 현재) | - |
| ⬜ `sheon` 션 / SHEON | 김수연 (Kim Suyeon) | Billlie (2021-11 ~ 현재) | - |
| ⬜ `siyoon` 시윤 / SIYOON | 김시윤 (Kim Siyoon) | Billlie (2021-11 ~ 현재) | - |
| ⬜ `haruna` 하루나 / HARUNA | 오오사토 하루나 (Ōsato Haruna) | Billlie (2021-11 ~ 현재) | - |
| ⬜ `yejun-plave` 예준 / YEJUN | 남예준 (Nam Yejun) | PLAVE (2023-03 ~ 현재) | - |
| ⬜ `noah-plave` 노아 / NOAH | 한노아 (Han Noah) | PLAVE (2023-03 ~ 현재) | - |
| ⬜ `bamby` 밤비 / BAMBY | 채봉구 (Chae Bonggu) | PLAVE (2023-03 ~ 현재) | - |
| ⬜ `eunho-plave` 은호 / EUNHO | 도은호 (Do Eunho) | PLAVE (2023-03 ~ 현재) | - |
| ⬜ `hamin-plave` 하민 / HAMIN | 유하민 (Yu Hamin) | PLAVE (2023-03 ~ 현재) | - |
| ⬜ `castle-j` 캐슬제이 / CASTLE J | 손성준 (Son Seongjun) | MCND (2020-02 ~ 현재) | - |
| ⬜ `bic` 빅 / BIC | 남승민 (Nam Seungmin) | MCND (2020-02 ~ 현재) | - |
| ⬜ `minjae-mcnd` 민재 / MINJAE | 송민재 (Song Minjae) | MCND (2020-02 ~ 현재) | - |
| ⬜ `huijun` 휘준 / HUIJUN | 노휘준 (Noh Huijun) | MCND (2020-02 ~ 현재) | - |
| ⬜ `win-mcnd` 윈 / WIN | 방준혁 (Bang Junhyuk) | MCND (2020-02 ~ 현재) | - |
| ⬜ `sunny` 써니 / SUNNY | 이순규 (Lee Soon-kyu) | 소녀시대 (2007-08 ~ 현재) | - |
| ⬜ `tiffany` 티파니 / TIFFANY | 황미영 (Stephanie Young Hwang) | 소녀시대 (2007-08 ~ 현재) | - |
| ⬜ `hyoyeon` 효연 / HYOYEON | 김효연 (Kim Hyo-yeon) | 소녀시대 (2007-08 ~ 현재)<br>GOT the beat (2022-01 ~ 현재) | - |
| ⬜ `sooyoung` 수영 / SOOYOUNG | 최수영 (Choi Soo-young) | 소녀시대 (2007-08 ~ 현재) | - |
| ⬜ `yoona` 윤아 / YOONA | 임윤아 (Im Yoon-ah) | 소녀시대 (2007-08 ~ 현재) | - |
| ⬜ `seohyun` 서현 / SEOHYUN | 서주현 (Seo Ju-hyun) | 소녀시대 (2007-08 ~ 현재) | - |
| ⬜ `jessica` 제시카 / JESSICA | 정수연 (Jessica Jung) | 소녀시대 (2007-08 ~ 2014-09) | - |
| ⬜ `boa` 보아 / BoA | 권보아 (Kwon Bo-ah) | GOT the beat (2022-01 ~ 현재) | - |
| ⬜ `heejin` 희진 / HEEJIN | 전희진 (Jeon Hee-jin) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `hyunjin-loona` 현진 / HYUNJIN | 김현진 (Kim Hyun-jin) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `haseul` 하슬 / HASEUL | 조하슬 (Jo Ha-seul) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `yeojin` 여진 / YEOJIN | 임여진 (Im Yeo-jin) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `vivi` 비비 / VIVI | 웡가히 (Wong Gaahei) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `kim-lip` 김립 / KIM LIP | 김정은 (Kim Jung-eun) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `jinsoul` 진솔 / JINSOUL | 정진솔 (Jung Jin-sol) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `choerry` 최리 / CHOERRY | 최예림 (Choi Ye-rim) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `yves` 이브 / YVES | 하수영 (Ha Soo-young) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `olivia-hye` 올리비아 혜 / OLIVIA HYE | 손혜주 (Son Hye-ju) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `gowon` 고원 / GO WON | 박채원 (Park Chae-won) | 이달의 소녀 (2018-08 ~ 현재) | - |
| ⬜ `choi-hyunsuk` 최현석 / CHOI HYUNSUK | 최현석 (Choi Hyun-suk) | TREASURE (2020-08 ~ 현재) | - |
| ⬜ `jihoon-treasure` 지훈 / JIHOON | 박지훈 (Park Ji-hoon) | TREASURE (2020-08 ~ 현재) | - |
| ⬜ `yoshi` 요시 / YOSHI | 카네모토 요시노리 (Kanemoto Yoshinori) | TREASURE (2020-08 ~ 현재) | - |
| ⬜ `junkyu` 준규 / JUNKYU | 김준규 (Kim Jun-kyu) | TREASURE (2020-08 ~ 현재) | - |
| ⬜ `mashiho` 마시호 / MASHIHO | 타카타 마시호 (Takata Mashiho) | TREASURE (2020-08 ~ 2022-11) | - |
| ⬜ `yoon-jaehyuk` 윤재혁 / YOON JAEHYUK | 윤재혁 (Yoon Jae-hyuk) | TREASURE (2020-08 ~ 현재) | - |
| ⬜ `asahi` 아사히 / ASAHI | 하마다 아사히 (Hamada Asahi) | TREASURE (2020-08 ~ 현재) | - |
| ⬜ `bang-yedam` 방예담 / BANG YEDAM | 방예담 (Bang Ye-dam) | TREASURE (2020-08 ~ 2022-11) | - |
| ⬜ `doyoung-treasure` 도영 / DOYOUNG | 김도영 (Kim Do-young) | TREASURE (2020-08 ~ 현재) | - |
| ⬜ `haruto` 하루토 / HARUTO | 와타나베 하루토 (Watanabe Haruto) | TREASURE (2020-08 ~ 현재) | - |
| ⬜ `park-jeongwoo` 박정우 / PARK JEONGWOO | 박정우 (Park Jeong-woo) | TREASURE (2020-08 ~ 현재) | - |
| ⬜ `so-junghwan` 소정환 / SO JUNGHWAN | 소정환 (So Jung-hwan) | TREASURE (2020-08 ~ 현재) | - |
| ⬜ `hyebin` 혜빈 / HYEBIN | 이혜빈 (Lee Hye-bin) | 모모랜드 (2016-11 ~ 현재) | - |
| ⬜ `yeonwoo` 연우 / YEONWOO | 이다빈 (Lee Da-bin) | 모모랜드 (2016-11 ~ 2019-11) | - |
| ⬜ `jane-momoland` 제인 / JANE | 성지연 (Sung Jiyeon) | 모모랜드 (2016-11 ~ 현재) | - |
| ⬜ `nayun` 나윤 / NAYUN | 김나윤 (Kim Na-yun) | 모모랜드 (2016-11 ~ 현재) | - |
| ⬜ `jooe` 주이 / JOOE | 이주원 (Lee Joo-won) | 모모랜드 (2016-11 ~ 현재) | - |
| ⬜ `ahin` 아인 / AHIN | 이아인 (Lee Ahin) | 모모랜드 (2016-11 ~ 현재) | - |
| ⬜ `nancy` 낸시 / NANCY | 이승리 (Nancy Jewel McDonie) | 모모랜드 (2016-11 ~ 현재) | - |
| ⬜ `daisy-momoland` 데이지 / DAISY | 유정안 (Yu Jungahn) | 모모랜드 (2017-03 ~ 현재) | - |
| ⬜ `taeha` 태하 / TAEHA | 김태하 (Kim Taeha) | 모모랜드 (2017-03 ~ 2019-11) | - |
| ⬜ `kang-seungyoon` 승윤 / SEUNGYOON | 강승윤 (Kang Seung-yoon) | WINNER (2014-08 ~ 현재) | - |
| ⬜ `lee-seunghoon` 승훈 / SEUNGHOON | 이승훈 (Lee Seung-hoon) | WINNER (2014-08 ~ 현재) | - |
| ⬜ `kim-jinwoo` 진우 / JINU | 김진우 (Kim Jin-woo) | WINNER (2014-08 ~ 현재) | - |
| ⬜ `nam-taehyun` 태현 / TAEHYUN | 남태현 (Nam Tae-hyun) | WINNER (2014-08 ~ 2016-11) | - |
| ⬜ `onew` 온유 / ONEW | 이진기 (Lee Jin-ki) | SHINee (2008-05 ~ 현재) | - |
| ⬜ `jonghyun` 종현 / JONGHYUN | 김종현 (Kim Jong-hyun) | SHINee (2008-05 ~ 2017-12) | - |
| ⬜ `minho-shinee` 민호 / MINHO | 최민호 (Choi Min-ho) | SHINee (2008-05 ~ 현재) | - |
| ⬜ `han-seungwoo` 한승우 / HAN SEUNGWOO | 한승우 (Han Seung-woo) | 갓츄 (2019-05 ~ 2019-07)<br>X1 (2019-08 ~ 2020-01) | - |
| ⬜ `cho-seungyoun` 조승연 / CHO SEUNGYOUN | 조승연 (Cho Seung-youn) | SIXC (2019-05 ~ 2019-07)<br>X1 (2019-08 ~ 2020-01) | `woodz` |
| ⬜ `kim-wooseok` 김우석 / KIM WOOSEOK | 김우석 (Kim Woo-seok) | 갓츄 (2019-05 ~ 2019-07)<br>X1 (2019-08 ~ 2020-01) | - |
| ⬜ `kim-yohan` 김요한 / KIM YOHAN | 김요한 (Kim Yo-han) | 갓츄 (2019-05 ~ 2019-07)<br>X1 (2019-08 ~ 2020-01) | - |
| ⬜ `lee-hangyul` 이한결 / LEE HANGYUL | 이한결 (Lee Han-gyul) | SIXC (2019-05 ~ 2019-07)<br>X1 (2019-08 ~ 2020-01) | - |
| ⬜ `cha-junho` 차준호 / CHA JUNHO | 차준호 (Cha Jun-ho) | 갓츄 (2019-05 ~ 2019-07)<br>X1 (2019-08 ~ 2020-01) | - |
| ⬜ `son-dongpyo` 손동표 / SON DONGPYO | 손동표 (Son Dong-pyo) | 크레파스 (2019-05 ~ 2019-07)<br>X1 (2019-08 ~ 2020-01) | - |
| ⬜ `kang-minhee` 강민희 / KANG MINHEE | 강민희 (Kang Min-hee) | 크레파스 (2019-05 ~ 2019-07)<br>X1 (2019-08 ~ 2020-01) | - |
| ⬜ `lee-eunsang` 이은상 / LEE EUNSANG | 이은상 (Lee Eun-sang) | 갓츄 (2019-05 ~ 2019-07)<br>X1 (2019-08 ~ 2020-01) | - |
| ⬜ `song-hyeongjun` 송형준 / SONG HYEONGJUN | 송형준 (Song Hyeong-jun) | 크레파스 (2019-05 ~ 2019-07)<br>X1 (2019-08 ~ 2020-01) | - |
| ⬜ `nam-dohyon` 남도현 / NAM DOHYON | 남도현 (Nam Do-hyon) | X1 (2019-08 ~ 2020-01) | - |
| ⬜ `kim-hyunbin` 김현빈 / KIM HYUNBIN | 김현빈 (Kim Hyun-bin) | SIXC (2019-05 ~ 2019-07) | - |
| ⬜ `kim-kookheon` 김국헌 / KIM KOOKHEON | 김국헌 (Kim Kook-heon) | SIXC (2019-05 ~ 2019-07) | - |
| ⬜ `lee-jinhyuk` 이진혁 / LEE JINHYUK | 이진혁 (Lee Jin-hyuk) | SIXC (2019-05 ~ 2019-07) | - |
| ⬜ `choi-byungchan` 최병찬 / CHOI BYUNGCHAN | 최병찬 (Choi Byung-chan) | SIXC (2019-05 ~ 2019-07) | - |
| ⬜ `hwang-yunseong` 황윤성 / HWANG YUNSEONG | 황윤성 (Hwang Yun-seong) | 갓츄 (2019-05 ~ 2019-07) | - |
| ⬜ `ham-wonjin` 원진 / HAM WONJIN | 함원진 (Ham Won-jin) | 크레파스 (2019-05 ~ 2019-07) | - |
| ⬜ `lee-jinwoo-px` 진우 / LEE JINWOO | 이진우 (Lee Jin-woo) | 크레파스 (2019-05 ~ 2019-07) | - |
| ⬜ `koo-jungmo` 정모 / KOO JUNGMO | 구정모 (Koo Jung-mo) | 크레파스 (2019-05 ~ 2019-07) | - |
| ⬜ `junkei-2pm` 준케이 / JUN. K | 김민준 (Kim Min-jun) | 2PM (2008-09 ~ 현재) | - |
| ⬜ `nikkun-2pm` 닉쿤 / NICHKHUN | 닉쿤 호베쿤 (Nichkhun Horvejkul) | 2PM (2008-09 ~ 현재) | - |
| ⬜ `taekyeon-2pm` 택연 / TAECYEON | 옥택연 (Ok Taec-yeon) | 2PM (2008-09 ~ 현재) | - |
| ⬜ `wooyoung-2pm` 우영 / WOOYOUNG | 장우영 (Jang Woo-young) | 2PM (2008-09 ~ 현재) | - |
| ⬜ `junho-2pm` 준호 / JUNHO | 이준호 (Lee Jun-ho) | 2PM (2008-09 ~ 현재) | - |
| ⬜ `chanseong-2pm` 찬성 / CHANSUNG | 황찬성 (Hwang Chan-sung) | 2PM (2008-09 ~ 현재) | - |
| ⬜ `jihyeon-4minute` 지현 / JIHYUN | 남지현 (Nam Ji-hyun) | 4Minute (2009-06 ~ 2016-06) | - |
| ⬜ `gayun-4minute` 가윤 / GAYOON | 허가윤 (Heo Ga-yoon) | 4Minute (2009-06 ~ 2016-06) | - |
| ⬜ `jiyun-4minute` 지윤 / JIYOON | 전지윤 (Jeon Ji-yoon) | 4Minute (2009-06 ~ 2016-06) | - |
| ⬜ `sohyeon-4minute` 소현 / SOHYUN | 권소현 (Kwon So-hyun) | 4Minute (2009-06 ~ 2016-06) | - |
| ⬜ `bora-sistar` 보라 / BORA | 윤보라 (Yoon Bo-ra) | 씨스타 (2010-06 ~ 2017-05) | - |
| ⬜ `soyu-sistar` 소유 / SOYOU | 강지현 (Kang Ji-hyun) | 씨스타 (2010-06 ~ 2017-05) | - |
| ⬜ `dasom-sistar` 다솜 / DASOM | 김다솜 (Kim Da-som) | 씨스타 (2010-06 ~ 2017-05) | - |
| ⬜ `janghyeonseung-trouble-maker` 장현승 / JANG HYUNSEUNG | 장현승 (Jang Hyun-seung) | TROUBLE MAKER (2011-12 ~ 2017-10) | - |
| ⬜ `biktoria-f-x` 빅토리아 / VICTORIA | 송첸 (Song Qian) | f(x) (2009-09 ~ 현재) | - |
| ⬜ `embeo-f-x` 엠버 / AMBER | 엠버 리우 (Amber Liu) | f(x) (2009-09 ~ 현재) | - |
| ⬜ `runa-f-x` 루나 / LUNA | 박선영 (Park Sun-young) | f(x) (2009-09 ~ 현재) | - |
| ⬜ `seolri-f-x` 설리 / SULLI | 최진리 (Choi Jin-ri) | f(x) (2009-09 ~ 2015-08) | - |
| ⬜ `keuriseutal-f-x` 크리스탈 / KRYSTAL | 정수정 (Jung Soo-jung) | f(x) (2009-09 ~ 현재) | - |
| ⬜ `jimin-aoa` 지민 / JIMIN | 신지민 (Shin Ji-min) | AOA (2012-07 ~ 2020-07) | - |
| ⬜ `choa-aoa` 초아 / CHOA | 박초아 (Park Cho-a) | AOA (2012-07 ~ 2017-06) | - |
| ⬜ `yuna-aoa` 유나 / YUNA | 서유나 (Seo Yu-na) | AOA (2012-07 ~ 현재) | - |
| ⬜ `hyejeong-aoa` 혜정 / HYEJEONG | 신혜정 (Shin Hye-jeong) | AOA (2012-07 ~ 현재) | - |
| ⬜ `mina-aoa` 민아 / MINA | 권민아 (Kwon Min-a) | AOA (2012-07 ~ 2019-05) | - |
| ⬜ `seolhyeon-aoa` 설현 / SEOLHYUN | 김설현 (Kim Seol-hyun) | AOA (2012-07 ~ 현재) | - |
| ⬜ `chanmi-aoa` 찬미 / CHANMI | 김찬미 (Kim Chan-mi) | AOA (2012-07 ~ 현재) | - |
| ⬜ `pei-miss-a` 페이 / FEI | 왕페이페이 (Wang Feifei) | 미쓰에이 (2010-07 ~ 2017-12) | - |
| ⬜ `jia-missa` 지아 / JIA | 멍지아 (Meng Jia) | 미쓰에이 (2010-07 ~ 2016-05) | - |
| ⬜ `min-missa` 민 / MIN | 이민영 (Lee Min-young) | 미쓰에이 (2010-07 ~ 2017-12) | - |
| ⬜ `suji-miss-a` 수지 / SUZY | 배수지 (Bae Su-ji) | 미쓰에이 (2010-07 ~ 2017-12) | - |
| ⬜ `solji-exid` 솔지 / SOLJI | 허솔지 (Heo Sol-ji) | EXID (2012-02 ~ 현재) | - |
| ⬜ `le-exid` LE / LE | 안효진 (Ahn Hyo-jin) | EXID (2012-02 ~ 현재) | - |
| ⬜ `hani-exid` 하니 / HANI | 안희연 (Ahn Hee-yeon) | EXID (2012-02 ~ 현재) | - |
| ⬜ `hyerin-exid` 혜린 / HYERIN | 서혜린 (Seo Hye-lin) | EXID (2012-02 ~ 현재) | - |
| ⬜ `jeonghwa-exid` 정화 / JUNGHWA | 박정화 (Park Jung-hwa) | EXID (2012-02 ~ 현재) | - |
| ⬜ `park-gyuri` 박규리 / GYURI | 박규리 (Park Gyu-ri) | 카라 (2007-03 ~ 현재) | - |
| ⬜ `hanseungyeon-kara` 한승연 / SEUNGYEON | 한승연 (Han Seung-yeon) | 카라 (2007-03 ~ 현재) | - |
| ⬜ `nikol-kara` 니콜 / NICOLE | 정니콜 (Nicole Jung) | 카라 (2007-03 ~ 현재) | - |
| ⬜ `guhara-kara` 구하라 / HARA | 구하라 (Goo Ha-ra) | 카라 (2008-07 ~ 2016-01) | - |
| ⬜ `gangjiyeong-kara` 강지영 / JIYOUNG | 강지영 (Kang Ji-young) | 카라 (2008-07 ~ 현재) | - |
| ⬜ `jinyeong-b1a4` 진영 / JINYOUNG | 정진영 (Jung Jin-young) | B1A4 (2011-04 ~ 2018-06) | - |
| ⬜ `sinu-b1a4` 신우 / CNU | 신동우 (Shin Dong-woo) | B1A4 (2011-04 ~ 2018-06) | - |
| ⬜ `sandeul-b1a4` 산들 / SANDEUL | 이정환 (Lee Jung-hwan) | B1A4 (2011-04 ~ 현재) | - |
| ⬜ `baro-b1a4` 바로 / BARO | 차선우 (Cha Sun-woo) | B1A4 (2011-04 ~ 2018-06) | - |
| ⬜ `gongchan-b1a4` 공찬 / GONGCHAN | 공찬식 (Gong Chan-sik) | B1A4 (2011-04 ~ 현재) | - |
| ⬜ `jr-nuest` JR / JR | 김종현 (Kim Jong-hyun) | 뉴이스트 (2012-03 ~ 2022-03) | - |
| ⬜ `aron-nuest` 아론 / ARON | 곽영민 (Kwak Young-min) | 뉴이스트 (2012-03 ~ 2022-03) | - |
| ⬜ `baekho-nuest` 백호 / BAEKHO | 강동호 (Kang Dong-ho) | 뉴이스트 (2012-03 ~ 2022-03) | - |
| ⬜ `minhyeon-nuest` 민현 / MINHYUN | 황민현 (Hwang Min-hyun) | 뉴이스트 (2012-03 ~ 2022-03) | - |
| ⬜ `ren-nuest` 렌 / REN | 최민기 (Choi Min-ki) | 뉴이스트 (2012-03 ~ 2022-03) | - |
| ⬜ `seungyeon-clc` 승연 / SEUNGYEON | 오승연 (Oh Seung-yeon) | CLC (2015-03 ~ 현재) | - |
| ⬜ `elki-clc` 엘키 / ELKIE | 장정흔 (Elkie Chong) | CLC (2016-05 ~ 2021-02) | - |
| ⬜ `yeeun-clc` 예은 / YEEUN | 장예은 (Jang Ye-eun) | CLC (2015-03 ~ 현재) | - |
| ⬜ `eunbin-clc` 은빈 / EUNBIN | 권은빈 (Kwon Eun-bin) | CLC (2016-05 ~ 현재) | - |
| ⬜ `yujin-clc` 유진 / YUJIN | 최유진 (Choi Yu-jin) | CLC (2015-03 ~ 현재) | - |
| ⬜ `seunghee-clc` 승희 / SEUNGHEE | 장승희 (Jang Seung-hee) | CLC (2015-03 ~ 현재) | - |
| ⬜ `son-clc` 손 / SORN | 촌나손 수깜온 (Chonnasorn Sajakul) | CLC (2015-03 ~ 현재) | - |
| ⬜ `iteuk-super-junior` 이특 / LEETEUK | 박정수 (Park Jung-su) | SUPER JUNIOR (2005-11 ~ 현재) | - |
| ⬜ `huicheol-super-junior` 희철 / HEECHUL | 김희철 (Kim Hee-chul) | SUPER JUNIOR (2005-11 ~ 현재) | - |
| ⬜ `yeseong-super-junior` 예성 / YESUNG | 김종운 (Kim Jong-woon) | SUPER JUNIOR (2005-11 ~ 현재) | - |
| ⬜ `sindong-super-junior` 신동 / SHINDONG | 신동희 (Shin Dong-hee) | SUPER JUNIOR (2005-11 ~ 현재) | - |
| ⬜ `eunhyeok-super-junior` 은혁 / EUNHYUK | 이혁재 (Lee Hyuk-jae) | SUPER JUNIOR (2005-11 ~ 현재) | - |
| ⬜ `donghae-super-junior` 동해 / DONGHAE | 이동해 (Lee Dong-hae) | SUPER JUNIOR (2005-11 ~ 현재) | - |
| ⬜ `siwon-super-junior` 시원 / SIWON | 최시원 (Choi Si-won) | SUPER JUNIOR (2005-11 ~ 현재) | - |
| ⬜ `ryeouk-super-junior` 려욱 / RYEOWOOK | 김려욱 (Kim Ryeo-wook) | SUPER JUNIOR (2005-11 ~ 현재) | - |
| ⬜ `gyuhyeon-super-junior` 규현 / KYUHYUN | 조규현 (Cho Kyu-hyun) | SUPER JUNIOR (2006-05 ~ 현재) | - |
| ⬜ `mj-astro` MJ / MJ | 김명준 (Kim Myung-jun) | ASTRO (2016-02 ~ 현재) | - |
| ⬜ `jinjin-astro` 진진 / JINJIN | 박진우 (Park Jin-woo) | ASTRO (2016-02 ~ 현재) | - |
| ⬜ `chaeunu-astro` 차은우 / CHA EUNWOO | 이동민 (Lee Dong-min) | ASTRO (2016-02 ~ 현재) | - |
| ⬜ `raki-astro` 라키 / ROCKY | 박민혁 (Park Min-hyuk) | ASTRO (2016-02 ~ 2023-02) | - |
| ⬜ `kun` 쿤 / KUN | 첸쿤 (Qian Kun) | NCT (2018-01 ~ 현재) | - |
| ⬜ `xiaojun` 샤오쥔 / XIAOJUN | 샤오더쥔 (Xiao Dejun) | NCT (2019-01 ~ 현재) | - |
| ⬜ `hendery` 헨드리 / HENDERY | 황관헝 (Wong Kunhang) | NCT (2019-01 ~ 현재) | - |
| ⬜ `yangyang` 양양 / YANGYANG | 류양양 (Liu Yangyang) | NCT (2019-01 ~ 현재) | - |
| ⬜ `lucas` 루카스 / LUCAS | 황욱희 (Wong Yukhei) | NCT (2018-01 ~ 2023-05)<br>SuperM (2019-08 ~ 2023-05) | - |
| ⬜ `soojin-weeekly` 수진 / SOOJIN | 이수진 (Lee Soo-jin) | Weeekly (2020-06 ~ 현재) | - |
| ⬜ `jiyoon-weeekly` 지윤 / JIYOON | 신지윤 (Shin Ji-yoon) | Weeekly (2020-06 ~ 현재) | - |
| ⬜ `meondei-weeekly` 먼데이 / MONDAY | 김지민 (Kim Ji-min) | Weeekly (2020-06 ~ 현재) | - |
| ⬜ `soeun-weeekly` 소은 / SOEUN | 박소은 (Park So-eun) | Weeekly (2020-06 ~ 현재) | - |
| ⬜ `jaehee-weeekly` 재희 / JAEHEE | 이재희 (Lee Jae-hee) | Weeekly (2020-06 ~ 현재) | - |
| ⬜ `jihan-weeekly` 지한 / JIHAN | 한지효 (Han Ji-hyo) | Weeekly (2020-06 ~ 현재) | - |
| ⬜ `joa-weeekly` 조아 / ZOA | 조혜원 (Cho Hye-won) | Weeekly (2020-06 ~ 현재) | - |
| ⬜ `bada-lee-dancer` 바다 / BADA LEE | **비어 있음** | 디렉터스 워 (? ~ 현재) | `bada-lee` |
| ⬜ `suyeon-weki` 수연 / SUYEON | 지수연 (Ji Su-yeon) | 위키미키 (2017-08 ~ 현재) | - |
| ⬜ `elly-weki` 엘리 / ELLY | **비어 있음** | 위키미키 (2017-08 ~ 현재) | - |
| ⬜ `choi-yoojung` 유정 / YOOJUNG | 최유정 (Choi Yoo-jung) | 위키미키 (2017-08 ~ 현재) | - |
| ⬜ `kim-doyeon` 도연 / DOYEON | 김도연 (Kim Do-yeon) | 위키미키 (2017-08 ~ 현재)<br>소녀온탑 (? ~ 현재) | - |
| ⬜ `sei-weki` 세이 / SEI | **비어 있음** | 위키미키 (2017-08 ~ 현재) | - |
| ⬜ `lucy-weki` 루시 / LUCY | **비어 있음** | 위키미키 (2017-08 ~ 현재) | - |
| ⬜ `rina-weki` 리나 / RINA | **비어 있음** | 위키미키 (2017-08 ~ 현재) | - |
| ⬜ `lua-weki` 루아 / LUA | **비어 있음** | 위키미키 (2017-08 ~ 현재) | - |
| ⬜ `han-chowon` 초원 / CHOWON | 한초원 (Han Cho-won) | LIGHTSUM (2021-06 ~ 현재)<br>PRODUCE 48 (2018-06 ~ 2018-08) | - |
| ⬜ `kim-geonwoo` 건우 / GEONWOO | 김건우 (Kim Geon-woo) | ALPHA DRIVE ONE (? ~ 현재)<br>Love Is (? ~ 현재) | - |
| ⬜ `lee-rio` 리오 / RIO | 이리오 (Lee Ri-o) | ALPHA DRIVE ONE (? ~ 현재)<br>Love Is (? ~ 현재) | - |
| ⬜ `lee-sangwon` 상원 / SANGWON | 이상원 (Lee Sang-won) | ALPHA DRIVE ONE (? ~ 현재)<br>Love Is (? ~ 현재) | - |
| ⬜ `zhou-anxin` 안신 / ANXIN | 조우안신 (Zhou Anxin) | ALPHA DRIVE ONE (? ~ 현재)<br>Love Is (? ~ 현재) | - |
| ⬜ `kim-nakyoung-triples` 김나경 / NAKYOUNG | 김나경 (Kim Na-kyoung) | tripleS (? ~ 현재)<br>Acid Angel from Asia (? ~ 현재) | - |
| ⬜ `lee-youngji` 이영지 / LEE YOUNGJI | 이영지 (Lee Young-ji) | - | `lee-youngji` |
| ⬜ `selena-gomez` Selena Gomez / SELENA GOMEZ | null (Selena Marie Gomez) | - | `selena-gomez` |
| ⬜ `sanghyeon-alpha-drive-one` 상현 /  | **비어 있음** | ALPHA DRIVE ONE (? ~ 현재) | - |
| ⬜ `ssinrong-alpha-drive-one` 씬롱 /  | **비어 있음** | ALPHA DRIVE ONE (? ~ 현재) | - |
| ⬜ `areuno-alpha-drive-one` 아르노 /  | **비어 있음** | ALPHA DRIVE ONE (? ~ 현재) | - |
| ⬜ `junseo-alpha-drive-one` 준서 /  | **비어 있음** | ALPHA DRIVE ONE (? ~ 현재) | - |
| ⬜ `sanga-lightsum` 상아 /  | **비어 있음** | LIGHTSUM (2021-06 ~ 현재) | - |
| ⬜ `nayeong-lightsum` 나영 /  | **비어 있음** | LIGHTSUM (2021-06 ~ 현재) | - |
| ⬜ `hina-lightsum` 히나 /  | **비어 있음** | LIGHTSUM (2021-06 ~ 현재) | - |
| ⬜ `juhyeon-lightsum` 주현 /  | **비어 있음** | LIGHTSUM (2021-06 ~ 현재) | - |
| ⬜ `yujeong-lightsum` 유정 /  | **비어 있음** | LIGHTSUM (2021-06 ~ 현재) | - |
| ⬜ `mei-say-my-name` 메이 /  | **비어 있음** | Say My Name (? ~ 현재) | - |
| ⬜ `kani-say-my-name` 카니 /  | **비어 있음** | Say My Name (? ~ 현재) | - |
| ⬜ `soha-say-my-name` 소하 /  | **비어 있음** | Say My Name (? ~ 현재) | - |
| ⬜ `dohui-say-my-name` 도희 /  | **비어 있음** | Say My Name (? ~ 현재) | - |
| ⬜ `junhwi-say-my-name` 준휘 /  | **비어 있음** | Say My Name (? ~ 현재) | - |
| ⬜ `seungju-say-my-name` 승주 /  | **비어 있음** | Say My Name (? ~ 현재) | - |
| ⬜ `murasesae-produce-48` 무라세사에 /  | **비어 있음** | PRODUCE 48 (2018-06 ~ 현재) | - |
| ⬜ `isian-produce-48` 이시안 /  | **비어 있음** | PRODUCE 48 (2018-06 ~ 현재) | - |
| ⬜ `gongyubin-triples` 공유빈 /  | **비어 있음** | tripleS (? ~ 현재)<br>Acid Angel from Asia (? ~ 현재) | - |
| ⬜ `gimyuyeon-triples` 김유연 /  | **비어 있음** | tripleS (? ~ 현재)<br>Acid Angel from Asia (? ~ 현재) | - |
| ⬜ `baksohyeon-triples` 박소현 /  | **비어 있음** | tripleS (? ~ 현재) | - |
| ⬜ `kaede-triples` 카에데 /  | **비어 있음** | tripleS (? ~ 현재) | - |
| ⬜ `jeonghayeon-triples` 정하연 /  | **비어 있음** | tripleS (? ~ 현재) | - |
| ⬜ `jeonghyerin-triples` 정혜린 /  | **비어 있음** | tripleS (? ~ 현재)<br>Acid Angel from Asia (? ~ 현재) | - |
| ⬜ `gimchaeyeon-triples` 김채연 /  | **비어 있음** | tripleS (? ~ 현재) | - |
| ⬜ `nien-triples` 니엔 /  | **비어 있음** | tripleS (? ~ 현재) | - |
| ⬜ `seoa-triples` 서아 /  | **비어 있음** | tripleS (? ~ 현재) | - |
| ⬜ `baksion-triples` 박시온 /  | **비어 있음** | tripleS (? ~ 현재) | - |
| ⬜ `seolrin-triples` 설린 /  | **비어 있음** | tripleS (? ~ 현재) | - |
| ⬜ `mayu-triples` 마유 /  | **비어 있음** | tripleS (? ~ 현재) | - |
| ⬜ `rada-a2o-lite` 라다 /  | **비어 있음** | A2O LITE (? ~ 현재) | - |
| ⬜ `mereusi-a2o-lite` 메르시 /  | **비어 있음** | A2O LITE (? ~ 현재) | - |
| ⬜ `bora-a2o-lite` 보라 /  | **비어 있음** | A2O LITE (? ~ 현재) | - |
| ⬜ `siri-a2o-lite` 시리 /  | **비어 있음** | A2O LITE (? ~ 현재) | - |
| ⬜ `ayun-a2o-lite` 아윤 /  | **비어 있음** | A2O LITE (? ~ 현재) | - |
| ⬜ `aijjing-a2o-lite` 아이찡 /  | **비어 있음** | A2O LITE (? ~ 현재) | - |
| ⬜ `yeong-a2o-lite` 영 /  | **비어 있음** | A2O LITE (? ~ 현재) | - |
| ⬜ `oa-a2o-lite` 오아 /  | **비어 있음** | A2O LITE (? ~ 현재) | - |
| ⬜ `himeki-a2o-lite` 히메키 /  | **비어 있음** | A2O LITE (? ~ 현재) | - |
| ⬜ `gukchorok-ourbirthday` 국초록 /  | **비어 있음** | OURBIRTHDAY (? ~ 현재) | - |
| ⬜ `beibi-ourbirthday` 베이비 /  | **비어 있음** | OURBIRTHDAY (? ~ 현재) | - |
| ⬜ `sinhyewon-ourbirthday` 신혜원 /  | **비어 있음** | OURBIRTHDAY (? ~ 현재) | - |
| ⬜ `achiraya-ourbirthday` 아치라야 /  | **비어 있음** | OURBIRTHDAY (? ~ 현재) | - |
| ⬜ `yu-ourbirthday` 유 /  | **비어 있음** | OURBIRTHDAY (? ~ 현재) | - |
| ⬜ `johyejin-ourbirthday` 조혜진 /  | **비어 있음** | OURBIRTHDAY (? ~ 현재) | - |
| ⬜ `kirara-ourbirthday` 키라라 /  | **비어 있음** | OURBIRTHDAY (? ~ 현재) | - |
| ⬜ `oyul-lngshot` 오율 /  | **비어 있음** | LNGSHOT (? ~ 현재) | - |
| ⬜ `ryul-lngshot` 률 /  | **비어 있음** | LNGSHOT (? ~ 현재) | - |
| ⬜ `ujin-lngshot` 우진 /  | **비어 있음** | LNGSHOT (? ~ 현재) | - |
| ⬜ `rui-lngshot` 루이 /  | **비어 있음** | LNGSHOT (? ~ 현재) | - |
| ⬜ `jurin-xg` 주린 /  | **비어 있음** | XG (2022-03 ~ 현재) | - |
| ⬜ `chisa-xg` 치사 /  | **비어 있음** | XG (2022-03 ~ 현재) | - |
| ⬜ `hinata-xg` 히나타 /  | **비어 있음** | XG (2022-03 ~ 현재) | - |
| ⬜ `habi-xg` 하비 /  | **비어 있음** | XG (2022-03 ~ 현재) | - |
| ⬜ `jyuria-xg` 쥬리아 /  | **비어 있음** | XG (2022-03 ~ 현재) | - |
| ⬜ `maya-xg` 마야 /  | **비어 있음** | XG (2022-03 ~ 현재) | - |
| ⬜ `kokona-xg` 코코나 /  | **비어 있음** | XG (2022-03 ~ 현재) | - |
| ⬜ `reksi-girlset` 렉시 /  | **비어 있음** | GIRLSET (? ~ 현재) | - |
| ⬜ `kamilra-girlset` 카밀라 /  | **비어 있음** | GIRLSET (? ~ 현재) | - |
| ⬜ `kendal-girlset` 켄달 /  | **비어 있음** | GIRLSET (? ~ 현재) | - |
| ⬜ `sabana-girlset` 사바나 /  | **비어 있음** | GIRLSET (? ~ 현재) | - |
| ⬜ `bakyeeun-unchild` 박예은 /  | **비어 있음** | UNCHILD (? ~ 현재) | - |
| ⬜ `hiki-unchild` 히키 /  | **비어 있음** | UNCHILD (? ~ 현재) | - |
| ⬜ `tina-unchild` 티나 /  | **비어 있음** | UNCHILD (? ~ 현재) | - |
| ⬜ `ako-unchild` 아코 /  | **비어 있음** | UNCHILD (? ~ 현재) | - |
| ⬜ `ibon-unchild` 이본 /  | **비어 있음** | UNCHILD (? ~ 현재) | - |
| ⬜ `nahaeun-unchild` 나하은 /  | **비어 있음** | UNCHILD (? ~ 현재) | - |
| ⬜ `hurusawa-risa-cutie-street` 후루사와 리사 /  | **비어 있음** | CUTIE STREET (? ~ 현재) | - |
| ⬜ `sano-aika-cutie-street` 사노 아이카 /  | **비어 있음** | CUTIE STREET (? ~ 현재) | - |
| ⬜ `itakura-kana-cutie-street` 이타쿠라 카나 /  | **비어 있음** | CUTIE STREET (? ~ 현재) | - |
| ⬜ `maseuda-ayano-cutie-street` 마스다 아야노 /  | **비어 있음** | CUTIE STREET (? ~ 현재) | - |
| ⬜ `kawamoto-emiru-cutie-street` 카와모토 에미루 /  | **비어 있음** | CUTIE STREET (? ~ 현재) | - |
| ⬜ `umeda-miyu-cutie-street` 우메다 미유 /  | **비어 있음** | CUTIE STREET (? ~ 현재) | - |
| ⬜ `manabe-nagisa-cutie-street` 마나베 나기사 /  | **비어 있음** | CUTIE STREET (? ~ 현재) | - |
| ⬜ `sakuraba-haruka-cutie-street` 사쿠라바 하루카 /  | **비어 있음** | CUTIE STREET (? ~ 현재) | - |
| ⬜ `emma-badvillain` 엠마 /  | **비어 있음** | BADVILLAIN (2024-06 ~ 현재) | - |
| ⬜ `keulroi-yeong-badvillain` 클로이 영 /  | **비어 있음** | BADVILLAIN (2024-06 ~ 현재) | - |
| ⬜ `hyui-badvillain` 휴이 /  | **비어 있음** | BADVILLAIN (2024-06 ~ 현재) | - |
| ⬜ `ina-badvillain` 이나 /  | **비어 있음** | BADVILLAIN (2024-06 ~ 현재) | - |
| ⬜ `yunseo-badvillain` 윤서 /  | **비어 있음** | BADVILLAIN (2024-06 ~ 현재) | - |
| ⬜ `bin-badvillain` 빈 /  | **비어 있음** | BADVILLAIN (2024-06 ~ 현재) | - |
| ⬜ `kelri-badvillain` 켈리 /  | **비어 있음** | BADVILLAIN (2024-06 ~ 현재) | - |
| ⬜ `umuti-xlov` 우무티 /  | **비어 있음** | XLOV (? ~ 현재) | - |
| ⬜ `rui-xlov` 루이 /  | **비어 있음** | XLOV (? ~ 현재) | - |
| ⬜ `hyeon-xlov` 현 /  | **비어 있음** | XLOV (? ~ 현재) | - |
| ⬜ `haru-xlov` 하루 /  | **비어 있음** | XLOV (? ~ 현재) | - |
| ⬜ `rumi-huntrix` 루미 /  | **비어 있음** | HUNTR/X (? ~ 현재) | - |
| ⬜ `mira-huntrix` 미라 /  | **비어 있음** | HUNTR/X (? ~ 현재) | - |
| ⬜ `joi-huntrix` 조이 /  | **비어 있음** | HUNTR/X (? ~ 현재) | - |
| ⬜ `romaenseu-saja-boys` 로맨스 /  | **비어 있음** | Saja Boys (? ~ 현재) | - |
| ⬜ `beibi-saja-boys` 베이비 /  | **비어 있음** | Saja Boys (? ~ 현재) | - |
| ⬜ `jinu-saja-boys` 진우 /  | **비어 있음** | Saja Boys (? ~ 현재) | - |
| ⬜ `aebi-saja-boys` 애비 /  | **비어 있음** | Saja Boys (? ~ 현재) | - |
| ⬜ `miseuteori-saja-boys` 미스터리 /  | **비어 있음** | Saja Boys (? ~ 현재) | - |
| ⬜ `gyehun-kickflip` 계훈 /  | **비어 있음** | KickFlip (2025-01 ~ 현재) | - |
| ⬜ `amaru-kickflip` 아마루 /  | **비어 있음** | KickFlip (2025-01 ~ 현재) | - |
| ⬜ `donghwa-kickflip` 동화 /  | **비어 있음** | KickFlip (2025-01 ~ 현재) | - |
| ⬜ `juwang-kickflip` 주왕 /  | **비어 있음** | KickFlip (2025-01 ~ 현재) | - |
| ⬜ `minje-kickflip` 민제 /  | **비어 있음** | KickFlip (2025-01 ~ 현재) | - |
| ⬜ `keiju-kickflip` 케이주 /  | **비어 있음** | KickFlip (2025-01 ~ 현재) | - |
| ⬜ `donghyeon-kickflip` 동현 /  | **비어 있음** | KickFlip (2025-01 ~ 현재) | - |
| ⬜ `gyeongri-nine-muses` 경리 /  | **비어 있음** | 나인뮤지스 (2010-08 ~ 현재) | - |
| ⬜ `iyuaerin-nine-muses` 이유애린 /  | **비어 있음** | 나인뮤지스 (2010-08 ~ 현재) | - |
| ⬜ `geumcho-nine-muses` 금초 /  | **비어 있음** | 나인뮤지스 (2010-08 ~ 현재) | - |
| ⬜ `munhyeona-nine-muses` 문현아 /  | **비어 있음** | 나인뮤지스 (2010-08 ~ 현재) | - |
| ⬜ `sonseonga-nine-muses` 손성아 /  | **비어 있음** | 나인뮤지스 (2010-08 ~ 현재) | - |
| ⬜ `pyohyemi-nine-muses` 표혜미 /  | **비어 있음** | 나인뮤지스 (2010-08 ~ 현재) | - |
| ⬜ `bakminha-nine-muses` 박민하 /  | **비어 있음** | 나인뮤지스 (2010-08 ~ 현재) | - |
| ⬜ `jogabin-nine-muses` 조가빈 /  | **비어 있음** | 나인뮤지스 (2010-08 ~ 현재) | - |
| ⬜ `ihyeon-baby-dont-cry` 이현 /  | **비어 있음** | Baby CONT Cry (? ~ 현재) | - |
| ⬜ `kumi-baby-dont-cry` 쿠미 /  | **비어 있음** | Baby CONT Cry (? ~ 현재) | - |
| ⬜ `mia-baby-dont-cry` 미아 /  | **비어 있음** | Baby CONT Cry (? ~ 현재) | - |
| ⬜ `beni-baby-dont-cry` 베니 /  | **비어 있음** | Baby CONT Cry (? ~ 현재) | - |
| ⬜ `giho-p1harmony` 기호 /  | **비어 있음** | P1Harmony (2020-10 ~ 현재) | - |
| ⬜ `teo-p1harmony` 테오 /  | **비어 있음** | P1Harmony (2020-10 ~ 현재) | - |
| ⬜ `jiung-p1harmony` 지웅 /  | **비어 있음** | P1Harmony (2020-10 ~ 현재) | - |
| ⬜ `intak-p1harmony` 인탁 /  | **비어 있음** | P1Harmony (2020-10 ~ 현재) | - |
| ⬜ `soul-p1harmony` 소울 /  | **비어 있음** | P1Harmony (2020-10 ~ 현재) | - |
| ⬜ `jongseop-p1harmony` 종섭 /  | **비어 있음** | P1Harmony (2020-10 ~ 현재) | - |
| ⬜ `wonhwayeon-ifeye` 원화연 /  | **비어 있음** | ifeye (? ~ 현재) | - |
| ⬜ `taerin-ifeye` 태린 /  | **비어 있음** | ifeye (? ~ 현재) | - |
| ⬜ `rahui-ifeye` 라희 /  | **비어 있음** | ifeye (? ~ 현재) | - |
| ⬜ `kasia-ifeye` 카시아 /  | **비어 있음** | ifeye (? ~ 현재) | - |
| ⬜ `miyu-ifeye` 미유 /  | **비어 있음** | ifeye (? ~ 현재) | - |
| ⬜ `sasya-ifeye` 사샤 /  | **비어 있음** | ifeye (? ~ 현재) | - |
| ⬜ `hyerin-hitgs` 혜린 /  | **비어 있음** | 힛지스 (? ~ 현재) | - |
| ⬜ `seohui-hitgs` 서희 /  | **비어 있음** | 힛지스 (? ~ 현재) | - |
| ⬜ `bibi-hitgs` 비비 /  | **비어 있음** | 힛지스 (? ~ 현재) | - |
| ⬜ `seojin-hitgs` 서진 /  | **비어 있음** | 힛지스 (? ~ 현재) | - |
| ⬜ `iyu-hitgs` 이유 /  | **비어 있음** | 힛지스 (? ~ 현재) | - |
| ⬜ `uyeon-wooah` 우연 /  | **비어 있음** | 우아 (2020-05 ~ 현재) | - |
| ⬜ `sora-wooah` 소라 /  | **비어 있음** | 우아 (2020-05 ~ 현재) | - |
| ⬜ `nana-wooah` 나나 /  | **비어 있음** | 우아 (2020-05 ~ 현재) | - |
| ⬜ `minseo-wooah` 민서 /  | **비어 있음** | 우아 (2020-05 ~ 현재) | - |
| ⬜ `rusi-wooah` 루시 /  | **비어 있음** | 우아 (2020-05 ~ 현재) | - |
| ⬜ `jeongseonhye-young-posse` 정선혜 /  | **비어 있음** | YOUNG POSSE (2023-10 ~ 현재) | - |
| ⬜ `wiyeonjeong-young-posse` 위연정 /  | **비어 있음** | YOUNG POSSE (2023-10 ~ 현재) | - |
| ⬜ `jiana-young-posse` 지아나 /  | **비어 있음** | YOUNG POSSE (2023-10 ~ 현재) | - |
| ⬜ `doeun-young-posse` 도은 /  | **비어 있음** | YOUNG POSSE (2023-10 ~ 현재) | - |
| ⬜ `hanjieun-young-posse` 한지은 /  | **비어 있음** | YOUNG POSSE (2023-10 ~ 현재) | - |
| ⬜ `taira-mave` 타이라 /  | **비어 있음** | MAVE: (2023-01 ~ 현재) | - |
| ⬜ `mati-mave` 마티 /  | **비어 있음** | MAVE: (2023-01 ~ 현재) | - |
| ⬜ `jena-mave` 제나 /  | **비어 있음** | MAVE: (2023-01 ~ 현재) | - |
| ⬜ `siu-mave` 시우 /  | **비어 있음** | MAVE: (2023-01 ~ 현재) | - |
| ⬜ `nagoeun-purple-kiss` 나고은 /  | **비어 있음** | 퍼플키스 (2021-03 ~ 현재) | - |
| ⬜ `suan-purple-kiss` 수안 /  | **비어 있음** | 퍼플키스 (2021-03 ~ 현재) | - |
| ⬜ `dosi-purple-kiss` 도시 /  | **비어 있음** | 퍼플키스 (2021-03 ~ 현재) | - |
| ⬜ `ire-purple-kiss` 이레 /  | **비어 있음** | 퍼플키스 (2021-03 ~ 현재) | - |
| ⬜ `chaein-purple-kiss` 채인 /  | **비어 있음** | 퍼플키스 (2021-03 ~ 현재) | - |
| ⬜ `bakjieun-purple-kiss` 박지은 /  | **비어 있음** | 퍼플키스 (2021-03 ~ 현재) | - |
| ⬜ `yuki-purple-kiss` 유키 /  | **비어 있음** | 퍼플키스 (2021-03 ~ 현재) | - |
| ⬜ `jiu-vav` 지우 /  | **비어 있음** | VAV (2015-10 ~ 현재) | - |
| ⬜ `eino-vav` 에이노 /  | **비어 있음** | VAV (2015-10 ~ 현재) | - |
| ⬜ `eiseu-vav` 에이스 /  | **비어 있음** | VAV (2015-10 ~ 현재) | - |
| ⬜ `baron-vav` 바론 /  | **비어 있음** | VAV (2015-10 ~ 현재) | - |
| ⬜ `rou-vav` 로우 /  | **비어 있음** | VAV (2015-10 ~ 현재) | - |
| ⬜ `seinteuban-vav` 세인트반 /  | **비어 있음** | VAV (2015-10 ~ 현재) | - |
| ⬜ `jeikop-vav` 제이콥 /  | **비어 있음** | VAV (2015-10 ~ 현재) | - |
| ⬜ `yuji-3ye` 유지 /  | **비어 있음** | 3YE (2019-05 ~ 현재) | - |
| ⬜ `haeun-3ye` 하은 /  | **비어 있음** | 3YE (2019-05 ~ 현재) | - |
| ⬜ `yurim-3ye` 유림 /  | **비어 있음** | 3YE (2019-05 ~ 현재) | - |
| ⬜ `dal-sis` 달 /  | **비어 있음** | S.I.S. (? ~ 현재) | - |
| ⬜ `gaeul-sis` 가을 /  | **비어 있음** | S.I.S. (? ~ 현재) | - |
| ⬜ `jihae-sis` 지해 /  | **비어 있음** | S.I.S. (? ~ 현재) | - |
| ⬜ `minji-sis` 민지 /  | **비어 있음** | S.I.S. (? ~ 현재) | - |
| ⬜ `aen-sis` 앤 /  | **비어 있음** | S.I.S. (? ~ 현재) | - |
| ⬜ `sebin-sis` 세빈 /  | **비어 있음** | S.I.S. (? ~ 현재) | - |
| ⬜ `goun-shasha` 고운 /  | **비어 있음** | SHASHA (? ~ 현재) | - |
| ⬜ `aryeom-shasha` 아렴 /  | **비어 있음** | SHASHA (? ~ 현재) | - |
| ⬜ `hagyeong-shasha` 하경 /  | **비어 있음** | SHASHA (? ~ 현재) | - |
| ⬜ `chyaki-shasha` 챠키 /  | **비어 있음** | SHASHA (? ~ 현재) | - |
| ⬜ `seoyeon-shasha` 서연 /  | **비어 있음** | SHASHA (? ~ 현재) | - |
| ⬜ `wanrin-shasha` 완린 /  | **비어 있음** | SHASHA (? ~ 현재) | - |
| ⬜ `jangjiahao-boys-2-planet-love-is` 장지아하오 /  | **비어 있음** | Love Is (? ~ 현재) | - |
| ⬜ `jeonijeong-boys-2-planet-love-is` 전이정 /  | **비어 있음** | Love Is (? ~ 현재) | - |
| ⬜ `hiroto-boys-planet-en-butter` 히로토 /  | **비어 있음** | En Butter (2023-02 ~ 현재) | - |
| ⬜ `iseunghwan-boys-planet-en-butter` 이승환 /  | **비어 있음** | En Butter (2023-02 ~ 현재) | - |
| ⬜ `geumjunhyeon-boys-planet-en-butter` 금준현 /  | **비어 있음** | En Butter (2023-02 ~ 현재) | - |
| ⬜ `yuseungeon-boys-planet-say-yes` 유승언 /  | **비어 있음** | Say Yes! (2023-02 ~ 현재) | - |
| ⬜ `puyaning-girls-planet-999-medusa` 푸야닝 /  | **비어 있음** | Medusa (? ~ 현재) | - |
| ⬜ `suruichi-girls-planet-999-medusa` 수루이치 /  | **비어 있음** | Medusa (? ~ 현재) | - |
| ⬜ `wonjeo-girls-planet-999-medusa` 원저 /  | **비어 있음** | Medusa (? ~ 현재) | - |
| ⬜ `chaibing-girls-planet-999-medusa` 차이빙 /  | **비어 있음** | Medusa (? ~ 현재) | - |
| ⬜ `gimsohye-girls-on-top` 김소혜 /  | **비어 있음** | 소녀온탑 (2016-04 ~ 현재) | - |
| ⬜ `gimsohui-girls-on-top` 김소희 /  | **비어 있음** | 소녀온탑 (2016-04 ~ 현재) | - |
| ⬜ `hanhyeri-girls-on-top` 한혜리 /  | **비어 있음** | 소녀온탑 (2016-04 ~ 현재) | - |
| ⬜ `gangsira-girls-on-top` 강시라 /  | **비어 있음** | 소녀온탑 (2016-04 ~ 현재) | - |
| ⬜ `yunchaegyeong-girls-on-top` 윤채경 /  | **비어 있음** | 소녀온탑 (2016-04 ~ 현재) | - |
| ⬜ `yubin-pinkfantasy-shy` 유빈 /  | **비어 있음** | 핑크판타지 SHY (? ~ 현재) | - |
| ⬜ `sia-pinkfantasy-shy` 시아 /  | **비어 있음** | 핑크판타지 SHY (? ~ 현재) | - |
| ⬜ `harin-pinkfantasy-shy` 하린 /  | **비어 있음** | 핑크판타지 SHY (? ~ 현재) | - |

## 7. 성별이 비어 있는 아티스트

`swf-directors-war`(6), `street-world-fighter`, `we-dem-boyz`

괄호 안은 태그된 횟수. 성별 비율 통계에서 "미분류"로 집계됩니다.

## 참고: 제목에 이름이 없는 태그가 많은 아티스트 (상위 20)

대부분 해시태그만 있는 쇼츠라 정상입니다. 수가 비정상적으로 많으면 자동 태깅 규칙을 확인해 볼 만합니다.

`aespa` 212 · `hearts2hearts` 127 · `le-sserafim` 124 · `babymonster` 117 · `ive` 111 · `enhypen` 101 · `allday-project` 92 · `kiss-of-life` 86 · `riize` 80 · `boynextdoor` 74 · `illit` 73 · `tws` 72 · `nct-dream` 71 · `cortis` 60 · `kiiikiii` 58 · `stray-kids` 57 · `meovv` 55 · `fromis-9` 54 · `newjeans` 51 · `ateez` 48
