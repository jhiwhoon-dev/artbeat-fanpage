// Analytics 탭 공통 UI(하위 탭 메뉴, 필터 바)의 HTML을 만드는 함수들.
// 빌드 시 각 탭 페이지에서 호출되고, 브라우저 쪽 동작은 src/lib/analyticsClient.ts가 담당함.

export const ANALYTICS_TABS = [
  { key: 'overview', label: '통합', path: '' },
  { key: 'video', label: 'Video', path: '/video' },
  { key: 'shorts', label: 'Shorts', path: '/shorts' },
  { key: 'live', label: 'Live', path: '/live' },
  { key: 'members', label: '멤버', path: '/members' },
  { key: 'channel', label: '채널', path: '/channel' },
];

// 기간 선택지 (값은 analyticsClient.ts의 periodRange와 짝을 이룸)
export const PERIODS = [
  ['month', '이번 달'],
  ['3m', '최근 3개월'],
  ['12m', '최근 12개월'],
  ['year', '올해'],
  ['all', '전체'],
  ['custom', '직접 설정'],
];

const TYPE_OPTIONS = { all: '전체', v: '영상', s: '쇼츠', l: '라이브' };
const METRIC_OPTIONS = { views: '조회수', likes: '좋아요' };
const SCOPE_OPTIONS = { current: '현재 멤버', all: '전체 멤버' };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** 하위 탭 메뉴. base = BASE_URL(끝 / 없이) */
export function tabsHtml(active, base) {
  const links = ANALYTICS_TABS.map(
    (t) =>
      `<a class="an-tab${t.key === active ? ' active' : ''}" href="${base}/analytics${t.path}"${t.key === active ? ' aria-current="page"' : ''}>${esc(t.label)}</a>`,
  ).join('');
  return `<nav class="an-tabs" aria-label="Analytics 탭">${links}</nav>`;
}

function segHtml(name, options, keys, selected, extraClass = '') {
  const buttons = keys
    .map((k) => `<button type="button" class="fb-btn${k === selected ? ' active' : ''}" data-v="${k}">${esc(options[k])}</button>`)
    .join('');
  return `<div class="fb-seg${extraClass}" data-f="${name}" role="group">${buttons}</div>`;
}

/**
 * 필터 바.
 * @param {object} o
 * @param {string} o.today       기준일 (YYYY-MM-DD)
 * @param {string} o.firstDate   가장 오래된 영상 날짜 (직접 설정 달력의 최솟값)
 * @param {string} [o.period]    기본 기간 키
 * @param {string[]|null} [o.types]  종류 버튼 목록 (예: ['all','v','s']). null이면 숨김
 * @param {boolean} [o.metric]   조회수/좋아요 버튼 표시
 * @param {boolean} [o.scope]    현재 멤버/전체 멤버 버튼 표시
 */
export function filterBarHtml({ today, firstDate, period = 'all', types = null, metric = false, scope = false }) {
  const opts = PERIODS.map(([v, l]) => `<option value="${v}"${v === period ? ' selected' : ''}>${l}</option>`).join('');
  const parts = [
    `<label class="fb-pill fb-period"><span class="fb-label">기간</span><select data-f="period">${opts}</select></label>`,
    `<span class="fb-range" hidden><input type="date" data-f="from" min="${firstDate}" max="${today}" aria-label="시작일" /><span>~</span><input type="date" data-f="to" min="${firstDate}" max="${today}" aria-label="종료일" /></span>`,
  ];
  if (types) parts.push(segHtml('type', TYPE_OPTIONS, types, 'all'));
  if (metric) parts.push(segHtml('metric', METRIC_OPTIONS, ['views', 'likes'], 'views'));
  if (scope) parts.push(segHtml('scope', SCOPE_OPTIONS, ['current', 'all'], 'current', ' fb-right'));
  return `<div class="an-filterbar" data-today="${today}" data-first="${firstDate}" data-default-period="${period}">${parts.join('')}</div>`;
}
