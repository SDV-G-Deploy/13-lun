import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const C = require('../www/js/calc.js'), W = require('../www/js/world.js'), WC = require('../www/js/worldcals.js');
let fail = 0;
const eq = (name, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) fail++; console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + ' → ' + JSON.stringify(a) + (ok ? '' : ' (ждали ' + JSON.stringify(b) + ')')); };
const icu = (cal, dn) => Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-' + cal, { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' })
  .formatToParts(new Date(dn * 86400000 + 43200000)).map((p) => [p.type, p.value]));
// Юлианский
eq('14.01.2026 григ = 1.01.2026 юл', W.julianFromDn(C.dn(2026, 1, 14)), { y: 2026, m: 1, d: 1 });
eq('7.01.2027 = Рождество 25.12.2026 юл', W.julianFromDn(C.dn(2027, 1, 7)), { y: 2026, m: 12, d: 25 });
eq('4.10.1582 юл → 14.10.1582 григ', C.fromDn(W.julianToDn(1582, 10, 4)), { y: 1582, m: 10, d: 14 });
// Сплошная сверка с ICU 1900–2100
let bad = { coptic: 0, ethiopic: 0, jul: 0 };
for (let dn = C.dn(1900, 3, 1); dn < C.dn(2100, 2, 28); dn++) {
  const a = W.alexFromDn(dn, W.COPTIC_EPOCH), b = icu('coptic', dn); if (a.y != b.year || a.m != b.month || a.d != b.day) bad.coptic++;
  const e = W.alexFromDn(dn, W.ETHIOPIC_EPOCH), f = icu('ethiopic', dn); if (e.y != f.year || e.m != f.month || e.d != f.day) bad.ethiopic++;
  const j = W.julianFromDn(dn); if (W.julianToDn(j.y, j.m, j.d) !== dn) bad.jul++;
}
eq('Коптский/эфиопский = ICU, юлианский обратим (1900–2100)', bad, { coptic: 0, ethiopic: 0, jul: 0 });
// Таблицы против ICU выборочно
let tb = 0;
for (let dn = C.dn(1900, 6, 1); dn < C.dn(2100, 6, 1); dn += 37) for (const cal of ['hebrew', 'islamic-umalqura', 'chinese', 'persian', 'indian']) { if (cal === 'chinese' && dn >= C.dn(2027, 1, 7) && dn <= C.dn(2027, 3, 8)) continue;
  const t = W.fromTable(cal, dn), r = icu(cal, dn);
  if (cal !== 'hebrew' && (t.m !== r.month || t.d != r.day || t.y != (r.year ?? r.relatedYear))) tb++;
  if (cal === 'hebrew' && (t.d != r.day || t.y != r.year)) tb++;
}
eq('Таблицы = ICU', tb, 0);
eq('Эфиопский Новый год 2026 = 11.09.2026', C.fromDn(W.alexToDn(2019, 1, 1, W.ETHIOPIC_EPOCH)), { y: 2026, m: 9, d: 11 });
// Майя
const m = W.maya(C.dn(2012, 12, 21));
eq('21.12.2012 = 13.0.0.0.0 4 Ахау 3 Канкин', [m.lc, m.tone, m.sign, m.haabMonth, m.haabDay], [[13, 0, 0, 0, 0], 4, 20, 13, 3]);
// Пасха
eq('Пасха 2026 зап. = 5.04', C.fromDn(W.easterGregorian(2026)), { y: 2026, m: 4, d: 5 });
eq('Пасха 2026 правосл. = 12.04', C.fromDn(W.easterJulian(2026)), { y: 2026, m: 4, d: 12 });
eq('Пасха 2027 правосл. = 2.05', C.fromDn(W.easterJulian(2027)), { y: 2027, m: 5, d: 2 });
// Египет, Армения: эпохи
eq('Египет: 26.02.747 до н.э. (юл) = 1 тота 1 г.', W.wandering(W.julianToDn(-746, 2, 26), W.EGYPT_EPOCH), { y: 1, m: 1, d: 1, doy: 0 });
eq('Армения: 11.07.552 (юл) = 1 навасарда 1 г.', W.wandering(W.julianToDn(552, 7, 11), W.ARMEN_EPOCH), { y: 1, m: 1, d: 1, doy: 0 });
// Французский
eq('22.09.1792 = 1 вандемьера I', W.french(C.dn(1792, 9, 22)), { y: 1, m: 1, d: 1, doy: 0 });
eq('9 термидора II = 27.07.1794', (() => { const f = W.french(C.dn(1794, 7, 27)); return [f.y, f.m, f.d]; })(), [2, 11, 9]);
// Бахаи
eq('Навруз бахаи 2026–2028 = 21.03, 21.03, 20.03 (bahai.org)', [2026,2027,2028].map(y=>C.fromDn(W.bahaiNawruz(y)).d), [21,21,20]);
eq('Навруз бахаи 2015 = 21.03', C.fromDn(W.bahaiNawruz(2015)), { y: 2015, m: 3, d: 21 });
const CH = WC.CALS.find((c) => c.id === 'chinese'), NY = (y) => WC.eventsBetween(CH, C.dn(y, 1, 1), C.dn(y, 12, 31)).find((e) => e.ny);
eq('Китайский Новый год 2026–2028 (Гонконгская обсерватория)', [2026, 2027, 2028].map((y) => C.fromDn(NY(y).dn).d), [17, 6, 26]);
const ET = WC.CALS.find((c) => c.id === 'ethiopic'), gen = (y) => WC.eventsBetween(ET, C.dn(y, 1, 1), C.dn(y, 1, 31)).find((e) => /Генна/.test(e.title));
eq('Генна 2027, 2028 = 7 января', [gen(2027), gen(2028)].map((e) => C.fromDn(e.dn).d), [7, 7]);
const RO = WC.CALS.find((c) => c.id === 'roman');
eq('Римские даты', [[3, 15], [9, 1], [2, 24], [2, 25], [2, 29]].map(([m, d]) => RO.conv(W.julianToDn(2028, m, d)).short), ['Idibus Martiis', 'Kalendis Septembribus', 'a.d. bis VI Kalendas Martias', 'a.d. VI Kalendas Martias', 'pridie Kalendas Martias']);
if (fail) { console.log(fail + ' ошибок'); process.exit(1); } else console.log('Все проверки прошли');
