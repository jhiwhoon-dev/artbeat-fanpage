"""artbeat_claude.xlsx (새 구조) → src/data/members.json

엑셀 구조 (자세한 입력 규칙은 엑셀의 '안내' 시트 참고)
  - members 시트: 멤버 1명 = 1줄
      id, name, nickname, birth_date, gender, role, status,
      joined_date, left_date, joined_date2, left_date2, (joined_date3, left_date3 … 필요하면 열 추가),
      artbeat_v_position, artbeat_v_debut_date, artbeat_v_left_date,
      photo_filename, bg_filename, page_bg_filename, (bg_fit, bg_position, page_bg_fit, page_bg_position — 선택),
      bio, links, (name_en — 선택)
  - units 시트: 유닛 소속 기간 1개 = 1줄
      member_id, (이름 — 확인용 자동 수식, 읽지 않음), unit, start, end
      같은 멤버의 줄은 시간 순서대로. 그 멤버의 마지막 줄이 현재 유닛.
  - 검수 목록 / 안내 시트는 읽지 않음.

실행: python scripts/xlsx_to_json.py
"""
import json
import math
import re
from pathlib import Path

import pandas as pd

# 이 스크립트 파일(scripts/xlsx_to_json.py) 기준으로 프로젝트 루트를 자동 계산.
PROJECT_ROOT = Path(__file__).resolve().parent.parent      # scripts/ 의 부모 = 프로젝트 루트
# 엑셀 위치: 아래 후보 중 먼저 있는 파일을 씀 (프로젝트 폴더 안 → 예전 위치 순)
SRC_CANDIDATES = [
    PROJECT_ROOT / "artbeat_claude_v2.xlsx",          # d:/ARTBEAT/artbeat-site/artbeat_claude_v2.xlsx (현재)
    PROJECT_ROOT.parent / "artbeat_claude.xlsx",      # d:/ARTBEAT/artbeat_claude.xlsx (예전 위치)
]
SRC = next((p for p in SRC_CANDIDATES if p.exists()), SRC_CANDIDATES[0])
OUT = PROJECT_ROOT / "src" / "data" / "members.json"
# 예전에 ARTBEAT v 정보를 따로 두던 파일. 이제 기준은 엑셀의 artbeat_v_* 열이고, 이 파일은 엑셀에 값이 없을 때만 보충용으로 읽음.
V_SIDE_FILE = PROJECT_ROOT / "src" / "data" / "artbeat_v_members.json"

# ---------- 한글 -> 로마자 (id가 빈 칸일 때 자동 생성용) ----------
CHO = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h']
JUNG = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i']
JONG = ['','g','kk','gs','n','nj','nh','d','l','lg','lm','lb','ls','lt','lp','lh','m','b','bs','s','ss','ng','j','ch','k','t','p','h']

# 관용적으로 쓰이는 성씨 표기 (표준 로마자 표기법과 다른 것만 override)
SURNAME_OVERRIDES = {
    '김': 'kim', '박': 'park', '이': 'lee', '최': 'choi', '정': 'jung',
    '조': 'cho', '장': 'jang', '임': 'lim', '한': 'han', '오': 'oh',
    '서': 'seo', '신': 'shin', '권': 'kwon', '황': 'hwang', '안': 'ahn',
    '송': 'song', '유': 'yoo', '홍': 'hong', '고': 'ko', '문': 'moon',
    '양': 'yang', '손': 'son', '배': 'bae', '백': 'baek', '허': 'heo',
    '남': 'nam', '심': 'shim', '노': 'noh', '하': 'ha', '곽': 'kwak',
    '차': 'cha', '주': 'joo', '우': 'woo', '구': 'koo', '나': 'na',
    '민': 'min', '류': 'ryu', '진': 'jin', '천': 'chun', '강': 'kang',
}


def romanize_char(ch):
    code = ord(ch) - 0xAC00
    if code < 0 or code > 11171:
        return ch
    cho, jung, jong = code // 588, (code % 588) // 28, code % 28
    return CHO[cho] + JUNG[jung] + JONG[jong]


def generate_id(name):
    name = str(name).strip()
    if not name:
        return None
    if " " in name:
        # 공백이 있는 이름(외국인 멤버 음차 표기 등)은 단어마다 로마자 변환 후 하이픈으로 연결
        return '-'.join(''.join(romanize_char(c) for c in word) for word in name.split())
    surname = SURNAME_OVERRIDES.get(name[0], romanize_char(name[0]))
    given = ''.join(romanize_char(c) for c in name[1:])
    return f"{surname}-{given}"


# ---------- 공통 헬퍼 ----------
warnings = []


def warn(msg):
    warnings.append(msg)


def clean(v):
    if v is None:
        return None
    if isinstance(v, float) and math.isnan(v):
        return None
    if isinstance(v, str):
        v = v.strip()
        return v or None
    return v


def parse_date(v, where=""):
    """날짜를 'YYYY-MM-DD' / 'YYYY-MM' / 'YYYY' 텍스트로 통일.
    엑셀에서 날짜로 인식된 값(datetime), 숫자 20180116, 텍스트 2018-01-16 모두 받음.
    알 수 없는 형식은 원문을 그대로 두고 경고를 출력."""
    v = clean(v)
    if v is None:
        return None
    if hasattr(v, "strftime"):  # 엑셀이 날짜로 바꿔 버린 칸 (pandas Timestamp / datetime)
        return v.strftime("%Y-%m-%d")
    s = str(int(v)) if isinstance(v, (int, float)) else str(v)
    if re.fullmatch(r"\d{8}", s):
        return f"{s[:4]}-{s[4:6]}-{s[6:]}"
    if re.fullmatch(r"\d{6}", s):
        return f"{s[:4]}-{s[4:]}"
    m = re.fullmatch(r"(\d{4})-(\d{1,2})-(\d{1,2})(?: 00:00:00)?", s)
    if m:
        return f"{m[1]}-{int(m[2]):02d}-{int(m[3]):02d}"
    m = re.fullmatch(r"(\d{4})-(\d{1,2})", s)
    if m:
        return f"{m[1]}-{int(m[2]):02d}"
    if re.fullmatch(r"\d{4}", s):
        return s
    warn(f"날짜 형식 확인 필요: {where} = '{s}' (YYYY-MM-DD / YYYY-MM / YYYY 중 하나로 적어 주세요)")
    return s


def split_list(v):
    v = clean(v)
    if v is None:
        return []
    return [p.strip() for p in str(v).split(";") if p.strip()]


def derive_name_en(member_id):
    """id(예: kang-minji)에서 영문 표기(예: Minji Kang) 자동 유추 (성-이름 순서를 뒤집음)"""
    if not member_id:
        return None
    return " ".join(p.capitalize() for p in reversed(member_id.split("-")))


def build_periods(row, columns, where):
    """joined_date/left_date, joined_date2/left_date2, … 를 활동 기간 배열로.
    1번째 기간의 탈퇴일은 left_date (예전 이름 left_date1도 받음)."""
    nums = sorted({re.sub(r"\D", "", c) or "1" for c in columns if re.fullmatch(r"joined_date\d*", c)}, key=int)
    periods = []
    for n in nums:
        jc = "joined_date" if n == "1" else f"joined_date{n}"
        lcs = ["left_date", "left_date1"] if n == "1" else [f"left_date{n}"]
        joined = parse_date(row.get(jc), f"{where} {jc}")
        left = None
        for lc in lcs:
            if lc in columns and clean(row.get(lc)) is not None:
                left = parse_date(row.get(lc), f"{where} {lc}")
                break
        if joined is not None:
            periods.append({"joined": joined, "left": left})
        elif left is not None:
            warn(f"{where}: {jc}(합류일) 없이 탈퇴일만 있어요 → 이 기간은 빠짐")
    return periods


# 링크 주소 → 플랫폼 이름 (members.json의 sns 키). 위에서부터 먼저 맞는 것.
PLATFORM_BY_DOMAIN = [
    (r"(^|\.)instagram\.com$", "instagram"),
    (r"(^|\.)threads\.(net|com)$", "threads"),
    (r"(^|\.)(x|twitter)\.com$", "x"),
    (r"(^|\.)(youtube\.com|youtu\.be)$", "youtube"),
    (r"(^|\.)tiktok\.com$", "tiktok"),
    (r"^clip\.naver\.com$", "naverclip"),
    (r"(^|\.)twitch\.tv$", "twitch"),
    (r"(^|\.)(sooplive\.co\.kr|sooplive\.com|afreecatv\.com)$", "soop"),
    (r"(^|\.)facebook\.com$", "facebook"),
]


def platform_of(url):
    m = re.match(r"^(?:[a-z]+://)?([^/?#]+)", url.strip(), re.I)  # https:// 없이 적은 주소도 받음
    host = (m[1] if m else "").lower()
    host = re.sub(r"^www\.|^m\.", "", host)
    for pattern, name in PLATFORM_BY_DOMAIN:
        if re.search(pattern, host):
            return name
    return None


def build_sns(links, where):
    sns = {}
    for url in split_list(links):
        p = platform_of(url)
        if p is None:
            warn(f"{where}: 어떤 플랫폼인지 모르는 링크 → 'etc'로 넣음: {url}")
            p = "etc"
        sns.setdefault(p, []).append(url)
    return sns


# ---------- 읽기 ----------
def read_sheet(name):
    df = pd.read_excel(SRC, sheet_name=name, dtype=object)
    df = df.drop(columns=[c for c in df.columns if str(c).startswith("Unnamed")])
    return df


artbeat_v_side = {}
if V_SIDE_FILE.exists():
    with open(V_SIDE_FILE, encoding="utf-8") as f:
        artbeat_v_side = {k: v for k, v in json.load(f).items() if not k.startswith("_")}

if not SRC.exists():
    raise SystemExit("엑셀 파일을 찾지 못했어요. 다음 위치 중 한 곳에 두세요:\n" + "\n".join(f"  - {p}" for p in SRC_CANDIDATES))
print(f"읽는 엑셀: {SRC}")

try:
    df = read_sheet("members")
    units_df = read_sheet("units")
except ValueError as e:
    raise SystemExit(
        f"엑셀에서 members / units 시트를 찾지 못했어요 ({e}).\n"
        f"새 구조 엑셀(members · units 시트)을 {SRC} 에 두고 다시 실행하세요."
    )

columns = list(df.columns)

# units: member_id별로 시트 순서 그대로 모음
unit_periods_by_id = {}
for i, urow in units_df.iterrows():
    mid = clean(urow.get("member_id"))
    unit_val = split_list(urow.get("unit"))
    if mid is None and not unit_val:
        continue  # 빈 줄
    where = f"units {i + 2}행"
    if mid is None or not unit_val:
        warn(f"{where}: member_id 또는 unit이 비어 있어서 건너뜀")
        continue
    unit_periods_by_id.setdefault(mid, []).append({
        "unit": unit_val,
        "start": parse_date(urow.get("start"), f"{where} start"),
        "end": parse_date(urow.get("end"), f"{where} end"),
    })

members = []
generated_ids = []

for i, row in df.iterrows():
    name = clean(row.get("name"))
    if name is None:
        if any(clean(v) is not None for v in row.values):
            warn(f"members {i + 2}행: 이름이 비어 있어서 건너뜀")
        continue

    member_id = clean(row.get("id"))
    if member_id is None:
        member_id = generate_id(name)
        generated_ids.append((member_id, name))
    where = f"{name}({member_id})"

    periods = build_periods(row, columns, where)
    unit_periods = unit_periods_by_id.pop(member_id, [])
    status = clean(row.get("status"))

    if status == "withdrawn" and (not periods or periods[-1]["left"] is None):
        warn(f"{where}: 탈퇴(withdrawn)인데 마지막 활동 기간의 탈퇴일이 비어 있음 → 그래프에서 계속 활동 중으로 계산됨")

    member = {
        "id": member_id,
        "name": name,
        "name_en": clean(row.get("name_en")) or derive_name_en(member_id),
        "nickname": clean(row.get("nickname")),  # 활동명(있으면 태깅 시 본명 대신 이걸로 매칭)
        "birth_date": parse_date(row.get("birth_date"), f"{where} birth_date"),
        "gender": clean(row.get("gender")),
        "role": clean(row.get("role")),
        "unit": unit_periods[-1]["unit"] if unit_periods else [],  # 현재 유닛 = units 시트의 마지막 줄
        "unit_periods": unit_periods,
        "status": status,
        "joined_date": periods[0]["joined"] if periods else None,
        "left_date": periods[-1]["left"] if periods else None,
        "membership_periods": periods,
        "photo_filename": clean(row.get("photo_filename")),
        "bio": clean(row.get("bio")),
        "sns": build_sns(row.get("links"), where),
    }

    # 배경 사진/GIF/영상 — 칸이 비어 있거나 열이 없으면 JSON에도 안 넣음 (사이트는 배경 없이 표시)
    for key in ("bg_filename", "bg_fit", "bg_position", "page_bg_filename", "page_bg_fit", "page_bg_position"):
        val = clean(row.get(key))
        if val is not None:
            member[key] = str(val).strip()

    # ARTBEAT v: 엑셀 artbeat_v_* 열이 기준. 엑셀에 값이 없는 항목만 artbeat_v_members.json에서 보충.
    v_info = dict(artbeat_v_side.get(member_id) or {})
    for key, col in (("position", "artbeat_v_position"), ("debut_date", "artbeat_v_debut_date"), ("left_date", "artbeat_v_left_date")):
        raw = row.get(col)
        val = parse_date(raw, f"{where} {col}") if key.endswith("date") else clean(raw)
        if val is not None:
            v_info[key] = val
    if v_info:
        v_info.setdefault("position", None)
        member["artbeat_v"] = {k: v_info[k] for k in ("position", "debut_date", "left_date") if k in v_info}

    members.append(member)

ids = [m["id"] for m in members]
dups = sorted({x for x in ids if ids.count(x) > 1})
if dups:
    raise SystemExit(f"id가 겹치는 멤버가 있어요: {dups} — members 시트의 id를 고친 뒤 다시 실행하세요.")
for mid in unit_periods_by_id:
    warn(f"units 시트의 member_id '{mid}'가 members 시트에 없음 → 무시됨")

OUT.parent.mkdir(parents=True, exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(members, f, ensure_ascii=False, indent=2)

print(f"{len(members)}명 변환 완료 -> {OUT}")
print(f"ARTBEAT v 멤버: {sum(1 for m in members if 'artbeat_v' in m)}명")
if generated_ids:
    print(f"\n자동 생성된 id: {len(generated_ids)}개 (엑셀 id 칸에 채워 두는 걸 권장)")
    for gid, name in generated_ids:
        print(f"  {name} -> {gid}")
if warnings:
    print(f"\n⚠ 확인할 것 {len(warnings)}건")
    for w in warnings:
        print("  - " + w)
