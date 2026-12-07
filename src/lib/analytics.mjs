// Analytics 탭용 데이터 가공 (빌드 시 한 번 실행).
// 브라우저에서 기간/정렬을 바꿔가며 다시 계산할 수 있도록, 필요한 값만 담은 작은 배열로 만들어 넘김.

/** group_gender.json → Map(이름 → 'F' | 'M' | 'X') */
export function buildGenderMap(groupGender) {
  const map = new Map();
  for (const n of groupGender.F ?? []) map.set(n, 'F');
  for (const n of groupGender.M ?? []) map.set(n, 'M');
  for (const n of groupGender.mixed ?? []) map.set(n, 'X');
  return map;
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

function genderOfArtist(artist, map) {
  for (const key of artist.lookup) if (map.has(key)) return map.get(key);
  return null;
}

/** 영상 하나의 커버 성별: 'F' | 'M' | 'X'(혼성) | 'U'(미분류) | ''(커버 태그 없음) */
export function videoGender(coveredGroups, map) {
  if (!coveredGroups?.length) return '';
  const set = new Set();
  for (const tag of coveredGroups) {
    for (const a of splitTag(tag)) set.add(genderOfArtist(a, map) ?? 'U');
  }
  if (set.has('U')) return 'U';
  if (set.has('X') || (set.has('F') && set.has('M'))) return 'X';
  return set.has('F') ? 'F' : 'M';
}

const TYPE_CODE = { video: 'v', short: 's', live: 'l' };

/**
 * @returns {{ artists: string[], artistGender: string[], members: object[], videos: any[][] }}
 * videos 행: [youtube_id, 제목, 업로드일, 종류(v/s/l), 조회수, 좋아요, 성별코드, 아티스트 index[], 멤버 index[], 곡 id(-1: 커버 아님)]
 */
export function buildAnalyticsData(videos, members, groupGender, hasPhoto = () => false, songList = []) {
  const map = buildGenderMap(groupGender);
  const artistIdx = new Map();
  const artists = [];
  const artistGender = [];
  const memberIdx = new Map();
  const memberRows = [];
  const memberById = new Map(members.map((m) => [m.id, m]));

  const artistIndex = (a) => {
    if (!artistIdx.has(a.label)) {
      artistIdx.set(a.label, artists.length);
      artists.push(a.label);
      artistGender.push(genderOfArtist(a, map) ?? 'U');
    }
    return artistIdx.get(a.label);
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

  const songIds = assignSongIds(videos, songList);
  const rows = videos.map((v, i) => {
    const artistIds = [...new Set((v.covered_group ?? []).flatMap((t) => splitTag(t).map(artistIndex)))];
    const memberIds = [...new Set(v.tagged_members ?? [])].map(memberIndex);
    return [
      v.youtube_id,
      v.title,
      v.published_date,
      TYPE_CODE[v.content_type] ?? '',
      v.view_count ?? 0,
      v.like_count ?? 0,
      videoGender(v.covered_group, map),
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
export function buildCoverSpeed(videos, songList) {
  return songList
    .map((song) => {
      const re = songMatcher(song);
      const earliest = addDaysStr(song.release_date, -14);
      const covers = videos
        .filter((v) =>
          v.published_date >= earliest &&
          (v.covered_group ?? []).some((tag) => splitTag(tag).some((a) => a.lookup.includes(song.artist))) &&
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

export function assignSongIds(videos, songList = []) {
  const ids = new Array(videos.length).fill(-1);
  const matchers = songList.map((song) => ({ song, re: songMatcher(song), earliest: addDaysStr(song.release_date, -14) }));
  const groups = new Map();
  videos.forEach((v, i) => {
    if (!v.covered_group?.length) return;
    const hit = matchers.find(
      ({ song, re, earliest }) =>
        v.published_date >= earliest &&
        v.covered_group.some((tag) => splitTag(tag).some((a) => a.lookup.includes(song.artist))) &&
        re.test(v.title),
    );
    const key = hit ? `song:${hit.song.artist}|${hit.song.title}` : `tags:${[...v.covered_group].sort().join('|')}`;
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
