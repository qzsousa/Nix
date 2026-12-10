/* nix — landing. Lê as releases do GitHub e monta a página. Sem build, sem framework. */
(() => {
  'use strict';

  const params = new URLSearchParams(location.search);
  const REPO = params.get('repo') || document.querySelector('meta[name="nix:repo"]').content;
  const REPO_URL = `https://github.com/${REPO}`;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel) => document.querySelector(sel);

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } },
  };

  /* ---------------- acentos (src/theme/palette.ts) ---------------- */
  const ACCENTS = {
    aurora:   { name: 'Aurora',   main: '#9B8CFF', soft: 'rgba(155,140,255,0.16)', glow: 'rgba(155,140,255,0.45)', g: ['#9B8CFF', '#5EE7FF'] },
    ciano:    { name: 'Ciano',    main: '#5EE7FF', soft: 'rgba(94,231,255,0.14)',  glow: 'rgba(94,231,255,0.40)',  g: ['#5EE7FF', '#6B8CFF'] },
    nebulosa: { name: 'Nebulosa', main: '#FF7AC6', soft: 'rgba(255,122,198,0.15)', glow: 'rgba(255,122,198,0.42)', g: ['#FF7AC6', '#9B8CFF'] },
    ambar:    { name: 'Âmbar',    main: '#FFB86B', soft: 'rgba(255,184,107,0.15)', glow: 'rgba(255,184,107,0.40)', g: ['#FFB86B', '#FF7AC6'] },
    menta:    { name: 'Menta',    main: '#6BFFC8', soft: 'rgba(107,255,200,0.14)', glow: 'rgba(107,255,200,0.38)', g: ['#6BFFC8', '#5EE7FF'] },
  };
  let accentKey = ACCENTS[store.get('nix:accent')] ? store.get('nix:accent') : 'aurora';

  function applyAccent(key) {
    accentKey = key;
    const a = ACCENTS[key];
    const s = document.documentElement.style;
    s.setProperty('--accent', a.main);
    s.setProperty('--accent-soft', a.soft);
    s.setProperty('--accent-glow', a.glow);
    s.setProperty('--grad-a', a.g[0]);
    s.setProperty('--grad-b', a.g[1]);
    document.querySelector('meta[name="theme-color"]').content = '#07070F';
    document.querySelectorAll('.accent-dot').forEach((b) => {
      const on = b.dataset.key === key;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      if (b.closest('.accents--big')) b.textContent = on ? '✓' : '';
    });
    store.set('nix:accent', key);
    sky.accent = a.main;
  }

  function renderAccentPickers() {
    document.querySelectorAll('.accents').forEach((box) => {
      const big = box.classList.contains('accents--big');
      Object.entries(ACCENTS).forEach(([key, a]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'accent-dot';
        b.dataset.key = key;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-label', a.name);
        b.style.setProperty('--c1', a.g[0]);
        b.style.setProperty('--c2', a.g[1]);
        b.addEventListener('click', () => applyAccent(key));
        if (big) {
          const wrap = document.createElement('label');
          wrap.className = 'accent-wrap';
          wrap.append(b, a.name);
          box.append(wrap);
        } else {
          box.append(b);
        }
      });
      box.addEventListener('keydown', (e) => {
        const keys = Object.keys(ACCENTS);
        const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!dir) return;
        e.preventDefault();
        const next = keys[(keys.indexOf(accentKey) + dir + keys.length) % keys.length];
        applyAccent(next);
        box.querySelector(`[data-key="${next}"]`).focus();
      });
    });
  }

  /* ---------------- céu estrelado ---------------- */
  const sky = { accent: ACCENTS[accentKey].main, stars: [] };
  function seeded(seed) {
    let s = seed;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function initSky() {
    const canvas = $('#sky');
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1;
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const rand = seeded(7);
      const count = Math.round((w * h) / 9000);
      sky.stars = Array.from({ length: count }, () => ({
        x: rand() * w,
        y: rand() * h,
        r: rand() < 0.86 ? 0.6 + rand() * 0.7 : 1.3 + rand() * 0.8,
        base: 0.12 + rand() * 0.3,
        speed: 0.0006 + rand() * 0.0012,
        phase: rand() * Math.PI * 2,
        tinted: rand() < 0.08,
        depth: 0.2 + rand() * 0.8,
      }));
      if (reduceMotion) draw(0);
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      const drift = scrollY * 0.04;
      for (const s of sky.stars) {
        const a = reduceMotion ? s.base + 0.2 : s.base + (1 - s.base) * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase)) * 0.8;
        const y = (((s.y - drift * s.depth) % h) + h) % h;
        ctx.globalAlpha = a;
        ctx.fillStyle = s.tinted ? sky.accent : '#FFFFFF';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = s.r > 1.2 ? 6 : 0;
        ctx.beginPath();
        ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function loop(t) { draw(t); requestAnimationFrame(loop); }
    addEventListener('resize', resize);
    resize();
    if (!reduceMotion) requestAnimationFrame(loop);
    else addEventListener('scroll', () => draw(0), { passive: true });
  }

  /* ---------------- relógio da noite + saudação ---------------- */
  function greetingFor(hour) {
    if (hour < 5) return 'Boa madrugada';
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  }
  function initNightClock() {
    const timeEl = $('#clockTime');
    const moonEl = $('#clockMoon');
    const START = 21 * 60 + 30; // 21:30
    const SPAN = 8 * 60 + 30;   // até 06:00
    function update() {
      const max = document.documentElement.scrollHeight - innerHeight;
      const f = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const m = Math.round((START + f * SPAN) / 5) * 5;
      const hh = String(Math.floor(m / 60) % 24).padStart(2, '0');
      const mm = String(m % 60).padStart(2, '0');
      timeEl.textContent = `${hh}:${mm}`;
      moonEl.textContent = f > 0.92 ? '🌅' : f > 0.6 ? '✨' : '🌙';
      document.documentElement.style.setProperty('--night', f.toFixed(3));
    }
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* ---------------- demo da IA ---------------- */
  const DEMOS = [
    { input: 'ler antes de dormir todo dia 21:30', emoji: '🌙', title: 'Ler antes de dormir', meta: 'Todo dia às 21:30', msg: 'A lua já chegou. Um capítulo antes dos sonhos?', tone: '🌙 Poético', level: 'Normal' },
    { input: 'beber água a cada 2h', emoji: '💧', title: 'Beber água', meta: 'A cada 2 horas', msg: 'Um golinho agora? Seu corpo agradece.', tone: '🫶 Carinhoso', level: 'Suave' },
    { input: 'dentista sexta às 15h', emoji: '🦷', title: 'Consulta no dentista', meta: 'Sexta às 15:00', msg: 'Dentista em 1 hora. Sai daqui a pouco.', tone: '⚡ Direto', level: 'Urgente' },
    { input: 'correr 10 km no sábado de manhã', emoji: '🏃', title: 'Correr 10 km', meta: 'Sábado às 07:00', msg: 'Hoje é dia de passar do seu limite. Bora!', tone: '🔥 Motivador', level: 'Normal' },
    { input: 'regar as plantas toda semana', emoji: '🪴', title: 'Regar as plantas', meta: 'Toda semana · domingo 10:00', msg: 'As plantinhas estão fazendo cara de sede 🥺', tone: '😄 Divertido', level: 'Suave' },
  ];
  function initAiDemo() {
    const typed = $('#typed');
    const card = $('#reminderCard');
    const set = (id, v) => { $(id).textContent = v; };
    const fill = (d) => {
      set('#rEmoji', d.emoji); set('#rTitle', d.title); set('#rMeta', d.meta);
      set('#rMsg', `“${d.msg}”`); set('#rTone', d.tone); set('#rIntensity', d.level);
    };
    if (reduceMotion) { typed.textContent = DEMOS[0].input; fill(DEMOS[0]); return; }
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    (async function run() {
      for (let i = 0; ; i = (i + 1) % DEMOS.length) {
        const d = DEMOS[i];
        for (let c = 1; c <= d.input.length; c++) { typed.textContent = d.input.slice(0, c); await wait(42 + Math.random() * 40); }
        await wait(450);
        card.classList.add('is-out');
        await wait(350);
        fill(d);
        card.classList.remove('is-out');
        await wait(3200);
        for (let c = d.input.length; c >= 0; c--) { typed.textContent = d.input.slice(0, c); await wait(14); }
        await wait(250);
      }
    })();
  }

  /* ---------------- releases do GitHub ---------------- */
  const fmtNum = new Intl.NumberFormat('pt-BR');
  const fmtDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
  const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });
  const fmtSize = (b) => `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  function relTime(iso) {
    const diff = (new Date(iso) - Date.now()) / 1000;
    const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [u, s] of units) if (Math.abs(diff) >= s) return rtf.format(Math.round(diff / s), u);
    return 'agora';
  }

  async function fetchReleases() {
    const key = `nix:releases:${REPO}`;
    try {
      const c = JSON.parse(sessionStorage.getItem(key));
      if (c && Date.now() - c.t < 10 * 60 * 1000) return c.d;
    } catch { /* sem cache */ }

    // 1) releases.json gerado no deploy (sem limite de taxa; funciona mesmo com repo privado)
    // 2) API pública do GitHub como plano B (60 consultas/hora por IP)
    let raw = null;
    if (!params.has('repo')) {
      try {
        const local = await fetch('releases.json', { cache: 'no-cache' });
        if (local.ok) { const j = await local.json(); if (Array.isArray(j)) raw = j; }
      } catch { /* sem arquivo local */ }
    }
    if (!raw) {
      const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) { const e = new Error(`GitHub ${res.status}`); e.status = res.status; throw e; }
      raw = await res.json();
    }
    const d = raw
      .filter((r) => !r.draft)
      .map((r) => ({
        tag: r.tag_name,
        name: r.name || r.tag_name,
        body: r.body || '',
        date: r.published_at || r.created_at,
        pre: r.prerelease,
        url: r.html_url,
        assets: (r.assets || []).map((a) => ({ name: a.name, size: a.size, url: a.browser_download_url, count: a.download_count })),
      }))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch { /* cheio */ }
    return d;
  }

  const apksOf = (r) => r.assets.filter((a) => /\.apk$/i.test(a.name));
  function mainApk(r) {
    const apks = apksOf(r);
    return apks.find((a) => /universal/i.test(a.name))
      || apks.find((a) => !/(arm|x86)/i.test(a.name))
      || apks[0] || null;
  }

  function setDownloadLinks(href, label) {
    ['#primaryDownload', '#mainDownload'].forEach((id) => {
      const el = $(id);
      el.href = href;
      const span = el.querySelector('span');
      (span || el).textContent = label;
    });
  }

  function renderQr(text) {
    const box = $('#qr');
    if (typeof qrcode !== 'function') { box.hidden = true; $('.qr__hint').hidden = true; return; }
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    let path = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
    box.innerHTML = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true"><path d="${path}" fill="#07070F"/></svg>`;
  }

  function renderMarkdown(md) {
    if (!md.trim()) return '<p><em>Sem notas para esta versão.</em></p>';
    if (window.marked && window.DOMPurify) return DOMPurify.sanitize(marked.parse(md));
    const p = document.createElement('p');
    p.textContent = md;
    p.style.whiteSpace = 'pre-wrap';
    return p.outerHTML;
  }

  let activeTag = null;
  function showRelease(r) {
    activeTag = r.tag;
    const card = $('#releaseCard');
    card.hidden = false;
    const tag = $('#relTag');
    tag.textContent = r.name;
    if (r.pre) { const s = document.createElement('span'); s.className = 'pre'; s.textContent = 'beta'; tag.append(s); }
    const apk = mainApk(r);
    $('#relMeta').textContent = [fmtDate.format(new Date(r.date)), apk && fmtSize(apk.size), apk && `${fmtNum.format(apk.count)} downloads`].filter(Boolean).join(' · ');
    const dl = $('#relDownload');
    dl.href = apk ? apk.url : r.url;
    dl.textContent = apk ? `Baixar ${r.tag}` : 'Ver no GitHub';
    $('#relBody').innerHTML = renderMarkdown(r.body);
    $('#relBody').querySelectorAll('a').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });
    document.querySelectorAll('.star-node').forEach((g) => g.classList.toggle('is-active', g.dataset.tag === activeTag));
  }

  /* constelação: cada release vira uma estrela ligada à anterior */
  let constellationData = [];
  function drawConstellation() {
    const svg = $('#constellation');
    const list = constellationData;
    if (!list.length) return;
    const W = svg.clientWidth || 1000, H = svg.clientHeight || 320;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
    svg.replaceChildren();

    const rand = seeded(11);
    for (let i = 0; i < Math.round(W / 9); i++) {
      svg.append(el('circle', { cx: rand() * W, cy: rand() * H, r: rand() * 0.9 + 0.3, fill: '#fff', opacity: 0.1 + rand() * 0.3 }));
    }

    const max = Math.min(list.length, W < 600 ? 6 : 12);
    const items = list.slice(0, max).reverse(); // antigo → recente
    const pad = W < 600 ? 44 : 80;
    const pts = items.map((r, i) => ({
      r,
      x: items.length === 1 ? W / 2 : pad + (i * (W - pad * 2)) / (items.length - 1),
      y: H / 2 + Math.sin(i * 1.7 + 0.6) * H * 0.24 + (i % 2 ? 10 : -10),
    }));

    if (pts.length > 1) {
      svg.append(el('polyline', {
        points: pts.map((p) => `${p.x},${p.y}`).join(' '),
        fill: 'none', style: 'stroke:var(--accent)', 'stroke-opacity': 0.4, 'stroke-width': 1, 'stroke-dasharray': '3 5',
      }));
    }

    const latestTag = list[0].tag;
    pts.forEach((p, i) => {
      const isLatest = p.r.tag === latestTag;
      const g = el('g', { class: 'star-node', tabindex: 0, role: 'button', 'data-tag': p.r.tag, 'aria-label': `Versão ${p.r.name}` });
      g.append(el('circle', { class: 'halo', cx: p.x, cy: p.y, r: isLatest ? 24 : 16, style: 'fill:var(--accent)', opacity: isLatest ? 0.3 : 0.12 }));
      g.append(el('circle', { cx: p.x, cy: p.y, r: isLatest ? 7 : 4, style: isLatest ? 'fill:var(--accent);filter:drop-shadow(0 0 8px var(--accent))' : 'fill:#F2F0FF' }));
      const above = i % 2 === 0;
      const t = el('text', { x: p.x, y: p.y + (above ? -30 : 38), 'text-anchor': 'middle' });
      t.textContent = p.r.tag + (p.r.pre ? ' β' : '');
      g.append(t);
      const pick = () => showRelease(p.r);
      g.addEventListener('click', pick);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      svg.append(g);
    });
    document.querySelectorAll('.star-node').forEach((g) => g.classList.toggle('is-active', g.dataset.tag === activeTag));
  }

  function showSkyEmpty(text) {
    const p = $('#constEmpty');
    p.hidden = false;
    p.textContent = text;
  }

  async function initReleases() {
    $('#repoLink').href = `${REPO_URL}/releases`;
    $('#footerRepo').href = REPO_URL;

    let releases;
    try {
      releases = await fetchReleases();
    } catch (err) {
      const limited = err.status === 403 || err.status === 429;
      $('#notifTitle').textContent = '☁️ As estrelas estão nubladas';
      $('#notifBody').textContent = limited
        ? 'O GitHub pediu uma pausa nas consultas. Baixe direto pela página de releases.'
        : 'Não deu para consultar as releases agora. Baixe direto pela página do GitHub.';
      setDownloadLinks(`${REPO_URL}/releases/latest`, 'Abrir releases');
      renderQr(`${REPO_URL}/releases/latest`);
      showSkyEmpty('Céu nublado — não foi possível ler as versões agora.');
      return;
    }

    if (!releases.length) {
      $('#notifTitle').textContent = '✦ A primeira versão está a caminho';
      $('#notifBody').textContent = 'Ainda não há releases publicadas. Acompanhe pelo GitHub.';
      setDownloadLinks(`${REPO_URL}/releases`, 'Acompanhar no GitHub');
      renderQr(location.href.split('#')[0]);
      showSkyEmpty('Nenhuma estrela ainda. A primeira acende em breve.');
      return;
    }

    const latest = releases.find((r) => !r.pre && mainApk(r)) || releases.find((r) => mainApk(r)) || releases[0];
    const apk = mainApk(latest);
    const total = releases.reduce((sum, r) => sum + apksOf(r).reduce((s, a) => s + a.count, 0), 0);

    $('#heroVersion').textContent = `· ${latest.tag}`;
    $('#notifWhen').textContent = relTime(latest.date);
    $('#notifTitle').textContent = `✦ ${latest.name} chegou`;
    $('#notifBody').textContent = apk
      ? `${fmtSize(apk.size)} · ${fmtNum.format(total)} downloads até agora. Toque para baixar.`
      : 'Esta versão ainda não tem APK anexado. Veja os detalhes no GitHub.';
    setDownloadLinks(apk ? apk.url : latest.url, apk ? `Baixar ${latest.tag}` : 'Ver no GitHub');

    $('#mVersion').textContent = latest.tag;
    $('#mSize').textContent = apk ? fmtSize(apk.size) : '—';
    $('#mDate').textContent = fmtDate.format(new Date(latest.date));
    $('#mCount').textContent = fmtNum.format(total);
    renderQr(apk ? apk.url : latest.url);

    const others = apksOf(latest).filter((a) => a !== apk);
    if (others.length) {
      const box = $('#otherAssets');
      box.hidden = false;
      others.forEach((a) => {
        const link = document.createElement('a');
        link.href = a.url;
        const n = document.createElement('span'); n.textContent = a.name;
        const s = document.createElement('span'); s.textContent = fmtSize(a.size);
        link.append(n, s);
        box.append(link);
      });
    }

    constellationData = releases;
    drawConstellation();
    showRelease(latest);
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(drawConstellation, 150); });
  }

  /* ---------------- revelar ao rolar ---------------- */
  function initReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll('.part, .ai__stage, .constellation, .steps li, .dl-card, .accent-pick .phone');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    targets.forEach((t, i) => {
      t.classList.add('reveal');
      t.style.transitionDelay = t.matches('.steps li') ? `${(i % 3) * 90}ms` : '';
      io.observe(t);
    });
  }

  /* ---------------- início ---------------- */
  $('#greeting').textContent = greetingFor(new Date().getHours());
  renderAccentPickers();
  applyAccent(accentKey);
  initSky();
  initNightClock();
  initAiDemo();
  initReveal();
  initReleases();
})();
