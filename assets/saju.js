/* 만세력(사주 네 기둥·대운). 점결 앱 Shared/Astro.swift · Saju.swift · Analysis.swift 를 그대로 옮겼다.
   태양 황경은 VSOP87 축약 급수(Meeus 32장), 절입 시각은 천문연 표와 1분 안.
   음력 입력 변환은 lunar.js(일결과 같은 계산)를 쓴다. */
(function (root) {
  'use strict';
  const L = (typeof module !== 'undefined') ? require('./lunar.js') : root.Lunar;
  const RAD = Math.PI / 180;
  const norm = d => { const r = d % 360; return r < 0 ? r + 360 : r; };
  const mod = (a, n) => ((a % n) + n) % n;

  // ── 천문 ──
  const jdOf = ms => ms / 86400000 + 2440587.5;
  const msOf = jd => (jd - 2440587.5) * 86400000;
  function deltaT(jd) {
    const y = 2000 + (jd - 2451545) / 365.25;
    const p = (t, c) => c.reduceRight((a, k) => a * t + k, 0);
    if (y < 1860) return p(y - 1800, [13.72, -0.332447, 0.0068612, 0.0041116, -0.00037436, 0.0000121272, -0.0000001699, 0.000000000875]);
    if (y < 1900) return p(y - 1860, [7.62, 0.5737, -0.251754, 0.01680668, -0.0004473624, 1 / 233174]);
    if (y < 1920) return p(y - 1900, [-2.79, 1.494119, -0.0598939, 0.0061966, -0.000197]);
    if (y < 1941) return p(y - 1920, [21.20, 0.84493, -0.076100, 0.0020936]);
    if (y < 1961) return p(y - 1950, [29.07, 0.407, -1 / 233, 1 / 2547]);
    if (y < 1986) return p(y - 1975, [45.45, 1.067, -1 / 260, -1 / 718]);
    if (y < 2005) return p(y - 2000, [63.86, 0.3345, -0.060374, 0.0017275, 0.000651814, 0.00002373599]);
    if (y < 2050) return p(y - 2000, [62.92, 0.32217, 0.005589]);
    const u = (y - 1820) / 100; return -20 + 32 * u * u - 0.5628 * (2150 - y);
  }
  const L0 = [[175347046,0,0],[3341656,4.6692568,6283.07585],[34894,4.6261,12566.1517],[3497,2.7441,5753.3849],[3418,2.8289,3.5231],[3136,3.6277,77713.7715],[2676,4.4181,7860.4194],[2343,6.1352,3930.2097],[1324,0.7425,11506.7698],[1273,2.0371,529.691],[1199,1.1096,1577.3435],[990,5.233,5884.927],[902,2.045,26.298],[857,3.508,398.149],[780,1.179,5223.694],[753,2.533,5507.553],[505,4.583,18849.228],[492,4.205,775.523],[357,2.92,0.067],[317,5.849,11790.629],[284,1.899,796.298],[271,0.315,10977.079],[243,0.345,5486.778],[206,4.806,2544.314],[205,1.869,5573.143],[202,2.458,6069.777],[156,0.833,213.299],[132,3.411,2942.463],[126,1.083,20.775],[115,0.645,0.98],[103,0.636,4694.003],[102,0.976,15720.839],[102,4.267,7.114],[99,6.21,2146.17],[98,0.68,155.42],[86,5.98,161000.69],[85,1.3,6275.96],[85,3.67,71430.7],[80,1.81,17260.15],[79,3.04,12036.46],[75,1.76,5088.63],[74,3.5,3154.69],[74,4.68,801.82],[70,0.83,9437.76],[62,3.98,8827.39],[61,1.82,7084.9],[57,2.78,6286.6],[56,4.39,14143.5],[56,3.47,6279.55],[52,0.19,12139.55],[52,1.33,1748.02],[51,0.28,5856.48],[49,0.49,1194.45],[41,5.37,8429.24],[41,2.4,19651.05],[39,6.17,10447.39],[37,6.04,10213.29],[37,2.57,1059.38],[36,1.71,2352.87],[36,1.78,6812.77],[33,0.59,17789.85],[30,0.44,83996.85],[30,2.74,1349.87],[25,3.16,4690.48]];
  const L1 = [[628331966747,0,0],[206059,2.678235,6283.07585],[4303,2.6351,12566.1517],[425,1.59,3.523],[119,5.796,26.298],[109,2.966,1577.344],[93,2.59,18849.23],[72,1.14,529.69],[68,1.87,398.15],[67,4.41,5507.55],[59,2.89,5223.69],[56,2.17,155.42],[45,0.4,796.3],[36,0.47,775.52],[29,2.65,7.11],[21,5.34,0.98],[19,1.85,5486.78],[19,4.97,213.3],[17,2.99,6275.96],[16,0.03,2544.31],[16,1.43,2146.17],[15,1.21,10977.08],[12,2.83,1748.02],[12,3.26,5088.63],[12,5.27,1194.45],[12,2.08,4694],[11,0.77,553.57],[10,1.3,6286.6],[10,4.24,1349.87],[9,2.7,242.73],[9,5.64,951.72],[8,5.3,2352.87],[6,2.65,9437.76],[6,4.67,4690.48]];
  const L2 = [[52919,0,0],[8720,1.0721,6283.0758],[309,0.867,12566.152],[27,0.05,3.52],[16,5.19,26.3],[16,3.68,155.42],[10,0.76,18849.23],[9,2.06,77713.77],[7,0.83,775.52],[5,4.66,1577.34],[4,1.03,7.11],[4,3.44,5573.14],[3,5.14,796.3],[3,6.05,5507.55],[3,1.19,242.73],[3,6.12,529.69],[3,0.31,398.15],[3,2.28,553.57],[2,4.38,5223.69],[2,3.75,0.98]];
  const L3 = [[289,5.844,6283.076],[35,0,0],[17,5.49,12566.15],[3,5.2,155.42],[1,4.72,3.52],[1,5.3,18849.23],[1,5.97,242.73]];
  const L4 = [[114,3.142,0],[8,4.13,6283.08],[1,3.84,12566.15]];
  const L5 = [[1,3.14,0]];
  const series = (terms, tau) => terms.reduce((a, t) => a + t[0] * Math.cos(t[1] + t[2] * tau), 0);
  function sunLongitude(jdUT) {
    const jde = jdUT + deltaT(jdUT) / 86400, tau = (jde - 2451545) / 365250;
    let l = 0;
    [L0, L1, L2, L3, L4, L5].forEach((s, i) => { l += series(s, tau) * Math.pow(tau, i); });
    l = l / 1e8 * 180 / Math.PI + 180;
    const t = tau * 10;
    const om = (125.04452 - 1934.136261 * t) * RAD, ls = (280.4665 + 36000.7698 * t) * RAD, lm = (218.3165 + 481267.8813 * t) * RAD;
    const dpsi = (-17.20 * Math.sin(om) - 1.32 * Math.sin(2 * ls) - 0.23 * Math.sin(2 * lm) + 0.21 * Math.sin(2 * om)) / 3600;
    return norm(l - 0.09033 / 3600 + dpsi - 20.4898 / 3600);
  }
  function timeOfLongitude(target, near) {
    let jd = near;
    for (let i = 0; i < 12; i++) {
      let d = target - sunLongitude(jd);
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      jd += d * 365.2422 / 360;
      if (Math.abs(d) < 1e-7) break;
    }
    return jd;
  }
  function equationOfTime(jdUT) {
    const jde = jdUT + deltaT(jdUT) / 86400, t = (jde - 2451545) / 36525;
    const l0 = norm(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
    const lam = sunLongitude(jdUT) * RAD, eps = (23.4392911 - 0.0130042 * t) * RAD;
    const alpha = norm(Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) / RAD);
    let e = l0 - 0.0057183 - alpha;
    while (e > 180) e -= 360;
    while (e < -180) e += 360;
    return e * 4;
  }
  const TERM = ['춘분','청명','곡우','입하','소만','망종','하지','소서','대서','입추','처서','백로','추분','한로','상강','입동','소설','대설','동지','소한','대한','입춘','우수','경칩'];
  const termName = lon => TERM[Math.floor(norm(lon) / 15) % 24];
  function surroundingJie(ms) {
    const j = jdOf(ms), lam = sunLongitude(j);
    const prevL = norm(15 + 30 * Math.floor((lam - 15) / 30));
    const back = norm(lam - prevL);
    let pj = timeOfLongitude(prevL, j - back * 365.2422 / 360);
    if (pj > j) pj = timeOfLongitude(prevL, pj - 365.2422);
    const nextL = norm(prevL + 30), nj = timeOfLongitude(nextL, pj + 30.4);
    return { prev: { name: termName(prevL), ms: msOf(pj) }, next: { name: termName(nextL), ms: msOf(nj) } };
  }

  // ── 시간대: 벽시계 시각 → 세계시 ──
  const fmtCache = {};
  function offsetMin(tz, ms) {   // 그 순간 tz 의 UTC 와의 차이(분)
    const f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
    const p = {}; f.formatToParts(new Date(ms)).forEach(x => { p[x.type] = +x.value; });
    return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000) / 60000;
  }
  function wallToUTC(y, m, d, h, mi, tz) {
    const w = Date.UTC(y, m - 1, d, h, mi);
    let t = w - offsetMin(tz, w - 9 * 3600000) * 60000;
    for (let i = 0; i < 3; i++) t = w - offsetMin(tz, t) * 60000;
    return t;
  }
  /** 한국 표준시(서머타임 뺀 값, 분). tzdata Asia/Seoul 이력. */
  function seoulStd(ms, total) {
    if (ms < Date.UTC(1908, 2, 31, 15, 32)) return total;                                    // 지방평균시
    if (ms < Date.UTC(1911, 11, 31, 15, 30)) return 510;
    if (ms >= Date.UTC(1954, 2, 20, 15) && ms < Date.UTC(1961, 7, 9, 15)) return 510;
    return 540;
  }

  // ── 간지 ──
  const STEM = ['갑','을','병','정','무','기','경','신','임','계'], STEM_H = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  const BR = ['자','축','인','묘','진','사','오','미','신','유','술','해'], BR_H = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  const ANIMAL = ['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
  const EL = ['목','화','토','금','수'], EL_H = ['木','火','土','金','水'];
  const BR_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  const HIDDEN = [[[8,10],[9,20]],[[9,9],[7,3],[5,18]],[[4,7],[2,7],[0,16]],[[0,10],[1,20]],[[1,9],[9,3],[4,18]],[[4,7],[6,7],[2,16]],[[2,10],[5,9],[3,11]],[[3,9],[1,3],[5,18]],[[4,7],[8,7],[6,16]],[[6,10],[7,20]],[[7,9],[3,3],[4,18]],[[4,7],[0,7],[8,16]]];
  const GOD = ['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
  const STAGE = ['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'];
  const stemEl = s => Math.floor(s / 2);
  const pillar = n => { const k = mod(n, 60); return { s: k % 10, b: k % 12 }; };
  const mk = (s, b) => ({ s: mod(s, 10), b: mod(b, 12) });
  const sexa = p => mod(6 * p.s - 5 * p.b, 60);
  const offset = (p, n) => pillar(sexa(p) + n);
  const tenGod = (t, me) => GOD[mod(stemEl(t) - stemEl(me), 5) * 2 + ((t % 2) === (me % 2) ? 0 : 1)];
  function stage(s, b) {
    const start = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3][s];
    return STAGE[s % 2 === 0 ? mod(b - start, 12) : mod(start - b, 12)];
  }

  /**
   * 사주 원국.
   * input: {year, month, day, lunar, leap, hour(null=모름), minute, male, longitude, tz}
   * opt: {correction: 'none'|'longitude'|'trueSolar', zasi: 'unified'|'split'}
   */
  function chart(input, opt) {
    opt = Object.assign({ correction: 'longitude', zasi: 'unified' }, opt || {});
    const tz = input.tz || 'Asia/Seoul', lon = input.longitude == null ? 126.98 : input.longitude;
    const notes = [];
    let solar;
    if (input.lunar) {
      solar = L.toSolar(input.year, input.month, input.day, !!input.leap);
      if (!solar) throw new Error('그 해에 없는 음력 날짜예요(윤달·30일 확인).');
    } else solar = { year: input.year, month: input.month, day: input.day };
    const chk = L.fromJulianDay(L.julianDay(solar.year, solar.month, solar.day));
    if (chk.month !== solar.month || chk.day !== solar.day) throw new Error('날짜를 확인해 주세요.');
    const lun = L.toLunar(solar.year, solar.month, solar.day);

    const known = input.hour != null;
    const instant = wallToUTC(solar.year, solar.month, solar.day, known ? input.hour : 12, known ? (input.minute || 0) : 0, tz);
    const total = offsetMin(tz, instant);
    const std = tz === 'Asia/Seoul' ? seoulStd(instant, total) : total;
    const dst = Math.round(total - std);
    if (dst > 0) notes.push(`이 날은 서머타임 기간이라 시계 시각에서 ${dst}분을 뺐어요.`);
    if (std === 510) notes.push('이 시기 한국 표준시는 동경 127.5도(UTC+8:30) 기준이었어요.');

    const jd = jdOf(instant);
    const localOff = opt.correction === 'none' ? std : opt.correction === 'trueSolar' ? lon * 4 + equationOfTime(jd) : lon * 4;
    const lc = new Date(instant + localOff * 60000);
    const ly = lc.getUTCFullYear(), lm = lc.getUTCMonth() + 1, ld = lc.getUTCDate(), h = lc.getUTCHours(), mi = lc.getUTCMinutes();

    const jie = surroundingJie(instant);
    const lam = sunLongitude(jd);
    const monthIdx = Math.floor(norm(lam - 315) / 30);
    let sajuYear = solar.year;
    if (solar.month <= 2 && monthIdx >= 10) sajuYear -= 1;
    const yearP = pillar(sajuYear - 4);
    const monthP = mk(yearP.s * 2 + 2 + monthIdx, monthIdx + 2);
    if (!known && (Math.abs(jie.prev.ms - instant) < 86400000 || Math.abs(jie.next.ms - instant) < 86400000))
      notes.push(`태어난 날이 절입일(${jie.prev.name}/${jie.next.name}) 근처예요. 시를 모르면 월주가 바뀔 수 있어요.`);

    let dayJDN = L.julianDay(ly, lm, ld);
    let dayP = pillar(dayJDN + 49), hourP = null;
    if (known) {
      const hb = Math.floor((h * 60 + mi + 60) / 120) % 12;
      if (h >= 23) {
        if (opt.zasi === 'unified') { dayJDN += 1; dayP = pillar(dayJDN + 49); hourP = mk(dayP.s * 2 + hb, hb); }
        else { const nx = pillar(dayJDN + 50); hourP = mk(nx.s * 2 + hb, hb); notes.push('야자시(23~24시) 출생: 일주는 그날, 시주는 다음 날 기준으로 세웠어요.'); }
      } else hourP = mk(dayP.s * 2 + hb, hb);
      const toB = (h * 60 + mi + 60) % 120;
      if (toB < 6 || toB > 114) notes.push(`보정한 시각(${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')})이 시 경계에 가까워 시주가 바뀔 수 있어요.`);
    }

    // 대운: 양남음녀 순행, 다음(이전) 절까지 날 수 ÷ 3
    const forward = (yearP.s % 2 === 0) === !!input.male;
    const days = Math.abs((forward ? jie.next.ms : jie.prev.ms) - instant) / 86400000;
    const years = days / 3, number = Math.max(1, Math.round(years));
    const periods = [];
    for (let i = 1; i <= 10; i++) periods.push({ p: offset(monthP, forward ? i : -i), age: number + (i - 1) * 10, year: solar.year + number + (i - 1) * 10 });

    return {
      solar, lunar: lun, instant, local: known ? { h, m: mi } : null, correction: localOff - total, dst,
      year: yearP, month: monthP, day: dayP, hour: hourP, prevJie: jie.prev, nextJie: jie.next, notes,
      daewoon: { forward, number, preciseAge: years, periods }
    };
  }

  const api = {
    chart, sunLongitude, equationOfTime, surroundingJie, deltaT, wallToUTC, offsetMin,
    pillar, mk, offset, tenGod, stage, STEM, STEM_H, BR, BR_H, ANIMAL, EL, EL_H, BR_EL, HIDDEN,
    stemEl, yearPillar: y => pillar(y - 4), dayPillar: (y, m, d) => pillar(L.julianDay(y, m, d) + 49),
    name: p => STEM[p.s] + BR[p.b], hanja: p => STEM_H[p.s] + BR_H[p.b]
  };
  if (typeof module !== 'undefined') module.exports = api; else root.Saju = api;
})(this);
