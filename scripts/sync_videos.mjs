// 매일 실행되는 전체 동기화 스크립트.
// 1) 채널의 "업로드" 재생목록을 끝까지 페이지네이션하며 전체 영상 ID를 모으고
// 2) 각 영상의 길이/조회수/라이브 여부를 조회한 뒤
// 3) 기존 videos.json과 병합한다.
//    - 이미 있던 영상: view_count만 갱신, content_type은 없을 때만 채움,
//      covered_group / tagged_members 등 손으로 넣은 값은 절대 안 건드림
//      (covered_artists / role_mapping[].covered_person ID 칸만 이름 칸과 등록부로 다시 맞춤)
//    - 새로 발견된 영상: 제목+설명란을 스캔해서 covered_group / tagged_members를
//      "자동 추천"으로 채워 넣음 (틀릴 수 있으니 꼭 검수 필요)

import fs from "node:fs";
import path from "node:path";
import { snapshotDate } from "./snapshot_date.mjs";
import { buildLooseMatcher, buildTagMatchers, suggestTags } from "./lib/tag-matcher.mjs";
import { createResolver } from "./artists/resolve.mjs";

const CHANNEL_ID = "UCgZlBRLRB1-0l-qL9BkecLQ"; // ARTBEAT (@artbeat.official)
const UPLOADS_PLAYLIST_ID = CHANNEL_ID.replace(/^UC/, "UU");
const API_KEY = process.env.YOUTUBE_API_KEY;
const DATA_DIR = path.join(process.cwd(), "src", "data");
const VIDEOS_PATH = path.join(DATA_DIR, "videos.json");
const MEMBERS_PATH = path.join(process.cwd(), "src", "data", "members.json");
const ARTBEAT_V_VIDEOS_PATH = path.join(process.cwd(), "src", "data", "artbeat_v_videos.json"); // 이쪽에 있는 영상은 여기(videos.json)에서 제외함
const GROUPS_PATH = path.join(process.cwd(), "src", "data", "covered_groups.json");
const SERIES_PATH = path.join(process.cwd(), "src", "data", "content_series.json");
const ARTISTS_DIR = path.join(process.cwd(), "src", "data", "artists");
const SHORTS_MAX_SECONDS = 180;

if (!API_KEY) {
  console.error("환경변수 YOUTUBE_API_KEY가 없습니다. GitHub Secret 설정을 확인하세요.");
  process.exit(1);
}

const members = JSON.parse(fs.readFileSync(MEMBERS_PATH, "utf-8"));
const coveredGroups = JSON.parse(fs.readFileSync(GROUPS_PATH, "utf-8"));
const contentSeries = JSON.parse(fs.readFileSync(SERIES_PATH, "utf-8"));

// 아티스트 등록부 → 영상의 ID 칸(covered_artists, role_mapping[].covered_person)을 이름 칸에 맞춰 채움.
// 이름 칸(covered_group, covered_member)은 건드리지 않고, ID 칸만 이름 칸에서 다시 계산한다.
const readJsonIfExists = (p, fallback) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf-8")) : fallback);
const artistResolver = createResolver({
  registry: JSON.parse(fs.readFileSync(path.join(ARTISTS_DIR, "artists.json"), "utf-8")),
  overrides: readJsonIfExists(path.join(ARTISTS_DIR, "tag-overrides.json"), { overrides: [] }).overrides,
  personOverrides: readJsonIfExists(path.join(ARTISTS_DIR, "person-overrides.json"), { overrides: [] }).overrides,
});

// 태그 사전에서 이름 찾기 규칙은 lib/tag-matcher.mjs에 있음
// (영문은 단어 경계, 한글은 앞뒤에 다른 한글이 붙으면 제외하되 조사는 허용)
const groupMatchers = buildTagMatchers(coveredGroups);

// 콘텐츠 시리즈는 그룹과 달리 규칙이 더 복잡해서(겹치는 시리즈 배제, 위치태그 필요, 시즌/하위그룹 추출)
// 전용 함수로 처리한다. 제목만 검사한다(설명란은 안 봄 — 규칙이 "제목에 ~있으면"으로 정의됐기 때문).
function suggestContentSeries(title) {
  const found = [];
  const consumedGroups = new Set();

  for (const s of contentSeries) {
    if (s.exclusiveGroup && consumedGroups.has(s.exclusiveGroup)) continue;

    const candidates = s.titleContains ?? [s.name];
    let matched = candidates.some((c) => buildLooseMatcher(c)(title));

    if (matched && s.requiresLocationTag) {
      matched = /@\S+/.test(title); // "@홍대" 같은 위치 태그가 있어야만 인정
    }
    if (!matched) continue;

    if (s.exclusiveGroup) consumedGroups.add(s.exclusiveGroup);

    let tagName = s.name;

    if (s.detectSeason) {
      const seasonMatch = title.match(/S(\d{1,3})\b/i);
      if (seasonMatch) tagName = `${s.name} S${seasonMatch[1]}`;
    } else if (s.subgroups && s.subgroups.length > 0) {
      const sub = s.subgroups.find((g) => buildLooseMatcher(g)(title));
      if (sub) tagName = `${s.name}::${sub}`;
    }

    found.push(tagName);
  }
  return found;
}

// 크레딧에는 보통 성 없이 이름만 적혀있는 경우가 많음 (예: "김소은" -> "소은 SoEun")
// 그래서 전체 이름뿐 아니라, 성 한 글자를 뗀 이름도 같이 후보로 확인한다.
// 단, 활동명(nickname)이 따로 있는 멤버는 본명 대신 활동명으로만 매칭한다.
// (본명이 다른 멤버와 겹쳐서 활동명으로 개명한 경우, 본명으로 매칭하면 오탐이 나기 때문)
function nameCandidates(member) {
  if (member.nickname) {
    return [member.nickname];
  }
  const candidates = [member.name];
  if (member.name.includes(' ')) {
    // "아오키 유카"처럼 공백으로 성/이름이 나뉜 외국인 멤버 이름 — 마지막 단어(이름 부분)를 후보로 추가.
    // 한국 이름용 slice(1)("성 1글자만 자르기")은 이런 이름엔 안 맞아서 따로 처리함.
    const parts = member.name.split(' ').filter(Boolean);
    if (parts.length > 1) candidates.push(parts[parts.length - 1]);
  } else if (member.name.length > 2) {
    candidates.push(member.name.slice(1));
  }
  // 영문 이름(name_en)이 있으면, 제목에 "yuka"처럼 로마자로만 쓰인 경우도 잡을 수 있게 이름 부분을 후보로 추가.
  // name_en은 "이름 성"(Western) 순서로 자동 생성됨 (예: "Jeongseo Kim") — 그래서 "첫 단어"가 이름, "마지막 단어"가 성임.
  // 성은 "Jeong", "Seo"처럼 여러 멤버가 공유해서, 마지막 단어를 후보로 쓰면 동성 멤버 전원이 오탐으로 같이 태깅됨.
  if (member.name_en && member.name_en.includes(' ')) {
    const enParts = member.name_en.split(' ').filter(Boolean);
    if (enParts.length > 1) candidates.push(enParts[0]);
  } else if (member.name_en) {
    candidates.push(member.name_en);
  }
  return candidates;
}

// 제목+설명란 텍스트에서 우리 멤버(members.json) 이름이 등장하는지 찾아서 추천
// 주의: 원곡 아이돌 멤버 실명이 우연히 우리 멤버 이름과 같으면 오탐 가능 (검수 필요)
function suggestTaggedMembers(text) {
  const found = [];
  const lowerText = text.toLowerCase(); // 영문 후보(name_en) 매칭용 — 한글엔 영향 없음
  for (const m of members) {
    if (!m.name) continue;
    if (nameCandidates(m).some((c) => lowerText.includes(c.toLowerCase()))) {
      found.push(m.id);
    }
  }
  return found;
}

function parseDurationToSeconds(iso) {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const [, h, m, s] = match;
  return (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0);
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// 채널 업로드 재생목록을 끝까지 페이지네이션하며 전체 항목 수집
async function fetchAllPlaylistItems() {
  let items = [];
  let pageToken = "";

  do {
    const url = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
    url.searchParams.set("part", "snippet");
    url.searchParams.set("playlistId", UPLOADS_PLAYLIST_ID);
    url.searchParams.set("maxResults", "50");
    url.searchParams.set("key", API_KEY);
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const res = await fetch(url);
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`YouTube API(playlistItems) 요청 실패 (${res.status}): ${body}`);
    }
    const data = await res.json();
    items = items.concat(data.items ?? []);
    pageToken = data.nextPageToken ?? "";
    console.log(`  ...누적 ${items.length}개 조회됨`);
  } while (pageToken);

  return items;
}

// 영상 id 목록의 길이/조회수/라이브 여부를 50개씩 나눠서 조회
async function fetchDetailsForIds(ids) {
  const details = {};
  for (const group of chunk(ids, 50)) {
    const url = new URL("https://www.googleapis.com/youtube/v3/videos");
    url.searchParams.set("part", "snippet,contentDetails,statistics,liveStreamingDetails,status");
    url.searchParams.set("id", group.join(","));
    url.searchParams.set("key", API_KEY);

    const res = await fetch(url);
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`YouTube API(videos.list) 요청 실패 (${res.status}): ${body}`);
    }
    const data = await res.json();

    for (const item of data.items ?? []) {
      const seconds = parseDurationToSeconds(item.contentDetails.duration);
      let contentType = "video";
      if (item.liveStreamingDetails) contentType = "live";
      else if (seconds <= SHORTS_MAX_SECONDS) contentType = "short";

      // 썸네일은 maxres > standard > high > medium > default 순으로, 그 영상에서 구할 수 있는 가장 고화질을 고름
      const thumbs = item.snippet?.thumbnails ?? {};
      const thumbnailUrl =
        thumbs.maxres?.url ?? thumbs.standard?.url ?? thumbs.high?.url ?? thumbs.medium?.url ?? thumbs.default?.url ?? null;

      details[item.id] = {
        view_count: Number(item.statistics?.viewCount ?? 0),
        like_count: Number(item.statistics?.likeCount ?? 0), // 유튜브에서 '좋아요 수 비공개'로 해두면 이 필드 자체가 없어서 0으로 들어옴
        content_type: contentType,
        duration_seconds: seconds,
        has_captions: item.contentDetails?.caption === "true",
        thumbnail_url: thumbnailUrl,
        privacy_status: item.status?.privacyStatus ?? "public", // "public" | "unlisted" | "private"
      };
    }
  }
  return details;
}

// 오늘 날짜로 조회수/좋아요 스냅샷을 1개 추가(이미 오늘 걸로 기록된 게 있으면 그 값만 갱신 — 하루에 여러 번 돌려도 중복 안 쌓임).
// 이렇게 매일 쌓이는 기록이 영상 상세 페이지의 "조회수/좋아요 추이" 그래프의 재료가 됨.
//
// 기록은 videos.json에 안 넣고, src/data/view_history/ 폴더 안에 월별 파일(2026-10.json 등)로 따로 저장함.
//  - 파일 하나가 GitHub 한도(50MB 경고 / 100MB push 차단)를 넘지 않도록 월 단위로 쪼갠 것
//  - 지난 달 파일은 그 달이 지나면 다시는 안 바뀌어서, 매일 커밋되는 git diff도 "이번 달 파일" 하나로만 작게 유지됨
// 날짜/월은 KST(UTC+9) 기준. (2026-11-05 이전 기록은 UTC 날짜 기준으로 저장되어 있음) 영상 상세 페이지 쪽 파일명 규칙(src/lib/viewHistory.mjs: YYYY-MM.json)과 맞춰야 함.
const HISTORY_DIR = path.join(DATA_DIR, "view_history");
const snapshotsByMonth = {}; // { "2026-10": { youtube_id: [{date,views,likes}, ...] } } — 이번 실행 동안 메모리에 모아뒀다가 한 번에 저장
let skippedOlderSnapshots = 0; // 이미 더 늦은 날짜 기록이 있어서 건너뛴 수 (아래 queueSnapshot 설명 참고)

function queueSnapshot(youtubeId, views, likes) {
  // KST(한국 시간) 날짜 기준으로 하루를 나눔 → 사이트의 '오늘 0시 이후 증가분'과 같은 경계
  // 예약 실행이 자정을 넘겨 늦게 돌면(00:00~06:00 KST) 전날 최종 수집으로 취급함 (scripts/snapshot_date.mjs)
  const today = snapshotDate();
  const month = today.slice(0, 7);
  if (!snapshotsByMonth[month]) {
    const p = path.join(HISTORY_DIR, `${month}.json`);
    snapshotsByMonth[month] = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf-8")) : {};
  }
  const monthData = snapshotsByMonth[month];
  const history = monthData[youtubeId] ?? [];
  // 같은 날짜 기록이 있으면 그 자리를 덮어쓰고, 없으면 날짜순 맨 뒤에 추가 (날짜당 기록은 항상 1개)
  // 예외: 전날로 저장하려는 늦은 예약 실행(00:00~06:00)보다 먼저, 이미 "오늘" 날짜 기록이 생겨 있으면
  //       (예: 자정 직후 수동 실행) 이번 값은 건너뜀. 전날 날짜에 이번 값을 넣으면 다음 날 기록보다 값이 커져 증가량이 음수가 되고,
  //       예전 코드는 마지막 기록만 비교해서 2026-11-21·22 기록이 중복으로 쌓인 적이 있음.
  if (history.some((e) => e.date > today)) {
    skippedOlderSnapshots += 1;
  } else {
    const idx = history.findIndex((e) => e.date === today);
    if (idx >= 0) history[idx] = { date: today, views, likes };
    else history.push({ date: today, views, likes });
  }
  monthData[youtubeId] = history;
}

function flushSnapshots() {
  if (skippedOlderSnapshots > 0) {
    console.log(`이미 더 늦은 날짜 기록이 있는 영상 ${skippedOlderSnapshots}개는 이번 스냅샷 저장을 건너뜀 (날짜 역전·중복 방지)`);
  }
  fs.mkdirSync(HISTORY_DIR, { recursive: true });
  for (const [month, monthData] of Object.entries(snapshotsByMonth)) {
    fs.writeFileSync(path.join(HISTORY_DIR, `${month}.json`), JSON.stringify(monthData, null, 2) + "\n", "utf-8");
  }
}

async function main() {
  console.log("채널 업로드 목록 전체 조회 중...");
  const allPlaylistItems = await fetchAllPlaylistItems();
  console.log(`총 ${allPlaylistItems.length}개 영상 발견`);

  // ARTBEAT v 재생목록 전용으로 따로 관리하는 영상들은 여기(videos.json)에서 제외함.
  // (같은 채널이라 채널 업로드 목록 조회 시 같이 잡히기 때문에, 그대로 두면 videos.json에서 지워도
  //  다음 동기화 때 "새 영상"으로 다시 들어와버림)
  const artbeatVIds = fs.existsSync(ARTBEAT_V_VIDEOS_PATH)
    ? new Set(JSON.parse(fs.readFileSync(ARTBEAT_V_VIDEOS_PATH, "utf-8")).map((v) => v.youtube_id))
    : new Set();
  const playlistItems = allPlaylistItems.filter((item) => !artbeatVIds.has(item.snippet.resourceId.videoId));
  const skippedForArtbeatV = allPlaylistItems.length - playlistItems.length;
  if (skippedForArtbeatV > 0) {
    console.log(`ARTBEAT v 전용 영상 ${skippedForArtbeatV}개는 여기서 제외함 (artbeat_v_videos.json에서 관리)`);
  }

  const allIds = playlistItems.map((i) => i.snippet.resourceId.videoId);
  console.log("영상별 길이/조회수/라이브 여부 조회 중...");
  const details = await fetchDetailsForIds(allIds);

  const existing = fs.existsSync(VIDEOS_PATH)
    ? JSON.parse(fs.readFileSync(VIDEOS_PATH, "utf-8"))
    : [];
  const existingMap = Object.fromEntries(existing.map((v) => [v.youtube_id, v]));

  let addedCount = 0;
  let updatedCount = 0;
  let backfilledCount = 0;
  const privacyAlerts = []; // 이번 실행에서 공개 -> 비공개로 막 전환된 걸로 감지된 영상 목록

  const merged = playlistItems.map((item) => {
    const id = item.snippet.resourceId.videoId;
    const d = details[id];
    const prev = existingMap[id];
    const description = item.snippet.description ?? "";
    const text = `${item.snippet.title}\n${description}`;

    if (prev) {
      updatedCount++;

      // 기존 영상이라도 covered_group/content_series/tagged_members 필드가 "아예 없을 때만" 자동 추천으로 채움.
      // 주의: "필드가 없음(undefined)"과 "필드는 있는데 빈 배열([])"을 구분함 —
      //   - 필드 자체가 없으면 "한 번도 검토 안 된 것"으로 보고 자동 추천을 실행함.
      //   - 필드가 []로 명시되어 있으면 "사람이 직접 확인하고 일부러 비워둔 것"으로 보고 절대 안 건드림.
      // (예전엔 길이가 0이면 무조건 다시 추천해서, 사람이 일부러 비워도 다음 sync 때 자동으로 다시 채워지는 버그가 있었음)
      const hadEmptyGroup = prev.covered_group === undefined;
      const hadEmptySeries = prev.content_series === undefined;
      const hadEmptyMembers = prev.tagged_members === undefined;
      const coveredGroup = hadEmptyGroup ? suggestTags(text, groupMatchers) : prev.covered_group;
      const series = hadEmptySeries ? suggestContentSeries(item.snippet.title) : prev.content_series;
      const taggedMembers = hadEmptyMembers ? suggestTaggedMembers(text) : prev.tagged_members;

      const backfilled =
        (hadEmptyGroup && coveredGroup.length > 0) ||
        (hadEmptySeries && series.length > 0) ||
        (hadEmptyMembers && taggedMembers.length > 0);
      if (backfilled) {
        backfilledCount++;
        console.log(`  [기존 영상 자동 보완] ${prev.title}`);
        if (hadEmptyGroup && coveredGroup.length > 0) console.log(`    그룹: ${coveredGroup.join(', ')}`);
        if (hadEmptySeries && series.length > 0) console.log(`    시리즈: ${series.join(', ')}`);
        if (hadEmptyMembers && taggedMembers.length > 0) console.log(`    멤버: ${taggedMembers.join(', ')}`);
      }

      // eslint-disable-next-line no-unused-vars
      const { view_history: _legacyHistory, ...prevWithoutHistory } = prev; // 예전 버전에 videos.json 안에 남아있던 view_history는 제거(연도별 파일로 이전됨)
      const newViewCount = d ? d.view_count : prev.view_count ?? 0;
      const newLikeCount = d ? d.like_count : prev.like_count ?? 0;
      const newPrivacyStatus = d ? d.privacy_status : prev.privacy_status ?? "public";
      queueSnapshot(id, newViewCount, newLikeCount);

      // 직전까지는 공개/일부공개였다가 이번에 처음 "비공개"로 바뀐 걸 감지해서 로그로 알림
      if (newPrivacyStatus === "private" && prev.privacy_status !== "private") {
        privacyAlerts.push({ id, title: prev.title });
      }

      return {
        ...prevWithoutHistory, // title, published_date 등 나머지는 그대로 유지
        covered_group: coveredGroup,
        content_series: series,
        tagged_members: taggedMembers,
        view_count: newViewCount,
        like_count: newLikeCount,
        content_type: prev.content_type ?? (d ? d.content_type : "video"),
        duration_seconds: d ? d.duration_seconds : prev.duration_seconds ?? 0,
        has_captions: d ? d.has_captions : prev.has_captions ?? false,
        thumbnail_url: d && d.thumbnail_url ? d.thumbnail_url : prev.thumbnail_url ?? null,
        privacy_status: newPrivacyStatus,
      };
    }

    addedCount++;
    queueSnapshot(id, d ? d.view_count : 0, d ? d.like_count : 0);
    const suggestedGroups = suggestTags(text, groupMatchers);
    const suggestedSeries = suggestContentSeries(item.snippet.title);
    const suggestedMembers = suggestTaggedMembers(text);

    if (suggestedGroups.length > 0 || suggestedSeries.length > 0 || suggestedMembers.length > 0) {
      console.log(`  [자동 추천] ${item.snippet.title}`);
      if (suggestedGroups.length > 0) console.log(`    그룹: ${suggestedGroups.join(', ')}`);
      if (suggestedSeries.length > 0) console.log(`    시리즈: ${suggestedSeries.join(', ')}`);
      if (suggestedMembers.length > 0) console.log(`    멤버: ${suggestedMembers.join(', ')}`);
    }

    return {
      youtube_id: id,
      title: item.snippet.title.normalize('NFC'), // 맥 등에서 NFD(자모 분해형)로 들어와도 검색이 안 깨지도록 통일
      covered_group: suggestedGroups, // 자동 추천됨 — 꼭 검수 필요
      content_series: suggestedSeries, // 자동 추천됨 — 꼭 검수 필요
      tagged_members: suggestedMembers, // 자동 추천됨 — 꼭 검수 필요
      ads: [], // 유료 광고 표시 — 자동 감지 안 함, 직접 태깅 필요
      sponsors: [], // 협찬 표시 — 자동 감지 안 함, 직접 태깅 필요
      support: [], // 지원 표시 — 자동 감지 안 함, 직접 태깅 필요
      choreography: [], // 안무가 표시 — 자동 감지 안 함, 직접 태깅 필요
      role_mapping: [], // 우리 멤버가 원곡 누구를 맡았는지 — 자동 감지 안 함, 직접 태깅 필요
      special_dancers: [], // tagged_members 중 백업 댄서였던 사람 — 자동 감지 안 함, 직접 태깅 필요
      published_date: item.snippet.publishedAt.slice(0, 10),
      content_type: d ? d.content_type : "video",
      view_count: d ? d.view_count : 0,
      like_count: d ? d.like_count : 0,
      duration_seconds: d ? d.duration_seconds : 0,
      has_captions: d ? d.has_captions : false,
      thumbnail_url: d ? d.thumbnail_url : null,
      privacy_status: d ? d.privacy_status : "public",
    };
  });

  // 등록부 ID 칸 맞추기 (새 영상 포함). 이름 칸이 등록부로 다 정해지지 않으면 ID 칸은 비워 둠
  let idChanged = 0;
  const idMissing = [];
  for (const v of merged) {
    if (artistResolver.applyIds(v)) idChanged++;
    if (artistResolver.videoIds(v).artists === null) idMissing.push(`${v.youtube_id} ${v.covered_group.join(", ")}`);
  }
  console.log(`ID 칸 갱신: ${idChanged}개 영상`);
  if (idMissing.length) {
    console.log(`아티스트 ID를 정하지 못한 영상 ${idMissing.length}개 (등록부에 없거나 동명이인 — node scripts/artists/migrate-ids.mjs 리포트 참고):`);
    for (const line of idMissing.slice(0, 20)) console.log(`  ${line}`);
  }

  flushSnapshots(); // 이번 실행에서 모아둔 연도별 조회수/좋아요 스냅샷을 파일로 저장
  fs.writeFileSync(VIDEOS_PATH, JSON.stringify(merged, null, 2) + "\n", "utf-8");
  // 사이트의 "마지막 수집 시각" 표시용 (src/data/sync_meta.json)
  fs.writeFileSync(path.join(DATA_DIR, "sync_meta.json"), JSON.stringify({ videos_synced_at: new Date().toISOString() }, null, 2) + "\n", "utf-8");
  console.log(`\n완료: 신규 ${addedCount}개, 기존 갱신 ${updatedCount}개(그중 자동 보완 ${backfilledCount}개), 총 ${merged.length}개`);

  if (privacyAlerts.length > 0) {
    console.log(`\n⚠️  방금 "비공개"로 전환된 것으로 감지된 영상 ${privacyAlerts.length}개:`);
    for (const a of privacyAlerts) {
      console.log(`  - [${a.id}] ${a.title}`);
    }
    console.log(`  (videos.json에는 그대로 남아있고 privacy_status 필드만 "private"로 바뀜 — 필요하면 직접 삭제해주세요)`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
