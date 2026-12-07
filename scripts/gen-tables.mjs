// Генерирует www/js/tables.js: начала месяцев сложных календарей (1900–2100) из ICU (Node Intl).
// Формат: CAL[id] = { s: первый день (дни от 1970-01-01), y: [год начала], m: [...ключи месяцев], d: [длины] } — компактно, дельтами.
import fs from 'fs';
const DAY = 86400000, from = Date.UTC(1899, 0, 1) / DAY, to = Date.UTC(2101, 11, 31) / DAY;
const defs = {
  hebrew: { opt: { year: 'numeric', month: 'long', day: 'numeric' } },
  'islamic-umalqura': { opt: { year: 'numeric', month: 'numeric', day: 'numeric' } },
  chinese: { opt: { year: 'numeric', month: 'numeric', day: 'numeric' } },
  dangi: { opt: { year: 'numeric', month: 'numeric', day: 'numeric' } },
  persian: { opt: { year: 'numeric', month: 'numeric', day: 'numeric' } },
  indian: { opt: { year: 'numeric', month: 'numeric', day: 'numeric' } },
};
const out = {};
for (const [cal, { opt }] of Object.entries(defs)) {
  const f = new Intl.DateTimeFormat('en-u-ca-' + cal, { timeZone: 'UTC', ...opt });
  const rows = []; let prevKey = null;
  for (let n = from; n <= to; n++) {
    const p = Object.fromEntries(f.formatToParts(new Date(n * DAY + 12 * 3600000)).map((x) => [x.type, x.value]));
    const y = Number(p.year ?? p.relatedYear), m = p.month, d = Number(p.day);
    const key = y + '|' + m;
    if (key !== prevKey) {
      if (d !== 1 && rows.length) throw new Error(cal + ' month start not day 1 at ' + n);
      if (d === 1) rows.push([n, y, m]);
      prevKey = key;
    }
  }
  // длины
  const lens = rows.map((r, i) => (i + 1 < rows.length ? rows[i + 1][0] - r[0] : 0));
  rows.pop(); lens.pop();
  out[cal] = { s: rows[0][0], y0: rows[0][1], m: rows.map((r) => r[2]), d: lens, yd: rows.map((r, i) => (i ? r[1] - rows[i - 1][1] : 0)) };
}
// Поправки там, где ICU расходится с официальными таблицами (Гонконгская обсерватория, проверено 07.12.2026)
const FIX = { chinese: [[Date.UTC(2027, 1, 7) / DAY, -1]] }; // Новый год 2027 = 6 февраля (новолуние 23:56 по Пекину)
for (const [cal, list] of Object.entries(FIX)) for (const [startDn, shift] of list) {
  const t = out[cal]; let s = t.s, i = 0;
  for (; i < t.d.length; i++) { if (s === startDn) break; s += t.d[i]; }
  if (i === t.d.length) throw new Error('fix not found ' + cal);
  t.d[i - 1] += shift; t.d[i] -= shift;
}
// сжать: m как строка-словарь
const js = '/* Сгенерировано scripts/gen-tables.mjs из ICU — не править вручную */\n(function(r){var T=' + JSON.stringify(out) + ';if(typeof module!=="undefined"&&module.exports)module.exports=T;else r.TABLES=T;})(this);\n';
fs.writeFileSync('www/js/tables.js', js);
console.log('bytes', js.length, Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.m.length])));
