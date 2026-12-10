/* Risk App — скрипты страницы.
   Подключается в конце <body>, поэтому DOM уже готов. */
(() => {
  /* ---------- Данные ----------
     ok   — нормальный диапазон [от, до], null = без границы;
     warn — допустимый диапазон, всё за его пределами — критично;
     drift — насколько значение может «гулять» за тик симуляции;
     trend — постоянный расход за тик (для запасов). */
  const metrics = [
    // 01 — Жизнеобеспечение
    { id: 'food',   tab: 'life', group: 'life-env', name: 'Еда',             unit: 'сут',  value: 142,   min: 0,   max: 200,  ok: [60, null],   warn: [30, null],   drift: 0,    trend: -0.05, dec: 0, note: 'Запас рационов на экипаж' },
    { id: 'water',  tab: 'life', group: 'life-env', name: 'Вода',            unit: 'л',    value: 1840,  min: 0,   max: 2500, ok: [800, null],  warn: [400, null],  drift: 4,    trend: -1.2,  dec: 0, note: 'С учётом регенерации' },
    { id: 'o2',     tab: 'life', group: 'life-env', name: 'Кислород O₂',     unit: '%',    value: 20.9,  min: 15,  max: 25,   ok: [19.5, 23.5], warn: [18, 24.5],   drift: 0.08, trend: 0,     dec: 1 },
    { id: 'co2',    tab: 'life', group: 'life-env', name: 'Углекислый газ CO₂', unit: '%', value: 0.32,  min: 0,   max: 1.5,  ok: [null, 0.5],  warn: [null, 1.0],  drift: 0.02, trend: 0,     dec: 2 },
    { id: 'hum',    tab: 'life', group: 'life-env', name: 'Влажность',       unit: '%',    value: 46,    min: 0,   max: 100,  ok: [30, 60],     warn: [25, 70],     drift: 0.8,  trend: 0,     dec: 0 },
    { id: 'press',  tab: 'life', group: 'life-env', name: 'Давление',        unit: 'кПа',  value: 101.3, min: 60,  max: 120,  ok: [95, 105],    warn: [90, 108],    drift: 0.2,  trend: 0,     dec: 1 },
    { id: 'temp',   tab: 'life', group: 'life-env', name: 'Температура',     unit: '°C',   value: 22.4,  min: 10,  max: 35,   ok: [18, 26],     warn: [16, 28],     drift: 0.2,  trend: 0,     dec: 1 },
    { id: 'tox',    tab: 'life', group: 'life-env', name: 'Вредные примеси', unit: 'ПДК',  value: 0.18,  min: 0,   max: 2,    ok: [null, 0.5],  warn: [null, 1.0],  drift: 0.02, trend: 0,     dec: 2, note: 'Доля от предельно допустимой концентрации' },
    { id: 'light',  tab: 'life', group: 'life-env', name: 'Уровень света',   unit: 'лк',   value: 320,   min: 0,   max: 1000, ok: [200, 700],   warn: [100, 900],   drift: 10,   trend: 0,     dec: 0 },
    { id: 'waste',  tab: 'life', group: 'life-env', name: 'Отходы',          unit: '%',    value: 38,    min: 0,   max: 100,  ok: [null, 70],   warn: [null, 90],   drift: 0,    trend: 0.08,  dec: 0, note: 'Заполнение контейнеров' },

    // 02 — Энергетика
    { id: 'fuel',   tab: 'energy', group: 'energy-fuel',    name: 'Основное топливо',     unit: '%',   value: 74,   min: 0,   max: 100, ok: [40, null],  warn: [20, null],  drift: 0,    trend: -0.03, dec: 1 },
    { id: 'oxid',   tab: 'energy', group: 'energy-fuel',    name: 'Окислитель',           unit: '%',   value: 71,   min: 0,   max: 100, ok: [40, null],  warn: [20, null],  drift: 0,    trend: -0.03, dec: 1 },
    { id: 'tankp',  tab: 'energy', group: 'energy-fuel',    name: 'Давление в баках',     unit: 'МПа', value: 0.32, min: 0,   max: 0.6, ok: [0.25, 0.4], warn: [0.2, 0.45], drift: 0.005, trend: 0,   dec: 2 },
    { id: 'solar',  tab: 'energy', group: 'energy-power',   name: 'Солнечные панели',     unit: 'кВт', value: 8.4,  min: 0,   max: 12,  ok: [5, null],   warn: [2, null],   drift: 0.2,  trend: 0,     dec: 1, note: 'Текущая выработка' },
    { id: 'gen',    tab: 'energy', group: 'energy-power',   name: 'Генераторы',           unit: 'кВт', value: 3.2,  min: 0,   max: 6,   ok: [2, 5.5],    warn: [1, 5.9],    drift: 0.1,  trend: 0,     dec: 1 },
    { id: 'batt',   tab: 'energy', group: 'energy-power',   name: 'Аккумуляторы',         unit: '%',   value: 86,   min: 0,   max: 100, ok: [50, null],  warn: [25, null],  drift: 0.3,  trend: 0,     dec: 0, note: 'Уровень заряда' },
    { id: 'load',   tab: 'energy', group: 'energy-power',   name: 'Потребление',          unit: 'кВт', value: 9.6,  min: 0,   max: 18,  ok: [null, 12],  warn: [null, 15],  drift: 0.25, trend: 0,     dec: 1 },
    { id: 'heat',   tab: 'energy', group: 'energy-heat',    name: 'Теплоноситель',        unit: '°C',  value: 44,   min: 0,   max: 90,  ok: [30, 60],    warn: [20, 70],    drift: 0.5,  trend: 0,     dec: 0, note: 'Температура в контуре' },
    { id: 'radiat', tab: 'energy', group: 'energy-heat',    name: 'Сброс тепла радиаторами', unit: 'кВт', value: 11.2, min: 0, max: 20, ok: [8, 16],     warn: [5, 18],     drift: 0.2,  trend: 0,     dec: 1 },
    { id: 'nfuel',  tab: 'energy', group: 'energy-nuclear', name: 'Запас ядерного топлива', unit: '%', value: 91,   min: 0,   max: 100, ok: [30, null],  warn: [15, null],  drift: 0,    trend: -0.005, dec: 1 },
    { id: 'core',   tab: 'energy', group: 'energy-nuclear', name: 'Температура активной зоны', unit: '°C', value: 540, min: 200, max: 800, ok: [400, 620], warn: [350, 680], drift: 4, trend: 0,   dec: 0 },
    { id: 'rad',    tab: 'energy', group: 'energy-nuclear', name: 'Радиационный фон',     unit: 'мЗв/сут', value: 0.42, min: 0, max: 3, ok: [null, 1],  warn: [null, 2],   drift: 0.03, trend: 0,     dec: 2, note: 'В жилом отсеке' },

    // 03 — Безопасность ракеты
    { id: 'signal', tab: 'safety', group: 'safety-signal',  name: 'Уровень сигнала',      unit: 'дБм', value: -78,  min: -120, max: -40, ok: [-90, null], warn: [-105, null], drift: 1.5, trend: 0,     dec: 0 },
    { id: 'delay',  tab: 'safety', group: 'safety-signal',  name: 'Задержка связи',       unit: 'с',   value: 1.3,  min: 0,   max: 10,  ok: [null, 4],   warn: [null, 7],   drift: 0.05, trend: 0,     dec: 1 },
    { id: 'loss',   tab: 'safety', group: 'safety-signal',  name: 'Потеря пакетов',       unit: '%',   value: 0.8,  min: 0,   max: 20,  ok: [null, 3],   warn: [null, 8],   drift: 0.2,  trend: 0,     dec: 1 },
  ];

  // Аптечка: have — сколько есть, need — норма комплектации
  const medkit = [
    { name: 'Воздушные фильтры',     unit: 'шт', have: 12,  need: 16 },
    { name: 'Фильтры для воды',      unit: 'шт', have: 6,   need: 8 },
    { name: 'Обезболивающие таблетки', unit: 'шт', have: 48, need: 60 },
    { name: 'Антибиотики',           unit: 'шт', have: 9,   need: 30 },
    { name: 'Йодид калия',           unit: 'шт', have: 40,  need: 40 },
    { name: 'Медицинский спирт',     unit: 'л',  have: 2.4, need: 3 },
    { name: 'Бинты и повязки',       unit: 'шт', have: 20,  need: 20 },
    { name: 'Шприцы',                unit: 'шт', have: 3,   need: 25 },
    { name: 'Средство от укачивания', unit: 'шт', have: 30, need: 40 },
  ];

  // Маяки и отсеки: state — ok | warn | crit
  const beacons = [
    { name: 'Маяк №1 — носовой',    info: 'Батарея 98% · 406 МГц', state: 'ok',   label: 'Готов' },
    { name: 'Маяк №2 — кормовой',   info: 'Батарея 94% · 406 МГц', state: 'ok',   label: 'Готов' },
    { name: 'Маяк капсулы A',       info: 'Батарея 61% · 121.5 МГц', state: 'warn', label: 'Низкий заряд' },
    { name: 'Маяк капсулы B',       info: 'Батарея 97% · 121.5 МГц', state: 'ok',   label: 'Готов' },
  ];

  const bays = [
    { name: 'Спасательная капсула A', info: 'Мест 3 · герметична',  state: 'ok',   label: 'Готова' },
    { name: 'Спасательная капсула B', info: 'Мест 3 · герметична',  state: 'ok',   label: 'Готова' },
    { name: 'Радиационное убежище',   info: 'Запас O₂ 72 ч',        state: 'ok',   label: 'Готово' },
    { name: 'Шлюзовой отсек',         info: 'Давление 98.4 кПа',    state: 'warn', label: 'Проверить уплотнитель' },
  ];

  const STATE_TEXT = { ok: 'Норма', warn: 'Внимание', crit: 'Критично' };
  const RANK = { ok: 0, warn: 1, crit: 2 };

  /* ---------- Логика статусов ---------- */
  const inRange = (v, [lo, hi]) => (lo === null || v >= lo) && (hi === null || v <= hi);
  const statusOf = (m) => inRange(m.value, m.ok) ? 'ok' : inRange(m.value, m.warn) ? 'warn' : 'crit';
  const stockStatus = (s) => {
    const r = s.have / s.need;
    return r >= 0.7 ? 'ok' : r >= 0.35 ? 'warn' : 'crit';
  };
  const pct = (m, v) => Math.min(100, Math.max(0, ((v - m.min) / (m.max - m.min)) * 100));
  const fmt = (v, dec) => v.toLocaleString('ru-RU', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  /* ---------- Отрисовка ---------- */
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const refs = new Map();

  metrics.forEach((m) => {
    const card = el('article', 'metric');
    const head = el('div', 'metric__head');
    const state = el('span', 'metric__state');
    head.append(el('h3', 'metric__name', m.name), state);

    const value = el('p', 'metric__value');
    const num = el('span', 'metric__num');
    value.append(num, el('span', 'metric__unit', m.unit));

    const bar = el('div', 'bar');
    const zone = el('span', 'bar__zone');
    const lo = m.ok[0] === null ? m.min : m.ok[0];
    const hi = m.ok[1] === null ? m.max : m.ok[1];
    zone.style.left = pct(m, lo) + '%';
    zone.style.width = (pct(m, hi) - pct(m, lo)) + '%';
    const mark = el('span', 'bar__mark');
    bar.append(zone, mark);

    card.append(head, value, bar);
    if (m.note) card.append(el('p', 'metric__note', m.note));
    document.querySelector(`[data-group="${m.group}"]`).append(card);
    refs.set(m.id, { card, state, num, mark });
  });

  const renderMetric = (m) => {
    const r = refs.get(m.id);
    const s = statusOf(m);
    r.card.dataset.status = s;
    r.state.textContent = STATE_TEXT[s];
    r.num.textContent = fmt(m.value, m.dec);
    r.mark.style.left = pct(m, m.value) + '%';
    return s;
  };

  const stockList = document.querySelector('[data-stock="medkit"]');
  medkit.forEach((s) => {
    const li = el('li', 'stock__item');
    const s0 = stockStatus(s);
    li.dataset.status = s0;
    const row = el('div', 'stock__row');
    row.append(el('span', 'stock__name', s.name), el('span', 'stock__qty', `${fmt(s.have, s.unit === 'л' ? 1 : 0)} / ${s.need} ${s.unit}`));
    const bar = el('div', 'bar');
    const fill = el('span', 'stock__fill');
    fill.style.width = Math.min(100, (s.have / s.need) * 100) + '%';
    bar.append(fill);
    li.append(row, bar);
    stockList.append(li);
  });

  const renderUnits = (list, key, action) => {
    const ul = document.querySelector(`[data-units="${key}"]`);
    ul.textContent = '';
    list.forEach((u) => {
      const li = el('li', 'unit');
      li.dataset.status = u.state;
      const body = el('div');
      body.append(el('p', 'unit__name', u.name), el('p', 'unit__info', u.info));
      li.append(el('span', 'unit__dot'), body, el('span', 'unit__state', u.label));
      if (action) {
        const btn = el('button', 'unit__btn', action.label(u));
        btn.type = 'button';
        btn.addEventListener('click', () => { action.run(u); renderUnits(list, key, action); renderAll(); });
        li.append(btn);
      }
      ul.append(li);
    });
  };

  // Ручной тест/активация маяка
  const beaconAction = {
    label: (u) => (u.active ? 'Отключить' : 'Активировать'),
    run: (u) => {
      u.active = !u.active;
      if (u.active) { u.prev = { state: u.state, label: u.label }; u.state = 'crit'; u.label = 'Передаёт сигнал бедствия'; }
      else { u.state = u.prev.state; u.label = u.prev.label; }
    },
  };

  /* ---------- Сводка ---------- */
  const summary = document.getElementById('summary');
  const badges = document.querySelectorAll('[data-badge]');

  const renderAll = () => {
    const worst = { life: 0, energy: 0, safety: 0 };
    const count = { life: 0, energy: 0, safety: 0 };
    const bump = (tab, s) => {
      worst[tab] = Math.max(worst[tab], RANK[s]);
      if (s !== 'ok') count[tab] += 1;
    };

    metrics.forEach((m) => bump(m.tab, renderMetric(m)));
    medkit.forEach((s) => bump('life', stockStatus(s)));
    beacons.concat(bays).forEach((u) => bump('safety', u.state));

    const names = ['ok', 'warn', 'crit'];
    badges.forEach((b) => {
      const t = b.dataset.badge;
      b.textContent = count[t] ? count[t] : '';
      b.dataset.status = names[worst[t]];
    });

    const total = count.life + count.energy + count.safety;
    const top = names[Math.max(worst.life, worst.energy, worst.safety)];
    summary.dataset.status = top;
    summary.textContent = total === 0 ? 'Все системы в норме'
      : top === 'crit' ? `Критично: ${total} отклонений`
      : `Внимание: ${total} отклонений`;
  };

  /* ---------- Вкладки ---------- */
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    tab.focus();
    history.replaceState(null, '', '#' + tab.id.replace('tab-', ''));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length]); }
    });
  });
  const fromHash = document.getElementById('tab-' + location.hash.slice(1));
  if (fromHash) select(fromHash);

  /* ---------- Симуляция ---------- */
  const simBtn = document.getElementById('sim');
  let timer = null;
  const tick = () => {
    metrics.forEach((m) => {
      const noise = (Math.random() * 2 - 1) * m.drift;
      m.value = Math.min(m.max, Math.max(m.min, m.value + noise + m.trend));
    });
    renderAll();
  };
  const setSim = (on) => {
    simBtn.setAttribute('aria-pressed', on);
    simBtn.textContent = on ? 'Симуляция: вкл' : 'Симуляция: выкл';
    clearInterval(timer);
    timer = on ? setInterval(tick, 1500) : null;
  };
  simBtn.addEventListener('click', () => setSim(simBtn.getAttribute('aria-pressed') !== 'true'));

  renderUnits(beacons, 'beacons', beaconAction);
  renderUnits(bays, 'bays');
  renderAll();
  setSim(true);
})();
