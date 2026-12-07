// 아티스트 등록부(src/data/artists/artists.json) 변환 리포트 생성기.
// 기존 영상의 covered_group 태그(이름 문자열)가 artists.json의 어느 act(고유 ID)로 옮겨질지 미리 보여줌.
// 데이터는 전혀 바꾸지 않고, 결과를 docs/artists/migration-report.md로만 씀. 수동 지정은 src/data/artists/tag-overrides.json.
//
// 실행: node scripts/artists/report.mjs

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const registry = read('src/data/artists/artists.json');
const videos = read('src/data/videos.json');
const dict = read('src/data/covered_groups.json');
const OUT = path.join(ROOT, 'docs', 'artists', 'migration-report.md');
const overrides = fs.existsSync(path.join(ROOT, 'src/data/artists/tag-overrides.json'))
  ? read('src/data/artists/tag-overrides.json').overrides
  : [];
const overrideMap = new Map(overrides.map((o) => [`${o.youtube_id}|${o.name}`, o]));

const acts = new Map(registry.acts.map((a) => [a.id, a]));
const people = new Map(registry.people.map((p) => [p.id, p]));

// 별칭(대소문자 무시) → act id 목록
const byAlias = new Map();
for (const a of registry.acts) {
  for (const al of new Set([a.name, ...(a.aliases ?? [])])) {
    const k = al.toLowerCase();
    if (!byAlias.has(k)) byAlias.set(k, []);
    if (!byAlias.get(k).includes(a.id)) byAlias.get(k).push(a.id);
  }
}

// 태그 하나 → 아티스트 단위 조각. 'A × B'는 콜라보, '수진·소연'도 각각, 'NCT::NCT DREAM'은 하위 → 상위 순서로 찾음
function splitTag(tag) {
  return tag
    .split(/\s*×\s*/)
    .flatMap((part) => (part.includes('::') ? [part] : part.split(/\s*·\s*/)))
    .filter(Boolean)
    .map((part) => {
      const segs = part.split('::').map((s) => s.trim());
      return { raw: part, lookup: [...segs].reverse() };
    });
}
function resolve(piece) {
  for (const key of piece.lookup) {
    const ids = byAlias.get(key.toLowerCase());
    if (ids?.length) return { key, ids };
  }
  return { key: piece.lookup[0], ids: [] };
}

// 제목에 근거가 있는지 판정.
//   강함: 별칭이 다른 글자에 붙지 않고 나옴. 다만 아래 경우도 근거로 인정함
//     - 한글 이름 뒤에 조사가 붙음 ('방탄소년단의', '카리나란') — 단, 한 글자 이름('키')은 제외
//     - 한글 이름 옆에 영문이 붙음 ('호시X우지'), 영문 이름 옆에 한글이 붙음 ('키키KiiiKiii')
//     - 해시태그 안에 붙여 씀 ('#aespaLEMONADE', '#NCTDREAM')
//   약함: 별칭이 더 긴 단어 안에만 있음 ('화사한', '키가') → 오인식 의심
const HANGUL = /[가-힣]/, LATIN = /[A-Za-z0-9]/;
const PARTICLES = ['의', '에', '가', '이', '은', '는', '을', '를', '와', '과', '란', '도', '랑', '만', '로', '에서', '처럼', '같은', '편', '표', '님'];
function boundaryOk(t, i, k) {
  const before = t[i - 1] ?? ' ', after = t[i + k.length] ?? ' ';
  const korean = HANGUL.test(k[0]);
  const same = korean ? HANGUL : LATIN;
  const inHashtag = t.lastIndexOf('#', i) > t.lastIndexOf(' ', i);
  const beforeOk = !same.test(before) || (inHashtag && !korean);
  let afterOk = !same.test(after) || (inHashtag && !korean);
  if (!afterOk && korean && [...k].length > 1) afterOk = PARTICLES.some((x) => t.startsWith(x, i + k.length));
  return beforeOk && afterOk;
}
function evidence(title, act) {
  const names = new Set([act.name, ...(act.aliases ?? [])]);
  if (act.parent && acts.has(act.parent)) for (const x of [acts.get(act.parent).name, ...(acts.get(act.parent).aliases ?? [])]) names.add(x);
  const t = title.toLowerCase();
  let weak = false;
  for (const n of names) {
    const k = n.toLowerCase();
    for (let i = t.indexOf(k); i >= 0; i = t.indexOf(k, i + 1)) {
      if (boundaryOk(t, i, k)) return 'strong';
      weak = true;
    }
  }
  return weak ? 'weak' : 'none';
}

const link = (v) => `[${v.youtube_id}](https://www.youtube.com/watch?v=${v.youtube_id})`;
const md = (s) => String(s).replace(/\|/g, '\\|');

const stats = { tags: 0, override: 0, ok: 0, none: 0, weak: 0, ambiguous: 0, unknown: 0 };
const usedOverrides = new Set();
const badOverrides = overrides.filter((o) => o.artists.some((id) => !acts.has(id)));
const weakRows = [], ambiguous = new Map(), unknown = new Map(), noteActs = new Map(), noEvidence = new Map();
const actCount = new Map();

for (const v of videos) {
  for (const tag of v.covered_group ?? []) {
    for (const piece of splitTag(tag)) {
      stats.tags++;
      // 수동 지정(tag-overrides.json)이 있으면 그걸 우선
      const ov = [piece.raw, ...piece.lookup].map((n) => overrideMap.get(`${v.youtube_id}|${n}`)).find(Boolean);
      if (ov) {
        stats.override++;
        usedOverrides.add(ov);
        for (const id of ov.artists) actCount.set(id, (actCount.get(id) ?? 0) + 1);
        continue;
      }
      const { key, ids } = resolve(piece);
      if (!ids.length) {
        stats.unknown++;
        if (!unknown.has(key)) unknown.set(key, []);
        unknown.get(key).push(v);
        continue;
      }
      if (ids.length > 1) {
        stats.ambiguous++;
        const k = `${key} → ${ids.join(' / ')}`;
        if (!ambiguous.has(k)) ambiguous.set(k, []);
        ambiguous.get(k).push(v);
        continue;
      }
      const act = acts.get(ids[0]);
      actCount.set(act.id, (actCount.get(act.id) ?? 0) + 1);
      if (act.note) {
        if (!noteActs.has(act.id)) noteActs.set(act.id, []);
        noteActs.get(act.id).push(v);
      }
      const ev = evidence(v.title, act);
      if (ev === 'weak') {
        stats.weak++;
        weakRows.push({ v, tag, act });
      } else if (ev === 'none') {
        stats.none++;
        noEvidence.set(act.id, (noEvidence.get(act.id) ?? 0) + 1);
      } else stats.ok++;
    }
  }
}

// 사전(covered_groups.json)과 비교: 중복 등록·별칭 충돌
const dictNames = new Map();
for (const g of dict) dictNames.set(g.name, (dictNames.get(g.name) ?? 0) + 1);
const dupNames = [...dictNames].filter(([, n]) => n > 1).map(([n]) => n);
const aliasOwners = new Map();
for (const g of dict) for (const al of new Set([g.name, ...(g.aliases ?? [])])) {
  const k = al.toLowerCase();
  if (!aliasOwners.has(k)) aliasOwners.set(k, new Set());
  aliasOwners.get(k).add(g.name);
}
const aliasClash = [...aliasOwners].filter(([, s]) => s.size > 1);
const registryClash = [...byAlias].filter(([, ids]) => ids.length > 1);

const L = [];
const p = (s = '') => L.push(s);
const pct = (n) => `${((n / stats.tags) * 100).toFixed(1)}%`;
p('# 아티스트 등록부 변환 리포트');
p();
p(`> \`node scripts/artists/report.mjs\`로 생성 (${new Date().toISOString().slice(0, 10)}). 이 리포트는 **확인용**이며 데이터는 바뀌지 않았습니다.`);
p('> 기존 영상의 `covered_group` 태그(이름)를 `src/data/artists/artists.json`의 고유 ID로 옮긴다고 가정했을 때의 결과입니다.');
p();
p('## 요약');
p();
p('| 구분 | 태그 수 | 비율 | 설명 |');
p('|---|---:|---:|---|');
p(`| 직접 지정 | ${stats.override} | ${pct(stats.override)} | tag-overrides.json에 적은 대로 옮김 (검토 결정) |`);
p(`| 확실 | ${stats.ok} | ${pct(stats.ok)} | ID 하나로 정해지고, 영상 제목에도 아티스트 이름이 있음 |`);
p(`| 제목 근거 없음 | ${stats.none} | ${pct(stats.none)} | ID 하나로 정해지지만 제목에 이름이 없음 (해시태그만 있는 쇼츠 등). 대부분 정상 |`);
p(`| **약한 일치 (오인식 의심)** | ${stats.weak} | ${pct(stats.weak)} | 이름이 더 긴 단어 안에만 있음 (예: '화사한', '키가'). 조사가 붙은 경우·해시태그에 붙여 쓴 경우는 제외 |`);
p(`| **동명이인 (선택 필요)** | ${stats.ambiguous} | ${pct(stats.ambiguous)} | 같은 이름의 아티스트가 둘 이상 |`);
p(`| **등록부에 없음** | ${stats.unknown} | ${pct(stats.unknown)} | artists.json에 해당 이름이 없음 |`);
p(`| 합계 | ${stats.tags} | | 영상 ${videos.length}개, 콜라보는 아티스트별로 따로 셈 |`);
p();
p(`등록부: 원곡 주체 ${registry.acts.length}개, 사람 ${registry.people.length}명 (검토 전 ${registry.people.filter((x) => !x.verified).length}명).`);
p();

p('## 0. 직접 지정한 태그 (src/data/artists/tag-overrides.json)');
p();
if (badOverrides.length) p(`**등록부에 없는 ID를 가리키는 항목 ${badOverrides.length}개:** ${badOverrides.map((o) => `${o.youtube_id}(${o.artists.join(',')})`).join(', ')}`);
const unused = overrides.filter((o) => !usedOverrides.has(o));
if (unused.length) p(`**영상 태그에서 찾지 못한 항목 ${unused.length}개:** ${unused.map((o) => `${o.youtube_id} '${o.name}'`).join(', ')}`);
p('| 영상 | 태그 안 이름 | → | 메모 |');
p('|---|---|---|---|');
for (const o of overrides) p(`| [${o.youtube_id}](https://www.youtube.com/watch?v=${o.youtube_id}) | ${md(o.name)} | ${o.artists.length ? o.artists.map((id) => `\`${id}\``).join(', ') : '(삭제)'} | ${md(o.note ?? '')} |`);
p();

p('## 1. 사전(covered_groups.json)에서 정리된 것');
p();
p(`- 같은 이름이 두 번 등록돼 있던 항목: ${dupNames.map((n) => `\`${n}\``).join(', ') || '없음'} → 등록부에서는 하나로 합침`);
p(`- 서로 다른 아티스트가 같은 별칭을 쓰던 경우: ${aliasClash.map(([k, s]) => `\`${k}\`(${[...s].join(', ')})`).join(', ') || '없음'}`);
p('  - WOODZ의 `위너`, 이하이의 `비비지`는 오기로 보고 등록부에서 뺌 (확인 필요)');
p('- 같은 대상의 두 표기를 하나로 합침: 현아 / HyunA, 채령 / CHAERYEONG, 걸스플래닛999 / Girls Planet 999');
p('- 태그에는 쓰이는데 사전에 없던 이름(유닛·콜라보 참여자 등)도 모두 등록부에 추가');
p();

p('## 2. 동명이인 — 어느 쪽인지 골라야 함');
p();
p('등록부에서 같은 별칭을 쓰는 아티스트:');
p();
for (const [k, ids] of registryClash) p(`- \`${k}\` → ${ids.map((id) => `\`${id}\` ${acts.get(id).label}`).join(' / ')}`);
p();
if (ambiguous.size) {
  p('| 태그 → 후보 | 영상 |');
  p('|---|---|');
  for (const [k, vs] of ambiguous) p(`| ${md(k)} | ${vs.map((v) => `${link(v)} ${md(v.title.slice(0, 50))}`).join('<br>')} |`);
  p();
}

p('## 3. 확인 필요로 표시한 아티스트');
p();
p('| 아티스트 | 메모 | 해당 영상 |');
p('|---|---|---|');
for (const a of registry.acts.filter((x) => x.note)) {
  const vs = noteActs.get(a.id) ?? [];
  p(`| \`${a.id}\` ${md(a.label)} | ${md(a.note)} | ${vs.length ? vs.slice(0, 6).map((v) => `${link(v)} ${md(v.title.slice(0, 40))}`).join('<br>') + (vs.length > 6 ? `<br>외 ${vs.length - 6}개` : '') : '-'} |`);
}
p();

p('## 4. 약한 일치 — 오인식 의심');
p();
p('아티스트 이름이 제목의 다른 단어 안에만 들어 있는 경우입니다. 실제로 그 아티스트의 곡이 맞는지 확인해 주세요.');
p();
p('| 영상 | 제목 | 태그 → 아티스트 |');
p('|---|---|---|');
for (const { v, tag, act } of weakRows) p(`| ${link(v)} | ${md(v.title.slice(0, 70))} | ${md(tag)} → \`${act.id}\` |`);
p();

p('## 5. 등록부에 없는 이름');
p();
if (unknown.size) {
  p('| 이름 | 영상 수 | 예 |');
  p('|---|---:|---|');
  for (const [k, vs] of unknown) p(`| ${md(k)} | ${vs.length} | ${link(vs[0])} ${md(vs[0].title.slice(0, 50))} |`);
} else p('없음.');
p();

p('## 6. 사람 — 본명·소속 기간 검토');
p();
p('초안은 공개된 정보를 바탕으로 채웠지만 검토 전입니다. 맞으면 `verified`를 `true`로, 틀리면 고쳐 주세요. 기간은 `YYYY-MM`, 현재 소속이면 `to`가 비어 있습니다.');
p();
p('| 사람 | 본명 | 소속 (기간) | 솔로 |');
p('|---|---|---|---|');
for (const x of registry.people) {
  const mem = x.memberships.map((m) => `${acts.get(m.act)?.name ?? m.act} (${m.from ?? '?'} ~ ${m.to ?? '현재'})`).join('<br>') || '-';
  p(`| ${x.verified ? '✅' : '⬜'} \`${x.id}\` ${md(x.name)} / ${md(x.name_en ?? '')} | ${x.real_name ? `${md(x.real_name.ko)} (${md(x.real_name.en ?? '')})` : '**비어 있음**'} | ${md(mem)} | ${x.solo ? `\`${x.solo}\`` : '-'} |`);
}
p();

p('## 7. 성별이 비어 있는 아티스트');
p();
const noGender = registry.acts.filter((a) => !a.gender);
p(noGender.map((a) => `\`${a.id}\`${actCount.get(a.id) ? `(${actCount.get(a.id)})` : ''}`).join(', ') || '없음');
p();
p('괄호 안은 태그된 횟수. 성별 비율 통계에서 "미분류"로 집계됩니다.');
p();

p('## 참고: 제목에 이름이 없는 태그가 많은 아티스트 (상위 20)');
p();
p('대부분 해시태그만 있는 쇼츠라 정상입니다. 수가 비정상적으로 많으면 자동 태깅 규칙을 확인해 볼 만합니다.');
p();
p([...noEvidence].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([id, n]) => `\`${id}\` ${n}`).join(' · '));
p();

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, L.join('\n'));
console.log(`리포트 작성: ${path.relative(ROOT, OUT)}`);
console.log(stats);
