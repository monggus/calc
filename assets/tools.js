// 만 나이·출산 예정일·글자 수·기일 계산의 순수 함수. 화면 없이 node 로도 시험한다(scripts/test_tools.js).
(function (root) {
  const D = root.D || require('./date.js').D;
  const L = root.Lunar || (typeof require !== 'undefined' ? require('./lunar.js') : null);
  const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

  // 만 나이. birth·base 는 날짜 정수(D.fromYMD). 2월 29일생은 평년에 3월 1일에 한 살을 더한다.
  function age(birth, base) {
    const b = D.toYMD(birth), t = D.toYMD(base);
    const bday = y => (b.month === 2 && b.day === 29 && !isLeap(y)) ? D.fromYMD(y, 3, 1) : D.fromYMD(y, b.month, b.day);
    const man = t.year - b.year - (base < bday(t.year) ? 1 : 0);
    let next = bday(t.year); if (next < base) next = bday(t.year + 1);
    return { man, yeon: t.year - b.year, sae: t.year - b.year + 1, days: base - birth + 1, next, toNext: next - base, leapBorn: b.month === 2 && b.day === 29 };
  }

  // 출산 예정일. mode 'lmp'(마지막 생리 시작일, 주기 보정) | 'ovul'(배란·수정일 +266일).
  function due(day, base, mode, cycle) {
    const edd = mode === 'ovul' ? day + 266 : day + 280 + ((cycle || 28) - 28);
    const start = edd - 280; // 임신 0주 0일로 보는 날
    const ga = base - start;
    const at = w => start + w * 7;
    return { edd, start, ga, weeks: Math.floor(ga / 7), rem: ((ga % 7) + 7) % 7, left: edd - base, month: Math.floor(ga / 28) + 1,
      stage: ga < 14 * 7 ? '초기' : ga < 28 * 7 ? '중기' : '후기',
      marks: [['1차 기형아(통합) 검사', at(11), at(14) - 1], ['정밀 초음파', at(20), at(25) - 1], ['임신성 당뇨 검사', at(24), at(29) - 1], ['만삭(출산 가능) 시작', at(37), at(37)], ['출산 예정일', edd, edd], ['42주 · 지연 임신 기준', at(42), at(42)]] };
  }

  // 글자 수. 공백 포함·제외, 바이트(UTF-8, 한글 2바이트 방식), 단어·줄·문단.
  function count(s) {
    const chars = Array.from(s);
    const noSpace = chars.filter(c => !/\s/.test(c)).length;
    const utf8 = new TextEncoder().encode(s).length;
    const twoByte = chars.reduce((a, c) => a + (c.codePointAt(0) < 128 ? 1 : 2), 0);
    const words = (s.trim().match(/\S+/g) || []).length;
    const lines = s === '' ? 0 : s.split(/\r\n|\r|\n/).length;
    const paras = s.split(/\r?\n\s*\r?\n|\n{2,}/).filter(x => x.trim()).length;
    return { all: chars.length, noSpace, utf8, twoByte, words, lines, paras };
  }

  // 기일: 음력 월·일 로 앞으로 n 번의 양력 날짜. 30일이 없는 해는 29일로.
  function giil(lm, ld, deathLunarYear, baseSolarN, n) {
    const t = D.toYMD(baseSolarN), out = [];
    for (let y = t.year - 1; y <= Math.min(2099, t.year + n + 1) && out.length < n; y++) {
      let r = L.toSolar(y, lm, ld, false), note = '';
      if (!r && ld === 30) { r = L.toSolar(y, lm, 29, false); note = '30일 없음 → 29일'; }
      if (!r) continue;
      const sn = D.fromYMD(r.year, r.month, r.day);
      if (sn < baseSolarN) continue;
      out.push({ ly: y, solar: sn, eve: sn - 1, jugi: deathLunarYear ? y - deathLunarYear : null, note });
    }
    return out;
  }

  root.Tools = { age, due, count, giil, isLeap };
  if (typeof module !== 'undefined') module.exports = root.Tools;
})(this);
