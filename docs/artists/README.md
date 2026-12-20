# 아티스트 등록부 (`src/data/artists/artists.json`)

커버한 원곡의 아티스트를 **고유 ID**로 관리하기 위한 파일입니다. 지금까지는 영상의 `covered_group`에 이름 글자(`"소연"`, `"NCT::NCT DREAM"`)만 저장해서
동명이인을 구분하거나, 그룹을 옮긴 아티스트를 사람 단위로 묶을 수 없었습니다.

> **현재 상태: 초안 (사이트에서 아직 쓰지 않음).**
> 다음 단계에서 [변환 리포트](migration-report.md)를 검토한 뒤 영상 태그를 ID로 옮기고, 자동 태깅(`scripts/sync_videos.mjs`)과 통계 페이지가 이 파일을 쓰도록 바꿀 예정입니다.

## 구조

파일에는 두 목록이 있습니다.

| 목록 | 무엇 | 예 |
|---|---|---|
| `acts` | **원곡 주체**: 커버 태그가 가리키는 대상 | `aespa`, `nct-dream`, `karina`(솔로), `boys-planet`(프로그램) |
| `people` | **사람**: 본명·활동명과 그룹 소속 기간 | 카리나 → aespa(2020-11~), GOT the beat(2022-01~) |

커버 영상은 **act**에 연결하고, 사람별 통계는 `people.memberships`를 따라가며 모읍니다.
예: 김채원의 기록 = IZ*ONE 곡 + LE SSERAFIM 곡 (+ 솔로 곡).

### `acts[]`

```json
{
  "id": "nct-dream",
  "name": "NCT DREAM",
  "label": "NCT DREAM",
  "type": "unit",
  "gender": "M",
  "parent": "nct",
  "aliases": ["NCT DREAM", "엔시티 드림"]
}
```

| 필드 | 필수 | 설명 |
|---|:-:|---|
| `id` | ✔ | 고유 ID (영문 소문자·숫자·`-`). **한 번 정하면 바꾸지 않습니다.** 이름이 바뀌어도 ID는 그대로 |
| `name` | ✔ | 현재 이름 |
| `label` | ✔ | 화면 표시용 이름. 동명이인이면 구분을 붙임 (예: `예지 (ITZY)`, `YEZI (FIESTAR)`) |
| `type` | ✔ | `group` 그룹 · `unit` 유닛/하위 팀 · `solo` 솔로 · `project` 프로젝트 그룹 · `program` 서바이벌·방송 프로그램 · `dancer` 댄서 |
| `gender` | | `F` 여자 · `M` 남자 · `X` 혼성. 비어 있으면 통계에서 "미분류" |
| `parent` | | 상위 act ID. 유닛 → 그룹(`nct-dream` → `nct`), 프로그램 경연 팀 → 프로그램 |
| `person` | | 솔로 act일 때 그 사람의 `people` ID |
| `artbeat_member` | | ARTBEAT 멤버의 활동명일 때 그 멤버의 ID (`src/data/members.json`). 예: Soomile → `kim-suhwan` |
| `aliases` | ✔ | 영상 제목·태그에서 이 아티스트로 인식할 표기 (한글/영문/예전 이름). **본명은 넣지 않는 것이 기본** (흔한 이름이라 잘못 인식될 수 있음) |
| `note` | | 검토가 필요한 이유 등 메모 |

### `people[]`

```json
{
  "id": "dawn",
  "name": "던",
  "name_en": "DAWN",
  "real_name": { "ko": "김효종", "en": "Kim Hyo-jong" },
  "former_names": ["이던", "E'Dawn"],
  "gender": "M",
  "memberships": [
    { "act": "pentagon", "from": "2016-10", "to": "2018-11" },
    { "act": "trouble-maker", "from": "2017-10", "to": null }
  ],
  "solo": "dawn",
  "verified": false
}
```

| 필드 | 설명 |
|---|---|
| `id` | 고유 ID. 바꾸지 않음 |
| `name`, `name_en` | 현재 활동명 (화면에는 항상 현재 활동명) |
| `real_name` | 본명 `{ ko, en, native }`. `native`는 원어 표기(일본어·태국어 등) 또는 한자이며 없으면 생략. 모르면 `null` |
| `former_names` | 예전 활동명 (기간은 관리하지 않음). 자동 인식이 필요하면 솔로 act의 `aliases`에도 넣음 |
| `memberships` | 소속 기록. `act`, `from`(`YYYY-MM`), `to`(`YYYY-MM`, 현재 소속이면 `null`). 같은 그룹에 다시 들어간 경우 기록을 여러 개 둠 |
| `aliases` | 사람의 다른 표기 (선택). 영상 데이터에 활동명·본명과 다르게 적힌 이름을 연결할 때 씀. 예: 도경수 → `디오` |
| `solo` | 솔로 활동 act ID (없으면 `null`) |
| `verified` | 본명·소속 기간을 확인했으면 `true` |

## 자주 생기는 경우

| 경우 | 처리 |
|---|---|
| 동명이인 (소연 i-dle / 소연 티아라) | act·사람을 각각 따로 두고 `label`로 구분 |
| 그룹을 옮김 (IZ*ONE → LE SSERAFIM) | `memberships`에 소속을 기간과 함께 여러 개 |
| 여러 그룹 동시 소속 (aespa + GOT the beat) | 기간이 겹치는 `memberships` |
| 그룹 이름 변경 ((여자)아이들 → i-dle) | act 하나. 예전 이름은 `aliases`에 |
| 활동명 변경 (E'Dawn → DAWN) | 사람의 `former_names`, 솔로 act의 `aliases`에 예전 이름 |
| 유닛 (NCT DREAM, 부석순) | `type: unit` + `parent` |

## 새 아티스트를 추가할 때

1. `acts`에 항목 추가 (`id`는 영문 표기 기준, 예: `kiiikiii`).
2. 짧거나 흔한 단어인 이름(`키`, `바다`, `TEN`)은 별칭으로 넣으면 다른 단어 안에서 잘못 인식될 수 있으니 영문 표기 등 확실한 표기를 함께 넣습니다.
3. 그룹 멤버의 솔로 곡이면 `people`에도 사람을 추가하고 솔로 act의 `person`으로 연결합니다.
4. `node scripts/artists/report.mjs`로 리포트를 다시 만들어 이상한 매칭이 없는지 확인합니다.

## 영상별 수동 지정 (`src/data/artists/tag-overrides.json`)

이름만으로는 정할 수 없는 태그(오인식, 동명이인, 시즌 구분 등)를 영상마다 직접 정해 두는 파일입니다.
영상 태그를 ID로 옮길 때 이름으로 찾는 대신 여기 적은 ID를 씁니다. `videos.json`은 바꾸지 않습니다.

```json
{ "youtube_id": "37rYpc9d4S4", "name": "키", "artists": ["txt"], "note": "오인식: 투모로우바이투게더 곡" }
```

| 필드 | 설명 |
|---|---|
| `youtube_id` | 영상 ID |
| `name` | 태그 안의 아티스트 이름. 콜라보 태그(`A × B`)면 그중 하나, 유닛 태그(`A::B`)면 둘 중 하나 |
| `artists` | 옮길 act ID 목록. 빈 목록이면 태그 삭제 |
| `note` | 이유 |

## 변환 리포트

```bash
node scripts/artists/report.mjs   # → docs/artists/migration-report.md
```

기존 태그가 어느 ID로 옮겨질지, 동명이인·오인식 의심·등록부에 없는 이름을 정리해 줍니다. **데이터는 바꾸지 않습니다.**

## 영상의 ID 칸 (`src/data/videos.json`)

영상 태그(이름)를 등록부 ID로 연결한 칸입니다. 기존 이름 칸(`covered_group`, `role_mapping[].covered_member`)은 그대로 두고 옆에 추가합니다.

| 필드 | 설명 |
|---|---|
| `covered_artists` | 영상이 커버한 아티스트의 act ID 목록. `covered_group` 태그를 옮긴 것. 태그가 없는 영상에는 칸이 없음 |
| `role_mapping[].covered_person` | 우리 멤버가 맡은 원곡 멤버의 사람 ID. 단체 파트·솔로 가수 파트, 아직 등록 안 된 멤버는 칸이 없음 |

`covered_member`는 본명(성 포함 또는 성 제외)으로 적는 것이 원칙입니다. 변환 스크립트는 본명·활동명·영문명·예전 활동명을 모두 찾고, 성을 뺀 본명은 그 그룹 안에서 한 명일 때만 연결합니다.

```bash
node scripts/artists/migrate-ids.mjs                          # 확인용 → docs/artists/id-migration-proposal.md
node scripts/artists/migrate-ids.mjs --apply --accept-short   # videos.json 에 ID 칸 추가 (다시 돌려도 같은 결과)
```

연결이 틀린 파트는 `src/data/artists/person-overrides.json`에 `{ youtube_id, member_id, covered_member, person }`로 적으면 그 값을 우선합니다.

## 자동 동기화와 ID 칸 (`scripts/sync_videos.mjs`)

봇이 돌 때마다 모든 영상의 ID 칸(`covered_artists`, `role_mapping[].covered_person`)을 이름 칸과 등록부로 다시 맞춥니다. 이름 칸은 건드리지 않습니다.

- 태그나 파트 이름을 손으로 고치면 다음 동기화 때 ID 칸이 따라 바뀝니다.
- 등록부에 없는 이름·동명이인이면 그 영상의 ID 칸은 비워 두고, 실행 로그에 영상 ID를 남깁니다.
- 변환 규칙은 `scripts/artists/resolve.mjs` 한 곳에 있고, `migrate-ids.mjs`도 같은 규칙을 씁니다.
- 새 영상의 아티스트 태그 자동 추천은 `scripts/lib/tag-matcher.mjs` 규칙을 씁니다. 영문은 단어 경계로 찾고, 한글은 앞뒤에 다른 한글이 붙으면 제외합니다(조사만 붙은 경우는 인정, 한 글자 이름은 조사도 불가).

## 피처링 (`videos.json`의 `featuring`)

피처링한 가수는 `covered_group`에 태그로 넣어서 그 가수의 개인 곡으로도 세고, 같은 이름을 `featuring`에도 적습니다.

```json
"covered_group": ["싸이", "SUGA"],
"featuring": ["SUGA"]
```

- 사이트의 성별 집계는 `featuring`에 적힌 가수를 빼고 메인 아티스트 기준으로 정합니다.
- 그 외 집계(아티스트별 영상 수, 사람별 보기 등)에는 피처링 가수도 포함됩니다.

## 외부 데이터로 보충하기 (`scripts/artists/enrich.mjs`)

Wikidata(SPARQL)와 MusicBrainz(API)에서 그룹 멤버, 합류·탈퇴 시기, 본명을 찾아 `enrich_result.json`에 저장한다. **등록부는 바꾸지 않는다.** 결과는 검토용 엑셀로 만들어 확인한 것만 반영한다.

```
node scripts/artists/enrich.mjs                 # 그룹·유닛·프로젝트 전체
node scripts/artists/enrich.mjs --only ive,nct  # 일부만
node scripts/artists/enrich.mjs --no-mb         # Wikidata만 (빠름)
node scripts/artists/enrich.mjs --refresh       # 캐시 무시하고 다시 받기
```

- 그룹은 Wikidata에서 이름(ko/en/ja/mul)으로 찾고, 후보가 여럿이면 등록부 멤버와 이름이 가장 많이 겹치는 항목을 고른다.
- MusicBrainz는 Wikidata에 적힌 MusicBrainz ID로 바로 조회하고, 없으면 이름으로 검색한다. 초당 1회 제한이 있어 요청마다 1.1초 쉰다.
- 외부 멤버는 등록부 사람과 이름(활동명·영문·본명·이전 활동명·별칭)이 정확히 한 명과 겹칠 때만 짝짓는다.
- 응답은 `.cache/enrich/`에 저장돼서, 중간에 멈춰도 다시 실행하면 이어서 진행된다. 캐시와 결과 파일은 `.gitignore`에 들어 있다.
- 쓰는 데이터는 두 곳 모두 CC0 핵심 데이터(멤버 관계·날짜·이름)뿐이다. MusicBrainz API는 비상업 이용 기준으로 무료이고, 상업 사이트가 되면 데이터 덤프나 상업용 플랜으로 바꿔야 한다.

### 외부 ID (`external`)

그룹(`acts`)과 사람(`people`)에 외부 데이터베이스 ID를 적어 둔다. `enrich.mjs` 결과에서 등록부 멤버와 짝지어진 것만 저장했다.

```json
"external": { "wikidata": "Q109375061", "musicbrainz": "b2f2216a-…" }
```

- 다음 `enrich.mjs` 실행 때 이름 검색 없이 ID로 바로 조회하는 데 쓰고, 아티스트·사람 페이지의 외부 링크에도 쓸 수 있다.
- 잘못 연결된 ID를 발견하면 지우거나 고치면 된다.
