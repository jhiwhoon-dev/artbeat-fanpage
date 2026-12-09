// Analytics 탭용 데이터 가공 (빌드 시 한 번 실행).
// 브라우저에서 기간/정렬을 바꿔가며 다시 계산할 수 있도록, 필요한 값만 담은 작은 배열로 만들어 넘김.

/**
 * 아티스트 등록부(artists.json) 조회 도구.
 *   영상의 covered_artists(act ID)가 있으면 그걸 쓰고, 없으면 covered_group 이름을 등록부 별칭으로 찾아봄.
 */
export function createArtistLookup(registry) {
  const acts = new Map(registry.acts.map((a) => [a.id, a]));
  const byAlias = new Map();
  for (const a of registry.acts) {
    for (const al of new Set([a.name, ...(a.aliases ?? [])])) {
      const k = al.toLowerCase();
      if (!byAlias.has(k)) byAlias.set(k, []);
      if (!byAlias.get(k).includes(a.id)) byAlias.get(k).push(a.id);
    }
  }
  // 이름 → act ID (등록부에서 한 개로 정해질 때만)
  const idOfName = (name) => {
    const ids = byAlias.get(String(name).toLowerCase());
    return ids?.length === 1 ? ids[0] : null;
  };
  // 성별: act에 없으면 상위 act(유닛 → 그룹)에서 찾음. 'F' | 'M' | 'X' | null
  const genderOf = (id) => {
    for (let a = acts.get(id), guard = 0; a && guard < 5; a = acts.get(a.parent), guard++) {
      if (a.gender) return a.gender;
    }
    return null;
  };
  const labelOf = (id) => acts.get(id)?.label ?? acts.get(id)?.name ?? id;
  const typeOf = (id) => acts.get(id)?.type ?? null;
  const people = new Map((registry.people ?? []).map((p) => [p.id, p]));
  // 사람의 "대표 그룹": 지금 활동 중인 그룹 중 가장 먼저 들어간 그룹, 없으면 가장 최근에 나온 그룹
  const primaryGroupOf = (personId) => {
    const ms = (people.get(personId)?.memberships ?? []).filter((m) => acts.get(m.act)?.type === 'group');
    const active = ms.filter((m) => m.to === null).sort((a, b) => String(a.from ?? '').localeCompare(String(b.from ?? '')));
    if (active.length) return active[0].act;
    const ended = [...ms].sort((a, b) => String(b.to ?? '').localeCompare(String(a.to ?? '')));
    return ended[0]?.act ?? null;
  };
  // 화면 트리에서의 상위: 등록부의 상위가 있으면 그것, 멤버 솔로면 그 사람의 대표 그룹
  const displayParentOf = (id) => {
    const a = acts.get(id);
    if (!a) return null;
    if (a.parent) return a.parent;
    if (a.type === 'solo' && a.person) return primaryGroupOf(a.person);
    return null;
  };
  const parentOf = (id) => acts.get(id)?.parent ?? null;
  return { acts, people, idOfName, genderOf, labelOf, parentOf, typeOf, primaryGroupOf, displayParentOf };
}

/** 이름 태그 조각(splitTag 결과) → act ID. 하위 → 상위 이름 순서로 찾음 */
function idOfPiece(piece, lookup) {
  for (const key of piece.lookup) {
    const id = lookup.idOfName(key);
    if (id) return id;
  }
  return null;
}

/**
 * 영상의 커버 아티스트 목록: [{ key, label, gender, id }]
 *   covered_artists가 있으면 ID 기준, 없으면(아직 ID를 정하지 못한 영상) 이름 태그 기준.
 */
export function videoArtists(v, lookup) {
  if (Array.isArray(v.covered_artists)) {
    return v.covered_artists.map((id) => ({ key: `id:${id}`, label: lookup.labelOf(id), gender: lookup.genderOf(id), type: lookup.typeOf(id), id }));
  }
  return (v.covered_group ?? []).flatMap((tag) =>
    splitTag(tag).map((p) => {
      const id = idOfPiece(p, lookup);
      return id
        ? { key: `id:${id}`, label: lookup.labelOf(id), gender: lookup.genderOf(id), type: lookup.typeOf(id), id }
        : { key: `name:${p.label}`, label: p.label, gender: null, type: null, id: null };
    }),
  );
}

// 태그 하나를 실제 아티스트 단위로 쪼갬.
//   'A × B'         → 콜라보: ['A', 'B']
//   '수진·소연 × …'  → '·'도 콜라보로 봄
//   'NCT::NCT DREAM' → 하위 유닛: 표시는 'NCT DREAM', 성별은 하위 → 상위 순서로 찾음
export function splitTag(tag) {
  return tag
    .split(/\s*×\s*/)
    .flatMap((part) => (part.includes('::') ? [part] : part.split(/\s*·\s*/)))
    .filter(Boolean)
    .map((part) => {
      const segs = part.split('::').map((s) => s.trim());
      return { label: segs[segs.length - 1], lookup: [...segs].reverse() };
    });
}

// ───────── 목록·상세 페이지용 태그 경로 ─────────
// 화면의 그룹 필터 트리는 "상위::하위" 문자열을 씀 (예: "NCT::NCT DREAM").
// 등록부의 상위 관계(유닛 → 그룹, 팀 → 프로그램)와 표시 이름으로 이 문자열을 만듦.

/** act ID → "상위::…::자기" 표시 경로. 멤버 솔로는 그 사람의 대표 그룹 아래에 둠 (예: "aespa::KARINA") */
export function actPath(id, lookup) {
  const chain = [];
  for (let cur = id, guard = 0; cur && guard < 6; cur = lookup.displayParentOf(cur), guard++) chain.unshift(lookup.labelOf(cur));
  return chain.join('::');
}

/** 그룹 태그 경로("상위::하위") → 아티스트 ID. 목록 카드의 그룹 태그를 아티스트 페이지로 연결할 때 씀 */
export function artistPathIds(videos, lookup) {
  const out = {};
  for (const v of videos) for (const id of v.covered_artists ?? []) out[actPath(id, lookup)] ??= id;
  return out;
}

/** 영상의 그룹 태그 경로 목록. covered_artists가 없는 영상은 이름 태그를 그대로 씀 */
export function artistTagPaths(v, lookup) {
  if (!Array.isArray(v.covered_artists)) return v.covered_group ?? [];
  return [...new Set(v.covered_artists.map((id) => actPath(id, lookup)))];
}

/** role_mapping 한 줄의 그룹 태그 경로. 정하지 못하면 적힌 이름 그대로 */
export function roleTagPath(v, rm, lookup) {
  const tag = rm.covered_group ?? '';
  const pieces = splitTag(tag);
  if (pieces.length !== 1) return tag;
  let id = idOfPiece(pieces[0], lookup);
  // 직접 지정(tag-overrides)으로 영상의 아티스트가 바뀐 경우: 영상에 아티스트가 하나뿐이면 그걸 따름
  if (Array.isArray(v.covered_artists) && v.covered_artists.length === 1 && !(id && v.covered_artists.includes(id))) id = v.covered_artists[0];
  return id ? actPath(id, lookup) : tag;
}

// ───────── 사람별 보기 ─────────
// "사람::활동" 경로 (예: "안유진::IVE", "안유진::IZ*ONE", "안유진::솔로").
//   - 그룹·유닛 곡: 그 act에 소속 기록이 있는 사람 전원
//   - 솔로 곡: 그 솔로 act의 주인
//   - 파트(role_mapping)에 사람 ID가 있으면 그 사람도 (예: NCT U 곡의 마크 파트 → "마크::NCT U")
// 같은 활동명이 여럿이면 대표 그룹을 붙여 구분 (예: "레이 (IVE)", "레이 (EXO)")
export function createPersonLabels(lookup) {
  const byName = new Map();
  for (const p of lookup.people.values()) byName.set(p.name, (byName.get(p.name) ?? 0) + 1);
  const cache = new Map();
  return (pid) => {
    if (cache.has(pid)) return cache.get(pid);
    const p = lookup.people.get(pid);
    let label = p?.name ?? pid;
    if (p && byName.get(p.name) > 1) {
      const g = lookup.primaryGroupOf(pid) ?? p.memberships[0]?.act;
      label = g ? `${p.name} (${lookup.labelOf(g)})` : `${p.name} (${pid})`;
    }
    cache.set(pid, label);
    return label;
  };
}

export function personTagPaths(v, lookup, personLabel, membersOfAct) {
  if (!Array.isArray(v.covered_artists)) return [];
  const out = new Set();
  for (const id of v.covered_artists) {
    const a = lookup.acts.get(id);
    if (!a) continue;
    if (a.type === 'solo' && a.person) out.add(`${personLabel(a.person)}::솔로`);
    for (const pid of membersOfAct(id)) out.add(`${personLabel(pid)}::${lookup.labelOf(id)}`);
  }
  for (const rm of v.role_mapping ?? []) {
    if (!rm.covered_person) continue;
    const path = roleTagPath(v, rm, lookup).split('::');
    const actLabel = path[path.length - 1];
    const label = personLabel(rm.covered_person);
    if (![...out].some((x) => x.startsWith(`${label}::`))) out.add(`${label}::${actLabel}`);
  }
  return [...out];
}

/** act ID → 그 act에 소속 기록이 있는 사람 ID 목록 (미리 계산) */
export function createMembersOfAct(lookup) {
  const map = new Map();
  for (const p of lookup.people.values()) {
    for (const m of p.memberships ?? []) {
      if (!map.has(m.act)) map.set(m.act, new Set());
      map.get(m.act).add(p.id);
    }
  }
  return (id) => map.get(id) ?? [];
}

/**
 * 영상 하나의 커버 성별: 'F' | 'M' | 'X'(혼성) | 'U'(미분류) | ''(커버 태그 없음)
 * 피처링 가수(featuring 칸)도 빼고 메인 아티스트 기준으로 정함.
 * 프로그램 태그(예: 스트릿 월드 파이터)는 무대의 출처일 뿐이라, 다른 아티스트 태그가 있으면 성별 판단에서 뺌.
 * 프로그램 태그만 있으면 그 프로그램의 성별(없으면 미분류).
 */
export function videoGender(v, lookup) {
  const all = videoArtists(v, lookup);
  if (!all.length) return '';
  // 피처링 가수(영상의 featuring 칸에 적힌 이름)는 성별 판단에서 뺌 — 메인 아티스트 기준
  const featured = new Set((v.featuring ?? []).flatMap((n) => splitTag(n).map((p) => idOfPiece(p, lookup)).filter(Boolean)));
  const main = all.filter((a) => !(a.id && featured.has(a.id)));
  const base = main.length ? main : all;
  const nonProgram = base.filter((a) => a.type !== 'program');
  const list = nonProgram.length ? nonProgram : base;
  const set = new Set(list.map((a) => a.gender ?? 'U'));
  if (set.has('U')) return 'U';
  if (set.has('X') || (set.has('F') && set.has('M'))) return 'X';
  return set.has('F') ? 'F' : 'M';
}

const TYPE_CODE = { video: 'v', short: 's', live: 'l' };

/**
 * @returns {{ artists: string[], artistGender: string[], members: object[], videos: any[][] }}
 * registry: 아티스트 등록부(src/data/artists/artists.json). 아티스트 이름·성별은 여기서 가져옴
 * videos 행: [youtube_id, 제목, 업로드일, 종류(v/s/l), 조회수, 좋아요, 성별코드, 아티스트 index[], 멤버 index[], 곡 id(-1: 커버 아님)]
 */
export function buildAnalyticsData(videos, members, registry, hasPhoto = () => false, songList = []) {
  const lookup = createArtistLookup(registry);
  const artistIdx = new Map();
  const artists = [];
  const artistGender = [];
  const memberIdx = new Map();
  const memberRows = [];
  const memberById = new Map(members.map((m) => [m.id, m]));

  const artistIndex = (a) => {
    if (!artistIdx.has(a.key)) {
      artistIdx.set(a.key, artists.length);
      artists.push(a.label);
      artistGender.push(a.gender ?? 'U');
    }
    return artistIdx.get(a.key);
  };
  const memberIndex = (id) => {
    if (!memberIdx.has(id)) {
      const m = memberById.get(id);
      memberIdx.set(id, memberRows.length);
      memberRows.push({
        id,
        name: m?.name ?? id,
        status: m?.status ?? 'unknown',
        role: m?.role ?? null,
        joined: m?.joined_date ?? null,
        photo: m?.photo_filename && hasPhoto(m.photo_filename) ? m.photo_filename : null,
      });
    }
    return memberIdx.get(id);
  };

  const songIds = assignSongIds(videos, songList, lookup);
  const rows = videos.map((v, i) => {
    const artistIds = [...new Set(videoArtists(v, lookup).map(artistIndex))];
    const memberIds = [...new Set(v.tagged_members ?? [])].map(memberIndex);
    return [
      v.youtube_id,
      v.title,
      v.published_date,
      TYPE_CODE[v.content_type] ?? '',
      v.view_count ?? 0,
      v.like_count ?? 0,
      videoGender(v, lookup),
      artistIds,
      memberIds,
      songIds[i],
    ];
  });

  return { artists, artistGender, members: memberRows, videos: rows };
}

// ───────── 신곡 커버 속도 ─────────
const WORD = 'A-Za-z0-9가-힣ぁ-んァ-ン';
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const addDaysStr = (d, n) => {
  const t = new Date(d + 'T00:00:00Z');
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
};
export const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

// 곡의 아티스트(songs.json의 artist 이름)를 영상이 커버했는지. 유닛 영상은 상위 그룹 곡으로도 인정
function coversSongArtist(v, song, lookup) {
  const sid = lookup.idOfName(song.artist);
  return videoArtists(v, lookup).some((a) =>
    a.id ? sid !== null && (a.id === sid || lookup.parentOf(a.id) === sid) : a.label === song.artist);
}

// 곡명/별칭 → 제목에서 찾을 정규식 (원래 표기 + 띄어쓰기 없는 해시태그 표기, 앞뒤가 다른 글자와 붙어 있으면 불일치)
function songMatcher(song) {
  const names = [song.title, ...(song.aliases ?? [])];
  const variants = [...new Set(names.flatMap((n) => [n, n.replace(/\s+/g, '')]))].map(escRe);
  return new RegExp(`(^|[^${WORD}])(${variants.join('|')})($|[^${WORD}])`, 'i');
}

/**
 * @returns 곡별 [{artist, title, release, covers: [{id, date, type, views}], first, days}]
 *   days: 발매일 → 첫 커버까지 일수 (선공개 챌린지 등으로 음수일 수 있음), 커버 없으면 null
 */
export function buildCoverSpeed(videos, songList, registry) {
  const lookup = createArtistLookup(registry);
  return songList
    .map((song) => {
      const re = songMatcher(song);
      const earliest = addDaysStr(song.release_date, -14);
      const covers = videos
        .filter((v) =>
          v.published_date >= earliest &&
          coversSongArtist(v, song, lookup) &&
          re.test(v.title))
        .map((v) => ({ id: v.youtube_id, date: v.published_date, type: TYPE_CODE[v.content_type] ?? '', views: v.view_count ?? 0 }))
        .sort((a, b) => a.date.localeCompare(b.date) || b.views - a.views);
      const first = covers[0] ?? null;
      return {
        artist: song.artist,
        title: song.title,
        release: song.release_date,
        covers,
        first,
        days: first ? dayDiff(song.release_date, first.date) : null,
      };
    })
    .sort((a, b) => b.release.localeCompare(a.release));
}

// ───────── 곡 단위 묶음 (멤버 케미 히트맵용) ─────────
// 영상 데이터에는 '곡' 정보가 따로 없어서, 같은 곡의 본편·쇼츠·버스킹 등을 하나로 묶기 위해 추정함.
//   1) songs.json에 등록된 곡이면 그 곡으로 묶음 (가장 정확)
//   2) 그 외에는 커버 아티스트 태그가 같은 영상들을 업로드일 순으로 보고, 묶음의 첫 영상으로부터
//      SONG_WINDOW_DAYS일 이내면 같은 곡으로 봄 (아이돌은 보통 한 번에 한 타이틀곡으로 활동하므로)
// 커버 태그가 없는 영상(브이로그·예능 등)은 곡이 아니므로 -1.
export const SONG_WINDOW_DAYS = 60;

export function assignSongIds(videos, songList = [], lookup = null) {
  const ids = new Array(videos.length).fill(-1);
  const matchers = songList.map((song) => ({ song, re: songMatcher(song), earliest: addDaysStr(song.release_date, -14) }));
  const groups = new Map();
  videos.forEach((v, i) => {
    const artistKeys = videoArtists(v, lookup).map((a) => a.key);
    if (!artistKeys.length) return;
    const hit = matchers.find(
      ({ song, re, earliest }) =>
        v.published_date >= earliest &&
        coversSongArtist(v, song, lookup) &&
        re.test(v.title),
    );
    const key = hit ? `song:${hit.song.artist}|${hit.song.title}` : `tags:${[...new Set(artistKeys)].sort().join('|')}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
  });
  let next = 0;
  for (const [key, idx] of groups) {
    idx.sort((a, b) => videos[a].published_date.localeCompare(videos[b].published_date));
    let start = null;
    for (const i of idx) {
      const d = videos[i].published_date;
      if (key.startsWith('song:')) {
        if (start === null) ((start = d), next++);
      } else if (start === null || dayDiff(start, d) > SONG_WINDOW_DAYS) {
        start = d;
        next++;
      }
      ids[i] = next - 1;
    }
  }
  return ids;
}

// ───────── 곡 이름 추정 (멤버 케미 상세의 '함께 커버한 곡' 목록용) ─────────
// 곡 id별로 묶인 영상 제목들에서 곡명을 고름. 우선순위:
//   1) songs.json에 등록된 곡이면 그 곡명
//   2) 제목의 "아티스트 - 곡명" 형식에서 가장 많이 나온 곡명
//   3) 멤버 이름·채널 공통 태그를 뺀 첫 해시태그 (쇼츠는 '#UP #세영' 처럼 곡명을 해시태그로 쓰는 경우가 많음)
//   4) 없으면 null (화면에서는 아티스트명 + 대표 영상 제목으로 표시)
const SONG_RE = /\s-\s+([^|'’"”#\[\]()]+?)\s*(?=\||'|’|"|”|#|\(|\[|$)/;
const TAG_STOP = new Set(['artbeat', '방구석여기서요', '여기서요', '릴레이댄스', 'relaydance', 'shorts', '오디션중', 'megacrew', 'kpop', 'dance', 'dancecover', '커버댄스', '버스킹', '선배vs신입', 'ab']);

export function buildSongNames(rows, members, songList = []) {
  // 멤버 이름(성 뺀 이름·영문 이름·닉네임)은 해시태그 후보에서 제외
  const memberTags = new Set();
  for (const m of members) {
    const add = (x) => x && memberTags.add(String(x).toLowerCase().replace(/\s+/g, ''));
    add(m.name);
    add(m.name?.slice(1));
    add(m.nickname);
    for (const part of String(m.name_en ?? '').split(/\s+/)) add(part);
    add(m.id?.split('-').slice(1).join(''));
  }
  const matchers = songList.map((song) => ({ song, re: songMatcher(song) }));
  const titles = new Map();
  for (const v of rows) {
    if (v[9] < 0) continue;
    if (!titles.has(v[9])) titles.set(v[9], []);
    titles.get(v[9]).push(v[1]);
  }
  const names = [];
  for (const [id, list] of titles) {
    const reg = matchers.find(({ re }) => list.some((t) => re.test(t)));
    if (reg) {
      names[id] = reg.song.title;
      continue;
    }
    const cnt = new Map();
    for (const t of list) {
      const m = t.match(SONG_RE);
      if (m) cnt.set(m[1].trim(), (cnt.get(m[1].trim()) ?? 0) + 1);
    }
    let best = [...cnt].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    if (!best) {
      for (const t of list) {
        const tag = (t.match(/#([^\s#]+)/g) ?? [])
          .map((x) => x.slice(1))
          .find((x) => !TAG_STOP.has(x.toLowerCase()) && !memberTags.has(x.toLowerCase()) && !/^ab_/i.test(x));
        if (tag) {
          best = tag;
          break;
        }
      }
    }
    names[id] = best;
  }
  return Array.from({ length: names.length }, (_, i) => names[i] ?? null);
}

/**
 * 아티스트와 곡명이 같은 곡 id를 하나로 합침 (같은 곡을 몇 달 뒤 다시 커버한 경우 등).
 * rows의 곡 id(인덱스 9)를 새 id로 바꾼 행 배열과, 새 id 기준 곡명 배열을 돌려줌. 곡명을 모르는 곡은 합치지 않음.
 */
export function mergeSongsByName(rows, names) {
  const norm = (x) => String(x).toLowerCase().replace(/[\s.\-_'’"“”!?~·,()]/g, '');
  const artistsOf = new Map();
  for (const v of rows) if (v[9] >= 0 && !artistsOf.has(v[9])) artistsOf.set(v[9], [...v[7]].sort((a, b) => a - b).join(','));
  const keyToNew = new Map();
  const oldToNew = new Map();
  const newNames = [];
  for (const [old, artistKey] of [...artistsOf].sort((a, b) => a[0] - b[0])) {
    const key = names[old] ? `${artistKey}|${norm(names[old])}` : `id|${old}`;
    if (!keyToNew.has(key)) {
      keyToNew.set(key, newNames.length);
      newNames.push(names[old] ?? null);
    }
    oldToNew.set(old, keyToNew.get(key));
  }
  const out = rows.map((v) => (v[9] >= 0 ? [...v.slice(0, 9), oldToNew.get(v[9]), ...v.slice(10)] : v));
  return { rows: out, names: newNames };
}
