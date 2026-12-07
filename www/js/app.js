/* 13 Лун — интерфейс */
(function () {
  'use strict';
  const C = window.Calc, D = window.D;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k, def) { try { const v = localStorage.getItem('lun.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem('lun.' + k, JSON.stringify(v)); } catch (e) { /* нет хранилища */ } },
  };

  const now = new Date();
  const TODAY = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  const state = { tab: 'today', date: { ...TODAY }, moonY: null, moonN: null, evY: null, evFilter: 'main', open: {}, worldSeg: 'today', calId: null, wdate: { ...TODAY } };
  const WC = window.WorldCals;
  const DEFAULT_PINS = ['julian', 'oldrus', 'hebrew', 'islamic', 'chinese'];
  const pins = () => store.get('pins', DEFAULT_PINS);
  const calById = (id) => WC.CALS.find((c) => c.id === id);
  const INFO = () => window.CAL_INFO || {};

  // ——— имена ———
  const COLOR_KEYS = ['red', 'white', 'blue', 'yellow'];
  function toneAdj(t, g) {
    const T = D.TONES[t];
    if (g === 'm') return T.stem + T.fx;
    if (g === 'f') return T.stem + 'ая';
    return T.stem + (T.stem.endsWith('щ') ? 'ее' : 'ое');
  }
  function kinName(kin) {
    const s = C.kinSeal(kin), t = C.kinTone(kin), S = D.SEALS[s];
    return `${D.COLORS[(s - 1) % 4][S.g]} ${toneAdj(t, S.g)} ${S.name}`;
  }
  const moonName = (n) => `${toneAdj(n, 'f')} Луна ${D.MOONS[n].totem}`;
  const yearName = (Y) => 'Год ' + kinName(C.yearStartKin(Y)).replace(/^(\S+) (\S+) (.+)$/, (m, a, b, c) => genitive(a) + ' ' + genitive(b) + ' ' + genitiveNoun(c));
  function genitive(adj) { // прилагательное → род. падеж
    if (/ий$/.test(adj)) return adj.replace(/ий$/, /[кгх]ий$/.test(adj) ? 'ого' : 'его');
    if (/ый$/.test(adj)) return adj.replace(/ый$/, 'ого');
    if (/яя$/.test(adj)) return adj.replace(/яя$/, 'ей');
    if (/ая$/.test(adj)) return adj.replace(/ая$/, /[жчшщ]ая$/.test(adj) ? 'ей' : 'ой');
    if (/ее$/.test(adj)) return adj.replace(/ее$/, 'его');
    if (/ое$/.test(adj)) return adj.replace(/ое$/, 'ого');
    return adj;
  }
  function genitiveNoun(n) {
    const map = { 'Луна': 'Луны', 'Волшебник': 'Волшебника', 'Буря': 'Бури', 'Семя': 'Семени' };
    return map[n] || n;
  }
  const fmtDate = (t, withYear = true) => `${t.d} ${D.MONTHS_GEN[t.m - 1]}${withYear ? ' ' + t.y : ''}`;
  const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; };
  const days = (n) => `${n}\u00a0${plural(n, 'день', 'дня', 'дней')}`;
  const fmtShort = (t) => `${t.d} ${D.MONTHS_SHORT[t.m - 1]}`;
  const same = (a, b) => a.y === b.y && a.m === b.m && a.d === b.d;
  const addDays = (t, n) => C.fromDn(C.dn(t.y, t.m, t.d) + n);

  function affirmation(kin) {
    const s = C.kinSeal(kin), t = C.kinTone(kin), S = D.SEALS[s], T = D.TONES[t];
    const o = C.oracle(kin);
    const lines = [
      `Я ${T.verb}, чтобы ${S.inf}`,
      `${T.ger} ${S.essAcc}`,
      `Я запечатываю ${D.CELLS[Math.floor((s - 1) / 4)]} ${S.powerGen}`,
      `${T.instr} тоном ${T.powerGen}`,
      o.guide === kin ? 'Меня ведёт моя собственная сила, удвоенная' : `Меня ведёт сила ${D.SEALS[C.kinSeal(o.guide)].powerGen}`,
    ];
    if (C.GAP.has(kin)) lines.push('Я — портал галактической активации, войди в меня');
    return lines;
  }

  // ——— графика ———
  function toneGlyph(t, size = 34, color = 'currentColor') {
    const bars = Math.floor(t / 5), dots = t % 5;
    const w = 40, barH = 5, gap = 3, dotR = 3.2;
    const h = bars * (barH + gap) + (dots ? dotR * 2 + gap : 0);
    let y = 0, out = '';
    if (dots) {
      const total = dots * (dotR * 2) + (dots - 1) * 3.5, x0 = (w - total) / 2 + dotR;
      for (let i = 0; i < dots; i++) out += `<circle cx="${x0 + i * (dotR * 2 + 3.5)}" cy="${dotR}" r="${dotR}" fill="${color}"/>`;
      y = dotR * 2 + gap;
    }
    for (let i = 0; i < bars; i++) out += `<rect x="2" y="${y + i * (barH + gap)}" width="${w - 4}" height="${barH}" rx="2.5" fill="${color}"/>`;
    return `<svg class="tone-glyph" viewBox="0 0 ${w} ${Math.max(h - gap, 1)}" width="${size}" height="${Math.max(h - gap, 1) * size / w}" aria-label="тон ${t}">${out}</svg>`;
  }
  function sealBadge(kin, cls = '') {
    const s = C.kinSeal(kin), t = C.kinTone(kin);
    return `<div class="seal ${COLOR_KEYS[(s - 1) % 4]} ${cls}">
      <div class="seal-tone">${toneGlyph(t)}</div>
      <div class="seal-emoji">${D.SEALS[s].emoji}</div>
    </div>`;
  }

  // ——— события ———
  function personal() { return store.get('birth', null); }
  function birthKin() { const b = personal(); return b ? C.dayInfo(b.y, b.m, b.d).kin : null; }

  function dayEvents(di) {
    const ev = [];
    const t = { y: di.y, m: di.m, d: di.d };
    if (di.doot) ev.push({ type: 'main', icon: '🎨', title: 'День вне времени', sub: 'Праздник мира через культуру. Не принадлежит ни одной луне.', ritual: 'doot' });
    if (di.hunab) ev.push({ type: 'main', icon: '◎', title: '0.0 Хунаб Ку', sub: '29 февраля вне счёта: кин и место в луне — как у 28 февраля.', ritual: 'hunab' });
    if (!di.doot && !di.hunab && di.moon === 1 && di.mday === 1) ev.push({ type: 'main', icon: '🌟', title: 'Галактический Новый год', sub: `Начинается ${yearName(di.Y)}.`, ritual: 'newyear' });
    else if (!di.doot && !di.hunab && di.mday === 1) ev.push({ type: 'moon', icon: D.MOONS[di.moon].emoji, title: `Начало: ${moonName(di.moon)}`, sub: `Лунная церемония. Вопрос луны: «${D.TONES[di.moon].q}»`, ritual: 'moon' });
    if (!di.doot && !di.hunab && di.mday === 28) ev.push({ type: 'moon', icon: '🌗', title: 'Завершение луны', sub: 'День 28: подведи итог и поблагодари луну.', ritual: 'moon' });
    if (!di.hunab) {
      if (di.kin === 1) ev.push({ type: 'main', icon: '🌀', title: 'Новый виток Цолькина — Кин 1', sub: 'Начинается новый 260-дневный цикл и Красный Восточный Замок.', ritual: 'wavespell' });
      else if ((di.kin - 1) % 52 === 0) ev.push({ type: 'main', icon: '🏰', title: `Вход в ${D.CASTLES[di.castle].name.replace('Замок', 'Замок')}`, sub: D.CASTLES[di.castle].text, ritual: 'wavespell' });
      else if (di.tone === 1) ev.push({ type: 'wave', icon: '🌊', title: `Начало волны ${D.SEALS[di.seal].name.replace(/^./, (c) => c)}`, sub: 'Магнитный день: тема следующих 13 дней.', ritual: 'wavespell' });
      if (di.kin === 260) ev.push({ type: 'main', icon: '☀️', title: 'Кин 260 — завершение витка', sub: 'Последний день Цолькина. День итогов и благодарности.', ritual: 'synchro' });
      if (di.gap) ev.push({ type: 'gap', icon: '✦', title: 'Портал галактической активации', sub: 'Один из 52 дней «Ткацкого станка майя».', ritual: 'gap' });
    }
    const ph = di.moonPhase;
    if (ph.event === 'new') ev.push({ type: 'sky', icon: '🌑', title: 'Новолуние (≈)', sub: 'Астрономическая луна: время посева намерений.', ritual: null });
    if (ph.event === 'full') ev.push({ type: 'sky', icon: '🌕', title: 'Полнолуние (≈)', sub: 'Астрономическая луна: пик, проявление, отпускание.', ritual: null });
    const ss = C.seasons(di.y);
    const SN = [['Весеннее равноденствие', '🌸'], ['Летнее солнцестояние', '☀️'], ['Осеннее равноденствие', '🍂'], ['Зимнее солнцестояние', '❄️']];
    ss.forEach((s, i) => { if (same(s, t)) ev.push({ type: 'sky', icon: SN[i][1], title: SN[i][0], sub: 'Точка солнечного года (по UTC).', ritual: 'solstice' }); });
    const tdn0 = C.dn(di.y, di.m, di.d);
    pins().map(calById).filter(Boolean).forEach((c) => WC.eventsBetween(c, tdn0, tdn0).filter((e) => e.dn === tdn0 || e.days <= 8).forEach((e) => ev.push({ type: 'world', icon: c.emoji, title: e.title + WC.dayOf(e, tdn0), sub: `${c.name}: ${e.desc}`, ritual: null, cal: c.id, cont: e.dn !== tdn0 })));
    const bk = birthKin(), b = personal();
    if (bk && di.kin === bk && !di.hunab) ev.push({ type: 'me', icon: '🎂', title: 'Твой галактический день рождения', sub: `Возвращается твой кин ${bk}: ${kinName(bk)}.`, ritual: 'birthday' });
    if (b) {
      const bi = C.dayInfo(b.y, b.m, b.d);
      if (!di.hunab && !bi.hunab && bi.off === di.off && !(b.m === di.m && b.d === di.d && b.y === di.y)) ev.push({ type: 'me', icon: '🎁', title: 'Твой день рождения по 13 Лунам', sub: bi.doot ? 'Ты родился в День вне времени.' : `${moonName(bi.moon)}, день ${bi.mday}.`, ritual: 'birthday' });
    }
    return ev;
  }

  const YEC = {};
  function yearEvents(Y) {
    const key = Y + '|' + pins().join() + '|' + JSON.stringify(personal());
    if (YEC[key]) return YEC[key];
    const out = [];
    for (let off = 0; off < 365; off++) {
      const t = C.dateFromOffset(Y, off);
      const di = C.dayInfo(t.y, t.m, t.d);
      dayEvents(di).filter((e) => !e.cont).forEach((e) => out.push({ ...e, t, di }));
      if (C.isLeap(t.y) && t.m === 2 && t.d === 28) {
        const h = C.dayInfo(t.y, 2, 29);
        dayEvents(h).filter((e) => e.icon === '◎' || e.type === 'sky').forEach((e) => out.push({ ...e, t: { y: t.y, m: 2, d: 29 }, di: h }));
      }
    }
    return (YEC[key] = out);
  }

  // ——— экраны ———
  function render() {
    const hl = state.tab === 'cal' ? 'world' : state.tab;
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === hl));
    const v = $('#view');
    v.innerHTML = ({ today: viewToday, moons: viewMoons, dates: viewDates, rituals: viewRituals, know: viewKnow, me: viewMe, world: viewWorld, cal: viewCal })[state.tab]();
    if (state.tab !== lastView) { window.scrollTo(0, 0); lastView = state.tab; }
  }
  let lastView = null;

  function posLine(di) {
    if (di.doot) return 'День вне времени';
    if (di.hunab) return '0.0 Хунаб Ку · вне счёта';
    return `${moonName(di.moon).replace(/ /g, '\u00a0')} · день\u00a0${di.mday} · ${D.PLASMAS[di.plasma].name}`;
  }

  function viewToday() {
    const t = state.date, di = C.dayInfo(t.y, t.m, t.d), S = D.SEALS[di.seal], T = D.TONES[di.tone];
    const isToday = same(t, TODAY);
    const ev = dayEvents(di);
    const o = di.oracle;
    const P = di.plasma >= 0 ? D.PLASMAS[di.plasma] : null;
    const W = di.week >= 0 ? D.WEEKS[di.week] : null;
    const ph = di.moonPhase;
    const wsPos = Array.from({ length: 13 }, (_, i) => `<span class="ws-dot ${i + 1 === di.wavespellPos ? 'on' : i + 1 < di.wavespellPos ? 'past' : ''}">${i + 1}</span>`).join('');
    const pinned = pins().map(calById).filter(Boolean);
    const tdn = C.dn(t.y, t.m, t.d);
    const worldCard = pinned.length ? `<section class="card world-mini"><div class="wm-head"><h2>В календарях мира</h2><button class="link" data-tab="world">все →</button></div>
      ${pinned.map((c) => { const r = c.conv(tdn); const evs = WC.eventsBetween(c, tdn, tdn); return r ? `<button class="wm-row" data-cal="${c.id}"><span class="wm-ic">${c.emoji}</span><span class="wm-txt"><small>${esc(c.name)}</small><b>${esc(r.text)}</b>${evs.map((e) => `<em>🎉 ${esc(e.title + WC.dayOf(e, tdn))}</em>`).join('')}</span></button>` : ''; }).join('')}
    </section>` : '';
    return `
    <div class="topbar"><span class="brand">13 Лун</span><button class="me-btn" data-tab="me" aria-label="Профиль и напоминания">🧭 Я</button></div>
    <div class="datebar">
      <button class="nav" data-act="prev" aria-label="Назад">‹</button>
      <label class="datepick">
        <span class="dp-main">${D.WEEKDAYS[di.weekday]}, ${fmtDate(t, t.y !== TODAY.y)} <span class="caret">▾</span></span>
        <span class="dp-sub">${esc(posLine(di))}</span>
        <input type="date" id="pick" value="${t.y}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}">
      </label>
      <button class="nav" data-act="next" aria-label="Вперёд">›</button>
    </div>
    ${isToday ? '' : '<button class="chip-btn" data-act="today">↺ К сегодняшнему дню</button>'}
    <section class="hero ${COLOR_KEYS[di.color]}">
      <div class="hero-top">
        ${sealBadge(di.kin, 'big')}
        <div class="hero-title">
          <div class="kin-no">Кин ${di.kin}${di.gap ? ' · <span class="gap-tag">✦ портал</span>' : ''}</div>
          <h1>${kinName(di.kin)}</h1>
          <div class="kw">${S.action} · ${S.power} · ${S.essence}</div>
        </div>
      </div>
      <div class="affirm">${affirmation(di.kin).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
      <div class="quick"><div><span class="lbl">Вопрос дня</span>${esc(T.q)}</div><div><span class="lbl">Практика</span>${esc(S.practice)}</div>${P ? `<div><span class="lbl">Плазма · ${P.name}</span>${esc(P.focus)} — ${esc(P.where)}</div>` : ''}</div>
    </section>

    ${ev.length ? `<section class="card events">${ev.map(evRow).join('')}</section>` : ''}

    <section class="card">
      <h2>Энергия дня</h2>
      <p><b>${D.SEALS[di.seal].name} · ${S.maya}.</b> ${esc(S.desc)}</p>
      <p><b>Тон ${di.tone} — ${T.name}, ${T.power.toLowerCase()}.</b> ${esc(T.desc)}</p>
      <div class="split"><div><span class="lbl">Свет</span>${esc(S.light)}</div><div><span class="lbl">Тень</span>${esc(S.shadow)}</div></div>
    </section>

    ${P ? `<section class="card plasma ${P.color}">
      <h2>Плазма: ${P.name}</h2>
      <div class="kw">${P.focus} · ${P.chakra}</div>
      <p>${esc(P.text)}</p>
      <div class="practice"><span class="lbl">Ритуал</span>${esc(P.practice)}</div>
      <div class="week-line">${W.name} — <b>${W.verb}</b>. ${esc(W.text)}</div>
    </section>` : ''}

    <section class="card">
      <h2>Оракул судьбы</h2>
      <div class="oracle">
        <div class="o-top">${oracleCell(o.guide, 'Ведущий')}</div>
        <div class="o-mid">${oracleCell(o.antipode, 'Антипод')}${oracleCell(di.kin, 'Кин дня', true)}${oracleCell(o.analog, 'Аналог')}</div>
        <div class="o-bot">${oracleCell(o.occult, 'Оккультный')}</div>
      </div>
      <p class="hint">Нажми на кин, чтобы прочитать его.</p>
    </section>

    <section class="card">
      <h2>Волна и замок</h2>
      <p>Волна <b>${D.SEALS[di.wavespellSeal].name}</b> (№ ${di.wavespell} из 20), день ${di.wavespellPos} из 13.</p>
      <div class="ws">${wsPos}</div>
      <p>${D.CASTLES[di.castle].name} — ${D.CASTLES[di.castle].court.toLowerCase()}.</p>
      <p>Земная семья: <b>${D.FAMILIES[di.family].name}</b> — ${D.FAMILIES[di.family].role.toLowerCase()}.</p>
      <p class="muted">${yearName(di.Y)} (${di.Y}/${String((di.Y + 1) % 100).padStart(2, '0')}), Хранитель — кин ${di.yearKin}.</p>
    </section>

    ${worldCard}
    <section class="card sky">
      <h2>Небо и живой счёт майя</h2>
      <p>${D.PHASES[ph.idx]} Луна на небе: ${D.PHASE_NAMES[ph.idx]}, освещено ≈${Math.round(ph.illum * 100)}%.</p>
      <p>По живому счёту майя-киче сегодня <b>${di.maya.tone} ${D.MAYA_SIGNS[di.maya.sign]}</b> (${D.MAYA_MEAN[di.maya.sign]}). Этот счёт ведётся непрерывно тысячелетиями и не совпадает с Dreamspell.</p>
    </section>`;
  }
  function oracleCell(kin, label, center = false) {
    return `<button class="o-cell ${center ? 'center' : ''}" data-kin="${kin}">${sealBadge(kin, 'small')}<span class="o-lbl">${label}</span><span class="o-name">${kin} · ${kinName(kin)}</span></button>`;
  }
  function evRow(e) {
    return `<div class="ev ${e.type}" ${e.ritual ? `data-ritual="${e.ritual}"` : e.cal ? `data-cal="${e.cal}"` : ''}><span class="ev-ic">${e.icon}</span><div><b>${esc(e.title)}</b><div class="ev-sub">${esc(e.sub)}</div></div>${e.ritual || e.cal ? '<span class="ev-go">›</span>' : ''}</div>`;
  }

  function viewMoons() {
    const di = C.dayInfo(state.date.y, state.date.m, state.date.d);
    const Y = state.moonY ?? di.Y;
    const N = state.moonN ?? (di.moon || 13);
    const tdi = C.dayInfo(TODAY.y, TODAY.m, TODAY.d);
    const bk = birthKin();
    const chips = Array.from({ length: 13 }, (_, i) => `<button class="mchip ${i + 1 === N ? 'on' : ''}" data-moon="${i + 1}">${D.MOONS[i + 1].emoji}<span>${i + 1}</span></button>`).join('') +
      `<button class="mchip ${N === 0 ? 'on' : ''}" data-moon="0">🎨<span>ДвВ</span></button>`;
    let body;
    if (N === 0) {
      const t = C.dateFromOffset(Y, 364), d0 = C.dayInfo(t.y, t.m, t.d);
      body = `<section class="card"><h2>День вне времени</h2><p>${fmtDate(t)} · кин ${d0.kin} — ${kinName(d0.kin)}.</p>
        <p>Последний день года, вне лун и недель. Праздник мира через культуру: искусство, прощение, свобода от расписания.</p>
        <button class="chip-btn" data-goto="${t.y}-${t.m}-${t.d}">Открыть день</button></section>`;
    } else {
      const M = D.MOONS[N], first = C.dateOfMoonDay(Y, N, 1), last = C.dateOfMoonDay(Y, N, 28);
      const head = D.PLASMAS.map((p) => `<div class="gh ${p.color}">${p.name}</div>`).join('');
      let cells = '';
      for (let day = 1; day <= 28; day++) {
        const t = C.dateOfMoonDay(Y, N, day), d0 = C.dayInfo(t.y, t.m, t.d);
        const evs = dayEvents(d0).filter((e) => e.type !== 'wave' && e.type !== 'gap');
        const isT = same(t, TODAY), isSel = same(t, state.date);
        const phase = d0.moonPhase.event === 'full' ? '🌕' : d0.moonPhase.event === 'new' ? '🌑' : '';
        cells += `<button class="gc ${COLOR_KEYS[d0.color]} ${d0.gap ? 'gap' : ''} ${isT ? 'today' : ''} ${isSel ? 'sel' : ''} ${bk === d0.kin ? 'bday' : ''}" data-goto="${t.y}-${t.m}-${t.d}">
          <span class="gc-day">${day}</span><span class="gc-greg">${fmtShort(t)}</span>
          <span class="gc-kin">${D.SEALS[d0.seal].emoji}<small>${d0.tone}</small></span>
          ${evs.length || phase ? `<span class="gc-mark">${phase || '•'}</span>` : ''}
        </button>`;
        if (C.isLeap(t.y) && t.m === 2 && t.d === 28) cells += ''; // Хунаб Ку вне сетки
      }
      const hasHunab = C.isLeap(first.y) && C.dn(first.y, 2, 29) > C.dn(first.y, first.m, first.d) && C.dn(first.y, 2, 29) < C.dn(last.y, last.m, last.d) ||
        (C.isLeap(last.y) && C.dn(last.y, 2, 29) > C.dn(first.y, first.m, first.d) && C.dn(last.y, 2, 29) < C.dn(last.y, last.m, last.d));
      body = `
      <section class="card moon-head">
        <div class="mh-emoji">${M.emoji}</div>
        <div><h2>${N}. ${moonName(N)}</h2>
        <div class="kw">${fmtDate(first, false)} — ${fmtDate(last, false)} · ${M.theme}</div></div>
      </section>
      <div class="grid">${head}${cells}</div>
      <div class="legend"><span><i class="lg gapc"></i>портал</span><span><i class="lg todayc"></i>сегодня</span><span>• событие</span><span>🌕🌑 луна на небе</span>${bk ? '<span><i class="lg bdc"></i>твой кин</span>' : ''}</div>
      ${hasHunab ? '<p class="muted">В этой луне есть 29 февраля — 0.0 Хунаб Ку, день вне счёта (не показан в сетке).</p>' : ''}
      <section class="card"><p>${esc(M.text)}</p><div class="q">❓ ${esc(D.TONES[N].q)}</div>
      <div class="practice"><span class="lbl">Ритуал луны</span>${esc(M.ritual)}</div></section>`;
    }
    return `
    <div class="yearbar"><button class="nav" data-act="myprev">‹</button><div><b>${Y}/${String((Y + 1) % 100).padStart(2, '0')}</b><div class="dp-sub">${yearName(Y)}</div></div><button class="nav" data-act="mynext">›</button></div>
    <div class="mchips">${chips}</div>
    ${body}
    ${Y !== tdi.Y || N !== tdi.moon ? '<button class="chip-btn" data-act="mytoday">↺ Текущая луна</button>' : ''}`;
  }

  function viewDates() {
    const Y = state.evY ?? C.dayInfo(TODAY.y, TODAY.m, TODAY.d).Y;
    const F = state.evFilter;
    const all = yearEvents(Y);
    const filters = [['main', 'Главное'], ['world', 'Мир'], ['moon', 'Луны'], ['gap', 'Порталы'], ['wave', 'Волны'], ['sky', 'Небо'], ['me', 'Мои']];
    const list = all.filter((e) => F === 'all' || e.type === F || (F === 'main' && (e.type === 'me')));
    const todayDn = C.dn(TODAY.y, TODAY.m, TODAY.d);
    let nextMarked = false;
    const rows = list.map((e) => {
      const past = C.dn(e.t.y, e.t.m, e.t.d) < todayDn;
      let anchor = '';
      let divider = '';
      if (!past && !nextMarked) { nextMarked = true; anchor = 'id="next-ev"'; if (list.some((x) => C.dn(x.t.y, x.t.m, x.t.d) < todayDn)) divider = '<div class="today-div">Сегодня и дальше</div>'; }
      return divider + `<button class="drow ${e.type} ${past ? 'past' : ''}" ${anchor} data-goto="${e.t.y}-${e.t.m}-${e.t.d}">
        <span class="d-date"><b>${e.t.d}</b>${D.MONTHS_SHORT[e.t.m - 1]}</span>
        <span class="d-ic">${e.icon}</span>
        <span class="d-txt"><b>${esc(e.title)}</b><small>${esc(posLine(e.di))} · кин ${e.di.kin}</small></span>
      </button>`;
    }).join('');
    const meHint = F === 'me' && !personal() ? '<button class="chip-btn" data-tab="me">Укажи дату рождения, чтобы видеть свои дни →</button>' : '';
    return `
    <div class="sticky"><div class="yearbar"><button class="nav" data-act="evprev" aria-label="Предыдущий год">‹</button><div><b>${Y}/${String((Y + 1) % 100).padStart(2, '0')}</b><div class="dp-sub">${yearName(Y)}</div></div><button class="nav" data-act="evnext" aria-label="Следующий год">›</button></div>
    <div class="filters">${filters.map(([k, n]) => `<button class="fchip ${k === F ? 'on' : ''}" data-filter="${k}">${n}</button>`).join('')}</div></div>
    ${meHint}
    <div class="dlist">${rows || '<p class="muted">Нет событий.</p>'}</div>`;
  }

  function viewRituals() {
    return `<h1 class="page-h">Ритуалы</h1>
    <p class="muted pad">Практики сообщества 13 Лун и общие практики солнечного года. Выбирай то, что откликается.</p>
    ${D.RITUALS.map((r) => `<section class="card ritual ${state.open['r_' + r.id] ? 'open' : ''}" id="rit-${r.id}">
      <button class="acc" data-toggle="r_${r.id}"><span class="r-ic">${r.icon}</span><span><b>${esc(r.title)}</b><small>${esc(r.when)}</small></span><span class="chev">⌄</span></button>
      <ol class="acc-body">${r.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    </section>`).join('')}`;
  }

  function viewKnow() {
    const sealsTable = D.SEALS.slice(1).map((S, i) => `<button class="krow" data-kin="${C.kinOf(i + 1, 1)}" data-seal="${i + 1}">
      <span class="seal ${COLOR_KEYS[i % 4]} tiny"><span class="seal-emoji">${S.emoji}</span></span>
      <span><b>${i + 1}. ${D.COLORS[i % 4][S.g]} ${S.name}</b> <i>${S.maya}</i><small>${S.action} · ${S.power} · ${S.essence}</small></span></button>`).join('');
    const tonesTable = D.TONES.slice(1).map((T, i) => `<div class="krow"><span class="tone-cell">${toneGlyph(i + 1, 30)}</span>
      <span><b>${i + 1}. ${T.name} — ${T.power}</b><small>${T.action} · ${T.essence}. ${esc(T.q)}</small></span></div>`).join('');
    const moonsTable = D.MOONS.slice(1).map((M, i) => { const f = C.dateOfMoonDay(2026, i + 1, 1), l = C.dateOfMoonDay(2026, i + 1, 28);
      return `<div class="krow"><span class="big-emoji">${M.emoji}</span><span><b>${i + 1}. ${moonName(i + 1)}</b><small>${fmtShort(f)} – ${fmtShort(l)} · ${M.theme}</small></span></div>`; }).join('');
    const plasmas = D.PLASMAS.map((P, i) => `<div class="krow"><span class="pl-dot ${P.color}">${i + 1}</span><span><b>${P.name} — ${P.focus}</b><small>${P.chakra}; дни ${i + 1}, ${i + 8}, ${i + 15}, ${i + 22}</small></span></div>`).join('');
    const castles = D.CASTLES.map((c) => `<div class="krow"><span class="big-emoji">🏰</span><span><b>${c.name}</b><small>${c.court}. ${c.text}</small></span></div>`).join('');
    const gapGrid = (() => { let s = ''; for (let r = 0; r < 20; r++) for (let c = 0; c < 13; c++) { const k = c * 20 + r + 1; s += `<i class="${C.GAP.has(k) ? 'g' : ''} ${COLOR_KEYS[r % 4]}" title="${k}"></i>`; } return `<div class="tz">${s}</div>`; })();
    const extra = { seals: sealsTable, tones: tonesTable, moons: moonsTable, plasmas, castles, gap: gapGrid };
    const blocks = [
      ...D.KNOW.slice(0, 3).map((k) => ({ id: k.id, title: k.title, html: k.body.map((p) => `<p>${esc(p)}</p>`).join('') })),
      { id: 'tones', title: '13 тонов творения', html: tonesTable },
      { id: 'seals', title: '20 солнечных печатей', html: '<p class="hint">Нажми на печать, чтобы открыть описание.</p>' + sealsTable },
      { id: 'moons', title: '13 лун и их тотемы', html: moonsTable },
      { id: 'plasmas', title: '7 плазм недели', html: plasmas },
      ...D.KNOW.slice(3).map((k) => ({ id: k.id, title: k.title, html: k.body.map((p) => `<p>${esc(p)}</p>`).join('') + (k.id === 'gap' ? extra.gap : '') + (k.id === 'structure' ? castles : '') })),
    ];
    return `<h1 class="page-h">Знания</h1>` + blocks.map((b) => `<section class="card ${state.open['k_' + b.id] ? 'open' : ''}">
      <button class="acc" data-toggle="k_${b.id}"><span><b>${esc(b.title)}</b></span><span class="chev">⌄</span></button>
      <div class="acc-body">${b.html}</div></section>`).join('');
  }

  function viewMe() {
    const b = personal();
    let card = '';
    if (b) {
      const di = C.dayInfo(b.y, b.m, b.d), o = di.oracle, S = D.SEALS[di.seal];
      const next = C.nextKinDates(di.kin, TODAY.y, TODAY.m, TODAY.d, 3);
      card = `
      <section class="hero ${COLOR_KEYS[di.color]}">
        <div class="hero-top">${sealBadge(di.kin, 'big')}<div class="hero-title"><div class="kin-no">Твой кин ${di.kin}${di.gap ? ' · <span class="gap-tag">✦ портал</span>' : ''}</div><h1>${kinName(di.kin)}</h1><div class="kw">${S.action} · ${S.power} · ${S.essence}</div></div></div>
        <div class="affirm">${affirmation(di.kin).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
      </section>
      <section class="card"><h2>О тебе</h2><p>${esc(S.desc)}</p><p><b>Тон ${di.tone} — ${D.TONES[di.tone].name}.</b> ${esc(D.TONES[di.tone].desc)}</p>
        <div class="split"><div><span class="lbl">Дары</span>${esc(S.light)}</div><div><span class="lbl">Ловушки</span>${esc(S.shadow)}</div></div>
        <p>Волна рождения: <b>${D.SEALS[di.wavespellSeal].name}</b>. Земная семья: <b>${D.FAMILIES[di.family].name}</b>. ${D.CASTLES[di.castle].name}.</p>
        <p>По 13 Лунам ты родился: <b>${di.doot ? 'в День вне времени' : di.hunab ? 'в 0.0 Хунаб Ку' : moonName(di.moon) + ', день ' + di.mday}</b>.</p>
        <p class="muted">По живому счёту майя-киче: ${di.maya.tone} ${D.MAYA_SIGNS[di.maya.sign]}.</p>
      </section>
      <section class="card"><h2>Оракул рождения</h2>
        <div class="oracle"><div class="o-top">${oracleCell(o.guide, 'Ведущий')}</div><div class="o-mid">${oracleCell(o.antipode, 'Антипод')}${oracleCell(di.kin, 'Ты', true)}${oracleCell(o.analog, 'Аналог')}</div><div class="o-bot">${oracleCell(o.occult, 'Оккультный')}</div></div></section>
      <section class="card"><h2>Галактические дни рождения</h2>${next.map((t) => `<button class="drow me" data-goto="${t.y}-${t.m}-${t.d}"><span class="d-date"><b>${t.d}</b>${D.MONTHS_SHORT[t.m - 1]}</span><span class="d-ic">🎂</span><span class="d-txt"><b>${fmtDate(t)}</b><small>через ${days(C.dn(t.y, t.m, t.d) - C.dn(TODAY.y, TODAY.m, TODAY.d))}</small></span></button>`).join('')}</section>`;
    }
    const N = window.Notify ? window.Notify.load() : null;
    const tg = (k, label, hint) => `<label class="tgl"><span><b>${label}</b>${hint ? `<small>${hint}</small>` : ''}</span><input type="checkbox" data-nset="${k}" ${N && N[k] ? 'checked' : ''}><i></i></label>`;
    const notifCard = N ? `<section class="card"><h2>Напоминания</h2>
      ${tg('on', 'Включить напоминания', 'Одно уведомление в день, в выбранное время')}
      <div class="${N.on ? '' : 'dim'}">
      <label class="tgl"><span><b>Время</b></span><input type="time" class="field time" data-nset="time" value="${N.time}"></label>
      ${tg('morning', 'Кин и аффирмация дня', 'Каждый день')}
      ${tg('main', 'Главные даты 13 Лун', 'Новый год, День вне времени, Кин 1, замки')}
      ${tg('moon', 'Начало и конец луны', 'Лунная церемония')}
      ${tg('gap', 'Порталы', '52 дня из 260')}
      ${tg('me', 'Мои дни', 'Галактический день рождения')}
      ${tg('world', 'Праздники календарей мира', 'Только закреплённых ★')}
      </div><p class="hint" id="notif-status">${window.Notify.available() ? '' : 'Напоминания работают в приложении на телефоне.'}</p></section>` : '';
    return `<div class="topbar"><button class="link" data-tab="today">‹ Сегодня</button></div><h1 class="page-h">Мой кин</h1>
    <section class="card"><h2>Дата рождения</h2>
      <p class="muted">Хранится только на этом телефоне.</p>
      <input type="date" id="birth" class="field" value="${b ? `${b.y}-${String(b.m).padStart(2, '0')}-${String(b.d).padStart(2, '0')}` : ''}">
      ${b ? '<button class="chip-btn" data-act="clearbirth">Удалить</button>' : ''}
    </section>
    ${card}
    ${notifCard}
    <section class="card"><h2>Кин другого человека</h2><p class="muted">Не сохраняется.</p><input type="date" id="other" class="field"><div id="other-out"></div></section>`;
  }


  // ——— Мир ———
  function viewWorld() {
    const seg = state.worldSeg, t = state.wdate, tdn = C.dn(t.y, t.m, t.d), P = pins();
    const segs = [['today', 'Дата'], ['ny', 'Новые года'], ['history', 'История']].map(([k, n]) => `<button class="fchip ${seg === k ? 'on' : ''}" data-wseg="${k}">${n}</button>`).join('');
    let body = '';
    if (seg === 'today') {
      const groups = [['live', 'Живые календари'], ['folk', 'Народные циклы'], ['history', 'Исторические']];
      body = `<div class="datebar small"><button class="nav" data-act="wprev" aria-label="Предыдущий день">‹</button><label class="datepick"><span class="dp-main">${D.WEEKDAYS[new Date(Date.UTC(t.y, t.m - 1, t.d)).getUTCDay()]}, ${fmtDate(t)}</span><span class="dp-sub">нажми, чтобы выбрать дату</span><input type="date" id="wpick" value="${t.y}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}"></label><button class="nav" data-act="wnext" aria-label="Следующий день">›</button></div>${same(t, TODAY) ? '' : '<button class="chip-btn" data-act="wtoday">↺ Сегодня</button>'}` +
        groups.map(([gk, gn]) => `<h3 class="sec-h">${gn}</h3>` + WC.CALS.filter((c) => c.group === gk).map((c) => {
          const r = c.conv(tdn); if (!r) return '';
          const evs = WC.eventsBetween(c, tdn, tdn), ny = WC.nextNewYear(c, tdn + 1), dleft = ny ? ny.dn - tdn : null;
          return `<div class="wcard"><button class="wc-main" data-cal="${c.id}"><span class="wc-ic">${c.emoji}</span><span class="wc-txt"><small>${esc(c.name)}</small><b>${esc(r.text)}</b><i>${esc(r.sub || '')}</i>
            ${evs.map((e) => `<em>🎉 ${esc(e.title + WC.dayOf(e, tdn))}</em>`).join('')}${ny ? `<span class="wc-ny">Новый год через ${days(dleft)} · ${WC.gStr(ny.dn)}</span>` : ''}</span></button>
            <button class="pin ${P.includes(c.id) ? 'on' : ''}" data-pin="${c.id}" aria-label="Закрепить на главном" aria-pressed="${P.includes(c.id)}">${P.includes(c.id) ? '★' : '☆'}</button></div>`;
        }).join('')).join('') + '<p class="hint pad">★ — показывать календарь на главном экране и его праздники в «Датах» и напоминаниях.</p>';
    } else if (seg === 'ny') {
      const from = C.dn(TODAY.y, TODAY.m, TODAY.d), list = [];
      WC.CALS.forEach((c) => WC.eventsBetween(c, from, from + 365).filter((e) => e.ny).forEach((e) => list.push({ c, e })));
      list.sort((a, b) => a.e.dn - b.e.dn);
      body = '<p class="muted pad">Ближайшие 12 месяцев: когда наступает Новый год в разных календарях.</p>' + list.map(({ c, e }) => { const x = C.fromDn(e.dn); return `<button class="drow world" data-cal="${c.id}"><span class="d-date"><b>${x.d}</b>${D.MONTHS_SHORT[x.m - 1]}</span><span class="d-ic">${c.emoji}</span><span class="d-txt"><b>${esc(e.title)}</b><small>${esc(c.name)} · через ${days(e.dn - from)}</small></span></button>`; }).join('');
    } else {
      const H = window.NY_HISTORY || [];
      body = '<p class="muted pad">Когда начинался год у разных народов. «1 апреля» — это реальный Новый год Сиама (1889–1940) и ассирийский Ха б-Нисан, а вот «французский Новый год 1 апреля» историки считают легендой.</p>' +
        H.map((h) => `<div class="hrow"><b>${esc(h.date)}</b><span>${esc(h.who)}</span><small>${esc(h.when)}${h.note ? ' · ' + esc(h.note) : ''}</small></div>`).join('');
    }
    return `<h1 class="page-h">Календари мира</h1><div class="filters">${segs}</div>${body}`;
  }

  function viewCal() {
    const c = calById(state.calId); if (!c) { state.tab = 'world'; return viewWorld(); }
    const t = state.wdate, tdn = C.dn(t.y, t.m, t.d), r = c.conv(tdn), I = INFO()[c.id] || {}, P = pins();
    const month = ['buddhist', 'japanese', 'assyrian', 'celtic'].includes(c.id) ? null : WC.monthOf(c, tdn);
    const from = C.dn(TODAY.y, TODAY.m, TODAY.d), ev = WC.eventsBetween(c, from, from + 365);
    const mHead = month ? (() => { const a = c.conv(month[0].dn), b = C.fromDn(month[0].dn), e2 = C.fromDn(month[month.length - 1].dn); return `<div class="cg-head"><b>${esc((a && a.text || '').replace(/^\S+\s/, '').replace(/^(день )/, ''))}</b><small>${fmtShort(b)} — ${fmtShort(e2)} · ${month.length} дн.</small></div>`; })() : '';
    const grid = month ? `${mHead}<div class="cgrid">${month.map((x) => { const gd = C.fromDn(x.dn); const has = WC.eventsBetween(c, x.dn, x.dn).length; return `<button class="cg ${x.dn === tdn ? 'sel' : ''} ${x.dn === from ? 'today' : ''} ${has ? 'hol' : ''}" data-wgoto="${gd.y}-${gd.m}-${gd.d}"><b>${x.d}</b><small>${fmtShort(gd)}</small></button>`; }).join('')}</div>
      <div class="legend"><span><i class="lg holc"></i>праздник</span><span><i class="lg todayc"></i>сегодня</span><span><i class="lg selc"></i>выбранный день</span></div>
      <div class="cg-nav"><button class="chip-btn" data-mshift="-1">‹ пред. месяц</button><button class="chip-btn" data-mshift="1">след. месяц ›</button></div>` : '';
    const sec = (title, html) => html ? `<section class="card ${state.open['c_' + c.id + title] ? 'open' : ''}"><button class="acc" data-toggle="c_${c.id}${title}"><span><b>${title}</b></span><span class="chev">⌄</span></button><div class="acc-body">${html}</div></section>` : '';
    const para = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => `<p>${esc(x)}</p>`).join('');
    const lis = (v) => (v && v.length ? `<ul>${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    return `
    <div class="topbar"><button class="link" data-tab="world">‹ Календари мира</button><button class="pin ${P.includes(c.id) ? 'on' : ''}" data-pin="${c.id}">${P.includes(c.id) ? '★ на главном' : '☆ закрепить'}</button></div>
    <section class="hero calhero"><div class="hero-top"><div class="cal-emoji">${c.emoji}</div><div class="hero-title"><div class="kin-no">${fmtDate(t)}</div><h1>${esc(c.name)}</h1></div></div>
      <div class="cal-date">${esc(r ? r.text : 'вне диапазона 1900–2100')}</div><div class="kw">${esc(r && r.sub || '')}</div>${I.tagline ? `<p class="tagline">${esc(I.tagline)}</p>` : ''}</section>
    ${grid}
    <section class="card"><h2>Ближайшие праздники</h2>${ev.length ? ev.map((e) => { const x = C.fromDn(e.dn); return `<button class="drow ${e.ny ? 'ny' : ''}" data-wgoto="${x.y}-${x.m}-${x.d}"><span class="d-date"><b>${x.d}</b>${D.MONTHS_SHORT[x.m - 1]}</span><span class="d-ic">${e.ny ? '🎆' : '•'}</span><span class="d-txt"><b>${esc(e.title)}</b><small class="wrap">${esc(e.desc)}</small></span></button>`; }).join('') : '<p class="muted">Нет данных.</p>'}</section>
    ${sec('История и где используется', para(I.history))}
    ${sec('Счёт лет и Новый год', para(I.era) + para(I.newyear))}
    ${sec('Месяцы и устройство', para(I.months))}
    ${sec('Обряды и обычаи', lis(I.customs))}
    ${sec('Интересные факты', lis(I.facts))}
    ${sec('Что спорно', para(I.doubt))}
    ${I.sources && I.sources.length ? `<p class="hint pad">Источники: ${I.sources.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</a>`).join(', ')}</p>` : ''}`;
  }

  // ——— модальное окно кина ———
  function openKin(kin) {
    const s = C.kinSeal(kin), t = C.kinTone(kin), S = D.SEALS[s], T = D.TONES[t];
    const tm = addDays(TODAY, 1), next = C.nextKinDates(kin, tm.y, tm.m, tm.d, 1)[0];
    $('#sheet-body').innerHTML = `
      <div class="hero ${COLOR_KEYS[(s - 1) % 4]} flat"><div class="hero-top">${sealBadge(kin, 'big')}<div class="hero-title"><div class="kin-no">Кин ${kin}${C.GAP.has(kin) ? ' · <span class="gap-tag">✦ портал</span>' : ''}</div><h1>${kinName(kin)}</h1><div class="kw">${S.action} · ${S.power} · ${S.essence}</div></div></div>
      <div class="affirm">${affirmation(kin).map((l) => `<div>${esc(l)}</div>`).join('')}</div></div>
      <p><b>${S.name} · ${S.maya}.</b> ${esc(S.desc)}</p>
      <p><b>Тон ${t} — ${T.name}.</b> ${esc(T.desc)}</p>
      <div class="split"><div><span class="lbl">Свет</span>${esc(S.light)}</div><div><span class="lbl">Тень</span>${esc(S.shadow)}</div></div>
      ${next ? `<button class="chip-btn" data-goto="${next.y}-${next.m}-${next.d}">Ближайший такой день: ${fmtDate(next)}</button>` : ''}`;
    $('#sheet').classList.add('show'); document.body.classList.add('sheet-open'); $('.sheet-card').scrollTop = 0;
  }
  const closeSheet = () => { $('#sheet').classList.remove('show'); document.body.classList.remove('sheet-open'); };

  // ——— события UI ———
  function go(t) { state.date = t; state.tab = 'today'; closeSheet(); render(); }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act],[data-tab],[data-kin],[data-goto],[data-moon],[data-filter],[data-toggle],[data-ritual],[data-cal],[data-pin],[data-wseg],[data-wgoto],[data-mshift],#sheet-close');
    if (!el) { if (e.target.id === 'sheet') closeSheet(); return; }
    if (el.id === 'sheet-close') return closeSheet();
    if (el.dataset.tab) { state.tab = el.dataset.tab; if (el.dataset.tab === 'moons') { state.moonY = null; state.moonN = null; } render(); if (state.tab === 'dates') setTimeout(() => { const n = document.getElementById('next-ev'); if (n) n.scrollIntoView({ block: 'start' }); const ch = document.querySelector('.fchip.on'); if (ch) ch.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 30); return; }
    if (el.dataset.pin) { const P = pins(), id = el.dataset.pin; store.set('pins', P.includes(id) ? P.filter((x) => x !== id) : [...P, id]); resched(); return render(); }
    if (el.dataset.cal) { state.calId = el.dataset.cal; state.tab = 'cal'; return render(); }
    if (el.dataset.wseg) { state.worldSeg = el.dataset.wseg; return render(); }
    if (el.dataset.wgoto) { const [y, m, d] = el.dataset.wgoto.split('-').map(Number); state.wdate = { y, m, d }; return render(); }
    if (el.dataset.mshift) { const c = calById(state.calId), mo = WC.monthOf(c, C.dn(state.wdate.y, state.wdate.m, state.wdate.d)); const tgt = Number(el.dataset.mshift) > 0 ? mo[mo.length - 1].dn + 1 : mo[0].dn - 1; state.wdate = C.fromDn(tgt); return render(); }
    if (el.dataset.goto) { const [y, m, d] = el.dataset.goto.split('-').map(Number); return go({ y, m, d }); }
    if (el.dataset.kin) return openKin(Number(el.dataset.kin));
    if (el.dataset.moon) { const di = C.dayInfo(state.date.y, state.date.m, state.date.d); state.moonY = state.moonY ?? di.Y; state.moonN = Number(el.dataset.moon); return render(); }
    if (el.dataset.filter) { state.evFilter = el.dataset.filter; render(); setTimeout(() => { const n = document.getElementById('next-ev'); if (n) n.scrollIntoView({ block: 'start' }); const ch = document.querySelector('.fchip.on'); if (ch) ch.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 30); return; }
    if (el.dataset.toggle) { const k = el.dataset.toggle; state.open[k] = !state.open[k]; el.closest('.card').classList.toggle('open', state.open[k]); return; }
    if (el.dataset.ritual) { state.tab = 'rituals'; state.open['r_' + el.dataset.ritual] = true; render(); setTimeout(() => { const n = document.getElementById('rit-' + el.dataset.ritual); if (n) n.scrollIntoView({ block: 'start' }); }, 30); return; }
    const a = el.dataset.act, di = C.dayInfo(state.date.y, state.date.m, state.date.d);
    if (a === 'wprev') state.wdate = addDays(state.wdate, -1);
    if (a === 'wnext') state.wdate = addDays(state.wdate, 1);
    if (a === 'wtoday') state.wdate = { ...TODAY };
    if (a === 'prev') state.date = addDays(state.date, -1);
    if (a === 'next') state.date = addDays(state.date, 1);
    if (a === 'today') state.date = { ...TODAY };
    if (a === 'myprev') state.moonY = (state.moonY ?? di.Y) - 1;
    if (a === 'mynext') state.moonY = (state.moonY ?? di.Y) + 1;
    if (a === 'mytoday') { const t = C.dayInfo(TODAY.y, TODAY.m, TODAY.d); state.moonY = t.Y; state.moonN = t.moon || 13; }
    if (a === 'evprev') state.evY = (state.evY ?? C.dayInfo(TODAY.y, TODAY.m, TODAY.d).Y) - 1;
    if (a === 'evnext') state.evY = (state.evY ?? C.dayInfo(TODAY.y, TODAY.m, TODAY.d).Y) + 1;
    if (a === 'clearbirth') store.set('birth', null);
    render();
  });
  document.addEventListener('change', (e) => {
    const parse = (v) => { const [y, m, d] = v.split('-').map(Number); return y ? { y, m, d } : null; };
    if (e.target.id === 'wpick') { const t = parse(e.target.value); if (t) { state.wdate = t; render(); } }
    if (e.target.id === 'pick') { const t = parse(e.target.value); if (t) { state.date = t; render(); } }
    if (e.target.id === 'birth') { store.set('birth', parse(e.target.value)); resched(); render(); }
    if (e.target.dataset.nset) { const N = window.Notify.load(), k = e.target.dataset.nset; N[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; window.Notify.save(N); resched(true); render(); }
    if (e.target.id === 'other') {
      const t = parse(e.target.value); if (!t) return;
      const di = C.dayInfo(t.y, t.m, t.d);
      $('#other-out').innerHTML = `<button class="drow" data-kin="${di.kin}"><span class="seal ${COLOR_KEYS[di.color]} tiny"><span class="seal-emoji">${D.SEALS[di.seal].emoji}</span></span><span class="d-txt"><b>Кин ${di.kin} · ${kinName(di.kin)}</b><small>Нажми, чтобы прочитать</small></span></button>`;
    }
  });
  // свайп по «Сегодня»
  let sx = null, sy = null;
  document.addEventListener('touchstart', (e) => { if (state.tab !== 'today' || $('#sheet').classList.contains('show') || e.target.closest('.oracle,input,#sheet')) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { state.date = addDays(state.date, dx < 0 ? 1 : -1); render(); }
  }, { passive: true });
  // кнопка «назад» Android


  // ——— напоминания ———
  function buildNotif(t, S) {
    const di = C.dayInfo(t.y, t.m, t.d), ev = dayEvents(di).filter((e) =>
      (S.main && e.type === 'main') || (S.moon && e.type === 'moon') || (S.gap && e.type === 'gap') || (S.me && e.type === 'me') || (S.world && e.type === 'world'));
    if (!S.morning && !ev.length) return null;
    const title = `${D.SEALS[di.seal].emoji} Кин ${di.kin} · ${kinName(di.kin)}${di.gap ? ' ✦' : ''}`;
    const lines = ev.map((e) => `${e.icon} ${e.title}`);
    if (S.morning) lines.push(affirmation(di.kin).slice(0, 2).join(' · '));
    return { title, body: lines.join('\n') };
  }
  let reschedT = null;
  function resched(report) {
    if (!window.Notify || !window.Notify.available()) return;
    clearTimeout(reschedT);
    reschedT = setTimeout(async () => {
      const r = await window.Notify.reschedule(buildNotif).catch((e) => ({ ok: false, reason: String(e) }));
      const st = document.getElementById('notif-status');
      if (report && st) st.textContent = r.ok ? (r.count ? `Запланировано: ${r.count} напоминаний на 45 дней.` : 'Напоминания выключены.') : r.reason === 'denied' ? 'Нет разрешения на уведомления — включи его в настройках Android.' : 'Не удалось запланировать: ' + r.reason;
    }, 400);
  }
  const Cap = window.Capacitor && window.Capacitor.Plugins;
  if (Cap && Cap.App) {
    Cap.App.addListener('backButton', () => {
      if ($('#sheet').classList.contains('show')) closeSheet();
      else if (state.tab === 'cal') { state.tab = 'world'; render(); }
      else if (state.tab !== 'today') { state.tab = 'today'; render(); }
      else if (!same(state.date, TODAY)) { state.date = { ...TODAY }; render(); }
      else Cap.App.exitApp();
    });
    Cap.App.addListener('resume', () => { const n = new Date(); if (n.getDate() !== TODAY.d) location.reload(); else resched(); });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && new Date().getDate() !== TODAY.d) location.reload(); });
  if (window.Notify) window.Notify.onTap((d) => { const [y, m, dd] = d.split('-').map(Number); go({ y, m, d: dd }); });
  resched();

  window.__lun = { state, render, kinName, yearName, affirmation, yearEvents, buildNotif };
  render();
})();
