// 날짜를 '1970-01-01 부터 며칠째'인 정수로 다룬다. 시간대·서머타임 영향을 받지 않게.
(function (root) {
  const DAY = 86400000, WD = '일월화수목금토';
  const fromYMD = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / DAY);
  const toYMD = n => { const t = new Date(n * DAY); return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate(), wd: t.getUTCDay() }; };
  const parse = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? fromYMD(+m[1], +m[2], +m[3]) : null; };
  const iso = n => { const d = toYMD(n); return `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`; };
  const today = () => { const t = new Date(); return fromYMD(t.getFullYear(), t.getMonth() + 1, t.getDate()); };
  const ko = (n, withYear = true) => { const d = toYMD(n); return `${withYear ? d.year + '년 ' : ''}${d.month}월 ${d.day}일 (${WD[d.wd]})`; };
  const short = n => { const d = toYMD(n); return `${d.month}/${d.day}(${WD[d.wd]})`; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 주소창 ?a=..&b=.. 로 입력값을 남겨 두면 링크로 결과를 나눌 수 있다(서버로는 아무것도 가지 않음).
  const getParams = () => Object.fromEntries(new URLSearchParams(location.search));
  const setParams = o => { const q = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null)); history.replaceState(null, '', q.toString() ? '?' + q : location.pathname); };
  root.D = { DAY, WD, fromYMD, toYMD, parse, iso, today, ko, short, esc, getParams, setParams };
})(this);
