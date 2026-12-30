/**
 * OMNIA 2.0 — World Intelligence Module
 * Live Exchange Rates (open.er-api + Frankfurter fallback), World Clocks,
 * Live REST Countries Explorer (250+ countries + rich offline fallback), and Unit Converter.
 */
(function () {
  'use strict';
  window.Omnia = window.Omnia || {};
  const storage = window.Omnia.storage || {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    showToast(m) { console.log(m); }
  };

  const RICH_COUNTRIES = [
    { name: 'India', flag: '🇮🇳', capital: 'New Delhi', region: 'Asia', pop: 1428627663, area: 3287263, currency: 'INR (₹)', lang: 'Hindi, English', tz: 'UTC+05:30' },
    { name: 'United States', flag: '🇺🇸', capital: 'Washington, D.C.', region: 'Americas', pop: 339996563, area: 9833517, currency: 'USD ($)', lang: 'English', tz: 'UTC-05:00' },
    { name: 'China', flag: '🇨🇳', capital: 'Beijing', region: 'Asia', pop: 1411750000, area: 9596961, currency: 'CNY (¥)', lang: 'Mandarin', tz: 'UTC+08:00' },
    { name: 'Japan', flag: '🇯🇵', capital: 'Tokyo', region: 'Asia', pop: 124500000, area: 377975, currency: 'JPY (¥)', lang: 'Japanese', tz: 'UTC+09:00' },
    { name: 'United Kingdom', flag: '🇬🇧', capital: 'London', region: 'Europe', pop: 67736802, area: 242495, currency: 'GBP (£)', lang: 'English', tz: 'UTC+00:00' },
    { name: 'Germany', flag: '🇩🇪', capital: 'Berlin', region: 'Europe', pop: 84482267, area: 357114, currency: 'EUR (€)', lang: 'German', tz: 'UTC+01:00' },
    { name: 'France', flag: '🇫🇷', capital: 'Paris', region: 'Europe', pop: 68170228, area: 551695, currency: 'EUR (€)', lang: 'French', tz: 'UTC+01:00' },
    { name: 'Brazil', flag: '🇧🇷', capital: 'Brasília', region: 'Americas', pop: 216422446, area: 8515767, currency: 'BRL (R$)', lang: 'Portuguese', tz: 'UTC-03:00' },
    { name: 'Canada', flag: '🇨🇦', capital: 'Ottawa', region: 'Americas', pop: 40097761, area: 9984670, currency: 'CAD ($)', lang: 'English, French', tz: 'UTC-05:00' },
    { name: 'Australia', flag: '🇦🇺', capital: 'Canberra', region: 'Oceania', pop: 26638544, area: 7692024, currency: 'AUD ($)', lang: 'English', tz: 'UTC+10:00' },
    { name: 'South Korea', flag: '🇰🇷', capital: 'Seoul', region: 'Asia', pop: 51712619, area: 100210, currency: 'KRW (₩)', lang: 'Korean', tz: 'UTC+09:00' },
    { name: 'Italy', flag: '🇮🇹', capital: 'Rome', region: 'Europe', pop: 58761146, area: 301336, currency: 'EUR (€)', lang: 'Italian', tz: 'UTC+01:00' },
    { name: 'Spain', flag: '🇪🇸', capital: 'Madrid', region: 'Europe', pop: 48373336, area: 505992, currency: 'EUR (€)', lang: 'Spanish', tz: 'UTC+01:00' },
    { name: 'Russia', flag: '🇷🇺', capital: 'Moscow', region: 'Europe/Asia', pop: 144444359, area: 17098242, currency: 'RUB (₽)', lang: 'Russian', tz: 'UTC+03:00' },
    { name: 'United Arab Emirates', flag: '🇦🇪', capital: 'Abu Dhabi', region: 'Asia', pop: 9516871, area: 83600, currency: 'AED (د.إ)', lang: 'Arabic', tz: 'UTC+04:00' },
    { name: 'Saudi Arabia', flag: '🇸🇦', capital: 'Riyadh', region: 'Asia', pop: 36947025, area: 2149690, currency: 'SAR (﷼)', lang: 'Arabic', tz: 'UTC+03:00' },
    { name: 'Singapore', flag: '🇸🇬', capital: 'Singapore', region: 'Asia', pop: 5917648, area: 728, currency: 'SGD ($)', lang: 'English, Malay, Mandarin, Tamil', tz: 'UTC+08:00' },
    { name: 'Switzerland', flag: '🇨🇭', capital: 'Bern', region: 'Europe', pop: 8849852, area: 41284, currency: 'CHF', lang: 'German, French, Italian', tz: 'UTC+01:00' },
    { name: 'Netherlands', flag: '🇳🇱', capital: 'Amsterdam', region: 'Europe', pop: 17879488, area: 41850, currency: 'EUR (€)', lang: 'Dutch', tz: 'UTC+01:00' },
    { name: 'Sweden', flag: '🇸🇪', capital: 'Stockholm', region: 'Europe', pop: 10536632, area: 450295, currency: 'SEK', lang: 'Swedish', tz: 'UTC+01:00' },
    { name: 'Norway', flag: '🇳🇴', capital: 'Oslo', region: 'Europe', pop: 5519594, area: 323802, currency: 'NOK', lang: 'Norwegian', tz: 'UTC+01:00' },
    { name: 'Mexico', flag: '🇲🇽', capital: 'Mexico City', region: 'Americas', pop: 128455567, area: 1964375, currency: 'MXN ($)', lang: 'Spanish', tz: 'UTC-06:00' },
    { name: 'Indonesia', flag: '🇮🇩', capital: 'Jakarta', region: 'Asia', pop: 277534122, area: 1904569, currency: 'IDR (Rp)', lang: 'Indonesian', tz: 'UTC+07:00' },
    { name: 'Turkey', flag: '🇹🇷', capital: 'Ankara', region: 'Asia/Europe', pop: 85816199, area: 783562, currency: 'TRY (₺)', lang: 'Turkish', tz: 'UTC+03:00' },
    { name: 'South Africa', flag: '🇿🇦', capital: 'Pretoria', region: 'Africa', pop: 60414495, area: 1221037, currency: 'ZAR (R)', lang: '11 Official Languages', tz: 'UTC+02:00' },
    { name: 'Egypt', flag: '🇪🇬', capital: 'Cairo', region: 'Africa', pop: 112716598, area: 1002450, currency: 'EGP (£)', lang: 'Arabic', tz: 'UTC+02:00' },
    { name: 'Nigeria', flag: '🇳🇬', capital: 'Abuja', region: 'Africa', pop: 223804632, area: 923768, currency: 'NGN (₦)', lang: 'English', tz: 'UTC+01:00' },
    { name: 'Argentina', flag: '🇦🇷', capital: 'Buenos Aires', region: 'Americas', pop: 46654581, area: 2780400, currency: 'ARS ($)', lang: 'Spanish', tz: 'UTC-03:00' },
    { name: 'Thailand', flag: '🇹🇭', capital: 'Bangkok', region: 'Asia', pop: 71801279, area: 513120, currency: 'THB (฿)', lang: 'Thai', tz: 'UTC+07:00' },
    { name: 'Vietnam', flag: '🇻🇳', capital: 'Hanoi', region: 'Asia', pop: 98858950, area: 331212, currency: 'VND (₫)', lang: 'Vietnamese', tz: 'UTC+07:00' },
    { name: 'Malaysia', flag: '🇲🇾', capital: 'Kuala Lumpur', region: 'Asia', pop: 34308525, area: 330803, currency: 'MYR (RM)', lang: 'Malay', tz: 'UTC+08:00' },
    { name: 'New Zealand', flag: '🇳🇿', capital: 'Wellington', region: 'Oceania', pop: 5223100, area: 270467, currency: 'NZD ($)', lang: 'English, Māori', tz: 'UTC+12:00' },
    { name: 'Poland', flag: '🇵🇱', capital: 'Warsaw', region: 'Europe', pop: 36753736, area: 312679, currency: 'PLN (zł)', lang: 'Polish', tz: 'UTC+01:00' },
    { name: 'Nepal', flag: '🇳🇵', capital: 'Kathmandu', region: 'Asia', pop: 30896590, area: 147516, currency: 'NPR (₨)', lang: 'Nepali', tz: 'UTC+05:45' },
    { name: 'Bangladesh', flag: '🇧🇩', capital: 'Dhaka', region: 'Asia', pop: 172954319, area: 147570, currency: 'BDT (৳)', lang: 'Bengali', tz: 'UTC+06:00' },
    { name: 'Sri Lanka', flag: '🇱🇰', capital: 'Sri Jayawardenepura Kotte', region: 'Asia', pop: 21893579, area: 65610, currency: 'LKR (Rs)', lang: 'Sinhala, Tamil', tz: 'UTC+05:30' }
  ];

  const UNITS = {
    length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
    weight: { kg: 1, g: 0.001, mg: 1e-6, lb: 0.453592, oz: 0.0283495, ton: 1000 },
    temp: { C: 'C', F: 'F', K: 'K' },
    speed: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, knot: 0.514444 },
    area: { 'm²': 1, 'km²': 1e6, hectare: 10000, acre: 4046.86, 'ft²': 0.092903 },
    data: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 }
  };

  const WorldIntelligenceModule = {
    countries: RICH_COUNTRIES.slice(),
    rates: { USD: 1, EUR: 0.92, GBP: 0.79, INR: 84.5, JPY: 154.2, AUD: 1.54, CAD: 1.40, CHF: 0.88, CNY: 7.24, SGD: 1.34, AED: 3.67, SAR: 3.75, BRL: 5.8, KRW: 1395, MXN: 20.1 },
    ratesDate: '',

    init() {
      this.bindWorldClocks();
      this.bindCurrencyConverter();
      this.bindCountriesExplorer();
      this.bindUnitConverter();
      this.fetchRates();
    },

    bindWorldClocks() {
      const list = document.getElementById('world-clocks-list');
      if (!list) return;
      const zones = [
        { city: 'New Delhi', tz: 'Asia/Kolkata', country: 'India • GMT+5:30' },
        { city: 'London', tz: 'Europe/London', country: 'United Kingdom • GMT+0' },
        { city: 'New York', tz: 'America/New_York', country: 'United States • GMT-5' },
        { city: 'Tokyo', tz: 'Asia/Tokyo', country: 'Japan • GMT+9' },
        { city: 'Dubai', tz: 'Asia/Dubai', country: 'UAE • GMT+4' },
        { city: 'Sydney', tz: 'Australia/Sydney', country: 'Australia • GMT+11' }
      ];
      const render = () => {
        const now = new Date();
        list.innerHTML = zones.map(z => {
          const tStr = now.toLocaleTimeString('en-GB', { timeZone: z.tz, hour12: false });
          const dStr = now.toLocaleDateString('en-US', { timeZone: z.tz, weekday: 'short', month: 'short', day: 'numeric' });
          return `
            <div class="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/10">
              <div>
                <div class="font-semibold text-sm text-slate-100">${z.city}</div>
                <div class="text-[11px] text-slate-400">${z.country}</div>
              </div>
              <div class="text-right">
                <div class="font-mono font-bold text-base text-indigo-300">${tStr}</div>
                <div class="text-[11px] text-slate-400">${dStr}</div>
              </div>
            </div>
          `;
        }).join('');
      };
      render();
      setInterval(render, 1000);
    },

    bindCurrencyConverter() {
      const amt = document.getElementById('world-curr-amount');
      const from = document.getElementById('world-curr-from');
      const to = document.getElementById('world-curr-to');
      const swap = document.getElementById('world-curr-swap');

      amt?.addEventListener('input', () => this.convertCurrency());
      from?.addEventListener('change', () => this.convertCurrency());
      to?.addEventListener('change', () => this.convertCurrency());
      swap?.addEventListener('click', () => {
        if (!from || !to) return;
        const tmp = from.value;
        from.value = to.value;
        to.value = tmp;
        this.convertCurrency();
      });
      this.convertCurrency();
    },

    async fetchRates() {
      const status = document.getElementById('world-curr-status');
      if (status) status.textContent = 'Fetching live rates...';
      try {
        let data = null;
        try {
          const r1 = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
          if (r1.ok) {
            const j1 = await r1.json();
            if (j1 && j1.rates) data = { rates: j1.rates, date: (j1.time_last_update_utc || '').slice(0, 16) || 'Live' };
          }
        } catch {}
        if (!data) {
          const r2 = await fetch('https://api.frankfurter.app/latest?from=USD', { cache: 'no-store' });
          if (r2.ok) {
            const j2 = await r2.json();
            if (j2 && j2.rates) data = { rates: { USD: 1, ...j2.rates }, date: j2.date || 'Live ECB' };
          }
        }
        if (data && data.rates) {
          this.rates = data.rates;
          this.ratesDate = data.date;
          if (status) {
            status.textContent = `● Live rates (${data.date})`;
            status.className = 'text-[11px] font-mono text-emerald-400';
          }
        } else {
          throw new Error('Offline');
        }
      } catch {
        if (status) {
          status.textContent = 'Offline fallback rates';
          status.className = 'text-[11px] font-mono text-amber-400';
        }
      }
      this.convertCurrency();
    },

    convertCurrency() {
      const amt = parseFloat(document.getElementById('world-curr-amount')?.value || '100') || 0;
      const from = document.getElementById('world-curr-from')?.value || 'USD';
      const to = document.getElementById('world-curr-to')?.value || 'EUR';
      const resEl = document.getElementById('world-curr-result');
      const rateEl = document.getElementById('world-curr-rate');

      const rFrom = this.rates[from] || 1;
      const rTo = this.rates[to] || 1;
      const unitRate = rTo / rFrom;
      const converted = amt * unitRate;

      if (resEl) resEl.textContent = `${converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${to}`;
      if (rateEl) rateEl.textContent = `1 ${from} = ${unitRate.toFixed(4)} ${to}`;
    },

    bindCountriesExplorer() {
      const search = document.getElementById('world-country-search');
      const container = document.getElementById('world-countries-container');
      if (!container) return;

      const renderList = (q = '') => {
        const term = q.trim().toLowerCase();
        const filtered = this.countries.filter(c =>
          !term ||
          c.name.toLowerCase().includes(term) ||
          (c.capital || '').toLowerCase().includes(term) ||
          (c.region || '').toLowerCase().includes(term) ||
          (c.currency || '').toLowerCase().includes(term)
        ).slice(0, 48);

        if (!filtered.length) {
          container.innerHTML = '<p class="text-xs text-slate-400 col-span-full py-4 text-center">No matching countries found.</p>';
          return;
        }
        container.innerHTML = filtered.map(c => `
          <div class="p-3.5 rounded-xl bg-slate-900/60 border border-white/10 hover:border-indigo-400/40 transition space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="text-xl shrink-0">${c.flag || '🌍'}</span>
                <span class="font-semibold text-sm text-slate-100 truncate">${c.name}</span>
              </div>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 shrink-0">${c.region}</span>
            </div>
            <div class="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-slate-300">
              <div><span class="text-slate-500">Capital:</span> ${c.capital || '—'}</div>
              <div><span class="text-slate-500">Pop:</span> ${c.pop ? (c.pop >= 1e6 ? (c.pop / 1e6).toFixed(1) + 'M' : c.pop.toLocaleString()) : '—'}</div>
              <div><span class="text-slate-500">Currency:</span> ${c.currency || '—'}</div>
              <div><span class="text-slate-500">Area:</span> ${c.area ? c.area.toLocaleString() + ' km²' : '—'}</div>
              <div class="col-span-2 truncate"><span class="text-slate-500">Languages:</span> ${c.lang || '—'}</div>
            </div>
          </div>
        `).join('');
      };

      renderList('');
      search?.addEventListener('input', (e) => renderList(e.target.value));

      fetch('https://restcountries.com/v3.1/all?fields=name,capital,population,region,area,currencies,languages,flag,timezones')
        .then(r => r.ok ? r.json() : null)
        .then(list => {
          if (!Array.isArray(list) || list.length < 50) return;
          this.countries = list.map(c => {
            const currs = c.currencies ? Object.entries(c.currencies).map(([k, v]) => `${k}${v.symbol ? ' (' + v.symbol + ')' : ''}`).join(', ') : '—';
            const langs = c.languages ? Object.values(c.languages).slice(0, 3).join(', ') : '—';
            return {
              name: c.name?.common || 'Unknown',
              flag: c.flag || '🌍',
              capital: Array.isArray(c.capital) && c.capital[0] ? c.capital[0] : '—',
              region: c.region || 'World',
              pop: c.population || 0,
              area: c.area || 0,
              currency: currs,
              lang: langs,
              tz: Array.isArray(c.timezones) ? c.timezones[0] : 'UTC'
            };
          }).sort((a, b) => b.pop - a.pop);
          renderList(search?.value || '');
        })
        .catch(() => {});
    },

    bindUnitConverter() {
      const catSel = document.getElementById('world-unit-category');
      const valIn = document.getElementById('world-unit-val');
      const fromSel = document.getElementById('world-unit-from');
      const toSel = document.getElementById('world-unit-to');
      const resEl = document.getElementById('world-unit-result');
      if (!catSel || !fromSel || !toSel) return;

      const populate = () => {
        const cat = catSel.value in UNITS ? catSel.value : 'length';
        const keys = Object.keys(UNITS[cat]);
        fromSel.innerHTML = keys.map(k => `<option value="${k}">${k}</option>`).join('');
        toSel.innerHTML = keys.map((k, i) => `<option value="${k}" ${i === 1 ? 'selected' : ''}>${k}</option>`).join('');
        calc();
      };

      const calc = () => {
        const cat = catSel.value in UNITS ? catSel.value : 'length';
        const v = parseFloat(valIn?.value || '1') || 0;
        const f = fromSel.value, t = toSel.value;
        let out = v;
        if (cat === 'temp') {
          let c = f === 'C' ? v : f === 'F' ? (v - 32) * 5 / 9 : v - 273.15;
          out = t === 'C' ? c : t === 'F' ? c * 9 / 5 + 32 : c + 273.15;
        } else {
          out = (v * UNITS[cat][f]) / UNITS[cat][t];
        }
        if (resEl) resEl.textContent = `${Number(out.toPrecision(6))} ${t}`;
      };

      catSel.addEventListener('change', populate);
      valIn?.addEventListener('input', calc);
      fromSel.addEventListener('change', calc);
      toSel.addEventListener('change', calc);
      populate();
    }
  };

  window.Omnia.worldIntelligence = WorldIntelligenceModule;
  window.WorldIntelligenceModule = WorldIntelligenceModule;
})();
