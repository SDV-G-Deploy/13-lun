/* 13 Лун — напоминания (Capacitor Local Notifications). В браузере тихо ничего не делает. */
(function (root) {
  'use strict';
  const DEF = { on: false, time: '08:00', morning: true, main: true, moon: true, gap: false, me: true, world: true };
  const KEY = 'lun.notify';
  const load = () => { try { return { ...DEF, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; } catch (e) { return { ...DEF }; } };
  const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* */ } };
  const plugin = () => root.Capacitor && root.Capacitor.Plugins && root.Capacitor.Plugins.LocalNotifications;
  const available = () => !!plugin() && root.Capacitor.isNativePlatform && root.Capacitor.isNativePlatform();

  async function permission() {
    const P = plugin(); if (!P) return 'unavailable';
    let r = await P.checkPermissions();
    if (r.display !== 'granted') r = await P.requestPermissions();
    return r.display;
  }

  /** Перепланировать уведомления на 45 дней вперёд. build(date) → {title, body} | null */
  async function reschedule(build) {
    const P = plugin(); if (!P || !available()) return { ok: false, reason: 'browser' };
    const s = load();
    try {
      const pend = await P.getPending();
      if (pend.notifications && pend.notifications.length) await P.cancel({ notifications: pend.notifications.map((n) => ({ id: n.id })) });
    } catch (e) { /* */ }
    if (!s.on) return { ok: true, count: 0 };
    if ((await permission()) !== 'granted') return { ok: false, reason: 'denied' };
    try { await P.createChannel({ id: 'daily', name: 'Энергия дня и праздники', importance: 3, visibility: 1 }); } catch (e) { /* старые Android */ }
    const [hh, mm] = s.time.split(':').map(Number);
    const now = new Date(), list = [];
    for (let i = 0; i < 45; i++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hh, mm, 0);
      if (at <= now) continue;
      const msg = build({ y: at.getFullYear(), m: at.getMonth() + 1, d: at.getDate() }, s);
      if (!msg) continue;
      list.push({ id: 1000 + i, title: msg.title, body: msg.body, largeBody: msg.body, channelId: 'daily', smallIcon: 'ic_stat_lun', iconColor: '#F3C24F',
        schedule: { at, allowWhileIdle: true }, extra: { date: `${at.getFullYear()}-${at.getMonth() + 1}-${at.getDate()}` } });
    }
    if (list.length) await P.schedule({ notifications: list });
    return { ok: true, count: list.length };
  }

  function onTap(cb) {
    const P = plugin(); if (!P) return;
    P.addListener('localNotificationActionPerformed', (e) => { const d = e && e.notification && e.notification.extra && e.notification.extra.date; if (d) cb(d); });
  }

  root.Notify = { load, save, available, reschedule, onTap, DEF };
})(this);
