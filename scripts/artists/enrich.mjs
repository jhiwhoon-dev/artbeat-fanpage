// 등록부 보충용 외부 데이터 조회: Wikidata(SPARQL) + MusicBrainz(API)
//
//   node scripts/artists/enrich.mjs                 전체 그룹 조회
//   node scripts/artists/enrich.mjs --only ive,nct  일부 그룹만
//   node scripts/artists/enrich.mjs --no-mb         Wikidata만 (빠름)
//   node scripts/artists/enrich.mjs --refresh       저장해 둔 응답(캐시)을 무시하고 다시 받기
//
// 하는 일
//   1. 등록부의 그룹·유닛·프로젝트를 Wikidata에서 이름으로 찾고, 멤버와 합류·탈퇴일, 본명을 가져옴
//   2. Wikidata에 적힌 MusicBrainz ID(없으면 이름 검색)로 MusicBrainz에서 멤버 관계와 본명(legal name)을 가져옴
//   3. 외부 멤버를 등록부 사람과 이름으로 짝지어 enrich_result.json에 저장 (등록부는 바꾸지 않음)
//
// 결과 파일을 검토용 엑셀로 만드는 것과 등록부 반영은 따로 함.
// 응답은 .cache/enrich/에 저장해서, 중간에 멈춰도 다시 실행하면 이어서 진행됨.
// MusicBrainz는 초당 1회 제한이 있어 요청 사이에 1.1초씩 쉼. 데이터는 핵심 데이터(CC0)만 사용.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const REG_PATH = path.join(ROOT, 'src/data/artists/artists.json');
const OUT_PATH = path.join(ROOT, 'enrich_result.json');
const CACHE_DIR = path.join(ROOT, '.cache/enrich');
const UA = 'artbeat-fanpage-registry/0.1 (https://github.com/jhiwhoon-dev/artbeat-fanpage)';
const ACT_TYPES = new Set(['group', 'unit', 'project']);
const LANGS = ['ko', 'en', 'ja', 'mul'];

const args = process.argv.slice(2);
const opt = (name) => args.includes(name);
const optVal = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const ONLY = optVal('--only')?.split(',').map((s) => s.trim()).filter(Boolean) ?? null;
const NO_MB = opt('--no-mb');
const REFRESH = opt('--refresh');

const reg = JSON.parse(fs.readFileSync(REG_PATH, 'utf8'));
const people = new Map(reg.people.map((p) => [p.id, p]));
const log = (...a) => console.log(...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ───────── 공통: 요청 + 캐시 + 재시도 ─────────
fs.mkdirSync(CACHE_DIR, { recursive: true });
let lastMb = 0;
async function request(url, { body = null, accept = 'application/json', mb = false } = {}) {
  const key = crypto.createHash('sha1').update(url + '\n' + (body ?? '')).digest('hex');
  const file = path.join(CACHE_DIR, `${key}.json`);
  if (!REFRESH && fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  for (let attempt = 0; attempt < 6; attempt++) {
    if (mb) {
      const wait = lastMb + 1100 - Date.now();
      if (wait > 0) await sleep(wait);
      lastMb = Date.now();
    }
    let res;
    try {
      res = await fetch(url, {
        method: body ? 'POST' : 'GET',
        headers: { 'User-Agent': UA, Accept: accept, ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
        body,
        signal: AbortSignal.timeout(90_000),
      });
    } catch (e) {
      log(`  ! 연결 실패 (${e.message}) — ${attempt + 1}번째 재시도`);
      await sleep(2000 * 2 ** attempt);
      continue;
    }
    if (res.status === 404) { fs.writeFileSync(file, 'null'); return null; }
    if (res.status === 429 || res.status === 503 || (res.status >= 500 && attempt < 2)) {
      const ra = Number(res.headers.get('retry-after'));
      const wait = Number.isFinite(ra) && ra > 0 ? ra * 1000 : 3000 * 2 ** attempt;
      const text = res.status === 500 ? ' ' + (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160) : '';
      log(`  ! ${res.status} 응답 — ${Math.round(wait / 1000)}초 후 재시도${text}`);
      await sleep(wait);
      continue;
    }
    if (!res.ok) {
      // Wikidata는 질의 오류·시간 초과도 500으로 돌려줌 → 본문 앞부분을 보여 줌
      const text = (await res.text().catch(() => '')).replace(/\s+/g, ' ');
      const hint = /TimeoutException/.test(text) ? '질의 시간 초과' : text.slice(0, 300);
      throw new Error(`${res.status} ${res.statusText} — ${hint}`);
    }
    const data = await res.json();
    fs.writeFileSync(file, JSON.stringify(data));
    return data;
  }
  throw new Error(`여러 번 시도했지만 실패: ${url.slice(0, 120)}`);
}

async function sparql(query) {
  const data = await request('https://query.wikidata.org/sparql', {
    body: 'query=' + encodeURIComponent(query),
    accept: 'application/sparql-results+json',
  });
  return (data?.results?.bindings ?? []).map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v])));
}
const mbGet = (p) => request(`https://musicbrainz.org/ws/2/${p}${p.includes('?') ? '&' : '?'}fmt=json`, { mb: true });

// ───────── 이름 비교 ─────────
const norm = (s) =>
  String(s ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, '')
    .replace(/[\s\-‐·・.,'’"_/]+/g, '');
function personKeys(p) {
  const rn = p.real_name ?? {};
  const alt = (rn.alt ?? []).flatMap((a) => [a.ko, a.en, a.native]);
  return new Set([p.name, p.name_en, ...(p.aliases ?? []), ...(p.former_names ?? []), rn.ko, rn.en, rn.native, ...alt].filter(Boolean).map(norm).filter(Boolean));
}
function actNames(a) {
  return [...new Set([a.name, a.label, ...(a.aliases ?? [])].filter(Boolean))];
}
const lit = (s) => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
const qid = (uri) => uri?.split('/').pop() ?? null;

// Wikidata 날짜(+2021-12-01T00:00:00Z, 정밀도 9=연 10=월 11=일) → "2021" / "2021-12" / "2021-12-01"
function wdDate(v, prec) {
  if (!v) return null;
  const m = /^[+-]?(\d{4,})-(\d{2})-(\d{2})/.exec(v);
  if (!m) return null;
  const p = Number(prec ?? 11);
  return p <= 9 ? m[1] : p === 10 ? `${m[1]}-${m[2]}` : `${m[1]}-${m[2]}-${m[3]}`;
}

// 등록부에서 이 그룹에 소속 기록이 있는 사람
const membersOf = new Map();
for (const p of reg.people) for (const m of p.memberships ?? []) {
  if (!membersOf.has(m.act)) membersOf.set(m.act, []);
  membersOf.get(m.act).push(p);
}

// 외부 멤버 목록을 등록부 사람과 짝짓기 (이름이 정확히 한 명과 겹칠 때만)
// 이미 짝지어진 멤버는 그대로 두고, 나머지만 아직 안 쓰인 사람과 비교. 한 사람에 외부 멤버 둘이 걸리면 둘 다 보류
function matchMembers(actId, external) {
  const ours = (membersOf.get(actId) ?? []).map((p) => ({ p, keys: personKeys(p) }));
  const taken = new Set(external.filter((e) => e.personId).map((e) => e.personId));
  const claims = new Map();
  for (const e of external) {
    if (e.personId) continue;
    const ek = new Set(e.names.filter(Boolean).map(norm).filter(Boolean));
    const hits = ours.filter((o) => !taken.has(o.p.id) && [...ek].some((k) => o.keys.has(k)));
    e.personId = null;
    if (hits.length === 1) {
      const id = hits[0].p.id;
      if (!claims.has(id)) claims.set(id, []);
      claims.get(id).push(e);
    } else if (hits.length > 1) e.ambiguous = hits.map((h) => h.p.id);
  }
  for (const [id, list] of claims) {
    if (list.length === 1) list[0].personId = id;
    else for (const e of list) e.ambiguous = [id];
  }
  return external;
}
const overlap = (actId, external) => matchMembers(actId, external.map((e) => ({ ...e }))).filter((e) => e.personId).length;

// ───────── 1. Wikidata: 그룹 찾기 ─────────
async function wdFindGroups(acts) {
  const nameToActs = new Map();
  for (const a of acts) for (const n of actNames(a)) {
    if (!nameToActs.has(n)) nameToActs.set(n, new Set());
    nameToActs.get(n).add(a.id);
  }
  const names = [...nameToActs.keys()];
  const found = new Map(); // actId → Map(qid → {qid, mbid, label, types})
  const BATCH = 25;
  for (let i = 0; i < names.length; i += BATCH) {
    const chunk = names.slice(i, i + BATCH);
    const values = chunk.flatMap((n) => LANGS.map((l) => `${lit(n)}@${l}`)).join(' ');
    log(`  Wikidata 그룹 검색 ${Math.min(i + BATCH, names.length)}/${names.length}`);
    const rows = await sparql(`SELECT DISTINCT ?item ?name ?type ?mbid WHERE {
  VALUES ?name { ${values} }
  ?item rdfs:label|skos:altLabel ?name .
  ?item wdt:P31 ?type .
  OPTIONAL { ?item wdt:P434 ?mbid }
}`);
    for (const r of rows) {
      const n = r.name.value;
      for (const actId of nameToActs.get(n) ?? []) {
        if (!found.has(actId)) found.set(actId, new Map());
        const q = qid(r.item.value);
        const cur = found.get(actId).get(q) ?? { qid: q, mbid: null, label: n, types: new Set() };
        cur.mbid ??= r.mbid?.value ?? null;
        cur.types.add(qid(r.type.value));
        found.get(actId).set(q, cur);
      }
    }
  }
  // 그룹 종류(음악 그룹 Q215380의 하위 분류)인 항목만 남김 — 분류 확인은 따로 한 번에
  const types = [...new Set([...found.values()].flatMap((m) => [...m.values()].flatMap((c) => [...c.types])))];
  const groupTypes = new Set(['Q215380']);
  for (let i = 0; i < types.length; i += 150) {
    const chunk = types.slice(i, i + 150);
    const rows = await sparql(`SELECT DISTINCT ?t WHERE {
  VALUES ?t { ${chunk.map((q) => 'wd:' + q).join(' ')} }
  ?t wdt:P279* wd:Q215380 .
}`);
    for (const r of rows) groupTypes.add(qid(r.t.value));
  }
  for (const [actId, m] of found) {
    for (const [q, c] of m) if (![...c.types].some((t) => groupTypes.has(t))) m.delete(q);
    if (!m.size) found.delete(actId);
  }
  log(`  그룹으로 확인된 후보: ${found.size}개 그룹`);
  return found;
}

// ───────── 1-2. Wikidata: 멤버·기간 ─────────
async function wdMembers(qids) {
  const out = new Map(qids.map((q) => [q, []]));
  const BATCH = 40;
  for (let i = 0; i < qids.length; i += BATCH) {
    const chunk = qids.slice(i, i + BATCH);
    log(`  Wikidata 멤버 조회 ${Math.min(i + BATCH, qids.length)}/${qids.length}`);
    const rows = await sparql(`SELECT ?g ?p ?start ?startP ?end ?endP WHERE {
  VALUES ?g { ${chunk.map((q) => 'wd:' + q).join(' ')} }
  { ?p p:P463 ?st . ?st ps:P463 ?g . } UNION { ?g p:P527 ?st . ?st ps:P527 ?p . }
  ?p wdt:P31 wd:Q5 .
  OPTIONAL { ?st pqv:P580 ?sv . ?sv wikibase:timeValue ?start ; wikibase:timePrecision ?startP . }
  OPTIONAL { ?st pqv:P582 ?ev . ?ev wikibase:timeValue ?end ; wikibase:timePrecision ?endP . }
}`);
    for (const r of rows) {
      const g = qid(r.g.value);
      const p = qid(r.p.value);
      const list = out.get(g);
      const from = wdDate(r.start?.value, r.startP?.value);
      const to = wdDate(r.end?.value, r.endP?.value);
      // 같은 사람이 P463·P527 양쪽에 있으면 날짜가 있는 쪽을 남김 (재합류처럼 기간이 여러 개면 모두)
      const same = list.find((x) => x.qid === p && (x.from === from || !x.from || !from) && (x.to === to || !x.to || !to));
      if (same) { same.from ??= from; same.to ??= to; } else list.push({ qid: p, from, to });
    }
  }
  return out;
}

// ───────── 1-3. Wikidata: 사람 이름·본명 ─────────
async function wdPeople(qids) {
  const out = new Map(qids.map((q) => [q, { qid: q, labels: [], labelsByLang: {}, birthNames: [], nativeNames: [], citizenship: [], mbid: null }]));
  const BATCH = 80;
  for (let i = 0; i < qids.length; i += BATCH) {
    const chunk = qids.slice(i, i + BATCH);
    log(`  Wikidata 사람 정보 ${Math.min(i + BATCH, qids.length)}/${qids.length}`);
    const rows = await sparql(`SELECT ?p ?kind ?val WHERE {
  VALUES ?p { ${chunk.map((q) => 'wd:' + q).join(' ')} }
  {
    ?p rdfs:label|skos:altLabel ?val . BIND("label" AS ?kind)
    FILTER(LANG(?val) IN ("ko", "en", "ja", "mul", "zh", "zh-hans", "zh-hant", "th"))
  } UNION {
    ?p wdt:P1477 ?val . BIND("birth" AS ?kind)
  } UNION {
    ?p wdt:P1559 ?val . BIND("native" AS ?kind)
  } UNION {
    ?p wdt:P434 ?val . BIND("mbid" AS ?kind)
  } UNION {
    ?p wdt:P27 ?c . ?c rdfs:label ?val . FILTER(LANG(?val) = "ko") BIND("citizenship" AS ?kind)
  }
}`);
    for (const r of rows) {
      const p = out.get(qid(r.p.value));
      const v = r.val.value;
      const lang = r.val['xml:lang'] ?? null;
      if (r.kind.value === 'label') { p.labels.push(v); (p.labelsByLang[lang ?? '?'] ??= []).push(v); }
      else if (r.kind.value === 'birth') p.birthNames.push({ text: v, lang });
      else if (r.kind.value === 'native') p.nativeNames.push({ text: v, lang });
      else if (r.kind.value === 'mbid') p.mbid ??= v;
      else if (r.kind.value === 'citizenship') p.citizenship.push(v);
    }
  }
  for (const p of out.values()) {
    p.labels = [...new Set(p.labels)];
    for (const k of Object.keys(p.labelsByLang)) p.labelsByLang[k] = [...new Set(p.labelsByLang[k])];
    p.citizenship = [...new Set(p.citizenship)];
  }
  return out;
}

// ───────── 2. MusicBrainz ─────────
async function mbGroup(mbid) {
  const a = await mbGet(`artist/${mbid}?inc=artist-rels+aliases`);
  if (!a) return null;
  const members = (a.relations ?? [])
    .filter((r) => r.type === 'member of band' && r.direction === 'backward' && r.artist)
    .map((r) => ({
      mbid: r.artist.id,
      name: r.artist.name,
      sortName: r.artist['sort-name'] ?? null,
      from: r.begin ?? null,
      to: r.end ?? null,
      ended: !!r.ended,
      attributes: r.attributes ?? [],
    }));
  return { mbid: a.id, name: a.name, type: a.type, members };
}
async function mbPersonAliases(mbid) {
  const a = await mbGet(`artist/${mbid}?inc=aliases`);
  if (!a) return null;
  return {
    name: a.name,
    sortName: a['sort-name'] ?? null,
    aliases: (a.aliases ?? []).map((x) => ({ name: x.name, type: x.type ?? null, locale: x.locale ?? null, primary: !!x.primary })),
  };
}
async function mbSearchGroup(name) {
  const q = `artist:${lit(name)} AND type:group`;
  const r = await mbGet(`artist?query=${encodeURIComponent(q)}&limit=5`);
  return (r?.artists ?? []).filter((a) => (a.score ?? 0) >= 85).map((a) => ({ mbid: a.id, name: a.name, disambiguation: a.disambiguation ?? null }));
}

// ───────── 실행 ─────────
async function main() {
  const acts = reg.acts.filter((a) => ACT_TYPES.has(a.type) && (!ONLY || ONLY.includes(a.id)));
  log(`대상 그룹 ${acts.length}개${NO_MB ? ' (MusicBrainz 건너뜀)' : ''}`);

  log('1) Wikidata');
  const candidates = await wdFindGroups(acts);
  const allQ = [...new Set([...candidates.values()].flatMap((m) => [...m.keys()]))];
  const wdMem = await wdMembers(allQ);
  const personQ = [...new Set([...wdMem.values()].flat().map((x) => x.qid))];
  const wdPpl = await wdPeople(personQ);
  const extName = (x) => {
    const p = wdPpl.get(x.qid);
    return [...(p?.labels ?? []), ...(p?.birthNames ?? []).map((b) => b.text), ...(p?.nativeNames ?? []).map((b) => b.text)];
  };

  const result = { generatedAt: new Date().toISOString(), sources: ['wikidata', ...(NO_MB ? [] : ['musicbrainz'])], acts: [], people: {}, externalPeople: { wikidata: {}, musicbrainz: {} } };
  // 등록부와 짝지어지지 않은 사람까지 외부 정보를 모두 저장 (새 멤버 등록용)
  for (const [q, p] of wdPpl) result.externalPeople.wikidata[q] = { labels: p.labelsByLang, birthNames: p.birthNames, nativeNames: p.nativeNames, citizenship: p.citizenship, mbid: p.mbid };
  const personOut = (id) => (result.people[id] ??= { wikidata: null, musicbrainz: null });

  for (const a of acts) {
    const entry = { id: a.id, label: a.label ?? a.name, wikidata: null, musicbrainz: null, notes: [] };
    // Wikidata 후보 중 등록부 멤버와 가장 많이 겹치는 항목을 고름
    const cands = [...(candidates.get(a.id)?.values() ?? [])].map((c) => {
      const ext = (wdMem.get(c.qid) ?? []).map((m) => ({ ...m, names: extName(m) }));
      return { ...c, ext, score: overlap(a.id, ext) };
    });
    cands.sort((x, y) => y.score - x.score || (y.mbid ? 1 : 0) - (x.mbid ? 1 : 0));
    const ourCount = (membersOf.get(a.id) ?? []).length;
    let pick = cands[0] ?? null;
    if (cands.length > 1 && cands[0].score === cands[1].score) {
      entry.notes.push(`Wikidata 후보 여러 개: ${cands.map((c) => `${c.qid}(${c.label ?? ''}, 겹침 ${c.score})`).join(', ')}`);
      if (cands[0].score === 0) pick = null;
    }
    if (pick && pick.score === 0 && ourCount > 0 && cands.length > 1) pick = null;
    if (pick) {
      const members = matchMembers(a.id, pick.ext);
      entry.wikidata = {
        qid: pick.qid,
        label: pick.label,
        mbid: pick.mbid,
        memberCount: members.length,
        matched: members.filter((m) => m.personId).length,
        members: members.map(({ qid: q, from, to, personId, ambiguous }) => ({ qid: q, name: wdPpl.get(q)?.labels[0] ?? q, from, to, personId, ...(ambiguous ? { ambiguous } : {}) })),
      };
      for (const m of members) if (m.personId) {
        const p = wdPpl.get(m.qid);
        personOut(m.personId).wikidata = { qid: m.qid, labels: p.labels.slice(0, 8), birthNames: p.birthNames, nativeNames: p.nativeNames, citizenship: p.citizenship, mbid: p.mbid };
      }
    }
    result.acts.push(entry);
  }

  if (!NO_MB) {
    log('2) MusicBrainz (요청마다 1.1초 대기)');
    let n = 0;
    for (const entry of result.acts) {
      n++;
      const a = reg.acts.find((x) => x.id === entry.id);
      try {
        let group = null;
        let how = null;
        if (entry.wikidata?.mbid) {
          group = await mbGroup(entry.wikidata.mbid);
          how = 'wikidata';
          if (!group) entry.notes.push(`Wikidata에 적힌 MusicBrainz ID(${entry.wikidata.mbid})가 MusicBrainz에 없음 — 이름으로 검색`);
        }
        if (!group) {
          // Wikidata에 없으면 이름으로 검색해서 멤버가 가장 많이 겹치는 그룹
          const seen = new Set();
          let best = null;
          for (const name of actNames(a).slice(0, 2)) {
            for (const c of await mbSearchGroup(name)) {
              if (seen.has(c.mbid) || seen.size >= 3) continue;
              seen.add(c.mbid);
              const g = await mbGroup(c.mbid);
              if (!g) continue;
              const score = overlap(a.id, g.members.map((m) => ({ ...m, names: [m.name, m.sortName] })));
              if (!best || score > best.score) best = { g, score };
            }
          }
          if (best && (best.score > 0 || !(membersOf.get(a.id) ?? []).length)) { group = best.g; how = 'search'; }
          else if (best) entry.notes.push(`MusicBrainz 검색 결과가 있지만 멤버가 겹치지 않아 건너뜀 (${best.g.name})`);
          else entry.notes.push('MusicBrainz에서 찾지 못함');
        }
        if (group) {
          // 짝이 안 지어진 멤버와, 본명이 비어 있는 사람은 별칭(본명 포함)을 더 받아 다시 비교
          let members = matchMembers(a.id, group.members.map((m) => ({ ...m, names: [m.name, m.sortName] })));
          const matchedIds = new Set(members.map((m) => m.personId).filter(Boolean));
          for (const m of members) {
            const noRealName = m.personId && (() => { const rn = people.get(m.personId)?.real_name; return !rn?.ko && !rn?.en && !rn?.native; })();
            const needAliases = !m.personId || noRealName; // 짝 없는 멤버는 새 등록 후보라 별칭(한글 이름·본명)을 받아 둠
            if (!needAliases) continue;
            const al = await mbPersonAliases(m.mbid);
            if (al) {
              m.aliases = al.aliases;
              m.names = [m.name, m.sortName, ...al.aliases.map((x) => x.name)];
              result.externalPeople.musicbrainz[m.mbid] = { name: al.name, sortName: al.sortName, aliases: al.aliases };
            }
          }
          members = matchMembers(a.id, members);
          entry.musicbrainz = {
            mbid: group.mbid,
            name: group.name,
            how,
            memberCount: members.length,
            matched: members.filter((m) => m.personId).length,
            members: members.map(({ mbid, name, from, to, ended, attributes, personId, ambiguous }) => ({ mbid, name, from, to, ended, attributes, personId, ...(ambiguous ? { ambiguous } : {}) })),
          };
          for (const m of members) if (m.personId) {
            personOut(m.personId).musicbrainz = {
              mbid: m.mbid,
              name: m.name,
              legalNames: (m.aliases ?? []).filter((x) => x.type === 'Legal name').map((x) => ({ name: x.name, locale: x.locale })),
            };
          }
        }
      } catch (e) {
        entry.notes.push(`MusicBrainz 오류: ${e.message}`);
        log(`  ! ${entry.id}: ${e.message}`);
      }
      if (n % 10 === 0 || n === result.acts.length) log(`  ${n}/${result.acts.length}`);
      if (n % 20 === 0) fs.writeFileSync(OUT_PATH, JSON.stringify(result, null, 1)); // 중간 저장
    }
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(result, null, 1));
  const wdHit = result.acts.filter((x) => x.wikidata).length;
  const mbHit = result.acts.filter((x) => x.musicbrainz).length;
  const pplHit = Object.keys(result.people).length;
  log(`\n완료: Wikidata ${wdHit}개 · MusicBrainz ${mbHit}개 그룹 찾음 / 등록부 사람 ${pplHit}명과 짝지음`);
  log(`결과: ${path.relative(ROOT, OUT_PATH)}`);
}

main().catch((e) => {
  console.error('\n실패:', e.message);
  process.exit(1);
});
