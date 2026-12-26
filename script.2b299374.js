// Loaded as an ES module: top-level names stay module-scoped.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (navigator.connection?.saveData) document.documentElement.classList.add('save-data');
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
// Interface strings follow the page language (<html lang>): Portuguese by default, English on /en pages.
const EN = document.documentElement.lang.startsWith('en');
const LANG = (document.documentElement.lang || 'pt').slice(0, 2);
const MENU = { de: ['Menü öffnen', 'Menü schließen'], fr: ['Ouvrir le menu', 'Fermer le menu'], nl: ['Menu openen', 'Menu sluiten'], es: ['Abrir menú', 'Cerrar menú'], zh: ['打开菜单', '关闭菜单'] };
// strings the script writes itself, in the five languages that have no copy in the page
const UI = {
  de: { 'Email copiado.': 'E-Mail kopiert.', 'Empresa': 'Unternehmen', 'Ligação copiada.': 'Link kopiert.', 'Lisboa': 'Lissabon', 'Nome': 'Name', 'Novo projeto': 'Neues Projekt', 'Não indicado': 'Nicht angegeben', 'Tipo de projeto': 'Projektart' },
  fr: { 'Email copiado.': 'E-mail copié.', 'Empresa': 'Entreprise', 'Ligação copiada.': 'Lien copié.', 'Lisboa': 'Lisbonne', 'Nome': 'Nom', 'Novo projeto': 'Nouveau projet', 'Não indicado': 'Non précisé', 'Tipo de projeto': 'Type de projet' },
  nl: { 'Email copiado.': 'E-mail gekopieerd.', 'Empresa': 'Bedrijf', 'Ligação copiada.': 'Link gekopieerd.', 'Lisboa': 'Lissabon', 'Nome': 'Naam', 'Novo projeto': 'Nieuw project', 'Não indicado': 'Niet opgegeven', 'Tipo de projeto': 'Soort project' },
  es: { 'Email copiado.': 'Correo copiado.', 'Empresa': 'Empresa', 'Ligação copiada.': 'Enlace copiado.', 'Lisboa': 'Lisboa', 'Nome': 'Nombre', 'Novo projeto': 'Nuevo proyecto', 'Não indicado': 'No indicado', 'Tipo de projeto': 'Tipo de proyecto' },
  zh: { 'Email copiado.': '邮箱已复制。', 'Empresa': '公司', 'Ligação copiada.': '链接已复制。', 'Lisboa': '里斯本', 'Nome': '姓名', 'Novo projeto': '新项目', 'Não indicado': '未填写', 'Tipo de projeto': '项目类型' },
};
const t = (pt, en) => {
  if (MENU[LANG] && (pt === 'Abrir menu' || pt === 'Fechar menu')) return MENU[LANG][pt === 'Abrir menu' ? 0 : 1];
  if (UI[LANG] && UI[LANG][pt]) return UI[LANG][pt];
  return LANG === 'pt' ? pt : en;
};

function setPressed(group, active) {
  group.forEach(item => {
    const selected = item === active;
    item.classList.toggle('is-active', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
}

function initProjectTypeLinks() {
  const select = document.querySelector('.inquiry-form select[name="project_type"]');
  if (!select) return;
  $$('[data-project-type]').forEach(link => link.addEventListener('click', () => {
    select.value = link.dataset.projectType;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }));
}

// The header hides while reading down and returns on scroll up, focus or when the pointer reaches the top edge.
function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const sensor = document.createElement('div');
  sensor.className = 'nav-sensor';
  sensor.setAttribute('aria-hidden', 'true');
  document.body.prepend(sensor);
  let previousY = window.scrollY;
  let pointerAtTop = false;
  const show = () => header.classList.remove('nav-hidden');
  const menuOpen = () => document.querySelector('.menu-toggle')?.getAttribute('aria-expanded') === 'true';
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const keepVisible = y < 120 || y < previousY - 3 || pointerAtTop || menuOpen() || header.contains(document.activeElement);
    if (keepVisible) show();
    else if (y > previousY + 3 && y > 180) header.classList.add('nav-hidden');
    previousY = y;
  }, { passive: true });
  const enterTop = () => { pointerAtTop = true; show(); };
  sensor.addEventListener('pointerenter', enterTop);
  sensor.addEventListener('pointerleave', event => { pointerAtTop = event.clientY <= 24 || header.contains(event.relatedTarget); });
  header.addEventListener('pointerenter', enterTop);
  header.addEventListener('pointerleave', () => { pointerAtTop = false; });
  header.addEventListener('focusin', show);
}

function initMenu() {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (!menu || !nav) return;
  const setOpen = open => {
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? t('Fechar menu', 'Close menu') : t('Abrir menu', 'Open menu'));
  };
  menu.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
    setOpen(false);
    menu.focus();
  });
  nav.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
}


function initReveal() {
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.animate([{ opacity: 0.45, transform: 'translateY(32px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 850, easing: 'cubic-bezier(.16,1,.3,1)' });
    observer.unobserve(entry.target);
  }), { threshold: 0.12 });
  $$('.manifesto-v2 > div, .selected-grid article, .process-list article').forEach(el => observer.observe(el));
}

function initPortfolioFilter() {
  const controls = $$('[data-filter]');
  if (!controls.length) return;
  const empty = document.querySelector('.filter-empty');
  const status = document.querySelector('.filter-status');
  controls.forEach(control => control.addEventListener('click', () => {
    const filter = control.dataset.filter;
    setPressed(controls, control);
    let visible = 0;
    $$('[data-category]').forEach(item => {
      const show = filter === 'all' || item.dataset.category.split(' ').includes(filter);
      const wasHidden = item.hidden;
      item.hidden = !show;
      if (!show) return;
      visible++;
      if (wasHidden && !reduced.matches) item.animate([{ opacity: 0, transform: 'translateY(25px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 500, easing: 'ease-out' });
    });
    if (empty) empty.hidden = visible !== 0;
    if (status) status.textContent = EN ? `${visible} ${visible === 1 ? 'project found' : 'projects found'}` : `${visible} ${visible === 1 ? 'projeto encontrado' : 'projetos encontrados'}`;
  }));
}

// Clipboard access can be refused (permissions, insecure context); the fallback shows the text to copy by hand.
async function copyText(text, statusEl, doneMessage) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = doneMessage;
  } catch {
    statusEl.textContent = text;
  }
}

function initContactForm() {
  const form = document.querySelector('.inquiry-form');
  if (!form) return;
  const email = form.getAttribute('action').replace(/^mailto:/i, '').split('?')[0];
  const feedback = document.querySelector('.copy-feedback');
  document.querySelector('.copy-email')?.addEventListener('click', () => { if (feedback) copyText(email, feedback, t('Email copiado.', 'Email copied.')); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const lines = [
      `${t('Nome', 'Name')}: ${data.get('name')}`,
      `Email: ${data.get('email')}`,
      `${t('Empresa', 'Company')}: ${data.get('company') || '—'}`,
      `${t('Tipo de projeto', 'Project type')}: ${data.get('project_type') || t('Não indicado', 'Not specified')}`,
      '',
      data.get('message'),
    ];
    const subject = encodeURIComponent(`${t('Novo projeto', 'New project')} — ${data.get('name')}`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${encodeURIComponent(lines.join('\n'))}`;
  });
}

function initShare() {
  const url = new URL(location.href);
  url.hash = '';
  url.search = '';
  if (url.protocol === 'https:') {
    $$('.study-linkedin').forEach(link => {
      link.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url.href)}`;
      link.hidden = false;
    });
  }
  $$('.study-copy').forEach(control => {
    control.hidden = false;
    const status = control.parentElement.querySelector('.study-copy-status');
    control.addEventListener('click', () => copyText(url.href, status, t('Ligação copiada.', 'Link copied.')));
  });
}

function initInvestorDemo() {
  $$('[data-ir-demo]').forEach(demo => {
    const buttons = $$('[data-ir-lang]', demo);
    buttons.forEach(button => button.addEventListener('click', () => {
      const lang = button.dataset.irLang;
      setPressed(buttons, button);
      demo.lang = lang === 'en' ? 'en' : 'pt-PT';
      $$('[data-pt]', demo).forEach(el => { el.textContent = el.dataset[lang]; });
    }));
  });
}

function initLisbonClock() {
  const clocks = $$('[data-lisbon-clock]');
  if (!clocks.length) return;
  const format = new Intl.DateTimeFormat(EN ? 'en-GB' : 'pt-PT', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' });
  const tick = () => { const text = `${t('Lisboa', 'Lisbon')} ${format.format(new Date())}`; clocks.forEach(el => { el.textContent = text; }); };
  tick();
  setInterval(tick, 30000);
}

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

initProjectTypeLinks();
initHeader();
initMenu();
initReveal();
initPortfolioFilter();
initContactForm();
initShare();
initInvestorDemo();
initLisbonClock();



// process steps behave as tabs: the open step stays open until another is chosen.
document.querySelectorAll('.v20-steps details').forEach(d => d.querySelector('summary')?.addEventListener('click', e => { if (d.open) e.preventDefault(); }));

// WhatsApp button appears once the first screen has been scrolled past (keeps hero controls clear).
(() => { const b = document.querySelector('.wa-float'); if (!b) return; const f = () => b.classList.toggle('is-visible', scrollY > innerHeight * 0.6); f(); addEventListener('scroll', f, { passive: true }); })();
// language menu: close on outside click or Escape
(() => {
  const menus = document.querySelectorAll('.lang-menu');
  if (!menus.length) return;
  document.addEventListener('click', e => menus.forEach(m => { if (m.open && !m.contains(e.target)) m.open = false; }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menus.forEach(m => { if (m.open) { m.open = false; m.querySelector('summary').focus(); } }); });
})();

// motion layer: reveals, pinned service reel, cursor label, sail draw
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  // sail draws itself once per visit
  try { if (!reduce && !sessionStorage.getItem('lw-sail')) { root.classList.add('sail-draw'); sessionStorage.setItem('lw-sail', '1'); } } catch (e) {}
  if (reduce || !('IntersectionObserver' in window)) return;
  root.classList.add('motion');
  const vh = innerHeight;
  const heads = document.querySelectorAll('main h2, .mstage-name, .reel-head h2');
  const pics = document.querySelectorAll('.svc-card picture, .svc-card > img, .mstage picture, .mstage > img, .service-detail article picture, .selected-image picture, .sig-grid-mosaic > *, .sig-grid-stage > *, .sig-grid-anatomy > *, .sig-grid-strip figure');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  // v55: no generic fade-in on scroll; motion only answers the visitor's actions
  void heads; void pics; void io; void vh;
  // Apple-style service carousel: swipe or use the arrows, no scroll-jacking
  const reel = document.querySelector('.reel');
  if (reel) {
    const track = reel.querySelector('.reel-track');
    const L = (document.documentElement.lang || 'pt').slice(0, 2);
    const lab = { pt: ['Anterior', 'Seguinte'], en: ['Previous', 'Next'] }[L] || ['Anterior', 'Seguinte'];
    const nav = document.createElement('div');
    nav.className = 'reel-arrows';
    nav.innerHTML = `<button type="button" aria-label="${lab[0]}" data-d="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" aria-label="${lab[1]}" data-d="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    track.after(nav);
    const [prev, next] = nav.querySelectorAll('button');
    const step = () => (track.querySelector('.reel-panel')?.getBoundingClientRect().width || 400) + 20;
    const upd = () => { prev.disabled = track.scrollLeft < 8; next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8; };
    nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) track.scrollBy({ left: step() * +b.dataset.d, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
    track.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
    addEventListener('resize', upd); upd();
  }
  // cursor label
  if (matchMedia('(pointer:fine)').matches) {
    const cur = document.createElement('div');
    cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true');
    const lang = (document.documentElement.lang || 'pt').slice(0, 2);
    const word = { pt: 'Ver', en: 'View', de: 'Ansehen', fr: 'Voir', nl: 'Bekijk', es: 'Ver', zh: '查看' }[lang] || 'Ver';
    cur.textContent = word;
    document.body.appendChild(cur);
    let x = 0, y = 0, raf = 0;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(() => { raf = 0; cur.style.translate = `${x}px ${y}px`; }); }, { passive: true });
    document.querySelectorAll('.selected-image, .reel-panel, .svc-card').forEach(el => {
      el.addEventListener('pointerenter', () => cur.classList.add('on'));
      el.addEventListener('pointerleave', () => cur.classList.remove('on'));
    });
  }
})();

/* Apple-style local nav on service pages: sits under the main header, sticks to the top on scroll */
(() => {
  const intro = document.querySelector('.service-page-intro');
  const detail = document.querySelector('.service-detail');
  if (!intro || !detail) return;
  const lang = (document.documentElement.lang || 'pt').slice(0, 2);
  const T = { pt: ['Visão geral', 'Perguntas'], en: ['Overview', 'FAQ'], de: ['Überblick', 'Fragen'], fr: ['Aperçu', 'Questions'], nl: ['Overzicht', 'Vragen'], es: ['Resumen', 'Preguntas'], zh: ['概览', '常见问题'] }[lang] || ['Visão geral', 'Perguntas'];
  const kick = el => (el?.querySelector('div > p')?.textContent || '').trim();
  const arts = detail.querySelectorAll(':scope > article');
  const faq = document.querySelector('.project-questions');
  const cta = document.querySelector('.cta-block');
  const header = document.querySelector('.site-header');
  const label = (intro.querySelector(':scope > p')?.textContent || '').split('·').pop().trim() || document.title.split('—')[0].trim();
  const ctaLink = [...document.querySelectorAll('.header-actions a')].filter(a => !a.hasAttribute('hreflang') && !a.closest('[class*="lang"]') && !a.classList.contains('lang-switch')).pop();
  const ids = [['lw-overview', intro, T[0]], ['lw-includes', arts[0], kick(arts[0])], ['lw-how', arts[1], kick(arts[1])], ['lw-faq', faq, T[1]]].filter(x => x[1] && x[2]);
  ids.forEach(([id, el]) => { if (!el.id) el.id = id; });
  const nav = document.createElement('nav');
  nav.className = 'lw-local';
  nav.setAttribute('aria-label', label);
  nav.innerHTML = `<div class="lw-local-in"><a class="lw-local-title" href="#${ids[0][1].id}">${label}</a><div class="lw-local-r"><div class="lw-local-links">${ids.map(([, el, t]) => `<a href="#${el.id}">${t}</a>`).join('')}</div>${ctaLink ? `<a class="lw-local-btn" href="${ctaLink.getAttribute('href')}">${ctaLink.textContent.trim()}</a>` : ''}</div></div>`;
  header.after(nav);
  const setTop = () => document.documentElement.style.setProperty('--lw-hh', header.getBoundingClientRect().height + 'px');
  setTop(); addEventListener('resize', setTop, { passive: true });
  let stuck = false;
  const onScroll = () => { const s = scrollY > 240; if (s !== stuck) { stuck = s; document.body.classList.toggle('lw-local-stuck', s); } };
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  const links = [...nav.querySelectorAll('.lw-local-links a')];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  ids.forEach(([, el]) => io.observe(el));
  if (cta) new IntersectionObserver(es => es.forEach(e => e.isIntersecting && links.forEach(a => a.classList.remove('on'))), { rootMargin: '-45% 0px -50% 0px' }).observe(cta);
})();

/* Liquid Glass, controls only (Apple HIG: never on content). Tier 0: frosted blur everywhere.
   Tier 1: real refraction via SVG displacement, Chromium only, and never with reduced motion/transparency. */
(() => {
  const ok = !!(navigator.userAgentData && navigator.userAgentData.brands.some(b => /Chromium/.test(b.brand)))
    && !matchMedia('(prefers-reduced-motion: reduce)').matches
    && !matchMedia('(prefers-reduced-transparency: reduce)').matches;
  document.querySelectorAll('.wa-float, .reel-arrows button, .lw-local-btn').forEach(el => el.classList.add('lw-glass'));
  if (!ok || true) return; // refraction tier off — backdrop SVG displacement costs too much on integrated GPUs
  const s = 120, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), img = g.createImageData(s, s);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const nx = (x / (s - 1)) * 2 - 1, ny = (y / (s - 1)) * 2 - 1, d = Math.min(1, Math.hypot(nx, ny));
    const k = Math.pow(d, 3) * 0.9, i = (y * s + x) * 4;
    img.data[i] = 128 - nx * k * 127; img.data[i + 1] = 128 - ny * k * 127; img.data[i + 2] = 128; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
  svg.innerHTML = `<filter id="lw-lg" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  document.body.appendChild(svg);
  requestAnimationFrame(() => document.documentElement.setAttribute('data-lg', ''));
})();

// v55 home hero: three live demos in browser windows; chips or a click bring one forward
(() => {
  const box = document.querySelector('[data-demos]');
  if (!box) return;
  const wins = [...box.querySelectorAll('.lw-win')], chips = [...box.querySelectorAll('.lw-chips button')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, timer = 0;
  const show = i => {
    cur = i;
    wins.forEach((w, k) => { const p = (k - i + wins.length) % wins.length; w.dataset.p = p; w.tabIndex = p ? -1 : 0; w.setAttribute('aria-hidden', p ? 'true' : 'false'); });
    chips.forEach((c, k) => c.setAttribute('aria-pressed', k === i));
  };
  // one round through the three, back to the first, then it stays put
  const auto = () => { clearInterval(timer); if (reduce) return; let steps = 0; timer = setInterval(() => { show((cur + 1) % wins.length); if (++steps >= wins.length) clearInterval(timer); }, 5000); };
  chips.forEach((c, k) => c.addEventListener('click', () => { show(k); clearInterval(timer); }));
  wins.forEach((w, k) => w.addEventListener('click', e => { if (+w.dataset.p) { e.preventDefault(); show(k); clearInterval(timer); } }));
  box.addEventListener('pointerenter', () => clearInterval(timer));
  box.addEventListener('focusin', () => clearInterval(timer));
  show(0); auto();
})();

// v58 hero: the window stack leans a little toward the pointer (mouse and trackpad only)
(() => {
  const stack = document.querySelector('.lw-stack');
  if (!stack || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = 0, x = 0, y = 0;
  const apply = () => { raf = 0; stack.style.transform = `perspective(1600px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`; };
  stack.parentElement.addEventListener('pointermove', e => {
    const r = stack.getBoundingClientRect();
    x = (e.clientX - r.left) / r.width - .5; y = (e.clientY - r.top) / r.height - .5;
    if (!raf) raf = requestAnimationFrame(apply);
  });
  stack.parentElement.addEventListener('pointerleave', () => { x = y = 0; if (!raf) raf = requestAnimationFrame(apply); });
})();
