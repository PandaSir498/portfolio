const renderFilters = () => {
  if (!elements.filterBar) return;
  if (activeCategory !== 'All') document.title = `${activeCategory} | ${document.title}`;
  elements.filterBar.innerHTML = categories.map(category => `
    <a href="${workLink(category)}" class="filter-btn ${activeCategory === category ? 'active' : ''}" ${activeCategory === category ? 'aria-current="page"' : ''} data-category="${category}">
      ${category}
    </a>
  `).join('');
};

const studioTitles = {
  All: 'Selected work',
  Branding: 'Brand identities',
  Logo: 'Logos in motion',
  'Poster Design': 'Poster design',
};

const renderStudioHeading = (category, entries, collection) => {
  const type = categorySlug(category);
  const tag = category === activeCategory ? 'h1' : 'h2';
  const contact = '<a class="collection-link" href="contact.html">Contact me &#8599;</a>';
  const actions = category === 'Logo' ? `
    <button type="button" class="play-logos studio-action"><span aria-hidden="true">&#9654;</span> Play all ${entries.length}</button>
    ${collection ? `<button type="button" class="collection-link" data-id="${collection.id}">${collection.title} <span aria-hidden="true">&#8599;</span></button>` : ''}`
    : category === 'All' ? '<a class="studio-action" href="contact.html">Contact me &#8599;</a>'
    : `<button class="studio-action browse-projects" type="button" data-first="${entries[0].id}">Browse ${entries.length} ${category === 'Branding' ? 'projects' : 'posters'} <span aria-hidden="true">&#8594;</span></button>${contact}`;
  return `
    <div class="studio-intro" data-series="${type}">
      <div class="studio-intro-copy">
        <p class="studio-kicker">03 &nbsp;/&nbsp; Portfolio &nbsp;·&nbsp; 2026</p>
        <${tag} class="studio-title" id="${type === 'poster-design' ? 'poster' : type}Heading">${studioTitles[category]}<span>.</span></${tag}>
        <div class="studio-actions">${actions}</div>
      </div>
      <div class="studio-sculpture${category === 'Logo' ? ' logo-sculpture' : ''}" aria-hidden="true">
        <img src="assets/images/previews/${type}.webp" srcset="assets/images/previews/${type}-small.webp 320w, assets/images/previews/${type}.webp 640w" sizes="(max-width:600px) 28vw, 23vw" loading="${tag === 'h1' ? 'eager' : 'lazy'}" alt="" width="640" height="589">
      </div>
    </div>
  `;
};

// Keep original PNGs in case studies and for the logo animation coordinates.
const previewImage = (project, dark = document.documentElement.dataset.theme === 'dark') =>
  project.category === 'Logo' ? project.image :
    `assets/images/previews/${project.id}${dark && project.darkImage ? '-dark' : ''}.webp`;

const renderGallerySection = (type, category, items) => {
  const collection = items.find(item => item.collection);
  const entries = items.filter(item => !item.collection);
  if (!entries.length) return '';
  const firstSection = type === 'brand' && activeCategory === 'All';
  const heading = firstSection || activeCategory === category ? 'h2' : 'h3';
  return `
  <section class="gallery-section ${type}-section" aria-label="${category}">
    ${firstSection ? '' : renderStudioHeading(category, entries, collection)}
    ${type === 'logo' ? `
    <div class="logo-carousel" role="region" aria-roledescription="carousel" aria-label="Logo showcase" tabindex="0" aria-describedby="logoCarouselInstructions" aria-keyshortcuts="ArrowLeft ArrowRight Space">
      <p id="logoCarouselInstructions" class="logo-carousel-sr-only">Use the Left and Right arrow keys to change logos. Press Space while the carousel region is focused to pause or resume the automatic slideshow.</p>
      <p class="logo-carousel-sr-only logo-carousel-announcement" role="status"></p>
      <div class="logo-carousel-toolbar">
        <p class="logo-carousel-status" aria-live="polite" aria-atomic="true">01 / ${entries.length} — ${entries[0].title}</p>
        <div class="logo-carousel-controls" role="group" aria-label="Logo carousel navigation">
          <button type="button" data-logo-carousel="prev" aria-label="Previous logo" aria-controls="logoCarouselStage">&#8592;</button>
          <button type="button" data-logo-carousel="next" aria-label="Next logo" aria-controls="logoCarouselStage">&#8594;</button>
        </div>
      </div>
    ` : ''}
    <div class="${type}-grid"${type === 'logo' ? ' id="logoCarouselStage"' : ''}>
      ${entries.map((project, index) => `
        <div class="portfolio-card ${type === 'logo' ? 'logo-showcase-card' : 'reveal'} project-${project.id}" style="--art-ratio:${project.width / project.height}" data-id="${project.id}" tabindex="${type === 'logo' && index > 0 ? -1 : 0}" role="button" aria-haspopup="dialog"${type === 'logo' && index > 0 ? ' hidden inert' : ''}>
          <div class="studio-mount ${type}-mount">
            <div class="portfolio-card-bg">
              <img class="portfolio-card-img" src="${previewImage(project)}"
                ${project.id === 7 ? 'srcset="assets/images/previews/7-small.webp 520w, assets/images/previews/7.webp 1000w" sizes="(max-width:760px) 64vw, 28vw" fetchpriority="high"' : ''}
                ${project.darkImage ? `data-light-src="${previewImage(project,false)}" data-dark-src="${previewImage(project,true)}"` : ''}
                alt="${project.alt || project.title + ' brand identity board'}" width="${project.width}" height="${project.height}" loading="${project.id === 7 ? 'eager' : 'lazy'}" decoding="async" />
            </div>
          </div>
          <div class="project-info">
          <div class="pcard-strip">
            <span class="studio-index" aria-hidden="true">${String(index + 1).padStart(2,'0')}</span>
            <${heading} class="pcard-title" id="project-${project.id}-name">${project.title}</${heading}>
            ${type === 'brand' ? `<span class="brand-swatches" aria-hidden="true">${project.colors.map(color => `<i style="background:${color}"></i>`).join('')}</span>` : ''}
            <span class="pcard-arrow" aria-hidden="true">&#8599;</span>
          </div>
          <p class="pcard-category">${project.role || category} · ${project.year}</p>
          ${project.summary ? `<p class="pcard-summary">${project.summary}</p>` : ''}
          <span class="project-link" aria-hidden="true">View project ↗</span>
          </div>
        </div>
      `).join('')}
    </div>
    ${type === 'logo' ? '</div>' : ''}
  </section>
`;
};

let logoCarousel = null;
const setupLogoCarousel = () => {
  const root = q('.logo-carousel');
  if (!root) return;
  const cards = qa('.logo-grid .portfolio-card', root);
  const stage = q('.logo-grid', root);
  const status = q('.logo-carousel-status', root);
  const announcement = q('.logo-carousel-announcement', root);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let index = 0, timer = null, motion = null;
  let userPaused = false, modalPaused = false, keyboardResume = false;
  let visible = !('IntersectionObserver' in window);
  const updateStatus = () => {
    const name = q('.pcard-title', cards[index]).textContent;
    status.textContent = String(index + 1).padStart(2, '0') + ' / ' + cards.length + ' — ' + name;
  };
  function stopTimer() {
    clearInterval(timer);
    timer = null;
    status.setAttribute('aria-live', 'polite');
  }
  function show(nextIndex, direction = 1, animate = true) {
    nextIndex = (nextIndex + cards.length) % cards.length;
    if (nextIndex === index) return;
    const previous = cards[index];
    const restoreFocus = previous.contains(document.activeElement);
    motion?.cancel();
    previous.hidden = true;
    previous.inert = true;
    previous.tabIndex = -1;
    index = nextIndex;
    const current = cards[index];
    current.hidden = false;
    current.inert = false;
    current.tabIndex = 0;
    q('img', current).loading = 'eager';
    q('img', cards[(index + 1) % cards.length]).loading = 'eager';
    updateStatus();
    if (restoreFocus) current.focus({preventScroll:true});
    if (animate && !reduced.matches && current.animate) {
      motion = current.animate([
        {opacity:.55, transform:`translateX(${direction * 38}px) scale(.985)`},
        {opacity:1, transform:'none'}
      ], {duration:410, easing:'cubic-bezier(.22,1,.36,1)'});
    }
  }
  function mayRotate() {
    const active = document.activeElement;
    // Mouse-clicked arrows keep focus without blocking automatic rotation.
    // Keyboard focus pauses unless the carousel region explicitly resumes with Space.
    const keyboardFocus = root.contains(active) && active.matches(':focus-visible')
      && !(keyboardResume && active === root);
    return fine.matches && !userPaused && !reduced.matches && visible && !document.hidden
      && !modalPaused && !elements.projectModal?.classList.contains('open')
      && !keyboardFocus && !stage.matches(':hover');
  }
  function syncRotation() {
    if (!mayRotate()) return stopTimer();
    if (timer !== null) return;
    status.setAttribute('aria-live', 'off');
    timer = setInterval(() => {
      if (!mayRotate()) return stopTimer();
      show(index + 1, 1);
    }, 3000);
  }
  const step = direction => {
    keyboardResume = false;
    stopTimer();
    show(index + direction, direction);
    syncRotation();
  };
  q('[data-logo-carousel="prev"]', root).addEventListener('click', () => step(-1));
  q('[data-logo-carousel="next"]', root).addEventListener('click', () => step(1));
  root.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === ' ' && event.target === root) {
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      if (reduced.matches || !fine.matches) {
        announcement.textContent = 'Automatic slideshow is not enabled on this device or motion preference.';
        return;
      }
      userPaused = !userPaused;
      keyboardResume = !userPaused;
      announcement.textContent = userPaused ? 'Automatic logo slideshow paused.' : 'Automatic logo slideshow resumed.';
      syncRotation();
      return;
    }
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });
  root.addEventListener('focusin', event => {
    if (event.target !== root) keyboardResume = false;
    syncRotation();
  });
  root.addEventListener('focusout', () => queueMicrotask(() => {
    if (document.activeElement !== root) keyboardResume = false;
    syncRotation();
  }));
  stage.addEventListener('pointerenter', syncRotation);
  stage.addEventListener('pointerleave', syncRotation);
  document.addEventListener('visibilitychange', syncRotation);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      syncRotation();
    }, {threshold:0});
    observer.observe(root);
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) motion?.cancel();
    syncRotation();
  });
  fine.addEventListener('change', syncRotation);
  updateStatus();
  syncRotation();
  logoCarousel = {
    pause() { modalPaused = true; keyboardResume = false; syncRotation(); },
    resume() { modalPaused = false; syncRotation(); },
    selectProject(id) {
      stopTimer();
      const target = cards.findIndex(card => Number(card.dataset.id) === Number(id));
      if (target >= 0) show(target, 1, false);
      syncRotation();
    }
  };
};

const renderProjects = () => {
  if (!elements.portfolioGrid) return;
  const projects = PROJECT_DATA.filter(project => activeCategory === 'All' || project.category === activeCategory);
  const header = q('.portfolio-header');
  if (activeCategory !== 'All') header.remove();

  elements.portfolioGrid.innerHTML = [
    ['brand', 'Branding'], ['logo', 'Logo'], ['poster', 'Poster Design'],
  ].map(([type, category]) => renderGallerySection(type, category, projects.filter(project => project.category === category))).join('');

  setupLogoCarousel();
  if (activeCategory !== 'All') q('.studio-intro').after(elements.filterBar);
  qa('.browse-projects').forEach(button => button.addEventListener('click', () => {
    openProjectModal(button.dataset.first, { trigger: 'browse' });
  }));
};

const renderLogoImages = project => [project, project.variant].filter(Boolean).map(({ image, alt }) => `
  <a class="modal-hero-image-link" href="${image}" target="_blank" rel="noopener noreferrer">
    <span class="logo-stage">
      <img class="modal-hero-img-src" src="${image}" width="${project.width}" height="${project.height}" alt="${alt}" />
    </span>
    <span class="logo-original">Open image &#8599;</span>
  </a>
`).join('');

const renderLogoPreview = project => `
  <div class="logo-preview">
    <span class="studio-kicker">Logo design &nbsp; / &nbsp; <span class="logo-count"></span></span>
    <h2 class="modal-title" id="projectTitle">${project.title}</h2>
    <div class="logo-controls" role="group" aria-label="Logo playback">
      <button type="button" data-motion="previous" aria-label="Previous logo">&#8592;</button>
      <button type="button" data-motion="play">Play all</button>
      <button type="button" data-motion="replay">Replay</button>
      <button type="button" data-motion="next" aria-label="Next logo">&#8594;</button>
    </div>
    <div class="logo-versions">${renderLogoImages(project)}</div>
  </div>
`;

const relatedProjects = project => PROJECT_DATA.filter(item => item.category === project.category && !item.collection);

const renderCaseStudy = project => {
  const series = relatedProjects(project);
  const paletteMarkup = project.colors.map((color, index) => `
    <div class="color-swatch" style="background: ${color};">
      <span>${project.colorNames[index] || color}</span>
      <code>${color}</code>
    </div>
  `).join('');

  const caseStudySteps = [project.process[0], {
    title: project.concept ? 'Concept' : 'Design focus',
    desc: project.concept || project.summary
  }, ...project.process.slice(1)];
  const processMarkup = caseStudySteps.map((step, index) => `
    <article class="process-step">
      <span class="process-step-number">0${index + 1}</span>
      <div>
        <p class="process-step-title">${step.title}</p>
        <p class="process-step-desc">${step.desc}</p>
      </div>
    </article>
  `).join('');

  const hasImage = Boolean(project.image);
  return `
    ${project.collection || series.length < 2 ? '' : `
      <div class="case-pager" role="group" aria-label="${project.category} projects">
        <button type="button" data-step="-1" aria-label="Previous project">&#8592;</button>
        <span>${series.indexOf(project) + 1} / ${series.length}</span>
        <button type="button" data-step="1" aria-label="Next project">&#8594;</button>
      </div>`}
    <div class="case-heading">
      <span class="studio-kicker">${project.category} &nbsp;/&nbsp; ${project.year}</span>
      <h2 class="modal-title" id="projectTitle">${project.title}</h2>
    </div>
    <div class="modal-project-image">
      <div class="modal-hero-img" ${hasImage ? '' : `style="background: linear-gradient(135deg, ${project.colors[0]}, ${project.colors[1]});"`}>
        ${hasImage ? `
          <button class="zoom-art" type="button" aria-pressed="false">Zoom in ＋</button>
          <a class="modal-hero-image-link" href="${getProjectImage(project)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${project.title} image in new tab">
            <img class="modal-hero-img-src" src="${getProjectImage(project)}" width="${project.width}" height="${project.height}" data-light-src="${project.image}" data-dark-src="${project.darkImage || project.image}" alt="${project.alt || project.title + ' ' + project.category + ' project image'}" />
            <span class="modal-visual-meta">Open image &#8599;</span>
          </a>
        ` : ''}
      </div>
    </div>
    <section class="modal-brief">
      <p class="modal-overview">${project.overview}</p>
      <div class="modal-meta">
        <div class="meta-item"><p class="lbl">Brand</p><p class="val">${project.client}</p></div>
        <div class="meta-item"><p class="lbl">Year</p><p class="val">${project.year}</p></div>
        <div class="meta-item"><p class="lbl">Role</p><p class="val">${project.role}</p></div>
      </div>
    </section>
    <section class="modal-process">
      <h3 class="modal-section-title">Design process</h3>
      <div class="process-steps">${processMarkup}</div>
    </section>
    <section class="modal-palette-section">
      <h3 class="modal-section-title">Color palette</h3>
      <div class="color-palette">${paletteMarkup}</div>
    </section>
    <section class="modal-results">
      <p class="modal-section-title">Results</p>
      <p class="modal-results-copy">${project.results}</p>
    </section>
  `;
};
