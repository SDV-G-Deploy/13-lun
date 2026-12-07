/* 13 Лун — расчётное ядро.
 * Счёт «Закона Времени» (Dreamspell / календарь 13 Лун, Х. Аргуэльес):
 *  - год начинается 26 июля (Магнитная Луна, день 1), 25 июля — День вне времени;
 *  - 29 февраля — «0.0 Хунаб Ку»: в счёт не входит, кин тот же, что 28 февраля;
 *  - опорная точка: 26.07.2026 = Кин 229 (Красная Галактическая Луна), каждый год кин сдвигается на +105.
 * Плюс традиционный (живой) счёт майя-киче по корреляции GMT 584283: 21.12.2012 = 4 Ахау.
 */
(function (root) {
  'use strict';
  const DAY = 86400000;
  const mod = (a, n) => ((a % n) + n) % n;
  const dn = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / DAY);
  const fromDn = (n) => { const t = new Date(n * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
  const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

  // 52 портала галактической активации («Ткацкий станок майя»)
  const GAP = new Set([1, 20, 22, 39, 43, 50, 51, 58, 64, 69, 72, 77, 85, 88, 93, 96,
    106, 107, 108, 109, 110, 111, 112, 113, 114, 115,
    146, 147, 148, 149, 150, 151, 152, 153, 154, 155,
    165, 168, 173, 176, 184, 189, 192, 197, 203, 210, 211, 218, 222, 239, 241, 260]);

  const kinTone = (k) => mod(k - 1, 13) + 1;
  const kinSeal = (k) => mod(k - 1, 20) + 1;
  const kinOf = (seal, tone) => { for (let k = 1; k <= 260; k++) if (kinSeal(k) === seal && kinTone(k) === tone) return k; return 0; };

  /** Кин 26 июля года Y (начало 13-лунного года Y/Y+1) */
  const yearStartKin = (Y) => mod(228 + 105 * (Y - 2026), 260) + 1;
  /** 13-лунный год, в который попадает дата: число Y, если дата между 26.07.Y и 25.07.Y+1 */
  const moonYearOf = (y, m, d) => (m > 7 || (m === 7 && d >= 26)) ? y : y - 1;

  /** Смещение дня от 26 июля (0..364), без 29 февраля */
  function offsetOf(y, m, d) {
    const Y = moonYearOf(y, m, d);
    let n = dn(y, m, d);
    const hunab = (m === 2 && d === 29);
    if (hunab) n -= 1; // 0.0 Хунаб Ку живёт кином 28 февраля
    let off = n - dn(Y, 7, 26);
    if (isLeap(Y + 1) && !hunab && n > dn(Y + 1, 2, 29)) off -= 1;
    return { Y, off, hunab };
  }

  /** Григорианская дата по 13-лунному году и смещению 0..364 */
  function dateFromOffset(Y, off) {
    let n = dn(Y, 7, 26) + off;
    if (isLeap(Y + 1) && n >= dn(Y + 1, 2, 29)) n += 1;
    return fromDn(n);
  }
  const dateOfMoonDay = (Y, moon, day) => dateFromOffset(Y, (moon - 1) * 28 + (day - 1));

  /** Оракул пятой силы */
  function oracle(kin) {
    const s = kinSeal(kin), t = kinTone(kin);
    const guideShift = [0, 0, 12, 4, 16, 8, 0, 12, 4, 16, 8, 0, 12, 4][t];
    const gSeal = mod(s - 1 + guideShift, 20) + 1;
    const aSeal = mod(19 - s - 1, 20) + 1;          // аналог: сумма печатей = 19 (39)
    const apSeal = mod(s - 1 + 10, 20) + 1;         // антипод: +10
    const occ = 261 - kin;                          // оккультный: сумма кинов 261
    return { guide: kinOf(gSeal, t), analog: kinOf(aSeal, t), antipode: kinOf(apSeal, t), occult: occ };
  }

  function kinInfo(kin) {
    const seal = kinSeal(kin), tone = kinTone(kin);
    const ws = Math.floor((kin - 1) / 13);          // 0..19
    const wsStart = ws * 13 + 1;
    return {
      kin, seal, tone,
      color: mod(seal - 1, 4),                      // 0 красный, 1 белый, 2 синий, 3 жёлтый
      family: mod(seal, 5),                         // 0 полярная, 1 кардинальная, 2 центральная, 3 сигнальная, 4 портальная
      cell: Math.floor((seal - 1) / 4),             // 0 вход, 1 хранилище, 2 процесс, 3 выход, 4 матрица
      gap: GAP.has(kin),
      wavespell: ws + 1, wavespellSeal: kinSeal(wsStart), wavespellPos: kin - wsStart + 1,
      castle: Math.floor((kin - 1) / 52),           // 0..4
      season: Math.floor((kin - 1) / 65),           // 0..3
      harmonic: Math.floor((kin - 1) / 4) + 1,
      oracle: oracle(kin),
    };
  }

  /** Всё о дне по 13-лунному счёту */
  function dayInfo(y, m, d) {
    const { Y, off, hunab } = offsetOf(y, m, d);
    const kin = mod(yearStartKin(Y) - 1 + off, 260) + 1;
    const doot = off === 364;
    const moon = doot ? 0 : Math.floor(off / 28) + 1;
    const mday = doot ? 0 : (off % 28) + 1;
    return {
      y, m, d, Y, off, hunab, doot, moon, mday,
      plasma: doot ? -1 : (mday - 1) % 7,         // 0 Дали … 6 Силио
      week: doot ? -1 : Math.floor((mday - 1) / 7), // 0 красная … 3 жёлтая
      yearKin: yearStartKin(Y),
      weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay(),
      ...kinInfo(kin),
      maya: traditional(y, m, d),
      moonPhase: moonPhase(y, m, d),
    };
  }

  /** Живой счёт майя (киче, корреляция GMT): 21.12.2012 = 4 Ахау */
  function traditional(y, m, d) {
    const diff = dn(y, m, d) - dn(2012, 12, 21);
    return { tone: mod(3 + diff, 13) + 1, sign: mod(19 + diff, 20) + 1 };
  }

  /** Фаза Луны (приближённо, ±0.5 дня): возраст в днях 0..29.53 */
  const SYN = 29.530588853;
  function moonAge(y, m, d) {
    const ref = Date.UTC(2000, 0, 6, 18, 14) / DAY;
    const t = Date.UTC(y, m - 1, d, 12) / DAY;
    return mod(t - ref, SYN);
  }
  function moonPhase(y, m, d) {
    const a = moonAge(y, m, d);
    const prev = moonAge(...Object.values(fromDn(dn(y, m, d) - 1)));
    const crossed = (target) => {
      const p = prev, c = a;
      if (target === 0) return c < p; // перешли через новолуние
      return p < target && c >= target;
    };
    let event = null;
    if (crossed(0)) event = 'new';
    else if (crossed(SYN / 2)) event = 'full';
    else if (crossed(SYN / 4)) event = 'q1';
    else if (crossed(SYN * 3 / 4)) event = 'q3';
    const idx = Math.floor(((a / SYN) * 8) + 0.5) % 8;
    return { age: a, illum: (1 - Math.cos(2 * Math.PI * a / SYN)) / 2, idx, event };
  }

  /** Равноденствия и солнцестояния (Миус, средние значения, 2000–3000) → {m,d} по UTC */
  function seasons(y) {
    const Y = (y - 2000) / 1000;
    const jde = [
      2451623.80984 + 365242.37404 * Y + 0.05169 * Y * Y - 0.00411 * Y ** 3 - 0.00057 * Y ** 4,
      2451716.56767 + 365241.62603 * Y + 0.00325 * Y * Y + 0.00888 * Y ** 3 - 0.00030 * Y ** 4,
      2451810.21715 + 365242.01767 * Y - 0.11575 * Y * Y + 0.00337 * Y ** 3 + 0.00078 * Y ** 4,
      2451900.05952 + 365242.74049 * Y - 0.06223 * Y * Y - 0.00823 * Y ** 3 + 0.00032 * Y ** 4,
    ];
    return jde.map((j) => { const t = new Date((j - 2440587.5) * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; });
  }

  /** Следующие даты, когда повторится кин (галактический день рождения) */
  function nextKinDates(kin, fromY, fromM, fromD, count) {
    const out = [];
    let n = dn(fromY, fromM, fromD);
    for (let i = 0; i < 800 && out.length < count; i++, n++) {
      const t = fromDn(n);
      const di = dayInfo(t.y, t.m, t.d);
      if (di.kin === kin && !di.hunab) out.push(t);
    }
    return out;
  }

  const api = { dn, fromDn, isLeap, mod, GAP, kinTone, kinSeal, kinOf, kinInfo, yearStartKin, moonYearOf,
    offsetOf, dateFromOffset, dateOfMoonDay, dayInfo, traditional, moonPhase, seasons, nextKinDates, oracle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Calc = api;
})(this);
