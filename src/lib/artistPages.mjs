// 아티스트(그룹·유닛·솔로) 페이지와 사람 페이지용 데이터 (빌드 시 한 번 계산)
//   - 아티스트 페이지: ARTBEAT 커버 통계, 멤버 변천사, ARTBEAT 멤버별 참여
//   - 사람 페이지: 활동(그룹·유닛·솔로)별 커버, 그 사람 파트를 맡은 ARTBEAT 멤버
import { createArtistLookup, createMembersOfAct, createPersonLabels, actPath } from './analytics.mjs';

const TYPE_LABEL = { group: '그룹', unit: '유닛', solo: '솔로', project: '프로젝트', program: '프로그램', dancer: '댄서·크루' };
export const typeLabel = (t) => TYPE_LABEL[t] ?? t ?? '';
export const genderLabel = (g) => ({ F: '여성', M: '남성', X: '혼성' })[g] ?? '';
const ymNow = () => new Date().toISOString().slice(0, 7);

function slimVideo(v) {
  return {
    id: v.youtube_id,
    title: v.title,
    date: v.published_date,
    type: v.content_type ?? 'video',
    views: v.view_count ?? 0,
    thumb: v.thumbnail_url || `https://img.youtube.com/vi/${v.youtube_id}/hqdefault.jpg`,
  };
}

/** 영상 목록 → 요약 통계 */
function summarize(list) {
  const byType = { video: 0, short: 0, live: 0 };
  let views = 0;
  const years = {};
  for (const v of list) {
    byType[v.content_type ?? 'video'] = (byType[v.content_type ?? 'video'] ?? 0) + 1;
    views += v.view_count ?? 0;
    const y = String(v.published_date ?? '').slice(0, 4);
    if (/^\d{4}$/.test(y)) years[y] = (years[y] ?? 0) + 1;
  }
  const sorted = [...list].sort((a, b) => (b.view_count ?? 0) - (a.view_count ?? 0));
  const dates = list.map((v) => v.published_date).filter(Boolean).sort();
  return {
    count: list.length,
    byType,
    views,
    avgViews: list.length ? Math.round(views / list.length) : 0,
    years,
    first: dates[0] ?? null,
    last: dates[dates.length - 1] ?? null,
    top: sorted.slice(0, 8).map(slimVideo),
    recent: [...list].sort((a, b) => String(b.published_date).localeCompare(String(a.published_date))).slice(0, 8).map(slimVideo),
  };
}

export function createArtistData(videos, registry, members) {
  const lookup = createArtistLookup(registry);
  const membersOfAct = createMembersOfAct(lookup);
  const personLabel = createPersonLabels(lookup);
  const memberById = new Map(members.map((m) => [m.id, m]));
  const people = lookup.people;

  // 하위 act (유닛·프로그램 팀 등)
  const children = new Map();
  for (const a of registry.acts) {
    if (!a.parent) continue;
    if (!children.has(a.parent)) children.set(a.parent, []);
    children.get(a.parent).push(a.id);
  }
  const descendants = (id, seen = new Set()) => {
    if (seen.has(id)) return seen;
    seen.add(id);
    for (const c of children.get(id) ?? []) descendants(c, seen);
    return seen;
  };

  // act → 영상
  const byAct = new Map();
  for (const v of videos) {
    for (const id of v.covered_artists ?? []) {
      if (!byAct.has(id)) byAct.set(id, []);
      byAct.get(id).push(v);
    }
  }
  const videosOf = (id, withUnits = true) => {
    const ids = withUnits ? descendants(id) : new Set([id]);
    const seen = new Set();
    const out = [];
    for (const a of ids) for (const v of byAct.get(a) ?? []) if (!seen.has(v.youtube_id)) (seen.add(v.youtube_id), out.push(v));
    return out;
  };

  // 솔로 act ↔ 사람
  const soloOf = new Map();
  for (const a of registry.acts) if (a.type === 'solo' && a.person) soloOf.set(a.person, a.id);

  // 사람 → 그 사람 파트(role_mapping.covered_person)가 있는 영상
  const partsOf = new Map();
  for (const v of videos) {
    for (const rm of v.role_mapping ?? []) {
      if (!rm.covered_person) continue;
      if (!partsOf.has(rm.covered_person)) partsOf.set(rm.covered_person, []);
      partsOf.get(rm.covered_person).push({ v, memberId: rm.member_id });
    }
  }

  const memberInfo = (id) => {
    const m = memberById.get(id);
    return { id, name: m?.nickname || m?.name || id, photo_filename: m?.photo_filename ?? null, status: m?.status ?? null };
  };

  /** ARTBEAT 멤버별 참여 횟수 (tagged_members 기준) */
  function artbeatRanking(list, limit = 12) {
    const cnt = new Map();
    for (const v of list) for (const m of new Set(v.tagged_members ?? [])) cnt.set(m, (cnt.get(m) ?? 0) + 1);
    return [...cnt]
      .filter(([id]) => memberById.has(id))
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id, n]) => ({ ...memberInfo(id), count: n }));
  }

  /** 원곡 멤버별로 그 파트를 맡은 ARTBEAT 멤버 */
  function partTakers(list, personIds) {
    const want = new Set(personIds);
    const map = new Map();
    for (const v of list) {
      for (const rm of v.role_mapping ?? []) {
        if (!rm.covered_person || !want.has(rm.covered_person) || !memberById.has(rm.member_id)) continue;
        if (!map.has(rm.covered_person)) map.set(rm.covered_person, new Map());
        const m = map.get(rm.covered_person);
        m.set(rm.member_id, (m.get(rm.member_id) ?? 0) + 1);
      }
    }
    return [...map]
      .map(([pid, m]) => ({
        person: personRef(pid),
        total: [...m.values()].reduce((a, b) => a + b, 0),
        takers: [...m].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ ...memberInfo(id), count: n })),
      }))
      .sort((a, b) => b.total - a.total);
  }

  const personRef = (pid) => {
    const p = people.get(pid);
    return { id: pid, name: p?.name ?? pid, nameEn: p?.name_en ?? null };
  };
  const actRef = (id) => ({ id, label: lookup.labelOf(id), type: lookup.typeOf(id) });

  /** 멤버 변천사: 이 act에 소속 기록이 있는 사람과 기간 */
  function lineup(id) {
    const rows = [];
    for (const pid of membersOfAct(id)) {
      const p = people.get(pid);
      for (const m of p.memberships.filter((x) => x.act === id)) {
        rows.push({ ...personRef(pid), from: m.from ?? null, to: m.to ?? null });
      }
    }
    rows.sort((a, b) => String(a.from ?? '9999').localeCompare(String(b.from ?? '9999')) || a.name.localeCompare(b.name));
    const starts = rows.map((r) => r.from).filter(Boolean).sort();
    return { rows, start: starts[0] ?? null, end: ymNow() };
  }

  // ── 페이지 목록 ──
  const actPages = [];
  for (const a of registry.acts) {
    const list = videosOf(a.id);
    const hasMembers = [...membersOfAct(a.id)].length > 0;
    if (!list.length && !(children.get(a.id) ?? []).some((c) => videosOf(c).length)) continue;
    actPages.push({ id: a.id, count: list.length, views: list.reduce((s, v) => s + (v.view_count ?? 0), 0), hasMembers });
  }
  const actPageIds = new Set(actPages.map((x) => x.id));

  const personVideos = (pid) => {
    const p = people.get(pid);
    const ids = new Set(p.memberships.map((m) => m.act));
    if (soloOf.has(pid)) ids.add(soloOf.get(pid));
    const seen = new Set();
    for (const id of ids) for (const v of byAct.get(id) ?? []) seen.add(v.youtube_id);
    for (const x of partsOf.get(pid) ?? []) seen.add(x.v.youtube_id);
    return seen.size;
  };
  const personPages = [...people.keys()].filter((pid) => personVideos(pid) > 0);
  const personPageIds = new Set(personPages);

  // ── 아티스트 페이지 ──
  function actPage(id) {
    const a = lookup.acts.get(id);
    const own = videosOf(id, false);
    const all = videosOf(id, true);
    const kids = (children.get(id) ?? []).map((c) => ({ ...actRef(c), count: videosOf(c).length, hasPage: actPageIds.has(c) }))
      .sort((x, y) => y.count - x.count);
    const lu = lineup(id);
    const lineupIds = lu.rows.map((r) => r.id);
    return {
      id,
      label: lookup.labelOf(id),
      filterPath: actPath(id, lookup).split('::'), // Videos/Shorts 그룹별 필터 경로
      name: a.name,
      type: a.type,
      typeLabel: typeLabel(a.type),
      gender: genderLabel(lookup.genderOf(id)),
      aliases: (a.aliases ?? []).filter((x) => x !== a.name && x !== a.label),
      note: a.note ?? null,
      parent: a.parent ? { ...actRef(a.parent), hasPage: actPageIds.has(a.parent) } : null,
      person: a.person && people.has(a.person) ? { ...personRef(a.person), hasPage: personPageIds.has(a.person) } : null,
      children: kids,
      stats: summarize(all),
      ownCount: own.length,
      lineup: { ...lu, rows: lu.rows.map((r) => ({ ...r, hasPage: personPageIds.has(r.id) })) },
      ranking: artbeatRanking(all),
      parts: partTakers(all, lineupIds).map((x) => ({ ...x, person: { ...x.person, hasPage: personPageIds.has(x.person.id) } })),
    };
  }

  // ── 사람 페이지 ──
  function personPage(pid) {
    const p = people.get(pid);
    const activities = [];
    for (const m of p.memberships) {
      const list = byAct.get(m.act) ?? [];
      activities.push({ ...actRef(m.act), from: m.from ?? null, to: m.to ?? null, kind: 'member', hasPage: actPageIds.has(m.act), stats: summarize(list) });
    }
    const soloId = soloOf.get(pid);
    if (soloId) {
      activities.push({ ...actRef(soloId), from: null, to: null, kind: 'solo', hasPage: actPageIds.has(soloId), stats: summarize(byAct.get(soloId) ?? []) });
    }
    activities.sort((x, y) => (x.kind === 'solo') - (y.kind === 'solo') || String(x.from ?? '9999').localeCompare(String(y.from ?? '9999')));
    const parts = partsOf.get(pid) ?? [];
    const partVideos = [...new Map(parts.map((x) => [x.v.youtube_id, x.v])).values()];
    const takers = new Map();
    for (const x of parts) if (memberById.has(x.memberId)) takers.set(x.memberId, (takers.get(x.memberId) ?? 0) + 1);
    const allIds = new Set();
    for (const a of activities) for (const v of byAct.get(a.id) ?? []) allIds.add(v.youtube_id);
    for (const v of partVideos) allIds.add(v.youtube_id);
    const all = videos.filter((v) => allIds.has(v.youtube_id));
    return {
      id: pid,
      name: p.name,
      filterLabel: personLabel(pid), // Videos/Shorts 사람별 필터 이름
      group: lookup.primaryGroupOf(pid) ? actRef(lookup.primaryGroupOf(pid)) : null,
      nameEn: p.name_en ?? null,
      realName: p.real_name ?? null,
      formerNames: p.former_names ?? [],
      aliases: p.aliases ?? [],
      gender: genderLabel(p.gender),
      activities,
      stats: summarize(all),
      partStats: summarize(partVideos),
      takers: [...takers].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([id, n]) => ({ ...memberInfo(id), count: n })),
    };
  }

  // ── 목록 페이지 ──
  function indexData() {
    const acts = actPages
      .map((x) => {
        const a = lookup.acts.get(x.id);
        return { id: x.id, label: lookup.labelOf(x.id), aliases: a.aliases ?? [], type: a.type, typeLabel: typeLabel(a.type), gender: genderLabel(lookup.genderOf(x.id)), count: x.count, views: x.views, parent: a.parent ? lookup.labelOf(a.parent) : null };
      })
      .sort((a, b) => b.count - a.count);
    const persons = personPages
      .map((pid) => {
        const p = people.get(pid);
        const g = lookup.primaryGroupOf(pid);
        return { id: pid, name: p.name, nameEn: p.name_en ?? null, realName: p.real_name?.ko ?? null, aliases: p.aliases ?? [], group: g ? lookup.labelOf(g) : null, count: personVideos(pid) };
      })
      .sort((a, b) => b.count - a.count);
    return { acts, persons };
  }

  return { actPageIds: [...actPageIds], personPageIds: personPages, actPage, personPage, indexData };
}
