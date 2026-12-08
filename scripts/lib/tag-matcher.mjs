// 제목·설명란에서 태그 사전([{name, aliases}])의 이름을 찾는 규칙 (sync_videos.mjs에서 씀)
//
// - 영문/숫자로만 된 이름(예: "IVE", "New Jeans")은 단어 경계로 찾는다.
//   "LIVE" 속 "ive"처럼 다른 단어 안에 낀 경우는 제외. 여러 단어는 사이 공백이 있어도/없어도 됨.
// - 한글 등 그 외 이름은 앞뒤가 다른 한글 글자에 붙어 있으면 제외한다.
//   ("하이텐션" 속 "텐", "화사한" 속 "화사", "키가" 속 "키" 같은 오인식 방지)
//   단, 뒤에 조사(은·는·이·가·의·랑·님·다 …)만 붙은 경우는 인정한다 ("아이유의", "카리나님", "케플러다!").
//   한 글자 이름("키")은 조사가 붙어도 인정하지 않음.
//   이름 글자 사이의 공백은 있어도/없어도 됨 ("뉴 진스" = "뉴진스").

const HANGUL = /[가-힣]/;
const PARTICLES = ["이랑", "이다", "다", "에게", "한테", "께서", "으로", "처럼", "까지", "부터", "하고", "이나", "이", "가", "은", "는", "을", "를", "의", "도", "와", "과", "에", "랑", "로", "만", "님", "나", "야", "아"];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function normalize(s) {
  return s.toLowerCase().replace(/\s+/g, "");
}

export function buildMatcher(candidate) {
  const isAsciiOnly = /^[\x00-\x7F\s]+$/.test(candidate);
  if (isAsciiOnly) {
    const pattern = candidate.trim().split(/\s+/).map(esc).join("\\s*");
    const re = new RegExp(`\\b${pattern}\\b`, "i");
    return (text) => re.test(text);
  }
  const chars = [...candidate.replace(/\s+/g, "")];
  const re = new RegExp(chars.map(esc).join("\\s*"), "gi");
  const startsHangul = HANGUL.test(chars[0]);
  const endsHangul = HANGUL.test(chars[chars.length - 1]);
  return (text) => {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text))) {
      const before = text[m.index - 1] ?? "";
      const after = text.slice(m.index + m[0].length);
      re.lastIndex = m.index + 1;
      if (startsHangul && HANGUL.test(before)) continue;
      if (endsHangul && HANGUL.test(after[0] ?? "")) {
        // 한 글자 이름("키")은 조사가 붙어도 인정하지 않음 ("키가 커졌어요" 같은 일반 문장 방지)
        if (chars.length === 1) continue;
        const p = PARTICLES.find((x) => after.startsWith(x));
        if (!p || HANGUL.test(after[p.length] ?? "")) continue;
      }
      return true;
    }
    return false;
  };
}

// 예전 규칙(한글은 공백 무시 부분일치). 콘텐츠 시리즈 이름 찾기에서만 씀
export function buildLooseMatcher(candidate) {
  if (/^[\x00-\x7F\s]+$/.test(candidate)) return buildMatcher(candidate);
  const norm = normalize(candidate);
  return (text) => normalize(text).includes(norm);
}

export function buildTagMatchers(tagList) {
  return tagList.map((t) => ({
    name: t.name,
    matchers: [t.name, ...(t.aliases ?? [])].map(buildMatcher),
  }));
}

export function suggestTags(text, tagMatchers) {
  const found = [];
  for (const t of tagMatchers) {
    if (t.matchers.some((match) => match(text))) found.push(t.name);
  }
  return found;
}
