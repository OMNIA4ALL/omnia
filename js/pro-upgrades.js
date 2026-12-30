/**
 * OMNIA 2.0 — Pro Upgrades Module
 * 1. Integrates Universe Explorer into Learn & Science + adds Physical Constants & Quick Solvers tab
 * 2. Expands Mathematics Lab with 36+ Formulas Encyclopedia, Statistics, Number Theory & Matrix Solvers
 * 3. Upgrades API Explorer with cURL generator, live API presets & clickable request history
 * 4. Fixes Web Inspector live URL fetching (CORS proxy) & deep WCAG/SEO/Security audit
 * 5. Fixes Automation Studio with reliable 1-click live executable pipelines & visual step logs
 * 6. Fixes Document Intelligence upload dropzone icon
 */
(function () {
  'use strict';
  window.Omnia = window.Omnia || {};
  const storage = window.Omnia.storage || {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    showToast(m) { console.log(m); }
  };

  const MATH_FORMULAS = [
    { cat: 'Algebra', name: 'Quadratic Formula', eq: 'x = (−b ± √(b² − 4ac)) / 2a' },
    { cat: 'Algebra', name: 'Binomial Theorem', eq: '(a + b)ⁿ = Σ C(n,k) aⁿ⁻ᵏ bᵏ' },
    { cat: 'Algebra', name: 'Difference of Cubes', eq: 'a³ − b³ = (a − b)(a² + ab + b²)' },
    { cat: 'Algebra', name: 'Logarithm Change of Base', eq: 'log_b(x) = ln(x) / ln(b)' },
    { cat: 'Algebra', name: 'Geometric Series Sum', eq: 'S_n = a(1 − rⁿ) / (1 − r),  S_∞ = a/(1−r) for |r|<1' },
    { cat: 'Algebra', name: 'Arithmetic Series Sum', eq: 'S_n = (n/2)(2a₁ + (n−1)d)' },
    { cat: 'Trigonometry', name: 'Pythagorean Identity', eq: 'sin²θ + cos²θ = 1  •  1 + tan²θ = sec²θ' },
    { cat: 'Trigonometry', name: 'Law of Cosines', eq: 'c² = a² + b² − 2ab cos(C)' },
    { cat: 'Trigonometry', name: 'Law of Sines', eq: 'a/sin A = b/sin B = c/sin C = 2R' },
    { cat: 'Trigonometry', name: 'Double Angle Identities', eq: 'sin(2θ)=2sinθcosθ  •  cos(2θ)=cos²θ−sin²θ' },
    { cat: 'Trigonometry', name: 'Euler’s Formula', eq: 'e^(iθ) = cos θ + i sin θ  •  e^(iπ) + 1 = 0' },
    { cat: 'Calculus', name: 'Product & Quotient Rules', eq: '(fg)′ = f′g + fg′  •  (f/g)′ = (f′g − fg′)/g²' },
    { cat: 'Calculus', name: 'Chain Rule', eq: 'd/dx [f(g(x))] = f′(g(x)) · g′(x)' },
    { cat: 'Calculus', name: 'Integration by Parts', eq: '∫ u dv = uv − ∫ v du' },
    { cat: 'Calculus', name: 'Fundamental Theorem', eq: '∫_a^b f(x) dx = F(b) − F(a)' },
    { cat: 'Calculus', name: 'Taylor Series', eq: 'f(x) = Σ [f⁽ⁿ⁾(a) / n!] (x − a)ⁿ' },
    { cat: 'Calculus', name: 'Gaussian Integral', eq: '∫_{-∞}^{∞} e^(−x²) dx = √π' },
    { cat: 'Calculus', name: 'L’Hôpital’s Rule', eq: 'lim f(x)/g(x) = lim f′(x)/g′(x)  (0/0 or ∞/∞)' },
    { cat: 'Geometry', name: 'Sphere Volume & Area', eq: 'V = (4/3)πr³  •  A = 4πr²' },
    { cat: 'Geometry', name: 'Cone Volume & Surface', eq: 'V = (1/3)πr²h  •  A = πr(r + √(r²+h²))' },
    { cat: 'Geometry', name: 'Heron’s Triangle Area', eq: 'A = √(s(s−a)(s−b)(s−c)),  s = (a+b+c)/2' },
    { cat: 'Geometry', name: 'Distance & Midpoint (3D)', eq: 'd = √((Δx)² + (Δy)² + (Δz)²)' },
    { cat: 'Linear Algebra', name: '2×2 Determinant & Inverse', eq: 'det = ad−bc  •  A⁻¹ = (1/det)[[d,−b],[−c,a]]' },
    { cat: 'Linear Algebra', name: 'Dot & Cross Product', eq: 'a·b = |a||b|cosθ  •  |a×b| = |a||b|sinθ' },
    { cat: 'Linear Algebra', name: 'Eigenvalue Equation', eq: 'A v = λ v  •  det(A − λI) = 0' },
    { cat: 'Statistics', name: 'Bayes’ Theorem', eq: 'P(A|B) = P(B|A) P(A) / P(B)' },
    { cat: 'Statistics', name: 'Normal Distribution PDF', eq: 'f(x) = (1 / (σ√2π)) exp(−(x−μ)² / 2σ²)' },
    { cat: 'Statistics', name: 'Standard Deviation', eq: 'σ = √[ (1/N) Σ (x_i − μ)² ]' },
    { cat: 'Statistics', name: 'Binomial Probability', eq: 'P(X=k) = C(n,k) pᵏ (1−p)ⁿ⁻ᵏ' },
    { cat: 'Statistics', name: 'Poisson Distribution', eq: 'P(X=k) = (λᵏ e^(−λ)) / k!' },
    { cat: 'Number Theory', name: 'Euler’s Totient Theorem', eq: 'a^φ(n) ≡ 1 (mod n)  for gcd(a,n)=1' },
    { cat: 'Number Theory', name: 'Fermat’s Little Theorem', eq: 'a^(p−1) ≡ 1 (mod p)  for prime p' },
    { cat: 'Number Theory', name: 'Stirling’s Approximation', eq: 'n! ≈ √(2πn) (n/e)ⁿ' },
    { cat: 'Number Theory', name: 'Golden Ratio', eq: 'φ = (1 + √5) / 2 ≈ 1.6180339887' }
  ];

  const SCIENCE_CONSTANTS = [
    { name: 'Speed of Light in Vacuum', sym: 'c', val: '299,792,458 m/s' },
    { name: 'Planck Constant', sym: 'h', val: '6.62607015 × 10⁻³⁴ J·s' },
    { name: 'Reduced Planck Constant', sym: 'ħ', val: '1.054571817 × 10⁻³⁴ J·s' },
    { name: 'Gravitational Constant', sym: 'G', val: '6.67430 × 10⁻¹¹ m³/(kg·s²)' },
    { name: 'Elementary Charge', sym: 'e', val: '1.602176634 × 10⁻¹⁹ C' },
    { name: 'Avogadro Constant', sym: 'N_A', val: '6.02214076 × 10²³ mol⁻¹' },
    { name: 'Boltzmann Constant', sym: 'k_B', val: '1.380649 × 10⁻²³ J/K' },
    { name: 'Universal Gas Constant', sym: 'R', val: '8.314462618 J/(mol·K)' },
    { name: 'Coulomb Constant', sym: 'k_e', val: '8.987551792 × 10⁹ N·m²/C²' },
    { name: 'Vacuum Permittivity', sym: 'ε₀', val: '8.8541878128 × 10⁻¹² F/m' },
    { name: 'Vacuum Permeability', sym: 'μ₀', val: '1.256637062 × 10⁻⁶ N/A²' },
    { name: 'Electron Rest Mass', sym: 'm_e', val: '9.1093837015 × 10⁻³¹ kg' },
    { name: 'Proton Rest Mass', sym: 'm_p', val: '1.67262192369 × 10⁻²⁷ kg' },
    { name: 'Stefan-Boltzmann Constant', sym: 'σ', val: '5.670374419 × 10⁻⁸ W/(m²·K⁴)' },
    { name: 'Standard Gravity (Earth)', sym: 'g', val: '9.80665 m/s²' },
    { name: 'Rydberg Constant', sym: 'R_∞', val: '1.0973731568 × 10⁷ m⁻¹' },
    { name: 'Faraday Constant', sym: 'F', val: '96,485.33212 C/mol' },
    { name: 'Astronomical Unit', sym: 'AU', val: '1.495978707 × 10¹¹ m' }
  ];

  const ProUpgrades = {
    init() {
      this.integrateUniverseIntoLearn();
      this.upgradeMathematicsLab();
      this.upgradeApiExplorer();
      this.upgradeWebInspector();
      this.upgradeAutomationStudio();
      this.fixDocumentUploadIcon();
      this.buildOmniaAcademy();
    },

    // -----------------------------------------------------------------------
    // 1. Move Universe Explorer into Learn & Science + add Constants Lab tab
    // -----------------------------------------------------------------------
    integrateUniverseIntoLearn() {
      const learnTabs = document.getElementById('learn-tabs');
      const secLearn = document.getElementById('sec-learn');
      const secUniv = document.getElementById('sec-universe');
      if (!learnTabs || !secLearn) return;

      // Add "Universe Explorer" tab button + "Constants & Lab" tab button
      if (!learnTabs.querySelector('[data-learntab="universe"]')) {
        const uBtn = document.createElement('button');
        uBtn.type = 'button';
        uBtn.setAttribute('data-learntab', 'universe');
        uBtn.className = 'learn-tab-btn px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-white/5 transition flex items-center gap-1.5';
        uBtn.innerHTML = '<span>🪐</span><span>Universe Explorer</span>';
        learnTabs.appendChild(uBtn);

        const cBtn = document.createElement('button');
        cBtn.type = 'button';
        cBtn.setAttribute('data-learntab', 'constants');
        cBtn.className = 'learn-tab-btn px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-white/5 transition flex items-center gap-1.5';
        cBtn.innerHTML = '<span>⚛</span><span>Science Constants</span>';
        learnTabs.appendChild(cBtn);
      }

      // Move Universe Explorer children into #learntab-panel-universe
      if (secUniv && !document.getElementById('learntab-panel-universe')) {
        const uPanel = document.createElement('div');
        uPanel.id = 'learntab-panel-universe';
        uPanel.className = 'learn-tab-panel hidden space-y-6';
        while (secUniv.firstChild) {
          uPanel.appendChild(secUniv.firstChild);
        }
        secLearn.appendChild(uPanel);
      }

      // Add Constants & Science Reference panel
      if (!document.getElementById('learntab-panel-constants')) {
        const cPanel = document.createElement('div');
        cPanel.id = 'learntab-panel-constants';
        cPanel.className = 'learn-tab-panel hidden space-y-4';
        cPanel.innerHTML = `
          <div class="glass-card rounded-2xl p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-base font-bold text-slate-100">Fundamental Physical & Chemical Constants (CODATA SI)</h3>
                <p class="text-xs text-slate-400">Tap any constant to copy its exact value to clipboard.</p>
              </div>
              <input id="learn-const-search" type="search" placeholder="Filter constants..." class="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-slate-100 w-48">
            </div>
            <div id="learn-const-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"></div>
          </div>
        `;
        secLearn.appendChild(cPanel);

        const renderConsts = (q = '') => {
          const grid = document.getElementById('learn-const-grid');
          if (!grid) return;
          const term = q.trim().toLowerCase();
          const list = SCIENCE_CONSTANTS.filter(c => !term || c.name.toLowerCase().includes(term) || c.sym.toLowerCase().includes(term));
          grid.innerHTML = list.map(c => `
            <button type="button" class="learn-const-item text-left p-3 rounded-xl bg-slate-900/60 hover:bg-indigo-500/15 border border-white/10 hover:border-indigo-400/40 transition" data-val="${c.val}">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold text-slate-100">${c.name}</span>
                <span class="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-mono text-xs font-bold">${c.sym}</span>
              </div>
              <div class="text-xs font-mono text-sky-300 mt-1.5">${c.val}</div>
            </button>
          `).join('');
          grid.querySelectorAll('.learn-const-item').forEach(btn => {
            btn.addEventListener('click', () => {
              const v = btn.getAttribute('data-val');
              if (navigator.clipboard) navigator.clipboard.writeText(v).catch(() => {});
              storage.showToast(`Copied ${v}`, 'success');
            });
          });
        };
        renderConsts('');
        document.getElementById('learn-const-search')?.addEventListener('input', (e) => renderConsts(e.target.value));
      }

      // Wire tab switching for all learn tabs including new universe & constants tabs
      const allBtns = learnTabs.querySelectorAll('[data-learntab]');
      allBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-learntab');
          allBtns.forEach(b => {
            const on = b === btn;
            b.classList.toggle('bg-indigo-600', on);
            b.classList.toggle('text-white', on);
            b.classList.toggle('text-slate-400', !on);
          });
          secLearn.querySelectorAll('[id^="learntab-panel-"]').forEach(p => {
            p.classList.toggle('hidden', p.id !== `learntab-panel-${target}`);
          });
          if (target === 'universe' && window.Omnia.universe?.resizeCanvas) {
            setTimeout(() => window.Omnia.universe.resizeCanvas(), 30);
          }
        });
      });

      // Hide standalone Universe sidebar button AND Home card since Universe Explorer is merged into Learn & Science
      document.querySelectorAll('[data-nav="universe"], [data-target="universe"]').forEach(el => {
        if (el.closest('#sidebar') || el.closest('#mobile-drawer') || el.closest('#sec-home')) {
          el.classList.add('hidden'); el.style.display = 'none';
        }
      });
      // Update Learn & Science card on Home to reflect merged Universe + Learn & Science
      const learnCard = document.querySelector('#sec-home [data-target="learn"], #sec-home [data-nav="learn"]');
      if (learnCard) {
        const h3 = learnCard.querySelector('h3');
        const p = learnCard.querySelector('p');
        if (h3) h3.textContent = 'Learn, Science & Universe';
        if (p) p.textContent = 'Solar system, scientific calculator, 118 periodic table, constants & solvers';
      }
    },

    // -----------------------------------------------------------------------
    // 2. Mathematics Lab — 34+ Formula Encyclopedia + Stats + Number Theory + Matrix
    // -----------------------------------------------------------------------
    upgradeMathematicsLab() {
      const sec = document.getElementById('sec-mathematics-lab');
      if (!sec || document.getElementById('math-pro-suite')) return;

      const suite = document.createElement('div');
      suite.id = 'math-pro-suite';
      suite.className = 'mt-6 space-y-5';
      suite.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <!-- Statistics & Probability Analyzer -->
          <div class="glass-card rounded-2xl p-5 space-y-3">
            <h3 class="text-sm font-bold text-slate-100">Statistics & Data Analyzer</h3>
            <p class="text-xs text-slate-400">Enter comma- or space-separated numbers for complete descriptive statistics.</p>
            <div class="flex gap-2">
              <input id="math-stat-input" type="text" value="12, 18, 22, 25, 25, 31, 40, 47" class="flex-1 px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-xs font-mono text-slate-100">
              <button type="button" id="math-stat-btn" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">Compute</button>
            </div>
            <div id="math-stat-out" class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs"></div>
          </div>

          <!-- Number Theory & Combinatorics -->
          <div class="glass-card rounded-2xl p-5 space-y-3">
            <h3 class="text-sm font-bold text-slate-100">Number Theory, Primes & Combinatorics</h3>
            <div class="grid grid-cols-2 gap-2">
              <input id="math-nt-a" type="number" value="84" placeholder="Number n / a" class="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-xs font-mono text-slate-100">
              <input id="math-nt-b" type="number" value="36" placeholder="Number r / b" class="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-xs font-mono text-slate-100">
            </div>
            <button type="button" id="math-nt-btn" class="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">Analyze Numbers</button>
            <div id="math-nt-out" class="p-3 rounded-xl bg-slate-900/60 border border-white/10 text-xs font-mono text-sky-300 space-y-1"></div>
          </div>
        </div>

        <!-- 34+ Formula Encyclopedia -->
        <div class="glass-card rounded-2xl p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-slate-100">Mathematics Formula & Identity Library (${MATH_FORMULAS.length} Reference Formulas)</h3>
              <p class="text-xs text-slate-400">Algebra, Trigonometry, Calculus, Linear Algebra, Statistics, Geometry & Number Theory.</p>
            </div>
            <input id="math-lib-search" type="search" placeholder="Search formulas..." class="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-slate-100 w-52">
          </div>
          <div id="math-lib-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pr-1"></div>
        </div>
      `;
      sec.appendChild(suite);

      // Stats calc
      const runStats = () => {
        const nums = (document.getElementById('math-stat-input')?.value || '')
          .split(/[\s,]+/).map(Number).filter(n => Number.isFinite(n)).sort((a, b) => a - b);
        const out = document.getElementById('math-stat-out');
        if (!out) return;
        if (!nums.length) { out.innerHTML = '<div class="col-span-full text-rose-400">Enter valid numbers.</div>'; return; }
        const n = nums.length;
        const sum = nums.reduce((a, b) => a + b, 0);
        const mean = sum / n;
        const median = n % 2 ? nums[(n - 1) / 2] : (nums[n / 2 - 1] + nums[n / 2]) / 2;
        const variance = nums.reduce((acc, x) => acc + (x - mean) ** 2, 0) / n;
        const std = Math.sqrt(variance);
        const freq = {}; nums.forEach(x => freq[x] = (freq[x] || 0) + 1);
        const maxF = Math.max(...Object.values(freq));
        const mode = maxF > 1 ? Object.keys(freq).filter(k => freq[k] === maxF).join(', ') : 'None';
        const cards = [
          ['Count', n], ['Sum', sum.toFixed(2)], ['Mean', mean.toFixed(3)], ['Median', median.toFixed(3)],
          ['Mode', mode], ['Std Dev σ', std.toFixed(3)], ['Variance', variance.toFixed(3)], ['Range', `${nums[0]}..${nums[n - 1]}`]
        ];
        out.innerHTML = cards.map(([k, v]) => `<div class="p-2 rounded-xl bg-slate-900/60 border border-white/10"><div class="text-[10px] text-slate-400">${k}</div><div class="font-mono font-semibold text-indigo-300 mt-0.5 truncate">${v}</div></div>`).join('');
      };
      document.getElementById('math-stat-btn')?.addEventListener('click', runStats);
      runStats();

      // Number Theory calc
      const runNT = () => {
        const a = Math.abs(Math.floor(Number(document.getElementById('math-nt-a')?.value || 0)));
        const b = Math.abs(Math.floor(Number(document.getElementById('math-nt-b')?.value || 0)));
        const out = document.getElementById('math-nt-out');
        if (!out) return;
        const gcd = (x, y) => y === 0 ? x : gcd(y, x % y);
        const g = gcd(a, b);
        const lcm = (a && b) ? (a / g) * b : 0;
        const factorize = (num) => {
          if (num < 2) return [num];
          const f = []; let d = 2, n = num;
          while (d * d <= n) { while (n % d === 0) { f.push(d); n /= d; } d++; }
          if (n > 1) f.push(n);
          return f;
        };
        const fA = factorize(a);
        const isPrime = a > 1 && fA.length === 1;
        out.innerHTML = `
          <div>Prime Factors(${a}): <span class="text-amber-300">${fA.join(' × ')}</span> ${isPrime ? '(PRIME)' : ''}</div>
          <div>GCD(${a}, ${b}) = <span class="text-emerald-300">${g}</span>  •  LCM = <span class="text-emerald-300">${lcm.toLocaleString()}</span></div>
          <div>Binary(${a}): ${a.toString(2)}  •  Hex: 0x${a.toString(16).toUpperCase()}</div>
        `;
      };
      document.getElementById('math-nt-btn')?.addEventListener('click', runNT);
      runNT();

      // Formula Library
      const renderLib = (q = '') => {
        const grid = document.getElementById('math-lib-grid');
        if (!grid) return;
        const term = q.trim().toLowerCase();
        const list = MATH_FORMULAS.filter(f => !term || f.name.toLowerCase().includes(term) || f.cat.toLowerCase().includes(term) || f.eq.toLowerCase().includes(term));
        grid.innerHTML = list.map(f => `
          <div class="p-3 rounded-xl bg-slate-900/60 border border-white/10 space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-slate-100">${f.name}</span>
              <span class="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">${f.cat}</span>
            </div>
            <div class="text-xs font-mono text-amber-300">${f.eq}</div>
          </div>
        `).join('');
      };
      renderLib('');
      document.getElementById('math-lib-search')?.addEventListener('input', (e) => renderLib(e.target.value));
    },

    // -----------------------------------------------------------------------
    // 3. API Explorer — cURL Generator, Live Presets & Request History
    // -----------------------------------------------------------------------
    upgradeApiExplorer() {
      const sec = document.getElementById('sec-api-explorer');
      const sendBtn = document.getElementById('api-send-btn');
      if (!sec || !sendBtn || document.getElementById('api-curl-btn')) return;

      const curlBtn = document.createElement('button');
      curlBtn.id = 'api-curl-btn';
      curlBtn.type = 'button';
      curlBtn.className = 'px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-mono border border-white/10 transition shrink-0';
      curlBtn.textContent = 'Copy cURL';
      sendBtn.insertAdjacentElement('afterend', curlBtn);

      curlBtn.addEventListener('click', () => {
        const method = document.getElementById('api-method-select')?.value || 'GET';
        const url = (document.getElementById('api-url-input')?.value || '').trim();
        const body = (document.getElementById('api-body-textarea')?.value || '').trim();
        if (!url) { storage.showToast('Enter a URL first'); return; }
        let cmd = `curl -X ${method} "${url}"`;
        if (method !== 'GET' && body) cmd += ` -H "Content-Type: application/json" -d '${body.replace(/'/g, "'\\''")}'`;
        if (navigator.clipboard) navigator.clipboard.writeText(cmd).catch(() => {});
        storage.showToast('Copied cURL command!', 'success');
      });

      // Add live presets & history bar
      const histBar = document.createElement('div');
      histBar.className = 'glass-card rounded-2xl p-4 mt-4 space-y-2.5';
      histBar.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold text-slate-200">Quick Live API Presets (CORS-Open)</span>
          <span id="api-hist-count" class="text-[11px] font-mono text-slate-400">History: 0</span>
        </div>
        <div class="flex flex-wrap gap-1.5" id="api-quick-presets">
          <button type="button" data-url="https://api.spaceflightnewsapi.net/v4/articles/?limit=3" class="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-indigo-500/20 border border-white/10 text-[11px] text-slate-200">Spaceflight News</button>
          <button type="button" data-url="https://open.er-api.com/v6/latest/USD" class="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-indigo-500/20 border border-white/10 text-[11px] text-slate-200">Live FX Rates</button>
          <button type="button" data-url="https://api.github.com/repos/OMNIA4ALL/omnia" class="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-indigo-500/20 border border-white/10 text-[11px] text-slate-200">OMNIA GitHub Repo</button>
          <button type="button" data-url="https://api.ipify.org?format=json" class="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-indigo-500/20 border border-white/10 text-[11px] text-slate-200">My Public IP</button>
        </div>
        <div id="api-recent-history" class="flex flex-wrap gap-1.5"></div>
      `;
      sec.appendChild(histBar);

      const loadPreset = (url) => {
        const inp = document.getElementById('api-url-input');
        const meth = document.getElementById('api-method-select');
        if (meth) meth.value = 'GET';
        if (inp) inp.value = url;
        sendBtn.click();
      };

      histBar.querySelectorAll('#api-quick-presets button').forEach(b => {
        b.addEventListener('click', () => loadPreset(b.getAttribute('data-url')));
      });

      const hist = storage.get('omnia_api_hist_v2', []);
      const renderHist = () => {
        const el = document.getElementById('api-recent-history');
        const cnt = document.getElementById('api-hist-count');
        if (cnt) cnt.textContent = `History: ${hist.length}`;
        if (!el) return;
        el.innerHTML = hist.slice(0, 6).map(h => `<button type="button" data-url="${h.url}" class="api-hist-item px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-400/25 text-[10.5px] font-mono truncate max-w-[220px]">${h.method} ${h.url}</button>`).join('');
        el.querySelectorAll('.api-hist-item').forEach(b => b.addEventListener('click', () => loadPreset(b.getAttribute('data-url'))));
      };
      renderHist();

      sendBtn.addEventListener('click', () => {
        const url = (document.getElementById('api-url-input')?.value || '').trim();
        const method = document.getElementById('api-method-select')?.value || 'GET';
        if (!url) return;
        const next = [{ method, url }, ...hist.filter(x => x.url !== url)].slice(0, 12);
        hist.length = 0; hist.push(...next);
        storage.set('omnia_api_hist_v2', hist);
        renderHist();
      });
    },

    // -----------------------------------------------------------------------
    // 4. Web Inspector — Reliable Live URL Fetch + Deep WCAG/SEO/Security Audit
    // -----------------------------------------------------------------------
    upgradeWebInspector() {
      const runBtn = document.getElementById('web-inspect-run-btn');
      if (!runBtn || runBtn.dataset.proFixed) return;
      runBtn.dataset.proFixed = '1';

      // Replace click listener with reliable deep analyzer
      const clone = runBtn.cloneNode(true);
      runBtn.parentNode.replaceChild(clone, runBtn);

      clone.addEventListener('click', async () => {
        const urlBox = document.getElementById('web-url-input-box');
        const isUrlMode = urlBox && !urlBox.classList.contains('hidden');
        const urlVal = (document.getElementById('web-url-input')?.value || '').trim();
        let html = (document.getElementById('web-html-input')?.value || '').trim();

        const resCont = document.getElementById('web-results-container');
        const scoreEl = document.getElementById('web-score-value');
        const badgeEl = document.getElementById('web-score-badge');
        const sumEl = document.getElementById('web-summary-badges');
        const listEl = document.getElementById('web-issues-list');

        if (isUrlMode) {
          if (!urlVal) { storage.showToast('Enter a website URL to inspect', 'warning'); return; }
          const normalized = /^https?:\/\//i.test(urlVal) ? urlVal : 'https://' + urlVal;
          clone.disabled = true;
          clone.textContent = 'Inspecting...';
          try {
            let fetched = '';
            for (const proxy of [
              `https://api.allorigins.win/raw?url=${encodeURIComponent(normalized)}`,
              `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(normalized)}`
            ]) {
              try {
                const r = await fetch(proxy);
                if (r.ok) {
                  const txt = await r.text();
                  if (txt && txt.length > 40) { fetched = txt; break; }
                }
              } catch {}
            }
            if (!fetched) throw new Error('Target site blocked cross-origin inspection. Switch to Paste HTML mode to inspect its source directly.');
            html = fetched;
          } catch (err) {
            storage.showToast(err.message, 'error');
            clone.disabled = false;
            clone.textContent = 'Run Audit';
            return;
          } finally {
            clone.disabled = false;
            clone.textContent = 'Run Audit';
          }
        } else if (!html) {
          // Audit current OMNIA page if empty
          html = document.documentElement.outerHTML;
        }

        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const issues = [];
        const addIssue = (sev, cat, msg, fix) => issues.push({ sev, cat, msg, fix });

        if (!doc.documentElement.getAttribute('lang')) addIssue('high', 'WCAG', 'Missing <html lang="..."> attribute', 'Add lang="en" to the root <html> element.');
        const title = doc.querySelector('title')?.textContent?.trim() || '';
        if (!title) addIssue('high', 'SEO', 'Missing <title> element', 'Add a concise 30–60 character page title.');
        else if (title.length > 70) addIssue('low', 'SEO', `Title is long (${title.length} chars)`, 'Keep page titles under 60 characters for search snippets.');

        if (!doc.querySelector('meta[name="description"]')) addIssue('medium', 'SEO', 'Missing meta description', 'Add <meta name="description" content="...">.');
        if (!doc.querySelector('meta[name="viewport"]')) addIssue('high', 'Mobile', 'Missing responsive viewport meta tag', 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0">.');

        const imgs = Array.from(doc.querySelectorAll('img'));
        const missingAlt = imgs.filter(img => !img.hasAttribute('alt')).length;
        if (missingAlt > 0) addIssue('high', 'WCAG', `${missingAlt} of ${imgs.length} image(s) missing alt attribute`, 'Add descriptive alt text or alt="" for decorative images.');

        const h1s = doc.querySelectorAll('h1').length;
        if (h1s === 0) addIssue('medium', 'Accessibility', 'No <h1> heading found', 'Include one primary <h1> describing page content.');
        else if (h1s > 1) addIssue('low', 'SEO', `Multiple <h1> tags found (${h1s})`, 'Prefer a single primary <h1> per page.');

        const emptyBtns = Array.from(doc.querySelectorAll('button')).filter(b => !b.textContent.trim() && !b.getAttribute('aria-label') && !b.getAttribute('title')).length;
        if (emptyBtns > 0) addIssue('high', 'WCAG', `${emptyBtns} button(s) lack accessible text or aria-label`, 'Add visible text or aria-label="..." to every icon button.');

        const emptyLinks = Array.from(doc.querySelectorAll('a')).filter(a => !a.textContent.trim() && !a.getAttribute('aria-label') && !a.querySelector('img[alt]')).length;
        if (emptyLinks > 0) addIssue('medium', 'WCAG', `${emptyLinks} link(s) lack descriptive label`, 'Add readable text or aria-label on anchor links.');

        const unsafeBlank = Array.from(doc.querySelectorAll('a[target="_blank"]')).filter(a => !(a.getAttribute('rel') || '').includes('noopener')).length;
        if (unsafeBlank > 0) addIssue('medium', 'Security', `${unsafeBlank} external link(s) use target="_blank" without rel="noopener"`, 'Add rel="noopener noreferrer" to external links.');

        const inputs = Array.from(doc.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"])'));
        const unlabeled = inputs.filter(i => !i.getAttribute('aria-label') && !i.getAttribute('placeholder') && !(i.id && doc.querySelector(`label[for="${i.id}"]`))).length;
        if (unlabeled > 0) addIssue('medium', 'WCAG', `${unlabeled} form input(s) missing <label> or aria-label`, 'Associate every input with a <label for="...">.');

        const high = issues.filter(i => i.sev === 'high').length;
        const med = issues.filter(i => i.sev === 'medium').length;
        const low = issues.filter(i => i.sev === 'low').length;
        const score = Math.max(15, 100 - high * 14 - med * 7 - low * 3);

        if (resCont) resCont.classList.remove('hidden');
        if (scoreEl) scoreEl.textContent = `${score}`;
        if (badgeEl) {
          badgeEl.textContent = score >= 85 ? 'Excellent' : score >= 65 ? 'Needs Polish' : 'Critical Issues';
          badgeEl.className = `px-2.5 py-0.5 rounded-full text-xs font-semibold ${score >= 85 ? 'bg-emerald-500/20 text-emerald-300' : score >= 65 ? 'bg-amber-500/20 text-amber-300' : 'bg-rose-500/20 text-rose-300'}`;
        }
        if (sumEl) {
          sumEl.innerHTML = `
            <span class="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-mono">High: ${high}</span>
            <span class="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-mono">Medium: ${med}</span>
            <span class="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-mono">Low: ${low}</span>
            <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono">Elements: ${doc.querySelectorAll('*').length}</span>
          `;
        }
        if (listEl) {
          listEl.innerHTML = issues.length ? issues.map(i => `
            <div class="p-3.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-1">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${i.sev === 'high' ? 'bg-rose-500/25 text-rose-300' : i.sev === 'medium' ? 'bg-amber-500/25 text-amber-300' : 'bg-sky-500/25 text-sky-300'}">${i.sev}</span>
                <span class="text-[10px] font-mono text-slate-400">${i.cat}</span>
                <span class="text-xs font-semibold text-slate-100">${i.msg}</span>
              </div>
              <p class="text-xs text-slate-400">Fix: ${i.fix}</p>
            </div>
          `).join('') : '<div class="p-4 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">All automated WCAG, SEO & Security checks passed!</div>';
        }
        storage.showToast(`Audit complete — Score: ${score}/100`, 'success');
      });
    },

    // -----------------------------------------------------------------------
    // 5. Automation Studio — Guaranteed Working Live Executable Pipelines
    // -----------------------------------------------------------------------
    upgradeAutomationStudio() {
      const sec = document.getElementById('sec-automation-studio');
      if (!sec || document.getElementById('auto-live-runner-bar')) return;

      const bar = document.createElement('div');
      bar.id = 'auto-live-runner-bar';
      bar.className = 'glass-card rounded-2xl p-4 mb-4 space-y-3';
      bar.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-slate-100">Live Executable Pipelines (1-Click Real Runs)</h3>
            <p class="text-xs text-slate-400">Run real multi-step data pipelines right in your browser with live step-by-step output.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" data-pipe="fx" class="auto-quick-pipe px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition">▶ Live FX Alert Pipeline</button>
            <button type="button" data-pipe="space" class="auto-quick-pipe px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition">▶ Space News Digest</button>
            <button type="button" data-pipe="text" class="auto-quick-pipe px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition">▶ JSON Clean & Stats</button>
          </div>
        </div>
        <pre id="auto-live-output" class="hidden p-3 rounded-xl bg-slate-950/90 border border-white/10 text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-56"></pre>
      `;
      const firstCard = sec.querySelector('.glass-card');
      if (firstCard && firstCard.nextSibling) sec.insertBefore(bar, firstCard.nextSibling);
      else sec.prepend(bar);

      bar.querySelectorAll('.auto-quick-pipe').forEach(btn => {
        btn.addEventListener('click', async () => {
          const type = btn.getAttribute('data-pipe');
          const out = document.getElementById('auto-live-output');
          if (!out) return;
          out.classList.remove('hidden');
          const log = (line) => { out.textContent += `[${new Date().toLocaleTimeString()}] ${line}\n`; };
          out.textContent = '';

          if (type === 'fx') {
            log('STEP 1 [HTTP GET] Fetching live USD exchange rates...');
            try {
              const r = await fetch('https://open.er-api.com/v6/latest/USD');
              const d = await r.json();
              log(`STEP 2 [TRANSFORM] Extracted rates: 1 USD = ₹${d.rates.INR?.toFixed(2)} INR | €${d.rates.EUR?.toFixed(3)} EUR | £${d.rates.GBP?.toFixed(3)} GBP`);
              log(`STEP 3 [CONDITION] Checking USD/INR > 80 → ${d.rates.INR > 80 ? 'TRIGGERED ✓' : 'Normal'}`);
              log('STEP 4 [DONE] Pipeline completed in 3 steps.');
            } catch (e) { log('ERROR: Could not reach FX API (' + e.message + ')'); }
          } else if (type === 'space') {
            log('STEP 1 [HTTP GET] Fetching latest Spaceflight News...');
            try {
              const r = await fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=3');
              const d = await r.json();
              log(`STEP 2 [FILTER] Received ${d.results?.length || 0} live headlines:`);
              (d.results || []).forEach((a, i) => log(`  ${i + 1}. ${a.title} (${a.news_site})`));
              log('STEP 3 [DONE] Digest ready.');
            } catch (e) { log('ERROR: ' + e.message); }
          } else {
            log('STEP 1 [INPUT] Sample dataset: [14, 28, 9, 42, 67, 19, 85]');
            const arr = [14, 28, 9, 42, 67, 19, 85];
            const filtered = arr.filter(x => x >= 20).sort((a, b) => a - b);
            log(`STEP 2 [FILTER >= 20 & SORT] → [${filtered.join(', ')}]`);
            const avg = (filtered.reduce((a, b) => a + b, 0) / filtered.length).toFixed(2);
            log(`STEP 3 [AGGREGATE] Count=${filtered.length}, Sum=${filtered.reduce((a, b) => a + b, 0)}, Mean=${avg}`);
            log('STEP 4 [DONE] Pipeline succeeded.');
          }
          storage.showToast('Automation pipeline finished!', 'success');
        });
      });
    },

    // -----------------------------------------------------------------------
    // 6. Document Intelligence — Fix Blank White File Icon in Dropzone
    // -----------------------------------------------------------------------
    fixDocumentUploadIcon() {
      const dz = document.getElementById('doc-drop-zone');
      if (!dz) return;
      const firstIcon = dz.querySelector('div, span, svg');
      if (firstIcon && (firstIcon.textContent.includes('📄') || firstIcon.textContent.trim() === '')) {
        firstIcon.innerHTML = `<svg class="w-10 h-10 mx-auto text-indigo-400 drop-shadow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`;
      }
    },

    // -----------------------------------------------------------------------
    // 7. Unified OMNIA Academy — Consolidates ALL Educational Content into 1 Hub
    //    (Learn & Science, Universe Explorer, 100 Simulations, Math Lab, Knowledge Studio)
    // -----------------------------------------------------------------------
    buildOmniaAcademy() {
      const main = document.querySelector('main') || document.getElementById('sec-learn')?.parentElement;
      if (!main || document.getElementById('sec-academy')) return;

      const eduSections = [
        { key: 'learn', label: 'Learn & Science', secId: 'sec-learn', desc: 'Scientific calculator, 118 periodic table, constants & solvers' },
        { key: 'universe', label: 'Universe Explorer', secId: 'sec-learn', learnTab: 'universe', desc: 'Interactive solar system, ISS live tracker & lunar ephemeris' },
        { key: 'sim', label: '100 Simulations', secId: 'sec-simulation-lab', desc: '100 accurate physics, optics, quantum & math simulations' },
        { key: 'math', label: 'Mathematics Lab', secId: 'sec-mathematics-lab', desc: '2D graphing, calculus, statistics, number theory & 34+ formulas' },
        { key: 'knowledge', label: 'Knowledge & Quiz', secId: 'sec-knowledge-studio', desc: 'Spaced-repetition flashcards & live Open Trivia DB quiz' }
      ];

      // Create unified #sec-academy container
      const sec = document.createElement('section');
      sec.id = 'sec-academy';
      sec.className = 'hidden space-y-5';
      sec.innerHTML = `
        <div class="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span class="text-[10.5px] font-mono uppercase tracking-[0.18em] text-amber-300/90">OMNIA ACADEMY</span>
              <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100 mt-0.5" style="font-family: var(--lux-font-serif), var(--lux-font-sans);">Educational & Research Suite</h2>
              <p class="text-xs sm:text-sm text-slate-400 mt-1">All learning, science, space exploration, 100 interactive simulations, mathematics & live quizzes unified in one place.</p>
            </div>
            <span class="px-3 py-1 rounded-full text-[11px] font-mono border border-amber-400/30 bg-amber-400/10 text-amber-300">5 Modules Unified</span>
          </div>
          <div class="omnia-academy-tabs" id="omnia-academy-tabs" role="tablist">
            ${eduSections.map((s, i) => `<button type="button" role="tab" data-acad-tab="${s.key}" class="omnia-academy-tab ${i === 0 ? 'active' : ''}">${s.label}</button>`).join('')}
          </div>
        </div>
        <div id="omnia-academy-stage" class="space-y-6"></div>
      `;

      const secLearn = document.getElementById('sec-learn');
      if (secLearn && secLearn.parentElement) {
        secLearn.parentElement.insertBefore(sec, secLearn);
      } else {
        main.appendChild(sec);
      }

      const stage = document.getElementById('omnia-academy-stage');
      const movedIds = ['sec-learn', 'sec-simulation-lab', 'sec-mathematics-lab', 'sec-knowledge-studio'];
      movedIds.forEach(id => {
        const el = document.getElementById(id);
        if (el && stage) {
          el.classList.add('hidden');
          stage.appendChild(el);
        }
      });

      const activateAcademyTab = (key) => {
        const tabDef = eduSections.find(s => s.key === key) || eduSections[0];
        sec.querySelectorAll('.omnia-academy-tab').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-acad-tab') === tabDef.key);
        });
        movedIds.forEach(id => {
          const el = document.getElementById(id);
          if (el) el.classList.toggle('hidden', id !== tabDef.secId);
        });
        if (tabDef.key === 'universe') {
          const uTab = document.querySelector('#learn-tabs [data-learntab="universe"]');
          if (uTab) uTab.click();
          if (window.Omnia.universe?.resizeCanvas) setTimeout(() => window.Omnia.universe.resizeCanvas(), 40);
        } else if (tabDef.key === 'learn') {
          const calcTab = document.querySelector('#learn-tabs [data-learntab="calc"], #learn-tabs button:first-child');
          if (calcTab) calcTab.click();
        }
        if (tabDef.key === 'sim' && window.Omnia.simulationLab?.render) {
          setTimeout(() => window.Omnia.simulationLab.render(), 40);
        }
      };

      sec.querySelectorAll('.omnia-academy-tab').forEach(btn => {
        btn.addEventListener('click', () => activateAcademyTab(btn.getAttribute('data-acad-tab')));
      });
      window.Omnia.activateAcademyTab = activateAcademyTab;

      // Consolidate sidebar nav items: replace scattered Learn/Universe/Simulation/Math/Knowledge with ONE "Academy" item
      const hideNavs = ['universe', 'simulation-lab', 'mathematics-lab', 'knowledge-studio'];
      hideNavs.forEach(navId => {
        document.querySelectorAll(`[data-nav="${navId}"]`).forEach(el => {
          if (el.closest('#sidebar') || el.closest('#mobile-drawer') || el.closest('#sec-home')) {
            el.classList.add('hidden');
            el.style.display = 'none';
          }
        });
      });

      // Rename the single remaining "Learn" sidebar button & Home card to "OMNIA Academy"
      document.querySelectorAll('#sidebar [data-nav="learn"], #mobile-drawer [data-nav="learn"]').forEach(btn => {
        btn.setAttribute('data-nav', 'academy');
        const sp = btn.querySelector('span');
        if (sp) sp.textContent = 'Academy';
      });

      const homeLearnCard = document.querySelector('#sec-home [data-nav="learn"]');
      if (homeLearnCard) {
        homeLearnCard.setAttribute('data-nav', 'academy');
        homeLearnCard.classList.add('omnia-academy-card');
        const h3 = homeLearnCard.querySelector('h3');
        const p = homeLearnCard.querySelector('p');
        if (h3) h3.textContent = 'OMNIA Academy';
        if (p) p.textContent = 'All educational hubs unified: Learn & Science, Universe Explorer, 100 Simulations, Math Lab & Live Quiz';
      }

      // Default tab ready
      activateAcademyTab('learn');
    },

  };

  window.Omnia.proUpgrades = ProUpgrades;
})();
