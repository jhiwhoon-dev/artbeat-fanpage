// 영상 태그·파트 이름 → 등록부 ID 변환 규칙 (migrate-ids.mjs, sync_videos.mjs가 같이 씀)
//   const R = createResolver({ registry, overrides, personOverrides });
//   R.resolveTag(video, tag)       → [{ ids, status, key }]
//   R.resolveMember(video, role)   → { id?, status }
//   R.videoIds(video)              → { artists: [act ID] | null, persons: Map(role_mapping 순번 → 사람 ID) }
export function createResolver({ registry, overrides = [], personOverrides = [], acceptShort = true }) {
  const acts = new Map(registry.acts.map((a) => [a.id, a]));
  const people = new Map(registry.people.map((p) => [p.id, p]));
  const overrideMap = new Map(overrides.map((o) => [`${o.youtube_id}|${o.name}`, o]));
  const personOvMap = new Map(personOverrides.map((o) => [`${o.youtube_id}|${o.member_id}|${o.covered_member}`, o]));

  // ── 아티스트 태그 → act ID (report.mjs와 같은 규칙) ──
  const byAlias = new Map();
  for (const a of registry.acts) {
    for (const al of new Set([a.name, ...(a.aliases ?? [])])) {
      const k = al.toLowerCase();
      if (!byAlias.has(k)) byAlias.set(k, []);
      if (!byAlias.get(k).includes(a.id)) byAlias.get(k).push(a.id);
    }
  }
  function splitTag(tag) {
    return tag
      .split(/\s*×\s*/)
      .flatMap((part) => (part.includes('::') ? [part] : part.split(/\s*·\s*/)))
      .filter(Boolean)
      .map((part) => ({ raw: part, lookup: part.split('::').map((s) => s.trim()).reverse() }));
  }
  // 태그 하나 → { ids, status, key }. status: override | ok | ambiguous | unknown
  function resolveTag(v, tag) {
    const out = [];
    for (const piece of splitTag(tag)) {
      const ov = [piece.raw, ...piece.lookup].map((n) => overrideMap.get(`${v.youtube_id}|${n}`)).find(Boolean);
      if (ov) { out.push({ ids: ov.artists, status: 'override', key: piece.raw }); continue; }
      let hit = null;
      for (const key of piece.lookup) {
        const ids = byAlias.get(key.toLowerCase());
        if (ids?.length) { hit = { key, ids }; break; }
      }
      if (!hit) out.push({ ids: [], status: 'unknown', key: piece.lookup[0] });
      else if (hit.ids.length > 1) out.push({ ids: hit.ids, status: 'ambiguous', key: hit.key });
      else out.push({ ids: hit.ids, status: 'ok', key: hit.key });
    }
    return out;
  }

  // ── 원곡 멤버 이름 → 사람 ID ──
  const norm = (s) => String(s ?? '').toLowerCase().replace(/[\s.\-_'’]/g, '');
  const ym = (d) => (d ?? '').slice(0, 7);
  // act에 속한 사람: 직접 소속 + 하위 유닛 소속 + 상위 그룹 소속 + 솔로 act의 주인
  function peopleOfAct(actId) {
    const related = new Set([actId]);
    const a = acts.get(actId);
    if (a?.parent) related.add(a.parent);
    for (const x of registry.acts) if (x.parent === actId) related.add(x.id);
    const res = new Set();
    for (const p of registry.people) if (p.memberships.some((m) => related.has(m.act))) res.add(p.id);
    if (a?.person && people.has(a.person)) res.add(a.person);
    return res;
  }
  function namesOf(p) {
    return new Set([p.name, p.name_en, ...(p.former_names ?? []), ...(p.aliases ?? []), p.real_name?.ko, p.real_name?.en].filter(Boolean).map(norm));
  }
  function activeAt(p, actIds, date) {
    const d = ym(date);
    return p.memberships.some((m) => actIds.has(m.act) && m.from <= d && (m.to === null || d <= m.to));
  }
  const isActName = (id, name) => {
    const a = acts.get(id);
    const names = [a.name, ...(a.aliases ?? [])];
    if (a.parent && acts.has(a.parent)) names.push(acts.get(a.parent).name, ...(acts.get(a.parent).aliases ?? []));
    return names.map(norm).includes(norm(name));
  };
  // 결과 status: override | ok | short | whole | ambiguous | unknown | no-act
  function resolveMember(v, r) {
    const ov = personOvMap.get(`${v.youtube_id}|${r.member_id}|${r.covered_member}`);
    if (ov) return { id: ov.person, status: 'override' };
    const actIds = [];
    for (const t of resolveTag(v, r.covered_group)) if (t.status === 'ok' || t.status === 'override') actIds.push(...t.ids);
    if (!actIds.length) return { status: 'no-act' };
    const cand = new Set();
    for (const id of actIds) for (const pid of peopleOfAct(id)) cand.add(pid);
    // 콜라보 태그면 이름 안의 'A × B'도 각각 찾음 (그 경우 한 사람으로 정하지 않음)
    const want = norm(r.covered_member);
    const hits = [...cand].filter((pid) => namesOf(people.get(pid)).has(want));
    if (hits.length === 1) return { id: hits[0], status: 'ok' };
    if (hits.length > 1) {
      const actSet = new Set(actIds);
      const active = hits.filter((pid) => activeAt(people.get(pid), actSet, v.published_date));
      if (active.length === 1) return { id: active[0], status: 'ok' };
      return { status: 'ambiguous', cands: hits };
    }
    // 파트 이름이 아티스트 이름 자체 (단체 파트, 솔로 가수) → 사람을 정하지 않음
    if (actIds.some((id) => isActName(id, r.covered_member)) || r.covered_member.includes('::') || r.covered_member.includes('×')) return { status: 'whole' };
    // ARTBEAT v 영상은 나중에 따로 처리, 파트 이름이 등록된 다른 아티스트·댄스팀 이름이면 단체 파트
    if (actIds.includes('artbeat-v') || (byAlias.get(r.covered_member.toLowerCase()) ?? []).some((id) => acts.get(id)?.type !== 'solo')) return { status: 'whole' };
    // 성을 뺀 이름 ('원영' → 장원영). 그 아티스트 안에서 한 명일 때만
    const short = [...cand].filter((pid) => {
      const p = people.get(pid);
      return [p.name, p.real_name?.ko].filter(Boolean).some((n) => n.length === 3 && n.slice(1) === r.covered_member.trim());
    });
    if (short.length === 1) return { id: short[0], status: 'short' };
    // 피처링 가수 (예: PSY 곡의 SUGA): 솔로 act가 있는 사람 중 이름이 같은 사람이 한 명일 때
    const guest = registry.people.filter((p) => p.solo && namesOf(p).has(want));
    if (guest.length === 1) return { id: guest[0].id, status: 'ok' };
    return { status: 'unknown', acts: actIds, empty: cand.size === 0 };
  }

  // 영상 하나의 ID 칸 값. 태그 조각이 하나라도 정해지지 않으면 artists는 null
  function videoIds(v) {
    const ids = [];
    let bad = false;
    for (const tag of v.covered_group ?? []) {
      for (const t of resolveTag(v, tag)) {
        if (t.status === 'ok' || t.status === 'override') ids.push(...t.ids);
        else bad = true;
      }
    }
    const persons = new Map();
    for (const [i, r] of (v.role_mapping ?? []).entries()) {
      const res = resolveMember(v, r);
      if (res.status === 'ok' || res.status === 'override' || (acceptShort && res.status === 'short')) persons.set(i, res.id);
    }
    return { artists: bad ? null : [...new Set(ids)], persons };
  }

  // 영상 객체에 ID 칸을 맞춰 넣음 (이름 칸은 건드리지 않음). 바뀌었으면 true
  function applyIds(v) {
    const before = JSON.stringify([v.covered_artists, (v.role_mapping ?? []).map((r) => r.covered_person)]);
    const e = videoIds(v);
    if (e.artists && e.artists.length) v.covered_artists = e.artists;
    else delete v.covered_artists;
    for (const [i, r] of (v.role_mapping ?? []).entries()) {
      const pid = e.persons.get(i);
      if (pid) r.covered_person = pid;
      else delete r.covered_person;
    }
    return before !== JSON.stringify([v.covered_artists, (v.role_mapping ?? []).map((r) => r.covered_person)]);
  }

  return { resolveTag, resolveMember, videoIds, applyIds, acts, people };
}
