// Analytics 탭 페이지들이 브라우저에서 같이 쓰는 도우미.
//   - 필터 바(기간/종류/지표/멤버 범위) 상태 관리 + 주소창(?period=12m 등)과 동기화
//   - 탭을 옮겨도 고른 필터가 유지되도록 하위 탭 링크에 현재 쿼리를 붙여줌
//   - 숫자/날짜 포맷, 멤버 아바타 등 공통 HTML 조각

export type PeriodKey = 'month' | '3m' | '12m' | 'year' | 'all' | 'custom';
export interface FilterState {
  period: PeriodKey;
  from: string; // 실제 적용 범위 (YYYY-MM-DD)
  to: string;
  type: string; // 'all' | 'v' | 's' | 'l'
  metric: 'views' | 'likes';
  scope: 'current' | 'all';
}

// ───────── 포맷/날짜 ─────────
export const fmt = (n: number) => n.toLocaleString('ko-KR');
export const dot = (d: string) => d.replaceAll('-', '.');
export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const ym = (d: string) => d.slice(0, 7);
export function addDays(dateStr: string, n: number) {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function addMonths(ymStr: string, n: number) {
  const d = new Date(ymStr + '-01T00:00:00Z');
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
}
export const monthEnd = (ymStr: string) => addDays(addMonths(ymStr, 1) + '-01', -1);
export const ymLabel = (ymStr: string) => `${ymStr.slice(0, 4)}년 ${Number(ymStr.slice(5, 7))}월`;

export function periodRange(key: PeriodKey, today: string, first: string, from = '', to = ''): [string, string] {
  switch (key) {
    case 'month': return [ym(today) + '-01', today];
    case '3m': return [addDays(today, -89), today];
    case '12m': return [addDays(today, -364), today];
    case 'year': return [today.slice(0, 4) + '-01-01', today];
    case 'custom': {
      const a = from || addDays(today, -89), b = to || today;
      return a <= b ? [a, b] : [b, a];
    }
    default: return [first, today];
  }
}

// ───────── 필터 바 ─────────
const PERIOD_KEYS = ['month', '3m', '12m', 'year', 'all', 'custom'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * 페이지의 .an-filterbar를 연결하고, 값이 바뀔 때마다 onChange(state)를 호출함.
 * 처음 한 번은 바로 호출됨. 반환값: 현재 상태를 돌려주는 함수.
 */
export function initFilterBar(onChange: (s: FilterState) => void): () => FilterState {
  const bar = document.querySelector<HTMLElement>('.an-filterbar')!;
  const today = bar.dataset.today!;
  const first = bar.dataset.first!;
  const defaultPeriod = (bar.dataset.defaultPeriod || 'all') as PeriodKey;
  const periodSel = bar.querySelector<HTMLSelectElement>('[data-f="period"]')!;
  const range = bar.querySelector<HTMLElement>('.fb-range')!;
  const fromIn = bar.querySelector<HTMLInputElement>('[data-f="from"]')!;
  const toIn = bar.querySelector<HTMLInputElement>('[data-f="to"]')!;
  const segs = [...bar.querySelectorAll<HTMLElement>('.fb-seg')];
  const segDefaults = new Map(segs.map((s) => [s.dataset.f!, s.querySelector<HTMLButtonElement>('.fb-btn')!.dataset.v!]));

  // 주소창 → 화면
  const q = new URLSearchParams(location.search);
  const p = q.get('period');
  periodSel.value = p && PERIOD_KEYS.includes(p) ? p : defaultPeriod;
  fromIn.value = DATE_RE.test(q.get('from') ?? '') ? q.get('from')! : addDays(today, -89);
  toIn.value = DATE_RE.test(q.get('to') ?? '') ? q.get('to')! : today;
  for (const s of segs) {
    const v = q.get(s.dataset.f!);
    const btns = [...s.querySelectorAll<HTMLButtonElement>('.fb-btn')];
    const target = btns.find((b) => b.dataset.v === v) ?? btns[0];
    btns.forEach((b) => b.classList.toggle('active', b === target));
  }

  const segVal = (name: string, fallback: string) =>
    bar.querySelector<HTMLButtonElement>(`.fb-seg[data-f="${name}"] .fb-btn.active`)?.dataset.v ?? fallback;

  const state = (): FilterState => {
    const period = periodSel.value as PeriodKey;
    const [from, to] = periodRange(period, today, first, fromIn.value, toIn.value);
    return {
      period, from, to,
      type: segVal('type', 'all'),
      metric: segVal('metric', 'views') as FilterState['metric'],
      scope: segVal('scope', 'current') as FilterState['scope'],
    };
  };

  // 화면 → 주소창 (기본값은 생략해서 주소를 짧게 유지). 이 페이지에 없는 필터 값도 다른 탭을 위해 그대로 둠.
  const syncUrl = () => {
    const params = new URLSearchParams(location.search);
    const set = (k: string, v: string, def: string) => (v === def ? params.delete(k) : params.set(k, v));
    set('period', periodSel.value, defaultPeriod);
    if (periodSel.value === 'custom') {
      params.set('from', fromIn.value);
      params.set('to', toIn.value);
    } else {
      params.delete('from');
      params.delete('to');
    }
    for (const s of segs) set(s.dataset.f!, segVal(s.dataset.f!, ''), segDefaults.get(s.dataset.f!)!);
    const qs = params.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    // 하위 탭으로 이동해도 필터 유지
    document.querySelectorAll<HTMLAnchorElement>('.an-tab').forEach((a) => {
      a.search = qs;
    });
  };

  const fire = () => {
    range.hidden = periodSel.value !== 'custom';
    syncUrl();
    onChange(state());
  };
  periodSel.addEventListener('change', fire);
  fromIn.addEventListener('change', fire);
  toIn.addEventListener('change', fire);
  bar.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.fb-btn');
    if (!b || b.classList.contains('active')) return;
    b.parentElement!.querySelectorAll('.fb-btn').forEach((x) => x.classList.toggle('active', x === b));
    fire();
  });
  fire();
  return state;
}

/** "2026.09.05 ~ 2026.12.03" 처럼 기간을 글로 */
export const rangeLabel = (s: FilterState) => `${dot(s.from)} ~ ${dot(s.to)}`;

// ───────── 멤버 ─────────
export interface MemberInfo { id: string; name: string; status: string; photo: string | null }
export const isCurrent = (m: MemberInfo) => m.status === 'active' || m.status === 'military';
export function avatar(m: MemberInfo, base: string, size = 32) {
  return m.photo
    ? `<img class="av" src="${base}/photos/${encodeURIComponent(m.photo)}" alt="" width="${size}" height="${size}" loading="lazy" />`
    : `<span class="av av-fb" style="width:${size}px;height:${size}px;font-size:${size * 0.42}px">${esc(m.name.trim().charAt(0))}</span>`;
}

/** 페이지에 심어둔 <script type="application/json" id="an-data">를 읽음 */
export const readData = <T,>(): T => JSON.parse(document.getElementById('an-data')!.textContent!);
