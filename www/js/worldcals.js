/* 13 Лун — календари мира: перевод даты, Новый год, праздники. Тексты о календарях — в CAL_INFO (ниже). */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('./calc.js') : root.Calc;
  const W = isNode ? require('./world.js') : root.World;
  const mod = (a, n) => ((a % n) + n) % n;
  const dn = C.dn;

  const GREG_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const HEB = { Tishri: 'тишрея', Heshvan: 'хешвана', Kislev: 'кислева', Tevet: 'тевета', Shevat: 'швата', 'Adar I': 'адара I', Adar: 'адара', 'Adar II': 'адара II', Nisan: 'нисана', Iyar: 'ияра', Sivan: 'сивана', Tamuz: 'таммуза', Av: 'ава', Elul: 'элула' };
  const ISL = [null, 'мухаррама', 'сафара', 'раби аль-авваля', 'раби ас-сани', 'джумада аль-уля', 'джумада ас-сани', 'раджаба', 'шаабана', 'рамадана', 'шавваля', 'зуль-каады', 'зуль-хиджжи'];
  const PER = [null, 'фарвардина', 'ордибехешта', 'хордада', 'тира', 'мордада', 'шахривара', 'мехра', 'абана', 'азара', 'дея', 'бахмана', 'эсфанда'];
  const IND = [null, 'чайтры', 'вайшакхи', 'джьештхи', 'ашадхи', 'шраваны', 'бхадры', 'ашвины', 'карттики', 'аграхаяны', 'пауши', 'магхи', 'пхалгуны'];
  const COP = [null, 'тоута', 'бабы', 'хатура', 'кияка', 'тубы', 'амшира', 'бармахата', 'бармуды', 'башанса', 'бауны', 'абиба', 'мисры', 'наси'];
  const ETH = [null, 'мескерема', 'тикимта', 'хыдара', 'тахсаса', 'тыра', 'якатита', 'мегабита', 'миязии', 'гынбота', 'сэне', 'хамле', 'нехасе', 'пагуме'];
  const EGY = [null, 'тота', 'паофи', 'атира', 'хойака', 'тиби', 'мехира', 'фаменота', 'фармути', 'пахона', 'пайни', 'эпифи', 'месори'];
  const ARM = [null, 'навасарда', 'хори', 'сахми', 'тре', 'кахоца', 'араца', 'мехекана', 'арега', 'ахекана', 'марери', 'маргаца', 'хротица'];
  const FRE = [null, 'вандемьера', 'брюмера', 'фримера', 'нивоза', 'плювиоза', 'вантоза', 'жерминаля', 'флореаля', 'прериаля', 'мессидора', 'термидора', 'фрюктидора'];
  const FRE_DECADE = ['примиди', 'дуоди', 'триди', 'квартиди', 'квинтиди', 'секстиди', 'септиди', 'октиди', 'нониди', 'декади'];
  const FRE_SANS = ['День добродетели', 'День таланта', 'День труда', 'День мнения', 'День наград', 'День революции'];
  const BAH = ['Айям-и-Ха', 'Баха', 'Джалаль', 'Джамаль', 'Азамат', 'Нур', 'Рахмат', 'Калимат', 'Камаль', 'Асма', 'Иззат', 'Машийят', 'Ильм', 'Кудрат', 'Кауль', 'Масаиль', 'Шараф', 'Султан', 'Мульк', 'Ала'];
  const HAAB = ['Поп', 'Во', 'Сип', 'Соц', 'Сек', 'Шуль', 'Яшкин', 'Моль', 'Чен', 'Яш', 'Сак', 'Кех', 'Мак', 'Канкин', 'Муван', 'Паш', 'Каяб', 'Кумку', 'Уайеб'];
  const TZ = [null, 'Имиш', 'Ик', 'Акбаль', 'Кан', 'Чикчан', 'Кими', 'Маник', 'Ламат', 'Мулук', 'Ок', 'Чуэн', 'Эб', 'Бен', 'Иш', 'Мен', 'Киб', 'Кабан', 'Эцнаб', 'Кавак', 'Ахау'];
  const OLD_RU = ['просинца', 'сеченя', 'сухого', 'березозола', 'травня', 'изока', 'червеня', 'зарева', 'рюеня', 'листопада', 'грудня', 'студеня'];
  const STEMS = ['Деревянн', 'Деревянн', 'Огненн', 'Огненн', 'Землян', 'Землян', 'Металлическ', 'Металлическ', 'Водян', 'Водян'];
  const ANIMALS = [['Крыса', 'f'], ['Бык', 'm'], ['Тигр', 'm'], ['Кролик', 'm'], ['Дракон', 'm'], ['Змея', 'f'], ['Лошадь', 'f'], ['Коза', 'f'], ['Обезьяна', 'f'], ['Петух', 'm'], ['Собака', 'f'], ['Свинья', 'f']];
  const STEM_HZ = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'], BRANCH_HZ = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const COLORS_CN = ['зелён', 'зелён', 'красн', 'красн', 'жёлт', 'жёлт', 'бел', 'бел', 'чёрн', 'чёрн'];
  const adj = (stem, g) => stem + (g === 'm' ? (/[кгх]$/.test(stem) ? 'ий' : /ян$/.test(stem) ? 'ой' : 'ый') : 'ая');
  function cnYear(y) {
    const s = mod(y - 4, 10), b = mod(y - 4, 12), [a, g] = ANIMALS[b];
    return { name: `${adj(STEMS[s], g)} ${a}`, hz: STEM_HZ[s] + BRANCH_HZ[b], color: adj(COLORS_CN[s], g) };
  }
  const CN_NUM = ['', '1-го', '2-го', '3-го', '4-го', '5-го', '6-го', '7-го', '8-го', '9-го', '10-го', '11-го', '12-го'];

  const g = (t) => C.fromDn(t);
  const gStr = (t) => { const x = g(t); return `${x.d} ${GREG_GEN[x.m - 1]}`; };

  // ——— вспомогательные: праздник по дате внутри табличного календаря ———
  function tabDays(id, years, m, d) { return years.map((y) => W.toTable(id, y, m, d)).filter((x) => x != null); }
  const jul = (y, m, d) => W.julianToDn(y, m, d);

  /** Цинмин: 4–5 апреля (формула для 2000–2099) */
  function qingming(y) { const Y = y % 100; return dn(y, 4, Math.floor(Y * 0.2422 + 4.81) - Math.floor(Y / 4)); }
  function seasonsDn(y) { return C.seasons(y).map((s) => dn(s.y, s.m, s.d)); }

  // Каждый календарь: conv(dn) → {text, year, short}; events(gy) → [{dn, title, desc, ny?}]
  const CALS = [
    {
      id: 'julian', name: 'Юлианский (старый стиль)', emoji: '☦️', group: 'live',
      conv(t) { const j = W.julianFromDn(t); return { text: `${j.d} ${GREG_GEN[j.m - 1]} ${j.y}`, short: `${j.d} ${GREG_GEN[j.m - 1]}`, sub: 'ст. ст., разница 13 дней' }; },
      events(gy) {
        const out = [], y = gy;
        const e = W.easterJulian(y);
        out.push({ dn: jul(y - 1, 12, 25) + 0, title: 'Рождество Христово', desc: '25 декабря по старому стилю', skip: true });
        [[jul(y - 1, 12, 25), 'Рождество Христово', '25 декабря ст. ст.'], [jul(y, 1, 1), 'Старый Новый год', '1 января ст. ст.', true], [jul(y, 1, 6), 'Крещение (Богоявление)', '6 января ст. ст.'],
          [jul(y, 3, 25), 'Благовещение', '25 марта ст. ст.'], [e, 'Пасха (православная)', 'Первое воскресенье после весеннего полнолуния, по юлианской пасхалии'],
          [e + 49, 'Троица', '50-й день от Пасхи'], [jul(y, 8, 6), 'Преображение (Яблочный Спас)', '6 августа ст. ст.'], [jul(y, 8, 15), 'Успение Богородицы', '15 августа ст. ст.'],
          [jul(y, 9, 1), 'Церковное новолетие (индикт)', '1 сентября ст. ст. — начало церковного года', true], [jul(y, 10, 1), 'Покров', '1 октября ст. ст.'], [jul(y, 12, 25), 'Рождество Христово', '25 декабря ст. ст.']]
          .forEach(([d, t, s, ny]) => out.push({ dn: d, title: t, desc: s, ny }));
        return out.filter((x) => !x.skip);
      },
    },
    {
      id: 'oldrus', name: 'Древнерусский (от сотворения мира)', emoji: '📜', group: 'history',
      conv(t) {
        const j = W.julianFromDn(t), sep = j.y + (j.m >= 9 ? 5509 : 5508), mar = j.y + (j.m >= 3 ? 5508 : 5507);
        return { text: `${j.d} ${OLD_RU[j.m - 1]} ${sep} лета`, short: `${j.d} ${OLD_RU[j.m - 1]}`, sub: `сентябрьский год ${sep}, мартовский ${mar}` };
      },
      events(gy) {
        const y = gy, e = W.easterJulian(y);
        return [[jul(y, 3, 1), 'Мартовский Новый год', 'Новолетие на Руси до 1492 года — 1 марта ст. ст.', true], [jul(y, 9, 1), 'Сентябрьский Новый год', 'С 1492 по 1699 год — 1 сентября ст. ст. (Семёнов день, «летопроводец»)', true],
          [jul(y - 1, 12, 25), 'Святки и колядки', 'С 25 декабря по 6 января ст. ст.', false, 13], [e - 55, 'Масленица', 'Неделя перед Великим постом: с понедельника по Прощёное воскресенье', false, 7],
          [jul(y, 3, 9), 'Сороки (Жаворонки)', '9 марта ст. ст.: «закликание весны», печенье-жаворонки'], [e + 7, 'Красная горка', 'Фомино воскресенье: хороводы, свадьбы'],
          [jul(y, 4, 23), 'Егорий вешний', '23 апреля ст. ст.: первый выгон скота'], [e + 46, 'Семик', 'Четверг перед Троицей: завивание берёзки'],
          [jul(y, 6, 24), 'Иван Купала', '24 июня ст. ст.: костры, травы, венки на воду'], [jul(y, 7, 20), 'Ильин день', '20 июля ст. ст.: конец лета, запрет купаться'],
          [jul(y, 8, 1), 'Медовый Спас', '1 августа ст. ст.'], [jul(y, 10, 1), 'Покров', '1 октября ст. ст.: первый снег, начало свадеб']]
          .map(([d, t, s, ny, days]) => ({ dn: d, title: t, desc: s, ny, days }));
      },
    },
    {
      id: 'hebrew', name: 'Еврейский', emoji: '✡️', group: 'live',
      conv(t) { const r = W.fromTable('hebrew', t); return r && { text: `${r.d} ${HEB[r.m]} ${r.y}`, short: `${r.d} ${HEB[r.m]}`, sub: `год ${r.y} от сотворения мира` }; },
      events(gy) {
        const H = [gy + 3760, gy + 3761], out = [];
        const add = (m, d, t, s, ny, days) => tabDays('hebrew', H, m, d).forEach((x) => out.push({ dn: x, title: t, desc: s, ny, days }));
        add('Tishri', 1, 'Рош ха-Шана', 'Новый год, 1–2 тишрея: шофар, яблоко с мёдом', true, 2);
        add('Tishri', 10, 'Йом Кипур', 'День искупления: пост и молитва');
        add('Tishri', 15, 'Суккот', 'Праздник кущей, 7 дней в шалаше', false, 7);
        add('Kislev', 25, 'Ханука', '8 дней свечей, с 25 кислева', false, 8);
        add('Shevat', 15, 'Ту би-Шват', 'Новый год деревьев');
        H.forEach((h) => { const a2 = W.toTable('hebrew', h, 'Adar II', 14); const a = a2 ?? W.toTable('hebrew', h, 'Adar', 14); if (a != null) out.push({ dn: a, title: 'Пурим', desc: '14 адара: свиток Эстер, подарки, маскарад' }); });
        add('Nisan', 15, 'Песах', 'Исход из Египта: седер, маца, 7–8 дней', false, 8);
        add('Sivan', 6, 'Шавуот', 'Дарование Торы, 50 дней после Песаха');
        tabDays('hebrew', H, 'Av', 9).forEach((x) => out.push({ dn: mod(x + 4, 7) === 6 ? x + 1 : x, title: 'Тиша бе-Ав', desc: 'День траура по разрушению Храмов (если 9 ава в субботу — переносится на воскресенье)' }));
        return out;
      },
    },
    {
      id: 'islamic', name: 'Исламский (хиджра)', emoji: '☪️', group: 'live',
      conv(t) { const r = W.fromTable('islamic-umalqura', t); return r && { text: `${r.d} ${ISL[r.m]} ${r.y} г. х.`, short: `${r.d} ${ISL[r.m]}`, sub: 'Умм аль-Кура; по наблюдению луны возможен сдвиг ±1 день' }; },
      events(gy) {
        const H0 = W.fromTable('islamic-umalqura', dn(gy, 1, 1)), Hs = H0 ? [H0.y, H0.y + 1] : [], out = [];
        const add = (m, d, t, s, ny, days) => tabDays('islamic-umalqura', Hs, String(m), d).forEach((x) => out.push({ dn: x, title: t, desc: s, ny, days: days === 'month' ? W.fromTable('islamic-umalqura', x).len : days }));
        add(1, 1, 'Новый год хиджры', '1 мухаррама', true); add(1, 10, 'Ашура', '10 мухаррама');
        add(3, 12, 'Мавлид', 'Рождение Пророка (12 раби аль-авваля у суннитов)'); add(7, 27, 'Исра и Мирадж', 'Ночное путешествие, 27 раджаба');
        add(9, 1, 'Рамадан', 'Месяц поста от рассвета до заката', false, 'month'); add(9, 27, 'Ляйлят аль-Кадр', 'Ночь предопределения (чаще всего 27-я)');
        add(10, 1, 'Ураза-байрам (Ид аль-Фитр)', 'Праздник разговения', false, 3); add(12, 9, 'День Арафат', 'Стояние паломников на Арафате'); add(12, 10, 'Курбан-байрам (Ид аль-Адха)', 'Праздник жертвоприношения', false, 4);
        return out;
      },
    },
    {
      id: 'chinese', name: 'Китайский', emoji: '🏮', group: 'live',
      conv(t) {
        const r = W.fromTable('chinese', t); if (!r) return null;
        const leap = /bis/.test(r.m), mn = parseInt(r.m, 10), cy = cnYear(r.y);
        return { text: `${r.d}-й день ${leap ? 'вставного ' : ''}${CN_NUM[mn]} месяца`, short: `${r.d} / ${mn}${leap ? '*' : ''}`, sub: `год ${cy.name} ${cy.hz}` };
      },
      events(gy) {
        const out = [], add = (m, d, t, s, ny) => tabDays('chinese', [gy - 1, gy], String(m), d).forEach((x) => out.push({ dn: x, title: t, desc: s, ny }));
        add(1, 1, 'Праздник Весны (Новый год)', 'Новолуние между 21 января и 20 февраля: семейный ужин, красные конверты, фейерверки', true);
        add(1, 15, 'Праздник фонарей', '15-е число 1-го месяца'); add(5, 5, 'Праздник драконьих лодок', 'Гонки лодок, цзунцзы'); add(7, 7, 'Цикси', 'Китайский день влюблённых');
        add(7, 15, 'Праздник духов', 'Поминовение предков'); add(8, 15, 'Праздник середины осени', 'Полная луна, лунные пряники'); add(9, 9, 'Праздник двойной девятки', 'Восхождение на горы, хризантемы');
        add(12, 8, 'Лаба', 'Каша лаба, подготовка к Новому году');
        out.push({ dn: qingming(gy), title: 'Цинмин', desc: 'День чистого света: уборка могил предков (солнечный сезон)' });
        out.push({ dn: W.dayOfMoment(W.winterSolsticeJDE(gy), 8), title: 'Дунчжи', desc: 'Зимнее солнцестояние по пекинскому времени: пельмени, семейный стол' });
        return out;
      },
    },
    {
      id: 'persian', name: 'Персидский солнечный', emoji: '🌷', group: 'live',
      conv(t) { const r = W.fromTable('persian', t); return r && { text: `${r.d} ${PER[r.m]} ${r.y}`, short: `${r.d} ${PER[r.m]}`, sub: 'солнечная хиджра (Иран, Афганистан)' }; },
      events(gy) {
        const P = [gy - 622, gy - 621], out = [], add = (m, d, t, s, ny) => tabDays('persian', P, String(m), d).forEach((x) => out.push({ dn: x, title: t, desc: s, ny }));
        add(1, 1, 'Навруз', 'Новый год в день весеннего равноденствия: стол хафт-син', true); add(1, 13, 'Сизде-бедар', '13-й день: пикник на природе, зелень сабзе — в реку');
        add(4, 13, 'Тирган', 'Праздник воды'); add(7, 10, 'Мехреган', 'Праздник Митры и урожая (10 мехра; у зороастрийцев — 16 мехра)'); add(9, 30, 'Ночь Ялда', 'Самая длинная ночь: гранаты, арбуз, стихи Хафиза');
        add(11, 10, 'Саде', 'Праздник огня, 50 дней до Навруза');
        P.forEach((p) => { const nz = W.toTable('persian', p + 1, '1', 1); if (nz != null) { let w = nz - 1; while (mod(w + 4, 7) !== 3) w--; const t = w - 1; out.push({ dn: t, title: 'Чахаршанбе-сури', desc: 'Вечер последнего вторника года: прыжки через костёр' }); } });
        return out;
      },
    },
    {
      id: 'ethiopic', name: 'Эфиопский', emoji: '🇪🇹', group: 'live',
      conv(t) { const r = W.alexFromDn(t, W.ETHIOPIC_EPOCH); return { text: `${r.d} ${ETH[r.m]} ${r.y}`, short: `${r.d} ${ETH[r.m]}`, sub: '13 месяцев: 12 × 30 + пагуме' }; },
      events(gy) {
        const E = [gy - 9, gy - 8], out = [], at = (y, m, d) => W.alexToDn(y, m, d, W.ETHIOPIC_EPOCH);
        E.forEach((y) => {
          out.push({ dn: at(y, 1, 1), title: 'Энкутаташ', desc: 'Новый год, 1 мескерема: жёлтые маргаритки адэй-абэба', ny: true });
          out.push({ dn: at(y, 1, 17), title: 'Мескель', desc: 'Обретение Креста: костёр демера' });
          out.push({ dn: at(y, 5, 11), title: 'Тимкат (Крещение)', desc: '11 тыра: процессии с табот' });
        });
        out.push({ dn: jul(gy - 1, 12, 25), title: 'Генна (Рождество)', desc: '29 тахсаса (28-го после года с 6-м днём пагуме) — всегда 7 января' });
        out.push({ dn: W.easterJulian(gy), title: 'Фасика (Пасха)', desc: 'По александрийской пасхалии, совпадает с православной' });
        return out;
      },
    },
    {
      id: 'coptic', name: 'Коптский', emoji: '⛪', group: 'live',
      conv(t) { const r = W.alexFromDn(t, W.COPTIC_EPOCH); return { text: `${r.d} ${COP[r.m]} ${r.y}`, short: `${r.d} ${COP[r.m]}`, sub: 'эра мучеников (с 284 г.)' }; },
      events(gy) {
        const out = [], at = (y, m, d) => W.alexToDn(y, m, d, W.COPTIC_EPOCH);
        [gy - 284, gy - 283].forEach((y) => {
          out.push({ dn: at(y, 1, 1), title: 'Наируз', desc: 'Коптский Новый год, 1 тоута', ny: true });
        });
        out.push({ dn: jul(gy - 1, 12, 25), title: 'Коптское Рождество', desc: '29 кияка — 7 января' });
        return out;
      },
    },
    {
      id: 'indian', name: 'Индийский национальный (Шака)', emoji: '🪷', group: 'live',
      conv(t) { const r = W.fromTable('indian', t); return r && { text: `${r.d} ${IND[r.m]} ${r.y} Шака`, short: `${r.d} ${IND[r.m]}`, sub: `Викрам Самват ≈ ${r.y + 135}` }; },
      events(gy) {
        const out = [];
        tabDays('indian', [gy - 79, gy - 78], '1', 1).forEach((x) => out.push({ dn: x, title: 'Новый год Шака', desc: '1 чайтры — национальный календарь Индии с 1957 года', ny: true }));
        out.push({ dn: dn(gy, 1, 14), title: 'Макар-санкранти (≈)', desc: 'Вход Солнца в сидерический Козерог: 14 или 15 января, зависит от года и региона' });
        out.push({ dn: dn(gy, 4, 14), title: 'Вайсакхи / Вишу / Путханду (≈)', desc: 'Солнечный Новый год многих регионов Индии: 13 или 14 апреля, зависит от года', ny: true });
        return out;
      },
    },
    {
      id: 'buddhist', name: 'Тайский буддийский', emoji: '☸️', group: 'live',
      conv(t) { const x = g(t); return { text: `${x.d} ${GREG_GEN[x.m - 1]} ${x.y + 543} г. Будды`, short: `${x.y + 543} BE`, sub: 'буддийская эра = год + 543' }; },
      events(gy) {
        return [{ dn: dn(gy, 4, 13), title: 'Сонгкран', desc: 'Традиционный Новый год 13–15 апреля: обливание водой', ny: true, days: 3 },
          { dn: dn(gy, 4, 1), title: 'Новый год Сиама (1889–1940)', desc: 'Официальный Новый год Таиланда был 1 апреля до 1941 года' },
          { dn: dn(gy, 1, 1), title: 'Гражданский Новый год', desc: 'С 1941 года', ny: true }];
      },
    },
    {
      id: 'assyrian', name: 'Ассирийский (Акиту)', emoji: '🌾', group: 'live',
      conv(t) { const x = g(t), y = x.y + 4750 + (x.m >= 4 ? 1 : 0) - 1; return { text: `${y} г. ассирийской эры`, short: `${y}`, sub: 'Новый год 1 апреля — Ха б-Нисан' }; },
      events(gy) { return [{ dn: dn(gy, 4, 1), title: 'Ха б-Нисан (Акиту)', desc: 'Ассирийский Новый год 1 апреля: шествия, венки весны. Восходит к вавилонскому празднику Акиту в месяце нисан', ny: true }]; },
    },
    {
      id: 'celtic', name: 'Кельтское колесо года', emoji: '🔥', group: 'folk',
      conv(t) {
        const x = g(t), ev = this.events(x.y).concat(this.events(x.y - 1)).filter((e) => e.dn <= t).sort((a, b) => b.dn - a.dn)[0];
        return { text: ev ? `после: ${ev.title}` : '', short: ev ? ev.title : '', sub: ev ? `с праздника прошло: ${t - ev.dn} д.` : '' };
      },
      events(gy) {
        const s = seasonsDn(gy);
        return [{ dn: dn(gy, 11, 1), title: 'Самайн', desc: 'Кельтский Новый год, начало тёмной половины года (вечер 31 октября)', ny: true },
          { dn: dn(gy, 2, 1), title: 'Имболк', desc: 'Пробуждение весны, день святой Бригиты' }, { dn: dn(gy, 5, 1), title: 'Белтайн', desc: 'Начало светлой половины: костры, майское дерево' },
          { dn: dn(gy, 8, 1), title: 'Лугнасад', desc: 'Праздник первого урожая' },
          { dn: s[3], title: 'Йоль', desc: 'Зимнее солнцестояние (название и место в «колесе» — современная реконструкция)' }, { dn: s[0], title: 'Остара', desc: 'Весеннее равноденствие (неоязыческое название)' },
          { dn: s[1], title: 'Лита', desc: 'Летнее солнцестояние (неоязыческое название)' }, { dn: s[2], title: 'Мабон', desc: 'Осеннее равноденствие (неоязыческое название)' }];
      },
    },
    {
      id: 'maya', name: 'Майя: длинный счёт и Хааб', emoji: '🗿', group: 'live',
      conv(t) { const m = W.maya(t); return { text: `${m.lc.join('.')} · ${m.tone} ${TZ[m.sign]} ${m.haabDay} ${HAAB[m.haabMonth]}`, short: `${m.tone} ${TZ[m.sign]}`, sub: `Хааб: ${m.haabDay} ${HAAB[m.haabMonth]}` }; },
      events(gy) {
        const out = [];
        for (let t = dn(gy, 1, 1); t <= dn(gy, 12, 31); t++) {
          const m = W.maya(t);
          if (m.haabMonth === 0 && m.haabDay === 0) out.push({ dn: t, title: 'Новый год Хааб (0 Поп)', desc: 'Начало 365-дневного года майя', ny: true });
          if (m.haabMonth === 18 && m.haabDay === 0) out.push({ dn: t, title: 'Уайеб', desc: '5 «безымянных» дней перед Новым годом — время осторожности', days: 5 });
          if (m.tone === 8 && m.sign === 11) out.push({ dn: t, title: 'Вашшакиб Бац (8 Чуэн)', desc: 'Священный день хранителей дней киче: посвящение аджкиджей' });
        }
        return out;
      },
    },
    {
      id: 'roman', name: 'Римский (от основания Рима)', emoji: '🏛️', group: 'history',
      conv(t) {
        const j = W.julianFromDn(t), auc = j.y + 753, MON = ['Ianuariis', 'Februariis', 'Martiis', 'Aprilibus', 'Maiis', 'Iuniis', 'Iuliis', 'Augustis', 'Septembribus', 'Octobribus', 'Novembribus', 'Decembribus'];
        const MONA = ['Ianuarias', 'Februarias', 'Martias', 'Apriles', 'Maias', 'Iunias', 'Iulias', 'Augustas', 'Septembres', 'Octobres', 'Novembres', 'Decembres'];
        const late = [3, 5, 7, 10].includes(j.m), non = late ? 7 : 5, id = late ? 15 : 13;
        const lens = [31, W.isJulLeap(j.y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        const R = ['', '', 'pridie', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX'];
        let s;
        if (j.d === 1) s = `Kalendis ${MON[j.m - 1]}`;
        else if (j.d < non) s = (non - j.d === 1 ? 'pridie' : `a.d. ${R[non - j.d + 1]}`) + ` Nonas ${MONA[j.m - 1]}`;
        else if (j.d === non) s = `Nonis ${MON[j.m - 1]}`;
        else if (j.d < id) s = (id - j.d === 1 ? 'pridie' : `a.d. ${R[id - j.d + 1]}`) + ` Idus ${MONA[j.m - 1]}`;
        else if (j.d === id) s = `Idibus ${MON[j.m - 1]}`;
        else if (j.m === 2 && W.isJulLeap(j.y) && j.d >= 24) { const k = 28 - Math.max(j.d - 1, 24) + 2; s = (j.d === 24 ? 'a.d. bis VI' : k === 2 ? 'pridie' : `a.d. ${R[k]}`) + ' Kalendas Martias'; }
        else { const k = lens[j.m - 1] - j.d + 2; s = (k === 2 ? 'pridie' : `a.d. ${R[k]}`) + ` Kalendas ${MONA[j.m % 12]}`; }
        return { text: `${s} ${auc} AUC`, short: s, sub: `${auc} год от основания Рима (юлианская дата)` };
      },
      events(gy) {
        return [[jul(gy, 1, 1), 'Новый год консулов', 'С 153 г. до н.э. консулы вступали в должность 1 января', true], [jul(gy, 3, 1), 'Старый римский Новый год', 'Первоначально год начинался в марте — отсюда «сентябрь» = седьмой'],
          [jul(gy, 2, 15), 'Луперкалии', '15 февраля: очищение'], [jul(gy, 4, 21), 'Парилии', '21 апреля: день основания Рима'], [jul(gy, 12, 17), 'Сатурналии', '17–23 декабря: пиры, подарки, слуги за столом господ', false, 7]]
          .map(([d, t, s, ny, days]) => ({ dn: d, title: t, desc: s, ny, days }));
      },
    },
    {
      id: 'egyptian', name: 'Древнеегипетский гражданский', emoji: '𓂀', group: 'history',
      conv(t) {
        const r = W.wandering(t, W.EGYPT_EPOCH);
        const ep = r.m === 13 ? ['день рождения Осириса', 'день рождения Хора', 'день рождения Сета', 'день рождения Исиды', 'день рождения Нефтиды'][r.d - 1] : null;
        return { text: r.m === 13 ? `${r.d}-й эпагоменальный день (${ep})` : `${r.d} ${EGY[r.m]}`, short: r.m === 13 ? 'эпагомены' : `${r.d} ${EGY[r.m]}`, sub: `${r.y} год эры Набонассара · блуждающий год 365 дней` };
      },
      events(gy) {
        const out = [];
        for (let t = dn(gy, 1, 1); t <= dn(gy, 12, 31); t++) { const r = W.wandering(t, W.EGYPT_EPOCH); if (r.doy === 0) out.push({ dn: t, title: 'Вепет-ренпет', desc: '«Открытие года», 1 тота. Год сползает на день за 4 года относительно Солнца', ny: true }); if (r.doy === 360) out.push({ dn: t, title: 'Эпагомены', desc: '5 дней «над годом» — дни рождения Осириса, Хора, Сета, Исиды, Нефтиды', days: 5 }); }
        return out;
      },
    },
    {
      id: 'armenian', name: 'Древнеармянский', emoji: '🇦🇲', group: 'history',
      conv(t) { const r = W.wandering(t, W.ARMEN_EPOCH); return { text: r.m === 13 ? `${r.d}-й день авелеац` : `${r.d} ${ARM[r.m]}`, short: r.m === 13 ? 'авелеац' : `${r.d} ${ARM[r.m]}`, sub: `${r.y} год армянской эры · 365 дней без високосов` }; },
      events(gy) {
        const out = [];
        for (let t = dn(gy, 1, 1); t <= dn(gy, 12, 31); t++) { const r = W.wandering(t, W.ARMEN_EPOCH); if (r.doy === 0) out.push({ dn: t, title: 'Навасард', desc: 'Древнеармянский Новый год, 1 навасарда', ny: true }); }
        out.push({ dn: dn(gy, 8, 11), title: 'Навасард (современный)', desc: 'Сегодня праздник отмечают 11 августа' });
        return out;
      },
    },
    {
      id: 'french', name: 'Французский республиканский', emoji: '🇫🇷', group: 'history',
      conv(t) {
        const r = W.french(t);
        if (r.m === 13) return { text: `${FRE_SANS[r.d - 1]} (санкюлотиды) ${r.y} г.`, short: 'санкюлотиды', sub: `${r.y} год Республики` };
        return { text: `${r.d} ${FRE[r.m]} ${r.y} г. Республики`, short: `${r.d} ${FRE[r.m]}`, sub: `${FRE_DECADE[(r.d - 1) % 10]}, ${Math.floor((r.d - 1) / 10) + 1}-я декада` };
      },
      events(gy) {
        const s = W.frenchYearStart(gy), sc = s - W.frenchYearStart(gy - 1) - 360;
        return [{ dn: s, title: '1 вандемьера', desc: 'Новый год Республики в день осеннего равноденствия (по Парижу)', ny: true }, { dn: s - sc, title: 'Санкюлотиды', desc: `${sc} праздничных дней в конце года`, days: sc }];
      },
    },
    {
      id: 'bahai', name: 'Бахаи (Бади)', emoji: '✴️', group: 'live',
      conv(t) { const r = W.bahai(t); return { text: r.m === 0 ? `${r.d}-й день Айям-и-Ха ${r.y} г. Б. Э.` : `${r.d} ${BAH[r.m]} ${r.y} г. Б. Э.`, short: r.m === 0 ? 'Айям-и-Ха' : `${r.d} ${BAH[r.m]}`, sub: '19 месяцев по 19 дней' }; },
      events(gy) {
        const n = W.bahaiNawruz(gy), next = W.bahaiNawruz(gy + 1), ha = next - n - 361;
        return [{ dn: n, title: 'Навруз', desc: '1 Баха — Новый год бахаи', ny: true }, { dn: n + 31, title: 'Первый день Ризвана', desc: '13 Джалаля' }, { dn: n + 64, title: 'Провозглашение Баба', desc: '8 Азамата' },
          { dn: n + 69, title: 'Вознесение Бахауллы', desc: '13 Азамата' }, { dn: n + 111, title: 'Мученичество Баба', desc: '17 Рахмата' },
          { dn: n + 342, title: 'Айям-и-Ха', desc: `${ha} дня даров и гостеприимства`, days: ha }, { dn: n + 342 + ha, title: 'Месяц поста (Ала)', desc: '19 дней поста от восхода до заката', days: 19 }];
      },
    },
    {
      id: 'japanese', name: 'Японский (эра Рэйва)', emoji: '🗾', group: 'live',
      conv(t) { const x = g(t); const era = t >= dn(2019, 5, 1) ? ['Рэйва', 2018] : t >= dn(1989, 1, 8) ? ['Хэйсэй', 1988] : ['Сёва', 1925]; return { text: `${x.d} ${GREG_GEN[x.m - 1]} ${x.y - era[1]} г. ${era[0]}`, short: `${x.y - era[1]} ${era[0]}`, sub: 'годы по эре нэнго' }; },
      events(gy) { return [{ dn: dn(gy, 1, 1), title: 'Сёгацу', desc: 'Новый год с 1873 года по григорианскому: колокол 108 ударов, первый визит в храм', ny: true }, { dn: dn(gy, 2, 3), title: 'Сэцубун (≈)', desc: 'Канун весны (2–3 февраля): изгнание демонов бобами' }]; },
    },
  ];

  // День месяца и ключ месяца — для сетки месяца
  const MD = {
    julian: (t) => { const j = W.julianFromDn(t); return { d: j.d, k: j.y * 100 + j.m }; },
    hebrew: (t) => { const r = W.fromTable('hebrew', t); return r && { d: r.d, k: r.i }; },
    islamic: (t) => { const r = W.fromTable('islamic-umalqura', t); return r && { d: r.d, k: r.i }; },
    chinese: (t) => { const r = W.fromTable('chinese', t); return r && { d: r.d, k: r.i }; },
    persian: (t) => { const r = W.fromTable('persian', t); return r && { d: r.d, k: r.i }; },
    indian: (t) => { const r = W.fromTable('indian', t); return r && { d: r.d, k: r.i }; },
    ethiopic: (t) => { const r = W.alexFromDn(t, W.ETHIOPIC_EPOCH); return { d: r.d, k: r.y * 100 + r.m }; },
    coptic: (t) => { const r = W.alexFromDn(t, W.COPTIC_EPOCH); return { d: r.d, k: r.y * 100 + r.m }; },
    egyptian: (t) => { const r = W.wandering(t, W.EGYPT_EPOCH); return { d: r.d, k: r.y * 100 + r.m }; },
    armenian: (t) => { const r = W.wandering(t, W.ARMEN_EPOCH); return { d: r.d, k: r.y * 100 + r.m }; },
    french: (t) => { const r = W.french(t); return { d: r.d, k: r.y * 100 + r.m }; },
    bahai: (t) => { const r = W.bahai(t); return { d: r.d, k: r.y * 100 + r.m }; },
    maya: (t) => { const m = W.maya(t); return { d: m.haabDay, k: Math.floor((t - 0) / 1) - m.haabDay, zero: true }; },
  };
  MD.oldrus = MD.julian; MD.roman = MD.julian;
  /** Сетка текущего месяца календаря: [{dn, d}] */
  function monthOf(cal, t) {
    const f = MD[cal.id] || ((x) => { const g2 = C.fromDn(x); return { d: g2.d, k: g2.y * 100 + g2.m }; });
    const cur = f(t); if (!cur) return null;
    const start = t - (cur.d - (cur.zero ? 0 : 1)), days = [];
    for (let x = start; x < start + 40; x++) { const r = f(x); if (!r || r.k !== cur.k) break; days.push({ dn: x, d: r.d }); }
    return days;
  }

  const EVC = {};
  /** Все события календаря в окне [from, to] (dn) */
  function eventsBetween(cal, from, to) {
    const a = C.fromDn(from).y, b = C.fromDn(to).y, out = [];
    for (let y = a - 1; y <= b + 1; y++) { const key = cal.id + ':' + y; let ev = EVC[key]; if (!ev) { try { ev = cal.events(y) || []; } catch (e) { ev = []; } EVC[key] = ev; } ev.forEach((e) => { if (e.dn <= to && e.dn + (e.days || 1) - 1 >= from) out.push(e); }); }
    const seen = new Set();
    return out.filter((e) => { const k = e.dn + e.title; if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => x.dn - y.dn);
  }
  /** Подпись «день N из M» для многодневного праздника */
  const dayOf = (e, t) => (e.days > 1 ? ` (день ${t - e.dn + 1} из ${e.days})` : '');
  function nextNewYear(cal, from) { return eventsBetween(cal, from, from + 400).find((e) => e.ny && e.dn >= from) || null; }

  const api = { CALS, eventsBetween, nextNewYear, cnYear, gStr, monthOf, dayOf };
  if (isNode) module.exports = api; else root.WorldCals = api;
})(this);
