// node scripts/test_tools.js — tools.js 의 계산을 손으로 구한 값과 맞춰 본다.
const D = require('../assets/date.js').D; globalThis.D = D; globalThis.Lunar = require('../assets/lunar.js');
const T = require('../assets/tools.js'); const assert = require('assert');
const n = (y, m, d) => D.fromYMD(y, m, d); let ok = 0; const t = (name, f) => { f(); ok++; };
// 만 나이
t('생일 전', () => assert.strictEqual(T.age(n(1990, 5, 20), n(2026, 5, 19)).man, 35));
t('생일 당일', () => assert.strictEqual(T.age(n(1990, 5, 20), n(2026, 5, 20)).man, 36));
t('연 나이·세는 나이', () => { const a = T.age(n(1990, 12, 31), n(2026, 1, 1)); assert.deepStrictEqual([a.man, a.yeon, a.sae], [35, 36, 37]); });
t('다음 생일', () => assert.strictEqual(T.age(n(2000, 3, 1), n(2026, 3, 1)).toNext, 0));
t('다음 생일(지남)', () => assert.strictEqual(T.age(n(2000, 3, 1), n(2026, 3, 2)).toNext, 364));
t('윤일생 평년 2/28', () => assert.strictEqual(T.age(n(2000, 2, 29), n(2025, 2, 28)).man, 24));
t('윤일생 평년 3/1', () => assert.strictEqual(T.age(n(2000, 2, 29), n(2025, 3, 1)).man, 25));
t('윤일생 윤년', () => assert.strictEqual(T.age(n(2000, 2, 29), n(2028, 2, 29)).man, 28));
t('태어난 날 1일째', () => assert.strictEqual(T.age(n(2026, 1, 1), n(2026, 1, 1)).days, 1));
// 출산 예정일(네겔레: 2026-01-01 + 280 = 2026-10-08)
t('LMP 280일', () => assert.strictEqual(D.iso(T.due(n(2026, 1, 1), n(2026, 1, 1), 'lmp', 28).edd), '2026-10-08'));
t('주기 35일 +7', () => assert.strictEqual(D.iso(T.due(n(2026, 1, 1), n(2026, 1, 1), 'lmp', 35).edd), '2026-10-15'));
t('배란일 +266', () => assert.strictEqual(D.iso(T.due(n(2026, 1, 15), n(2026, 1, 15), 'ovul').edd), '2026-10-08'));
t('주수', () => { const d = T.due(n(2026, 1, 1), n(2026, 3, 1), 'lmp', 28); assert.deepStrictEqual([d.weeks, d.rem, d.stage], [8, 3, '초기']); });
t('후기·남은 날', () => { const d = T.due(n(2026, 1, 1), n(2026, 8, 1), 'lmp', 28); assert.deepStrictEqual([d.weeks, d.stage, d.left], [30, '후기', 68]); });
// 글자 수
t('한글', () => { const c = T.count('안녕 하세요'); assert.deepStrictEqual([c.all, c.noSpace, c.words, c.utf8, c.twoByte], [6, 5, 2, 16, 11]); });
t('이모지는 한 글자', () => assert.strictEqual(T.count('a😀b').all, 3));
t('줄·문단', () => { const c = T.count('가\n나\n\n다'); assert.deepStrictEqual([c.lines, c.paras], [4, 2]); });
t('빈 글', () => assert.deepStrictEqual(Object.values(T.count('')), [0, 0, 0, 0, 0, 0, 0]));
// 기일: 음력 8월 15일(추석)은 2026-09-25
t('추석 2026', () => { const g = T.giil(8, 15, 2000, n(2026, 1, 1), 3); assert.strictEqual(D.iso(g[0].solar), '2026-09-25'); assert.strictEqual(g[0].jugi, 26); assert.strictEqual(g.length, 3); });
t('기일 전날', () => { const g = T.giil(8, 15, null, n(2026, 1, 1), 1); assert.strictEqual(g[0].eve, g[0].solar - 1); });
t('지난 날은 건너뜀', () => { const g = T.giil(1, 1, null, n(2026, 9, 1), 2); assert.ok(g[0].solar >= n(2026, 9, 1)); assert.strictEqual(D.iso(g[0].solar), '2027-02-07'); });
console.log(`✓ ${ok}개 통과`);
