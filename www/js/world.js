/* 13 Лун — движок календарей мира.
 * Сложные (лунные, лунно-солнечные, персидский, индийский) — по таблицам из ICU (www/js/tables.js, 1899–2101).
 * Остальные — арифметика. Все даты — «дни от 1970-01-01» (dn) по UTC, как в calc.js.
 */
(function (root) {
  'use strict';
  const T = (typeof module !== 'undefined' && module.exports) ? require('./tables.js') : root.TABLES;
  const C = (typeof module !== 'undefined' && module.exports) ? require('./calc.js') : root.Calc;
  const mod = (a, n) => ((a % n) + n) % n;
  const fdiv = Math.floor;
  const JD0 = 2440588; // JD полудня 1970-01-01 → dn 0
  const jdOf = (dn) => dn + JD0;

  // ——— таблицы ———
  const tabs = {};
  function tab(id) {
    if (tabs[id]) return tabs[id];
    const t = T[id], n = t.m.length, start = new Array(n), year = new Array(n);
    let s = t.s, y = t.y0;
    for (let i = 0; i < n; i++) { y += t.yd[i]; year[i] = y; start[i] = s; s += t.d[i]; }
    return (tabs[id] = { start, year, m: t.m, len: t.d, end: s });
  }
  function fromTable(id, dn) {
    const t = tab(id);
    if (dn < t.start[0] || dn >= t.end) return null;
    let lo = 0, hi = t.start.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (t.start[mid] <= dn) lo = mid; else hi = mid - 1; }
    return { y: t.year[lo], m: t.m[lo], d: dn - t.start[lo] + 1, len: t.len[lo], i: lo };
  }
  /** dn для (год, ключ месяца, день) в табличном календаре; null если вне таблицы */
  function toTable(id, y, m, d) {
    const t = tab(id);
    for (let i = 0; i < t.start.length; i++) if (t.year[i] === y && t.m[i] === String(m)) return t.start[i] + d - 1;
    return null;
  }
  /** Все месяцы табличного календаря, начинающиеся в год y */
  function tableYear(id, y) {
    const t = tab(id), out = [];
    for (let i = 0; i < t.start.length; i++) if (t.year[i] === y) out.push({ m: t.m[i], start: t.start[i], len: t.len[i] });
    return out;
  }

  // ——— юлианский ———
  function julianFromDn(dn) { // алгоритм Миуса для юлианского
    const b = jdOf(dn) + 1524, c = fdiv((b - 122.1) / 365.25), d = fdiv(365.25 * c), e = fdiv((b - d) / 30.6001);
    const day = b - d - fdiv(30.6001 * e), m = e < 14 ? e - 1 : e - 13, y = m > 2 ? c - 4716 : c - 4715;
    return { y, m, d: day };
  }
  function julianToDn(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    return fdiv(365.25 * (y + 4716)) + fdiv(30.6001 * (m + 1)) + d - 1524 - JD0;
  }
  const isJulLeap = (y) => mod(y, 4) === 0;

  // ——— коптский / эфиопский (13 месяцев: 12×30 + 5/6) ———
  const COPTIC_EPOCH = 1825030 - JD0;   // 1 тоута 1 г. = 29.08.284 (юл.)
  const ETHIOPIC_EPOCH = 1724221 - JD0; // 1 мескерема 1 г. = 29.08.8 (юл.)
  function alexFromDn(dn, epoch) {
    const y = fdiv((4 * (dn - epoch) + 1463) / 1461);
    const start = epoch + 365 * (y - 1) + fdiv(y / 4);
    const doy = dn - start;
    return { y, m: fdiv(doy / 30) + 1, d: mod(doy, 30) + 1 };
  }
  const alexToDn = (y, m, d, epoch) => epoch + 365 * (y - 1) + fdiv(y / 4) + 30 * (m - 1) + d - 1;

  // ——— блуждающие 365-дневные: египетский (эра Набонассара), древнеармянский ———
  const EGYPT_EPOCH = 1448638 - JD0;   // 1 тота 1 г. Набонассара = 26.02.747 до н.э. (юл.)
  const ARMEN_EPOCH = 1922868 - JD0;   // 1 навасарда 1 г. армянской эры = 11.07.552 (юл.)
  function wandering(dn, epoch) {
    const k = dn - epoch, y = fdiv(k / 365) + 1, doy = mod(k, 365);
    return { y, m: fdiv(doy / 30) + 1, d: mod(doy, 30) + 1, doy };
  }

  // ——— майя ———
  const MAYA_EPOCH = 584283 - JD0; // GMT: 13.0.0.0.0 4 Ахау 8 Кумку = 11.08.3114 до н.э. (григ.)
  function maya(dn) {
    let k = dn - MAYA_EPOCH;
    const baktun = fdiv(k / 144000); k = mod(k, 144000);
    const katun = fdiv(k / 7200); k %= 7200;
    const tun = fdiv(k / 360); k %= 360;
    const winal = fdiv(k / 20), kin = k % 20;
    const days = dn - MAYA_EPOCH;
    const haab = mod(days + 348, 365); // 0.0.0.0.0 = 8 Кумку (17×20+8 = 348)
    return { lc: [baktun, katun, tun, winal, kin], tone: mod(days + 3, 13) + 1, sign: mod(days + 19, 20) + 1, haabMonth: fdiv(haab / 20), haabDay: haab % 20 };
  }

  // ——— Пасха ———
  function easterGregorian(y) { // анонимный григорианский алгоритм
    const a = y % 19, b = fdiv(y / 100), c = y % 100, d = fdiv(b / 4), e = b % 4, f = fdiv((b + 8) / 25), g = fdiv((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = fdiv(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = fdiv((a + 11 * h + 22 * l) / 451);
    const month = fdiv((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return C.dn(y, month, day);
  }
  function easterJulian(y) { // юлианский алгоритм Миуса → dn
    const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
    const month = fdiv((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
    return julianToDn(y, month, day);
  }

  // ——— равноденствие (момент) ———
  function vernalEquinoxJDE(y) {
    const Y = (y - 2000) / 1000;
    return 2451623.80984 + 365242.37404 * Y + 0.05169 * Y * Y - 0.00411 * Y ** 3 - 0.00057 * Y ** 4;
  }
  function autumnEquinoxJDE(y) {
    const Y = (y - 2000) / 1000;
    return 2451810.21715 + 365242.01767 * Y - 0.11575 * Y * Y + 0.00337 * Y ** 3 + 0.00078 * Y ** 4;
  }
  function winterSolsticeJDE(y) {
    const Y = (y - 2000) / 1000;
    return 2451900.05952 + 365242.74049 * Y - 0.06223 * Y * Y - 0.00823 * Y ** 3 + 0.00032 * Y ** 4;
  }
  /** dn дня, на который приходится момент JDE в поясе offsetH (с порогом «до часа cutH местного») */
  function dayOfMoment(jde, offsetH, cutH = 24) {
    const local = jde - 2440587.5 + offsetH / 24; // дни от 1970-01-01 00:00 местного
    const dn = fdiv(local), frac = local - dn;
    return frac * 24 < cutH ? dn : dn + 1;
  }

  // ——— французский республиканский (1 вандемьера — день осеннего равноденствия по Парижу) ———
  function frenchYearStart(gy) { return dayOfMoment(autumnEquinoxJDE(gy), 0.156); }
  function french(dn) {
    const g = C.fromDn(dn);
    let start = frenchYearStart(g.y), gy = g.y;
    if (dn < start) { gy -= 1; start = frenchYearStart(gy); }
    const doy = dn - start;
    return { y: gy - 1791, m: fdiv(doy / 30) + 1, d: mod(doy, 30) + 1, doy };
  }

  // ——— бахаи (с 2015 — Навруз по Тегерану, до заката) ———
  function bahaiNawruz(gy) {
    if (gy < 2015) return C.dn(gy, 3, 21);
    return dayOfMoment(vernalEquinoxJDE(gy), 3.5, 18);
  }
  function bahai(dn) {
    const g = C.fromDn(dn);
    let gy = g.y, start = bahaiNawruz(gy);
    if (dn < start) { gy -= 1; start = bahaiNawruz(gy); }
    const next = bahaiNawruz(gy + 1), yearLen = next - start, doy = dn - start;
    const ha = yearLen - 361; // дни Айям-и-Ха (4 или 5)
    let m, d;
    if (doy < 18 * 19) { m = fdiv(doy / 19) + 1; d = doy % 19 + 1; }
    else if (doy < 18 * 19 + ha) { m = 0; d = doy - 18 * 19 + 1; } // 0 = Айям-и-Ха
    else { m = 19; d = doy - 18 * 19 - ha + 1; }
    return { y: gy - 1843, m, d, start };
  }

  // ——— персидский: Навруз по таблице ———
  const api = {
    fromTable, toTable, tableYear, julianFromDn, julianToDn, isJulLeap, alexFromDn, alexToDn,
    COPTIC_EPOCH, ETHIOPIC_EPOCH, EGYPT_EPOCH, ARMEN_EPOCH, wandering, maya, easterGregorian, easterJulian,
    vernalEquinoxJDE, autumnEquinoxJDE, winterSolsticeJDE, dayOfMoment, french, frenchYearStart, bahai, bahaiNawruz, jdOf,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.World = api;
})(this);
