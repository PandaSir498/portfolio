// Work gallery controls. Decorative artwork is rendered once, offline.
window.setupStudio = () => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function setupPanelTilt(mount) {
    const panel = mount.querySelector('.portfolio-card-bg');
    const isLogo = mount.classList.contains('logo-mount');
    mount.addEventListener('pointermove', event => {
      if (reduced.matches || event.pointerType !== 'mouse') return;
      const bounds = mount.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      if (isLogo) {
        panel.style.setProperty('--shine', (x - 0.5) * 85 + '%');
        return;
      }
      panel.style.setProperty('--rx', (0.5 - y) * 9 + 'deg');
      panel.style.setProperty('--ry', (x - 0.5) * 10 + 'deg');
    });
    mount.addEventListener('pointerleave', () => {
      for (const prop of ['--rx', '--ry', '--shine']) panel.style.removeProperty(prop);
    });
  }

  qa('.studio-mount').forEach(setupPanelTilt);

  const modal = elements.projectModal;
  const navigate = direction => {
    if (modal.classList.contains('zoomed')) return;
    const action = direction === 1 ? 'next' : 'previous';
    q(`[data-motion="${action}"], [data-step="${direction}"]`, modal)?.click();
  };
  modal.addEventListener('click', event => {
    const button = event.target.closest('.zoom-art');
    if (!button) return;
    const zoom = modal.classList.toggle('zoomed');
    button.setAttribute('aria-pressed', zoom);
    button.textContent = zoom ? 'Zoom out −' : 'Zoom in ＋';
    const frame = q('.modal-hero-img', modal);
    frame.setAttribute('aria-label','Artwork detail');
    frame.setAttribute('role','region');
    frame.tabIndex = zoom ? 0 : -1;
    if (zoom) frame.focus({preventScroll:true});
    else button.focus({preventScroll:true});
  });
  modal.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowRight') navigate(1);
    if (event.key === 'ArrowLeft') navigate(-1);
    if (['+', '=', '-'].includes(event.key)) {
      const zoom = modal.classList.contains('zoomed');
      if (zoom === (event.key === '-')) q('.zoom-art', modal)?.click();
    }
  });
  let touch;
  modal.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  modal.addEventListener('touchcancel', () => { touch = null; }, {passive:true});
  modal.addEventListener('touchend', event => {
    if (!touch || window.visualViewport?.scale > 1) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(65, Math.abs(dy) * 2)) navigate(dx < 0 ? 1 : -1);
  }, {passive:true});

  // Animate the preview over the real board as it decodes. The full image link
  // and focus target remain in the document throughout the transition.
  window.transitionArtwork = id => {
    q('.art-transition', modal)?.remove();
    if (reduced.matches || !Element.prototype.animate) return;
    const source = q(`.portfolio-card[data-id="${id}"] img`);
    const destination = q('.case-study .modal-hero-img-src');
    if (!source || !destination) return;
    const from = source.getBoundingClientRect();
    if (from.bottom < 0 || from.top > innerHeight || !source.naturalWidth) return;
    const to = destination.getBoundingClientRect();
    if (!to.width) return;
    const overlay = source.cloneNode();
    overlay.setAttribute('aria-hidden','true');
    overlay.className = 'art-transition';
    overlay.loading = 'eager';
    Object.assign(overlay.style, {left:to.left+'px', top:to.top+'px', width:to.width+'px'});
    modal.append(overlay);
    const animation = overlay.animate([
      {transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(${from.width/to.width})`},
      {transform:'none',opacity:1,offset:.8},
      {transform:'none',opacity:0}
    ], {duration:540,easing:'cubic-bezier(.22,1,.36,1)'});
    animation.onfinish = animation.oncancel = () => overlay.remove();
  };
};
