// 한국 음력 계산. 일결 iPhone 앱 LunarCalc.swift 를 그대로 옮김(합삭·중기를 천문 공식으로 구해 한국 시각 +9 날짜로 나눔).
// Meeus, Astronomical Algorithms 25·49장. 브라우저 안에서만 계산하고 어디에도 보내지 않는다.
(function (root) {
  const OFFSET = 9;
  const rad = d => d * Math.PI / 180;
  function deltaT(jd) {
    const y = 2000 + (jd - 2451545) / 365.25, t = y - 2000;
    if (y < 2005) return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t * t * t + 0.000651814 * t * t * t * t + 0.00002373599 * t * t * t * t * t;
    if (y < 2050) return 62.92 + 0.32217 * t + 0.005589 * t * t;
    const u = (y - 1820) / 100;
    return -20 + 32 * u * u - 0.5628 * (2150 - y);
  }
  function newMoonJD(k) {
    const t = k / 1236.85, t2 = t * t, t3 = t2 * t, t4 = t3 * t;
    const e = 1 - 0.002516 * t - 0.0000074 * t2;
    const m = rad(2.5534 + 29.10535670 * k - 0.0000014 * t2 - 0.00000011 * t3);
    const mp = rad(201.5643 + 385.81693528 * k + 0.0107582 * t2 + 0.00001238 * t3 - 0.000000058 * t4);
    const f = rad(160.7108 + 390.67050284 * k - 0.0016118 * t2 - 0.00000227 * t3 + 0.000000011 * t4);
    const om = rad(124.7746 - 1.56375588 * k + 0.0020672 * t2 + 0.00000215 * t3);
    const s = Math.sin;
    const terms = [
      -0.40720 * s(mp), 0.17241 * e * s(m), 0.01608 * s(2 * mp), 0.01039 * s(2 * f),
      0.00739 * e * s(mp - m), -0.00514 * e * s(mp + m), 0.00208 * e * e * s(2 * m), -0.00111 * s(mp - 2 * f),
      -0.00057 * s(mp + 2 * f), 0.00056 * e * s(2 * mp + m), -0.00042 * s(3 * mp), 0.00042 * e * s(m + 2 * f),
      0.00038 * e * s(m - 2 * f), -0.00024 * e * s(2 * mp - m), -0.00017 * s(om), -0.00007 * s(mp + 2 * m),
      0.00004 * s(2 * mp - 2 * f), 0.00004 * s(3 * m), 0.00003 * s(mp + m - 2 * f), 0.00003 * s(2 * mp + 2 * f),
      -0.00003 * s(mp + m + 2 * f), 0.00003 * s(mp - m + 2 * f), -0.00002 * s(mp - m - 2 * f), -0.00002 * s(3 * mp + m), 0.00002 * s(4 * mp),
    ];
    let c = terms.reduce((a, b) => a + b, 0);
    const planets = [
      [299.77 + 0.107408 * k - 0.009173 * t2, 0.000325], [251.88 + 0.016321 * k, 0.000165], [251.83 + 26.651886 * k, 0.000164],
      [349.42 + 36.412478 * k, 0.000126], [84.66 + 18.206239 * k, 0.000110], [141.74 + 53.303771 * k, 0.000062],
      [207.14 + 2.453732 * k, 0.000060], [154.84 + 7.306860 * k, 0.000056], [34.52 + 27.261239 * k, 0.000047],
      [207.19 + 0.121824 * k, 0.000042], [291.34 + 1.844379 * k, 0.000040], [161.72 + 24.198154 * k, 0.000037],
      [239.56 + 25.513099 * k, 0.000035], [331.55 + 3.592518 * k, 0.000023],
    ];
    for (const [deg, w] of planets) c += w * Math.sin(rad(deg));
    const jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * t2 - 0.000000150 * t3 + 0.00000000073 * t4 + c;
    return jde - deltaT(jde) / 86400;
  }
  function sunLongitude(jd) {
    const jde = jd + deltaT(jd) / 86400, t = (jde - 2451545) / 36525;
    const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;
    const m = rad(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
    const c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(m) + (0.019993 - 0.000101 * t) * Math.sin(2 * m) + 0.000289 * Math.sin(3 * m);
    const om = rad(125.04 - 1934.136 * t);
    const lon = (l0 + c - 0.00569 - 0.00478 * Math.sin(om)) % 360;   // Swift truncatingRemainder 와 같은 부호 규칙
    return (lon + 360) % 360;
  }
  const localDay = jd => Math.floor(jd + 0.5 + OFFSET / 24);
  const dayStartJD = day => day - 0.5 - OFFSET / 24;
  function kOnOrBefore(day) {
    let k = Math.floor((day - 2451550.1) / 29.530588861);
    while (localDay(newMoonJD(k + 1)) <= day) k += 1;
    while (localDay(newMoonJD(k)) > day) k -= 1;
    return k;
  }
  function julianDay(y, m, d) {   // 정수 나눗셈은 Swift 처럼 0 쪽으로 자른다(양수 범위라 floor 와 같음)
    const a = Math.trunc((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.trunc((153 * mm + 2) / 5) + 365 * yy + Math.trunc(yy / 4) - Math.trunc(yy / 100) + Math.trunc(yy / 400) - 32045;
  }
  function fromJulianDay(j) {
    const a = j + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
    const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return { year: 100 * b + d - 4800 + Math.floor(m / 10), month: m + 3 - 12 * Math.floor(m / 10), day: e - Math.floor((153 * m + 2) / 5) + 1 };
  }
  function winterSolsticeDay(year) {
    let jd = julianDay(year, 12, 21);
    for (let i = 0; i < 6; i++) {
      let diff = 270 - sunLongitude(jd);
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      jd += diff / 0.9856;
    }
    return localDay(jd);
  }
  const cell = day => Math.floor(sunLongitude(dayStartJD(day)) / 30);
  const hasZhongqi = (start, next) => cell(start) !== cell(next);
  const cache = new Map();
  // 전년 동지가 든 달(11월)부터 이듬해 11월 전까지의 달들. 마지막 원소 뒤에 다음 달 시작일(end)을 붙여 둔다.
  function months(year) {
    if (cache.has(year)) return cache.get(year);
    const k0 = kOnOrBefore(winterSolsticeDay(year - 1)), k1 = kOnOrBefore(winterSolsticeDay(year));
    const n = k1 - k0;
    const starts = [];
    for (let i = 0; i <= n; i++) starts.push(localDay(newMoonJD(k0 + i)));
    let leapUsed = n !== 13, number = 11;
    const out = [];
    for (let i = 0; i < n; i++) {
      if (i === 0) { out.push({ start: starts[0], end: starts[1], number: 11, leap: false }); continue; }
      const isLeap = !leapUsed && !hasZhongqi(starts[i], starts[i + 1]);
      if (isLeap) leapUsed = true; else number = number % 12 + 1;
      out.push({ start: starts[i], end: starts[i + 1], number, leap: isLeap });
    }
    cache.set(year, out);
    return out;
  }
  // 양력 → 음력 {year, month, day, leap, daysInMonth}
  function toLunar(year, month, day) {
    const jd = julianDay(year, month, day);
    const y = jd >= localDay(newMoonJD(kOnOrBefore(winterSolsticeDay(year)))) ? year + 1 : year;
    const list = months(y);
    let m = null;
    for (const x of list) if (x.start <= jd) m = x;
    const lunarYear = m.number >= 11 ? y - 1 : y;
    return { year: lunarYear, month: m.number, day: jd - m.start + 1, leap: m.leap, daysInMonth: m.end - m.start };
  }
  // 음력 → 양력. 없는 날(윤달이 없는 해, 30일이 없는 달)은 null.
  function toSolar(lyear, lmonth, lday, leap) {
    const list = months(lmonth >= 11 ? lyear + 1 : lyear);
    const m = list.find(x => x.number === lmonth && x.leap === !!leap);
    if (!m || lday < 1 || lday > m.end - m.start) return null;
    return fromJulianDay(m.start + lday - 1);
  }
  // 그 음력 해의 윤달(없으면 0). 음력 해 Y 는 months(Y) 의 1~10월과 months(Y+1) 의 11·12월.
  function leapMonthOf(lyear) {
    const a = months(lyear).find(x => x.leap && x.number <= 10);
    const b = months(lyear + 1).find(x => x.leap && x.number >= 11);
    return (a || b) ? (a || b).number : 0;
  }
  const STEMS = '갑을병정무기경신임계', BRANCHES = '자축인묘진사오미신유술해', ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  const ganji = y => STEMS[((y - 4) % 10 + 10) % 10] + BRANCHES[((y - 4) % 12 + 12) % 12];
  const animal = y => ANIMALS[((y - 4) % 12 + 12) % 12];
  const api = { toLunar, toSolar, leapMonthOf, ganji, animal, julianDay, fromJulianDay };
  if (typeof module !== 'undefined') module.exports = api; else root.Lunar = api;
})(this);
