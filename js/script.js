const PROJECT_DATA = window.portfolioProjects || [];

const CAMPAIGN_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const CAMPAIGN_STORAGE_KEY = 'portfolio-campaign';
let campaignAttribution = {};

const sanitizeCampaign = value => Object.fromEntries(CAMPAIGN_KEYS.flatMap(key => {
  if (typeof value?.[key] !== 'string') return [];
  const text = value[key].replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 150);
  return text ? [[key, text]] : [];
}));

const setupCampaignAttribution = () => {
  try { campaignAttribution = sanitizeCampaign(JSON.parse(sessionStorage.getItem(CAMPAIGN_STORAGE_KEY))); } catch {}
  const incoming = sanitizeCampaign(Object.fromEntries(new URLSearchParams(location.search)));
  if (Object.keys(incoming).length) {
    // The latest tagged visit replaces the campaign; untagged visits retain it.
    campaignAttribution = incoming;
    try { sessionStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(incoming)); } catch {}
  }
  // Optional integration point: no analytics library, network request, or identity data.
  window.portfolioCampaign = Object.freeze({ getAttribution: () => ({ ...campaignAttribution }) });
  if (Object.keys(campaignAttribution).length) {
    window.dispatchEvent(new CustomEvent('portfolio:attribution', { detail: { ...campaignAttribution } }));
  }
};

const projectFromUrl = () => {
  const slug = new URLSearchParams(location.search).get('project');
  return PROJECT_DATA.find(project => project.slug === slug || String(project.id) === slug);
};

function q(selector, target = document) {
  return target.querySelector(selector);
}
const qa = (selector, target = document) => Array.from(target.querySelectorAll(selector));

const elements = {
  navbar: q('#navbar'),
  themeToggle: q('#themeToggle'),
  burgerBtn: q('#burgerBtn'),
  navDrawer: q('#navDrawer'),
  progressBar: q('#progress-bar'),
  servicesGrid: q('#servicesGrid'),
  filterBar: q('#filterBar'),
  portfolioGrid: q('#portfolioGrid'),
  projectModal: q('#projectModal'),
  modalInner: q('#modalInner'),
  modalClose: q('#modalClose'),
  contactForm: q('#contactForm'),
  formStatus: q('#formStatus'),
};

const categories = ['All', 'Branding', 'Logo', 'Poster Design'];
const categorySlug = category => category.toLowerCase().replace(/\s+/g, '-');
const workLink = category => category === 'All' ? 'work.html' : `work.html?category=${categorySlug(category)}`;
const requestedCategory = new URLSearchParams(location.search).get('category');
const activeCategory = categories.find(category => categorySlug(category) === requestedCategory) || 'All';

const state = {
  modalTrigger: null,
  backgroundElements: [],
  previousOverflow: '',
  revealObserver: null,
  projectId: null,
  historyClosing: false,
  drawerOverflow: '',
  drawerBackground: [],
};

const getProjectImage = project => document.documentElement.dataset.theme === 'dark'
  ? (project.darkImage || project.image) : project.image;

const applyTheme = (theme, persist = true) => {
  const activeTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = activeTheme;
  qa('img[data-light-src]').forEach(image => {
    image.src = activeTheme === 'dark' ? image.dataset.darkSrc : image.dataset.lightSrc;
    if (image.hasAttribute('sizes')) {
      image.srcset = image.src.replace('.webp','-small.webp') + ' 720w, ' + image.src + ' 1100w';
    }
    const link = image.closest('.modal-hero-image-link');
    if (link) link.href = image.src;
  });

  if (elements.themeToggle) {
    const isDark = activeTheme === 'dark';
    elements.themeToggle.setAttribute('aria-pressed', String(isDark));
    elements.themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    const icon = q('.theme-toggle-icon', elements.themeToggle);
    const label = q('.theme-toggle-label', elements.themeToggle);
    if (icon) icon.textContent = isDark ? '☀' : '☾';
    if (label) label.textContent = isDark ? 'Light' : 'Dark';
  }

  const themeColor = q('meta[name="theme-color"]');
  if (themeColor) themeColor.content = activeTheme === 'dark' ? '#0D0D0F' : '#F5F4F0';

  if (persist) {
    try {
      localStorage.setItem('portfolio-theme', activeTheme);
    } catch {
      // The selected theme still applies for this visit when storage is unavailable.
    }
  }
};

const setupThemeToggle = () => {
  if (!elements.themeToggle) return;
  applyTheme(document.documentElement.dataset.theme, false);
  // Back/Forward can restore an older page without rerunning its startup script.
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try {
      const saved = localStorage.getItem('portfolio-theme');
      if (saved && saved !== document.documentElement.dataset.theme) applyTheme(saved, false);
    } catch {
      // Keep the current theme if storage is disabled.
    }
  });
  elements.themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });
};

const setupServices = () => {
  if (!elements.servicesGrid) return;
  const compact = matchMedia('(max-width: 800px)');
  const cards = qa('.service-card', elements.servicesGrid);
  const target = () => cards.find(card => location.hash === '#' + card.id || location.hash === '#' + card.id + '-body');
  const initial = target() || cards[0];

  const panels = cards.map(card => {
    const heading = q('.service-heading', card);
    const detail = q('.service-detail', card);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'service-trigger';
    button.setAttribute('aria-controls', detail.id);
    let expanded = card === initial;

    function expand(open) {
      expanded = open;
      detail.hidden = compact.matches && !open;
      button.setAttribute('aria-expanded', String(open));
    }
    button.addEventListener('click', () => expand(!expanded));

    // Use plain headings on desktop and remember each mobile choice across rotations.
    function layout() {
      if (compact.matches) {
        button.append(...heading.childNodes);
        heading.append(button);
      } else if (button.isConnected) {
        button.replaceWith(...button.childNodes);
      }
      expand(expanded || detail.contains(document.activeElement));
    }
    layout();
    compact.addEventListener('change', layout);
    return { card, expand };
  });
  window.addEventListener('hashchange', () => {
    const card = target();
    if (!card) return;
    panels.find(panel => panel.card === card).expand(true);
    card.scrollIntoView({ block: 'start' });
  });
};

const showProject = project => {
  const logo = project.category === 'Logo' && !project.collection;
  state.projectId = project.id;
  elements.projectModal.classList.remove('zoomed');
  elements.modalInner.classList.toggle('case-study', !logo);
  elements.modalInner.classList.toggle('portrait-study', !logo && project.height > project.width);
  elements.modalInner.dataset.id = project.id;
  elements.modalInner.innerHTML = logo ? renderLogoPreview(project) : renderCaseStudy(project);
  elements.projectModal.scrollTop = 0;
  window.transitionArtwork?.(project.id);
};

const stepProject = step => {
  const project = PROJECT_DATA.find(item => item.id === state.projectId);
  const series = relatedProjects(project);
  const next = series[(series.indexOf(project) + step + series.length) % series.length];
  const url = new URL(location.href);
  url.searchParams.set('project', next.slug || String(next.id));
  history.replaceState({ ...history.state, portfolioProject: next.id }, '', url);
  showProject(next);
  q(`.case-pager [data-step="${step}"]`).focus({ preventScroll: true });
};

const openProjectModal = (projectId, { fromHistory = false, trigger = projectId } = {}) => {
  const project = PROJECT_DATA.find(item => item.id === Number(projectId));
  if (!project || !elements.projectModal || !elements.modalInner || state.historyClosing) return;
  if (elements.projectModal.classList.contains('open')) closeProjectModal();
  if (!fromHistory) {
    const url = new URL(location.href);
    url.searchParams.set('project', project.slug || String(project.id));
    // Stepping through projects replaces this entry. Keep the original focus target for Forward.
    history.pushState({ ...history.state, portfolioProject: project.id, portfolioProjectEntry: true, portfolioTrigger: trigger }, '', url);
  }
  const origin = history.state?.portfolioTrigger ?? trigger;
  logoCarousel?.pause();
  if (project.category === 'Logo' && !project.collection) {
    logoCarousel?.selectProject(Number.isFinite(Number(origin)) ? origin : project.id);
  }
  showProject(project);

  closeDrawer();
  const control = origin === 'play' ? q('.play-logos') : origin === 'browse' ? q('.browse-projects')
    : q(`#portfolioGrid [data-id="${Number(origin)}"]`);
  state.modalTrigger = control || q('.filter-btn.active');
  state.previousOverflow = document.body.style.overflow;
  state.backgroundElements = Array.from(document.body.children)
    .filter(element => element !== elements.projectModal && !['SCRIPT', 'STYLE'].includes(element.tagName))
    .map(element => ({ element, inert: element.inert }));
  state.backgroundElements.forEach(({ element }) => { element.inert = true; });
  elements.projectModal.inert = false;
  elements.projectModal.setAttribute('aria-hidden', 'false');
  elements.projectModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  elements.modalClose?.focus();
  window.logoMotion?.open(project, !fromHistory && trigger === 'play');
};

const closeProjectModal = () => {
  if (!elements.projectModal?.classList.contains('open')) return;
  elements.projectModal.classList.remove('open');
  q('.art-transition', elements.projectModal)?.remove();
  window.logoMotion?.close();
  elements.projectModal.classList.remove('zoomed');
  state.projectId = null;
  state.backgroundElements.forEach(({ element, inert }) => { element.inert = inert; });
  state.backgroundElements = [];
  document.body.style.overflow = state.previousOverflow;
  state.modalTrigger?.focus({ preventScroll: true });
  elements.projectModal.inert = true;
  elements.projectModal.setAttribute('aria-hidden', 'true');
  logoCarousel?.resume();
};

const requestCloseProjectModal = () => {
  if (!elements.projectModal?.classList.contains('open') || state.historyClosing) return;
  const hasProjectEntry = history.state?.portfolioProject === state.projectId && history.state?.portfolioProjectEntry;
  closeProjectModal();
  if (hasProjectEntry) {
    state.historyClosing = true;
    history.back();
  } else {
    // A directly shared popup closes in place instead of leaving the portfolio.
    const url = new URL(location.href);
    url.searchParams.delete('project');
    const { portfolioProject, portfolioProjectEntry, portfolioTrigger, ...rest } = history.state || {};
    history.replaceState(rest, '', url);
    state.modalTrigger?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
};

const closeDrawer = () => {
  if (!elements.navDrawer) return;
  const wasOpen = elements.navDrawer.classList.contains('open');
  elements.navDrawer.classList.remove('open');
  if (wasOpen) {
    document.body.style.overflow = state.drawerOverflow;
    state.drawerBackground.forEach(element => { element.inert = false; });
    state.drawerBackground = [];
  }
  if (elements.navDrawer.contains(document.activeElement)) elements.burgerBtn?.focus();
  elements.navDrawer.inert = true;
  elements.navDrawer.setAttribute('aria-hidden', 'true');
  if (elements.burgerBtn) {
    elements.burgerBtn.setAttribute('aria-expanded', 'false');
    elements.burgerBtn.setAttribute('aria-label', 'Open navigation menu');
  }
};

qa('a', elements.navDrawer).forEach(link => link.addEventListener('click', closeDrawer));

let lastScroll = 0;
const updateNavbarAndProgress = () => {
  const scrollY = window.scrollY;
  if (elements.navbar) {
    elements.navbar.classList.toggle('scrolled', scrollY > 24);
    if (Math.abs(scrollY - lastScroll) > 6 || scrollY < 80) {
      elements.navbar.classList.toggle('retreat', scrollY > 180 && scrollY > lastScroll);
      lastScroll = scrollY;
    }
  }
  if (elements.progressBar) {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? Math.min(100, Math.max(0, (scrollY / scrollHeight) * 100)) : 0;
    elements.progressBar.style.transform = `scaleX(${progress / 100})`;
  }
};

const setupFooterNameReveal = () => {
  const wordmark = q('.footer-logo');
  if (!wordmark) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function clearReveal() {
    cancelAnimationFrame(frame);
    frame = 0;
    wordmark.classList.remove('footer-scroll-ready');
    wordmark.classList.add('visible');
    for (const property of ['--footer-mask','--footer-rise','--footer-opacity']) {
      wordmark.style.removeProperty(property);
    }
  }
  function update() {
    frame = 0;
    if (reduced.matches) return clearReveal();
    const box = wordmark.getBoundingClientRect();
    const viewport = document.documentElement.clientHeight;
    if (!box.height || !viewport) return clearReveal();

    // Read the actual interpolated translation so the reveal never feeds back
    // into its own viewport position. End at 100% even on the very last scroll.
    const translate = getComputedStyle(wordmark).translate.split(/\s+/);
    const top = box.top - (parseFloat(translate[1]) || 0);
    const remaining = Math.max(0, document.documentElement.scrollHeight - viewport - window.scrollY);
    const maxEntry = viewport - top + remaining;
    const travel = Math.max(1, Math.min(Math.max(box.height * 1.15, Math.min(viewport * .44, 340)), maxEntry));
    const progress = Math.max(0, Math.min(1, (viewport - top) / travel));
    const eased = progress * progress * (3 - 2 * progress);
    wordmark.style.setProperty('--footer-mask', (100 - eased * 106).toFixed(2) + '%');
    wordmark.style.setProperty('--footer-rise', (Math.min(box.height * .28, 36) * (1 - eased)).toFixed(2) + 'px');
    wordmark.style.setProperty('--footer-opacity', Math.min(1, eased * 1.6).toFixed(3));
    wordmark.classList.add('footer-scroll-ready');
    wordmark.classList.toggle('visible', progress > 0);
  }
  function schedule() {
    frame ||= requestAnimationFrame(update);
  }
  function syncPreference() {
    if (reduced.matches) clearReveal();
    else update();
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  reduced.addEventListener('change', syncPreference);
  document.fonts?.ready.then(schedule);
  syncPreference();
};

const setupRevealAnimations = () => {
  state.revealObserver?.disconnect();
  // Observe text independently so tall columns don't animate as a single block.
  qa(`
    .heading-line, .how-heading, .studio-title, .section-label, .about-bio,
    .services-sub, .contact-sub, .how-sub, .how-step, .service-card
  `).forEach(el => el.classList.add('reveal'));
  const revealElements = qa('.reveal:not(.visible)');
  if (!revealElements.length) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealElements.forEach(el => el.classList.add('visible'));
    return;
  }
  document.documentElement.classList.add('reveal-ready');
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0 });
  state.revealObserver = observer;

  revealElements.forEach(el => observer.observe(el));
};

const setupInteractions = () => {
  window.addEventListener('popstate', event => {
    state.historyClosing = false;
    closeDrawer();
    const projectId = projectFromUrl()?.id || event.state?.portfolioProject;
    if (PROJECT_DATA.some(project => project.id === projectId)) openProjectModal(projectId, { fromHistory: true });
    else closeProjectModal();
  });
  if (elements.burgerBtn && elements.navDrawer) {
    elements.burgerBtn.addEventListener('click', () => {
      if (elements.navDrawer.classList.contains('open')) {
        closeDrawer();
        return;
      }
      state.drawerOverflow = document.body.style.overflow;
      state.drawerBackground = qa('main, footer, .skip-link').filter(element => !element.inert);
      state.drawerBackground.forEach(element => { element.inert = true; });
      document.body.style.overflow = 'hidden';
      elements.navDrawer.classList.add('open');
      elements.navDrawer.inert = false;
      elements.navDrawer.setAttribute('aria-hidden', 'false');
      elements.burgerBtn.setAttribute('aria-expanded', 'true');
      elements.burgerBtn.setAttribute('aria-label', 'Close navigation menu');
      q('a', elements.navDrawer)?.focus();
    });
  }

  if (elements.portfolioGrid) {
    elements.portfolioGrid.addEventListener('focusin', event => {
      const card = event.target.closest('.portfolio-card');
      if (!card || !card.classList.contains('reveal')) return;
      card.classList.add('visible');
      state.revealObserver?.unobserve(card);
    });
    elements.portfolioGrid.addEventListener('click', event => {
      const card = event.target.closest('.portfolio-card, .collection-link[data-id]');
      if (!card) return;
      openProjectModal(card.dataset.id);
    });

    elements.portfolioGrid.addEventListener('keydown', event => {
      if (!['Enter', ' '].includes(event.key)) return;
      const card = event.target.closest('.portfolio-card');
      if (!card) return;
      event.preventDefault();
      openProjectModal(card.dataset.id);
    });
  }

  if (elements.modalClose) {
    elements.modalClose.addEventListener('click', requestCloseProjectModal);
  }

  if (elements.projectModal) {
    elements.projectModal.addEventListener('click', event => {
      const step = event.target.closest('.case-pager [data-step]');
      if (step) stepProject(Number(step.dataset.step));
      if (event.target === elements.projectModal) {
        requestCloseProjectModal();
      }
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Tab' && elements.navDrawer?.classList.contains('open')) {
      const controls = [elements.themeToggle, elements.burgerBtn, ...qa('a', elements.navDrawer)].filter(Boolean);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      else if (!controls.includes(document.activeElement)) { event.preventDefault(); first.focus(); }
    }
    if (event.key === 'Tab' && elements.projectModal?.classList.contains('open')) {
      const focusable = qa('button, a[href], input, select, textarea, [tabindex="0"]', elements.projectModal)
        .filter(control => !control.disabled && control.getClientRects().length);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    if (event.key === 'Escape') {
      if (elements.projectModal?.classList.contains('zoomed')) {
        q('.zoom-art')?.click();
        return;
      }
      requestCloseProjectModal();
      closeDrawer();
    }
  });

  document.addEventListener('click', event => {
    if (!elements.navDrawer?.contains(event.target) && !elements.burgerBtn?.contains(event.target) && !elements.themeToggle?.contains(event.target)) closeDrawer();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) closeDrawer();
    updateNavbarAndProgress();
  });

};

// Play one short tap for each click or keyboard activation of a control.
const setupTapSounds = () => {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  let context;
  const playTap = async () => {
    try {
      context ||= new AudioContextClass();
      if (context.state === 'suspended') await context.resume();
      if (context.state !== 'running') return;
      const now = context.currentTime;
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.type = 'sine';
      tone.frequency.setValueAtTime(700, now);
      tone.frequency.exponentialRampToValueAtTime(180, now + 0.045);
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(0.075, now + 0.003);
      volume.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      tone.connect(volume);
      volume.connect(context.destination);
      tone.onended = () => { tone.disconnect(); volume.disconnect(); };
      tone.start(now);
      tone.stop(now + 0.065);
    } catch {
      // Audio availability must never interrupt navigation.
    }
  };
  const findControl = event => event.target instanceof Element
    ? event.target.closest('a[href], button, [role="button"], summary, select')
    : null;
  document.addEventListener('click', event => {
    const control = findControl(event);
    if (event.isTrusted && control && !control.matches(':disabled, [aria-disabled="true"]')) {
      void playTap();
    }
  }, { capture: true });
  document.addEventListener('keydown', event => {
    const control = findControl(event);
    // Native controls emit clicks; custom project cards activate on keydown.
    if (event.isTrusted && !event.repeat && ['Enter', ' '].includes(event.key)
        && control?.matches('[role="button"]:not(button):not(a)')
        && control.getAttribute('aria-disabled') !== 'true') {
      void playTap();
    }
  }, { capture: true });
};

const init = () => {
  setupCampaignAttribution();
  setupTapSounds();
  setupThemeToggle();
  setupServices();
  if (elements.portfolioGrid) {
    renderFilters();
    renderProjects();
  }
  window.setupStudio?.();
  window.logoMotion?.setup();
  setupRevealAnimations();
  setupFooterNameReveal();
  setupInteractions();
  const sharedProject = elements.projectModal && projectFromUrl();
  if (sharedProject) {
    const hasGalleryEntry = history.state?.portfolioProject === sharedProject.id && history.state.portfolioProjectEntry === true;
    history.replaceState({ ...history.state, portfolioProject: sharedProject.id, portfolioProjectEntry: hasGalleryEntry }, '', location.href);
    openProjectModal(sharedProject.id, { fromHistory: true });
    // A landing-page fragment can move focus after DOMContentLoaded.
    window.addEventListener('load', () => requestAnimationFrame(() => {
      if (state.projectId === sharedProject.id) elements.modalClose?.focus();
    }), { once: true });
  }
  window.setupMovableMusic?.();
  window.setupContactForm?.();
  window.setupInteractionsUI?.();
  updateNavbarAndProgress();
  let scrollPending = false;
  const scheduleProgress = () => {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(() => {
      updateNavbarAndProgress();
      scrollPending = false;
    });
  };
  window.addEventListener('scroll', scheduleProgress, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(scheduleProgress).observe(document.body);
  const year = q('#currentYear');
  if (year) year.textContent = new Date().getFullYear();
};

window.addEventListener('DOMContentLoaded', init);
