import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const C = require('../www/js/calc.js');
let fail = 0;
const eq = (name, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) fail++; console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + ' → ' + JSON.stringify(a) + (ok ? '' : ' (ждали ' + JSON.stringify(b) + ')')); };
const pick = (o, ...k) => k.map((x) => o[x]);
eq('26.07.2026 = Кин 229, Луна 1 день 1', pick(C.dayInfo(2026, 7, 26), 'kin', 'moon', 'mday'), [229, 1, 1]);
eq('15.09.2026 = Кин 20, Луна 2 день 24, портал', pick(C.dayInfo(2026, 9, 15), 'kin', 'moon', 'mday', 'gap'), [20, 2, 24, true]);
eq('06.12.2026 = Кин 102, Луна 5 день 22, волна Человека', pick(C.dayInfo(2026, 12, 6), 'kin', 'moon', 'mday', 'wavespellSeal'), [102, 5, 22, 12]);
eq('26.07.2013 = Кин 164', C.dayInfo(2013, 7, 26).kin, 164);
eq('26.07.2025 = Кин 124', C.dayInfo(2025, 7, 26).kin, 124);
eq('21.12.2012 = Кин 207 (Dreamspell)', C.dayInfo(2012, 12, 21).kin, 207);
eq('21.12.2012 = 4 Ахау (счёт киче)', C.traditional(2012, 12, 21), { tone: 4, sign: 20 });
eq('25.07.2026 = День вне времени, Кин 228', pick(C.dayInfo(2026, 7, 25), 'doot', 'kin'), [true, 228]);
const f28 = C.dayInfo(2028, 2, 28), f29 = C.dayInfo(2028, 2, 29), m1 = C.dayInfo(2028, 3, 1);
eq('29.02.2028 = Хунаб Ку с кином 28 февраля', [f29.hunab, f29.kin === f28.kin, m1.kin === (f28.kin % 260) + 1], [true, true, true]);
eq('Оракул Кина 1', C.oracle(1), { guide: 1, analog: 118, antipode: 131, occult: 260 });
eq('Ведущий Кина 2 = Белый Волшебник (14)', C.kinSeal(C.oracle(2).guide), 14);
eq('Обратный счёт: Луна 5 день 22 года 2026 = 06.12.2026', C.dateOfMoonDay(2026, 5, 22), { y: 2026, m: 12, d: 6 });
eq('Обратный счёт через 29.02: Луна 9 день 1 года 2027 = 07.03.2028', C.dateOfMoonDay(2027, 9, 1), { y: 2028, m: 3, d: 7 });
eq('Порталов 52', C.GAP.size, 52);
let sym = true; for (const k of C.GAP) if (!C.GAP.has(261 - k)) sym = false; eq('Порталы симметричны', sym, true);
// сплошная проверка: каждый день +1 кин, кроме 29.02
let prev = C.dayInfo(1990, 1, 1), bad = 0;
for (let n = C.dn(1990, 1, 2); n < C.dn(2060, 1, 1); n++) { const t = C.fromDn(n); const di = C.dayInfo(t.y, t.m, t.d);
  const exp = di.hunab ? prev.kin : (prev.kin % 260) + 1; if (di.kin !== exp) bad++; prev = di; }
eq('Непрерывность 1990–2060', bad, 0);
const s = C.seasons(2026); eq('Равноденствия 2026', s.map((x) => x.m + '.' + x.d), ['3.20', '6.21', '9.23', '12.21']);
if (fail) { console.log(fail + ' ошибок'); process.exit(1); } else console.log('Все проверки прошли');
