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
 * videos 행: [youtube_id, 제목, 업로드일, 종류(v/s/l), 조회수, 좋아요, 성별코드, 아티스트 index[], 멤버 index[]]
 */
export function buildAnalyticsData(videos, members, groupGender, hasPhoto = () => false) {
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
        photo: m?.photo_filename && hasPhoto(m.photo_filename) ? m.photo_filename : null,
      });
    }
    return memberIdx.get(id);
  };

  const rows = videos.map((v) => {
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
    ];
  });

  return { artists, artistGender, members: memberRows, videos: rows };
}
