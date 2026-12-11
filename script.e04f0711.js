// Loaded as an ES module: top-level names stay module-scoped.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (navigator.connection?.saveData) document.documentElement.classList.add('save-data');
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
// Interface strings follow the page language (<html lang>): Portuguese by default, English on /en pages.
const EN = document.documentElement.lang.startsWith('en');
const LANG = (document.documentElement.lang || 'pt').slice(0, 2);
const MENU = { de: ['Menü öffnen', 'Menü schließen'], fr: ['Ouvrir le menu', 'Fermer le menu'], nl: ['Menu openen', 'Menu sluiten'], es: ['Abrir menú', 'Cerrar menú'], zh: ['打开菜单', '关闭菜单'] };
const t = (pt, en) => { if (MENU[LANG] && (pt === 'Abrir menu' || pt === 'Fechar menu')) return MENU[LANG][pt === 'Abrir menu' ? 0 : 1]; return LANG === 'pt' ? pt : en; };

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

// v20: keep the original first frame and load the project images only after window load.
// Two layers take turns: the incoming image wipes in over the one already on screen.
function initHeroFilm() {
  const hero = document.querySelector('.opening-film');
  const slides = hero ? [...hero.querySelectorAll('.v20-slide')] : [];
  const controls = hero?.querySelector('.v20-controls');
  const shade = hero?.querySelector('.opening-film-shade');
  const quiet = () => reduced.matches || navigator.connection?.saveData;
  if (slides.length < 2 || !controls || quiet()) return;
  const projects = [
    ['/assets/atlantico-conjunto-final-1536.webp', 'Nº 01 · Atlântico', EN ? '/en/atlantico' : '/atlantico'],
    ['/assets/materia-conjunto-final-1536.webp', 'Nº 02 · Matéria', EN ? '/en/materia' : '/materia'],
    ['/assets/margem-papel-1536.webp', 'Nº 03 · Margem', EN ? '/en/margem' : '/margem']
  ];
  const label = controls.querySelector('.v20-current');
  const button = controls.querySelector('.v20-pause');
  let paused = false, hovering = false, timer, index = -1, layer = 0;
  const schedule = () => {
    clearTimeout(timer);
    if (!paused && !hovering && !document.hidden && !quiet()) timer = setTimeout(next, 6500);
  };
  function next() {
    index = (index + 1) % projects.length;
    const [src, name, url] = projects[index];
    const incoming = slides[layer];
    const image = new Image();
    image.onload = () => {
      if (paused || hovering || document.hidden || quiet()) { index--; schedule(); return; }
      incoming.classList.remove('is-visible');
      incoming.removeAttribute('srcset');
      incoming.src = src;
      hero.insertBefore(incoming, shade); // newest layer paints on top
      void incoming.offsetWidth;
      incoming.classList.add('is-visible');
      label.textContent = name; label.href = url;
      layer = 1 - layer;
      schedule();
    };
    image.onerror = schedule;
    image.src = src;
  }
  button.addEventListener('click', () => {
    paused = !paused;
    button.textContent = paused ? t('Reproduzir', 'Play') : t('Pausar', 'Pause');
    button.setAttribute('aria-label', paused ? t('Reproduzir apresentação', 'Play slideshow') : t('Pausar apresentação', 'Pause slideshow'));
    button.setAttribute('aria-pressed', String(paused));
    schedule();
  });
  hero.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
  hero.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  hero.addEventListener('focusin', () => { hovering = true; schedule(); });
  hero.addEventListener('focusout', () => { hovering = false; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => { if (reduced.matches) { clearTimeout(timer); slides.forEach(s => s.classList.remove('is-visible')); controls.hidden = true; } });
  controls.hidden = false;
  schedule();
}
if (document.readyState === 'complete') initHeroFilm();
else window.addEventListener('load', initHeroFilm, { once: true });

// v20: process steps behave as tabs: the open step stays open until another is chosen.
document.querySelectorAll('.v20-steps details').forEach(d => d.querySelector('summary')?.addEventListener('click', e => { if (d.open) e.preventDefault(); }));

// v22: WhatsApp button appears once the first screen has been scrolled past (keeps hero controls clear).
(() => { const b = document.querySelector('.wa-float'); if (!b) return; const f = () => b.classList.toggle('is-visible', scrollY > innerHeight * 0.6); f(); addEventListener('scroll', f, { passive: true }); })();
// language menu: close on outside click or Escape
(() => {
  const menus = document.querySelectorAll('.lang-menu');
  if (!menus.length) return;
  document.addEventListener('click', e => menus.forEach(m => { if (m.open && !m.contains(e.target)) m.open = false; }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menus.forEach(m => { if (m.open) { m.open = false; m.querySelector('summary').focus(); } }); });
})();
