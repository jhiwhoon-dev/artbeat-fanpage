// 영상 태그(이름) → 등록부 ID 변환안을 만듦.
//   node scripts/artists/migrate-ids.mjs          확인용: docs/artists/id-migration-proposal.md 만 씀 (데이터는 그대로)
//   node scripts/artists/migrate-ids.mjs --apply  확정: 변환안대로 src/data/videos.json 에 ID 칸을 추가
//   --accept-short 를 같이 주면 '짧은 이름 일치'(장원영 ← 원영)도 반영
//
// 추가하는 칸 (기존 이름 칸은 그대로 둠)
//   covered_artists: [act ID]          영상의 covered_group 태그를 ID로 바꾼 목록
//   role_mapping[].covered_person      멤버가 맡은 원곡 멤버의 사람 ID
// 정해지지 않은 항목(동명이인·등록부에 없음 등)은 칸을 만들지 않고 리포트에만 남김.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.env.ARTBEAT_ROOT ?? process.cwd();
const P = {
  videos: path.join(ROOT, 'src/data/videos.json'),
  registry: path.join(ROOT, 'src/data/artists/artists.json'),
  overrides: path.join(ROOT, 'src/data/artists/tag-overrides.json'),
  personOverrides: path.join(ROOT, 'src/data/artists/person-overrides.json'),
  report: path.join(ROOT, 'docs/artists/id-migration-proposal.md'),
};
const APPLY = process.argv.includes('--apply');
const ACCEPT_SHORT = process.argv.includes('--accept-short');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const registry = readJson(P.registry);
const videosRaw = fs.readFileSync(P.videos, 'utf8');
const videos = JSON.parse(videosRaw);
const overrides = readJson(P.overrides).overrides;
const personOverrides = fs.existsSync(P.personOverrides) ? readJson(P.personOverrides).overrides : [];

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

// ── 변환안 계산 ──
const S = { tags: 0, tagOverride: 0, tagOk: 0, tagAmb: 0, tagUnknown: 0, vidFull: 0, vidPartial: 0, vidNone: 0, vidEmpty: 0,
  roles: 0, roleOverride: 0, roleOk: 0, roleShort: 0, roleWhole: 0, roleUnknownEmpty: 0, roleAmb: 0, roleUnknown: 0, roleNoAct: 0 };
const tagIssues = new Map();   // "상태|이름" → [videos]
const roleUnknown = new Map(); // "act ID|이름" → [{v, r}]
const roleAmb = new Map();
const roleShort = new Map();
const roleEmpty = new Map();
const roleNoAct = new Map();
const plan = new Map();        // youtube_id → { artists, persons: Map(role_mapping 순번 → person) }

for (const v of videos) {
  const tags = v.covered_group ?? [];
  const ids = [];
  let bad = 0, good = 0;
  for (const tag of tags) {
    for (const t of resolveTag(v, tag)) {
      S.tags++;
      if (t.status === 'override') { S.tagOverride++; good++; ids.push(...t.ids); }
      else if (t.status === 'ok') { S.tagOk++; good++; ids.push(...t.ids); }
      else {
        bad++;
        if (t.status === 'ambiguous') S.tagAmb++; else S.tagUnknown++;
        const k = `${t.status}|${t.key}${t.status === 'ambiguous' ? ' → ' + t.ids.join(' / ') : ''}`;
        if (!tagIssues.has(k)) tagIssues.set(k, []);
        tagIssues.get(k).push(v);
      }
    }
  }
  if (!tags.length) S.vidEmpty++;
  else if (!bad) S.vidFull++;
  else if (good) S.vidPartial++;
  else S.vidNone++;
  const entry = { artists: bad ? null : [...new Set(ids)], persons: new Map() };
  for (const [i, r] of (v.role_mapping ?? []).entries()) {
    S.roles++;
    const res = resolveMember(v, r);
    if (res.status === 'ok' || res.status === 'override') {
      if (res.status === 'ok') S.roleOk++; else S.roleOverride++;
      entry.persons.set(i, res.id);
    } else if (res.status === 'short') {
      S.roleShort++;
      const k = `${r.covered_group}|${r.covered_member} → ${res.id}`;
      if (!roleShort.has(k)) roleShort.set(k, []);
      roleShort.get(k).push({ v, r });
      if (ACCEPT_SHORT) entry.persons.set(i, res.id);
    } else if (res.status === 'whole') {
      S.roleWhole++;
    } else if (res.status === 'ambiguous') {
      S.roleAmb++;
      const k = `${r.covered_group}|${r.covered_member} → ${res.cands.join(' / ')}`;
      if (!roleAmb.has(k)) roleAmb.set(k, []);
      roleAmb.get(k).push({ v, r });
    } else if (res.status === 'no-act') {
      S.roleNoAct++;
      const k = `${r.covered_group}|${r.covered_member}`;
      if (!roleNoAct.has(k)) roleNoAct.set(k, []);
      roleNoAct.get(k).push({ v, r });
    } else {
      const m = res.empty ? roleEmpty : roleUnknown;
      if (res.empty) S.roleUnknownEmpty++; else S.roleUnknown++;
      const k = `${res.acts.join('+')}|${r.covered_member}`;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push({ v, r });
    }
  }
  plan.set(v.youtube_id, entry);
}

// ── 리포트 ──
const pct = (a, b) => (b ? ((a / b) * 100).toFixed(1) + '%' : '-');
const link = (v) => `[${v.youtube_id}](https://www.youtube.com/watch?v=${v.youtube_id})`;
const md = (s) => String(s).replace(/\|/g, '\\|');
const sortBySize = (m) => [...m].sort((a, b) => b[1].length - a[1].length);
const L = [];
L.push('# 영상 태그 → ID 변환안', '');
L.push(`> \`node scripts/artists/migrate-ids.mjs\`로 생성 (${new Date().toISOString().slice(0, 10)}). **확인용**이며 데이터는 바뀌지 않았습니다.`);
L.push('> 확정하면 `--apply`로 `videos.json`에 `covered_artists`와 `role_mapping[].covered_person`만 추가합니다. 기존 이름 칸은 그대로 둡니다.', '');
L.push('## 1. covered_artists (영상 → 아티스트 ID)', '');
L.push('| 구분 | 수 | 비율 |', '|---|---:|---:|');
L.push(`| 태그 조각 전체 | ${S.tags} | |`);
L.push(`| 직접 지정 (tag-overrides.json) | ${S.tagOverride} | ${pct(S.tagOverride, S.tags)} |`);
L.push(`| ID 하나로 정해짐 | ${S.tagOk} | ${pct(S.tagOk, S.tags)} |`);
L.push(`| 동명이인 (선택 필요) | ${S.tagAmb} | ${pct(S.tagAmb, S.tags)} |`);
L.push(`| 등록부에 없음 | ${S.tagUnknown} | ${pct(S.tagUnknown, S.tags)} |`, '');
L.push(`영상 ${videos.length}개 중 **${S.vidFull}개에 \`covered_artists\`를 추가**합니다. 태그가 없는 영상 ${S.vidEmpty}개는 칸을 만들지 않고, 태그 일부라도 정해지지 않은 영상 ${S.vidPartial + S.vidNone}개는 이번에 건너뜁니다.`, '');
if (tagIssues.size) {
  L.push('### 정해지지 않은 태그', '', '| 상태 | 태그 | 영상 수 | 예시 |', '|---|---|---:|---|');
  for (const [k, vs] of sortBySize(tagIssues)) {
    const [st, name] = k.split('|');
    L.push(`| ${st === 'ambiguous' ? '동명이인' : '등록부에 없음'} | ${md(name)} | ${vs.length} | ${vs.slice(0, 3).map(link).join(' ')} |`);
  }
  L.push('');
}
L.push('## 2. role_mapping[].covered_person (파트 → 사람 ID)', '');
L.push('원곡 아티스트에 속한 사람(하위 유닛·상위 그룹 포함) 중에서 활동명·영문명·예전 활동명·본명이 `covered_member`와 같은 사람을 찾습니다. 여러 명이면 영상 날짜에 그 그룹에 있던 사람으로 정합니다.', '');
L.push('| 구분 | 수 | 비율 |', '|---|---:|---:|');
L.push(`| 파트 전체 | ${S.roles} | |`);
L.push(`| 직접 지정 (person-overrides.json) | ${S.roleOverride} | ${pct(S.roleOverride, S.roles)} |`);
L.push(`| 사람 하나로 정해짐 | ${S.roleOk} | ${pct(S.roleOk, S.roles)} |`);
L.push(`| 성을 뺀 이름으로 정해짐 (확인 필요) | ${S.roleShort} | ${pct(S.roleShort, S.roles)} |`);
L.push(`| 단체 파트·솔로 (사람을 정하지 않음, 정상) | ${S.roleWhole} | ${pct(S.roleWhole, S.roles)} |`);
L.push(`| 같은 이름이 둘 이상 | ${S.roleAmb} | ${pct(S.roleAmb, S.roles)} |`);
L.push(`| 아티스트의 멤버가 아직 하나도 등록 안 됨 | ${S.roleUnknownEmpty} | ${pct(S.roleUnknownEmpty, S.roles)} |`);
L.push(`| 멤버는 등록됐지만 그 이름이 없음 (미등록·오타·다른 표기) | ${S.roleUnknown} | ${pct(S.roleUnknown, S.roles)} |`);
L.push(`| 아티스트 태그부터 정해지지 않음 | ${S.roleNoAct} | ${pct(S.roleNoAct, S.roles)} |`, '');
const roleTable = (title, m, head) => {
  if (!m.size) return;
  L.push(`### ${title}`, '', `| ${head} | 이름 | 파트 수 | 예시 |`, '|---|---|---:|---|');
  for (const [k, xs] of sortBySize(m)) {
    const [a, name] = k.split('|');
    L.push(`| ${md(a)} | ${md(name)} | ${xs.length} | ${[...new Set(xs.map((x) => x.v.youtube_id))].slice(0, 3).map((id) => link({ youtube_id: id })).join(' ')} |`);
  }
  L.push('');
};
roleTable('성을 뺀 이름으로 정해짐 (확인 필요)', roleShort, '태그');
roleTable('멤버는 등록됐지만 그 이름이 없음', roleUnknown, '아티스트 ID');
roleTable('멤버가 아직 등록 안 된 아티스트', roleEmpty, '아티스트 ID');
roleTable('같은 이름이 둘 이상', roleAmb, '태그');
roleTable('아티스트 태그부터 정해지지 않음', roleNoAct, '태그');
fs.mkdirSync(path.dirname(P.report), { recursive: true });
fs.writeFileSync(P.report, L.join('\n') + '\n');
console.log(S);

// ── 확정 ──
if (APPLY) {
  let nA = 0, nP = 0;
  for (const v of videos) {
    const e = plan.get(v.youtube_id);
    if (e.artists && e.artists.length) { v.covered_artists = e.artists; nA++; } else delete v.covered_artists;
    for (const [i, r] of (v.role_mapping ?? []).entries()) {
      const pid = e.persons.get(i);
      if (pid) { r.covered_person = pid; nP++; } else delete r.covered_person;
    }
  }
  let out = JSON.stringify(videos, null, 2) + '\n';
  if (videosRaw.includes('\r\n')) out = out.replace(/\n/g, '\r\n');
  fs.writeFileSync(P.videos, out);
  console.log(`videos.json: covered_artists ${nA}개, covered_person ${nP}개 추가`);
}
