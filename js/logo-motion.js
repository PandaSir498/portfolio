// The motion paths use the original 720 × 540 coordinates. Center that
// coordinate system on each widescreen PNG so the static and moving marks align.
window.logoMotion = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => 1 - (1 - n) ** 3;

  const backgrounds = {
    everlast: '#000', elgato: '#fdd9b7', 'bold-lobo': '#0d0d0d', curve: '#eae6dd',
    nexora: '#0c0c12', flash: '#000', pod: '#753290',
  };

  function drawMark(ctx, image, name, t) {
    const progress = (start, duration) => clamp((t - start) / duration);
    const { width, height } = ctx.canvas;
    const left = Math.round((width - 720) / 2);
    const top = Math.round((height - 540) / 2);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(left, top);

    // Paint a moving mask for the lettering and the drawn strokes.
    function reveal(x, y, width, height, start, duration, centered = false) {
      const w = width * ease(progress(start, duration));
      ctx.fillRect(x + (centered ? (width - w) / 2 : 0), y, w, height);
    }
    function trace(path, length, width, start, duration) {
      const p = progress(start, duration);
      if (!p) return;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = width;
      ctx.setLineDash([length * p, length]);
      ctx.stroke(new Path2D(path));
    }

    // Move disconnected parts independently, preserving their original proportions.
    const parts = [];
    function part(x, y, w, h, start, dx, dy, angle = 0, scale = 1) {
      const p = progress(start, 0.53);
      if (!p) return;
      parts.push(() => {
        const remaining = 1 - ease(p);
        ctx.save();
        ctx.globalAlpha = Math.min(1, p * 3);
        ctx.translate(x + w / 2 + dx * remaining, y + h / 2 + dy * remaining);
        ctx.rotate(angle * remaining);
        const size = 1 + (scale - 1) * remaining;
        ctx.scale(size, size);
        ctx.drawImage(image, x + left, y + top, w, h, -w / 2, -h / 2, w, h);
        ctx.restore();
      });
    }

    switch (name) {
      case 'everlast':
        part(290, 195, 69, 90, 0, -84, 0);
        part(359, 195, 70, 90, 0, 84, 0);
        reveal(145, 288, 430, 60, .32, .6, true);
        break;
      case 'elgato':
        part(136, 203, 60, 134, 0, -50, -30, -.55);
        part(196, 203, 63, 134, .08, 50, 30, -.55);
        reveal(278, 222, 315, 100, .32, .57);
        break;
      case 'bold-lobo':
        part(206, 124, 153, 230, 0, -56, -46, -.45);
        part(361, 124, 153, 230, 0, 56, -46, .45);
        part(250, 362, 222, 54, .38, 0, 26);
        break;
      case 'curve':
        ctx.save();
        ctx.clip(new Path2D('M120 180 H324 V241 C235 255 203 312 120 292 Z'));
        trace('M133 276 C205 295 230 238 316 224', 205, 48, 0, .49);
        ctx.restore();
        ctx.save();
        ctx.clip(new Path2D('M120 345 H324 V241 C235 255 203 312 120 292 Z'));
        trace('M133 313 C205 334 230 273 316 261', 205, 48, .13, .49);
        ctx.restore();
        reveal(330, 232, 268, 71, .37, .45);
        reveal(338, 304, 233, 28, .57, .38);
        break;
      case 'nexora':
        trace('M271 312 V160 L405 240 V182', 380, 26, 0, .62);
        trace('M438 141 V294 L303 213 V270', 380, 26, .1, .62);
        reveal(166, 334, 390, 78, .48, .48, true);
        break;
      case 'ray-inc':
        ctx.save();
        ctx.clip(new Path2D('M125 190 H460 V232 H345 V305 H450 V339 H125 Z'));
        trace('M360 221 C132 219 20 319 440 323', 622, 84, 0, .68);
        ctx.restore();
        reveal(349, 238, 226, 73, .44, .53);
        break;
      case 'flash':
        trace('M170 192 L147 282 H210', 168, 19, 0, .24);
        trace('M165 264 H228 L205 350', 165, 18, .14, .22);
        reveal(254, 227, 341, 82, .29, .39);
        break;
      case 'pod':
      case 'pod-mono': {
        const mono = name === 'pod-mono';
        const a = mono ? 296 : 300;
        const b = mono ? 425 : 418;
        part(170, 152, a - 170, 181, 0, 0, 35, 0, .72);
        part(a, 152, b - a, 181, .12, 0, -30, 0, .55);
        part(b, 152, 552 - b, 181, .24, 0, 35, 0, .72);
        reveal(232, 335, 260, 50, .53, .42, true);
        break;
      }
      case 'orivex':
        part(315, 95, 91, 106, 0, 0, -54, -.6, .55);
        part(380, 172, 110, 96, .08, 54, 0, -.6, .55);
        part(315, 238, 91, 107, .16, 0, 54, -.6, .55);
        part(232, 172, 110, 96, .24, -54, 0, -.6, .55);
        reveal(145, 360, 430, 80, .48, .47, true);
        break;
      case 'yax':
        trace('M140 273 C192 222 201 164 246 205 Q286 246 232 288', 247, 46, 0, .59);
        trace('M313 273 C262 317 251 376 205 332 Q158 284 216 266', 247, 46, .13, .59);
        reveal(331, 218, 264, 104, .45, .5);
        break;
      case 'pine':
        part(120, 190, 103, 121, 0, -40, 28, -.8);
        part(223, 230, 110, 121, .12, 40, -28, -.8);
        reveal(337, 217, 263, 108, .38, .54);
        break;
      default:
        reveal(-left, -top, width, height, 0, 1);
    }

    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(image, -left, -top);
    ctx.globalCompositeOperation = 'destination-over';
    if (name === 'ray-inc') {
      const blue = ctx.createLinearGradient(0, 0, 720, 340);
      blue.addColorStop(0, '#10394e');
      blue.addColorStop(1, '#02283c');
      ctx.fillStyle = blue;
    } else {
      ctx.fillStyle = backgrounds[name] || '#060606';
    }
    ctx.fillRect(-left, -top, width, height);
    ctx.globalCompositeOperation = 'source-over';
    parts.forEach(paint => paint());
    // Blend the original texture back in after all elements have settled.
    ctx.globalAlpha = progress(.87, .13);
    ctx.drawImage(image, -left, -top);
    ctx.restore();
  }
  // The gallery and the large preview share one animation clock. Visible
  // gallery marks take turns in reading order, even after a quick scroll.
  let logos, cards, currentCard, preview, frame, overlay;
  let resume = () => {};
  let index = 0;
  let remaining = 0;
  let paused = false;
  let modalOpen = false;
  const visible = new Set();
  const played = new Set();

  function stop() {
    cancelAnimationFrame(frame);
    resume = () => {};
    overlay?.remove();
    overlay = null;
    currentCard = null;
  }

  function animate(images, done) {
    const duration = preview ? 1600 : 1150;
    const fade = preview ? 0 : 160;
    const hold = preview && remaining ? 1150 : 0;
    let elapsed = 0;
    let last = 0;
    let position = -1;
    let ctx;
    function tick(now) {
      if (paused || document.hidden) {
        last = 0;
        return;
      }
      const i = Math.min(images.length - 1, Math.floor(elapsed / duration));
      const image = images[i];
      if (image.complete && image.naturalWidth) {
        if (position !== i) {
          overlay?.remove();
          overlay = document.createElement('canvas');
          overlay.width = image.naturalWidth;
          overlay.height = image.naturalHeight;
          overlay.setAttribute('aria-hidden', 'true');
          ctx = overlay.getContext('2d');
          image.parentElement.append(overlay);
          position = i;
        }
        const time = elapsed - i * duration;
        if (time < duration && ctx) {
          if (fade) overlay.style.opacity = Math.min(1, time / fade);
          drawMark(ctx, image, image.src.split('/').pop().split('.')[0], clamp((time - fade) / (duration - fade)));
        } else {
          overlay.remove();
        }
      }
      if (image.complete) elapsed += last ? Math.min(64, now - last) : 0;
      last = now;
      if (elapsed < duration * images.length + hold) frame = requestAnimationFrame(tick);
      else {
        stop();
        done();
      }
    }
    resume = () => {
      cancelAnimationFrame(frame);
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    // Cover a cached PNG before the browser paints the next slide.
    if (preview) tick(0);
    else resume();
  }

  function playGallery() {
    if (modalOpen || currentCard || reduced.matches || document.hidden) return;
    const card = cards.find(item => visible.has(item) && !played.has(item));
    if (!card) return;
    currentCard = card;
    animate([card.querySelector('img')], () => {
      played.add(card);
      playGallery();
    });
  }


  function setup() {
    cards = qa('.logo-grid .portfolio-card');
    logos = PROJECT_DATA.filter(project => project.category === 'Logo' && !project.collection);
    q('.play-logos')?.addEventListener('click', () => openProjectModal(logos[0].id, { trigger: 'play' }));
    if (cards.length && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const card = entry.target;
          if (entry.intersectionRatio >= .45) visible.add(card);
          else {
            visible.delete(card);
            if (currentCard === card) stop();
          }
        }
        playGallery();
      }, { threshold: .45, rootMargin: '-70px 0px 0px' });
      cards.forEach(card => observer.observe(card));
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || paused) return;
      if (preview || currentCard) resume();
      else playGallery();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        stop();
        if (preview) resetPlayback();
      } else playGallery();
    });
  }

  function resetPlayback() {
    remaining = 0;
    paused = false;
    q('[data-motion="play"]', preview).textContent = 'Play all';
  }

  function playPreview() {
    stop();
    animate(qa('.logo-stage img', preview), () => {
      if (remaining > 1) {
        remaining--;
        selectLogo(1);
      } else resetPlayback();
    });
  }

  function updateCount() {
    q('.logo-count', preview).textContent = String(index + 1).padStart(2, '0') + ' of ' + logos.length;
    preview.dataset.id = logos[index].id;
    elements.modalInner.dataset.id = logos[index].id;
  }

  function selectLogo(step) {
    stop();
    index = (index + step + logos.length) % logos.length;
    const project = logos[index];
    q('#projectTitle', preview).textContent = project.title;
    const hadImageFocus = document.activeElement.closest('.logo-versions');
    q('.logo-versions', preview).innerHTML = renderLogoImages(project);
    if (hadImageFocus) q('.modal-hero-image-link', preview).focus({ preventScroll: true });
    updateCount();
    // Keep the current mark shareable without adding a Back entry per slide.
    state.projectId = project.id;
    const url = new URL(location.href);
    url.searchParams.set('project', project.slug);
    history.replaceState({ ...history.state, portfolioProject: project.id }, '', url);
    if (remaining || !reduced.matches) playPreview();
  }

  function togglePlay() {
    const button = q('[data-motion="play"]', preview);
    if (!remaining) {
      remaining = logos.length;
      button.textContent = 'Pause';
      playPreview();
    } else {
      paused = !paused;
      button.textContent = paused ? 'Resume' : 'Pause';
      if (!paused) resume();
    }
  }

  function open(project, playAll) {
    stop();
    modalOpen = true;
    preview = q('.logo-preview');
    if (!preview) return;
    index = logos.indexOf(project);
    updateCount();
    q('.logo-controls', preview).onclick = event => {
      const action = event.target.dataset.motion;
      if (!action) return;
      if (action === 'play') return togglePlay();
      resetPlayback();
      if (action === 'replay') playPreview();
      else selectLogo(action === 'next' ? 1 : -1);
    };
    if (playAll) togglePlay();
    else if (!reduced.matches) playPreview();
  }

  function close() {
    stop();
    if (preview) resetPlayback();
    preview = null;
    modalOpen = false;
    playGallery();
  }

  return { setup, open, close };
})();
