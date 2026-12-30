// Shared navigation, pointer, timeline and clipboard enhancements.
window.setupInteractionsUI = () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const time = q('#localTime');
  if (time) {
    const clock = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Kathmandu',hour:'numeric',minute:'2-digit'});
    const update = () => { time.textContent = clock.format(new Date()); };
    update();
    setInterval(update, 30000);
  }
  qa('.nav-links a').forEach(link => {
    const roll = document.createElement('span');
    roll.className = 'roll';
    const text = document.createElement('span');
    text.textContent = link.textContent;
    roll.append(text);
    link.replaceChildren(roll);
  });
  qa('.nav-drawer a').forEach((link, i) => link.style.setProperty('--i', i));
  // Extend the original hover effect into a small approach zone for selected CTAs only.
  const approachSelector = [
    '.hero-ctas a.btn-primary[href="work.html"]',
    '.hero-ctas a.btn-outline[href="contact.html"]',
    '#about .about-content a.btn-primary[download]',
    '#portfolio .studio-actions a[href="contact.html"]',
    '#portfolio .portfolio-card .project-link',
    '#how-i-work .process-end a.btn-primary[href="contact.html"]',
  ].join(', ');
  qa('.btn-primary, .btn-outline, .studio-action, .collection-link')
    .filter(button => !button.matches(approachSelector)).forEach(button => {
    let frame;
    function reset() {
      cancelAnimationFrame(frame);
      button.style.removeProperty('--pull-x');
      button.style.removeProperty('--pull-y');
    }
    button.addEventListener('pointermove', event => {
      if (reduce.matches || !mouse.matches || event.pointerType !== 'mouse' || button.disabled) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = button.getBoundingClientRect();
        button.style.setProperty('--pull-x', ((event.clientX - rect.left) / rect.width - .5) * 11 + 'px');
        button.style.setProperty('--pull-y', ((event.clientY - rect.top) / rect.height - .5) * 8 + 'px');
      });
    });
    button.addEventListener('pointerleave', reset);
    button.addEventListener('pointercancel', reset);
  });

  const approachRadius = 48;
  let magnet = null, approachFrame = 0, pointer = null;
  const clearMagnet = () => {
    if (magnet) {
      magnet.style.removeProperty('--pull-x');
      magnet.style.removeProperty('--pull-y');
      magnet = null;
    }
  };
  const resetApproach = () => {
    cancelAnimationFrame(approachFrame);
    approachFrame = 0;
    pointer = null;
    clearMagnet();
  };
  const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
  function updateApproach() {
    approachFrame = 0;
    if (!pointer || reduce.matches || !mouse.matches) return resetApproach();
    let closest = null;
    for (const button of qa(approachSelector)) {
      if (button.disabled || button.getAttribute('aria-disabled') === 'true'
        || button.closest('[inert], [hidden], :focus-visible')) continue;
      const rect = button.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.bottom < 0 || rect.top > innerHeight
        || rect.right < 0 || rect.left > innerWidth) continue;
      const style = getComputedStyle(button);
      if (style.visibility !== 'visible' || Number(style.opacity) < .35) continue;
      // Remove the _current_ interpolated translation from the rectangle so that
      // animation never feeds back into its own distance or oscillates at edges.
      const [offsetX, offsetY] = style.translate.split(/\s+/).map(value => parseFloat(value) || 0);
      const left = rect.left - (offsetX || 0), top = rect.top - (offsetY || 0);
      const right = left + rect.width, bottom = top + rect.height;
      const gapX = Math.max(left - pointer.x, pointer.x - right, 0);
      const gapY = Math.max(top - pointer.y, pointer.y - bottom, 0);
      const distance = Math.hypot(gapX, gapY);
      if (distance >= approachRadius) continue;
      const dx = pointer.x - (left + rect.width / 2);
      const dy = pointer.y - (top + rect.height / 2);
      const strength = 1 - distance / approachRadius;
      const score = distance + Math.hypot(dx, dy) * .001;
      if (!closest || score < closest.score) closest = {button, score, dx, dy, strength};
    }
    if (!closest) return clearMagnet();
    if (closest.button !== magnet) clearMagnet();
    magnet = closest.button;
    magnet.style.setProperty('--pull-x', (clamp(closest.dx * .14, 8) * closest.strength).toFixed(2) + 'px');
    magnet.style.setProperty('--pull-y', (clamp(closest.dy * .14, 6) * closest.strength).toFixed(2) + 'px');
  }
  function trackApproach(event) {
    if (reduce.matches || !mouse.matches || event.pointerType !== 'mouse') return resetApproach();
    // Freeze the visual position during a press; clicking must not chase the pointer.
    if (event.buttons) return;
    pointer = {x: event.clientX, y: event.clientY};
    approachFrame ||= requestAnimationFrame(updateApproach);
  }
  window.addEventListener('pointermove', trackApproach, {passive:true});
  window.addEventListener('pointerup', trackApproach, {passive:true});
  window.addEventListener('pointerdown', () => {
    cancelAnimationFrame(approachFrame);
    approachFrame = 0;
  }, {passive:true});
  window.addEventListener('pointerout', event => {
    if (!event.relatedTarget) resetApproach();
  });
  window.addEventListener('pointercancel', resetApproach);
  window.addEventListener('blur', resetApproach);
  window.addEventListener('resize', resetApproach);
  window.addEventListener('scroll', resetApproach, {capture:true, passive:true});
  window.addEventListener('keydown', resetApproach);
  document.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) resetApproach();
  });
  reduce.addEventListener('change', resetApproach);
  mouse.addEventListener('change', resetApproach);


  const stats = q('.about-stats');
  if (stats && !reduce.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const numbers = qa('.num',stats).map(el => ({node:el.firstChild,value:parseInt(el.textContent,10)}));
      const start = performance.now();
      function count(now) {
        const t = reduce.matches ? 1 : Math.min(1, Math.max(0, (now-start)/960));
        numbers.forEach(({node,value}) => { node.nodeValue = Math.round(value*(1-(1-t)**3)); });
        if (t < 1) requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    });
    observer.observe(stats);
  }

  const steps = qa('.how-step');
  if (steps.length) {
    const line = q('.how-steps');
    const diagrams = qa('.diagram g');
    let current = -1;
    let frame;
    function sync() {
      frame = null;
      const box = line.getBoundingClientRect();
      const focus = innerHeight * .45;
      const active = Math.max(0,steps.findLastIndex(step => step.getBoundingClientRect().top <= focus));
      line.style.setProperty('--progress', Math.min(1, Math.max(0,(focus-box.top)/box.height)));
      if (active === current) return;
      current = active;
      steps.forEach((step,i) => {
        step.classList.toggle('active', i === current);
        diagrams[i].classList.toggle('active', i === current);
      });
    }
    function schedule() { frame ||= requestAnimationFrame(sync); }
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    document.fonts.ready.then(schedule);
    sync();
  }

  const copy = q('.copy-email');
  if (copy) {
    const email = q('a[href^="mailto:"]');
    let timer;
    copy.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(email.textContent);
        copy.textContent = 'Copied ✓';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(email);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        copy.textContent = 'Select and copy';
      }
      timer = setTimeout(() => {copy.textContent = 'Copy email';}, 2600);
    });
  }
};
