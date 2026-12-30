// The entrance is optional. Content is visible by default, even without JavaScript.
(() => {
  const root = document.documentElement;
  const intro = document.querySelector('.intro');
  const hero = document.querySelector('#hero');
  const anchor = document.querySelector('#navbar .nav-logo');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const ease = [.22, 1, .36, 1];
  const events = new AbortController();
  let playing;

  function dismiss() {
    events.abort();
    root.classList.remove('intro-pending', 'intro-playing');
    hero.classList.remove('hero-entering');
    intro.remove();
  }
  function skip() {
    playing?.complete();
    dismiss();
  }

  function split(word) {
    const letters = Array.from(word.textContent);
    word.replaceChildren(...letters.map((char, index) => {
      const glyph = document.createElement('span');
      glyph.className = 'glyph';
      glyph.textContent = char;
      glyph.style.setProperty('--index', index - (letters.length - 1) / 2);
      return glyph;
    }));
    return word.querySelectorAll('.glyph');
  }

  function revealHero() {
    const steps = [];
    hero.querySelectorAll('.hero-word').forEach((word, index) => {
      steps.push([word.querySelectorAll('.glyph'), {
        transform: ['translateY(115%)', 'translateY(0%)']
      }, {at:index * .065, delay:Motion.stagger(.022), duration:.46}]);
    });
    steps.push(
      ['.hero-period', {transform:['scale(0)', 'scale(1)']}, {at:.34,duration:.28}],
      ['.hero-photo-wrap', {clipPath:['inset(100% -12% 0%)','inset(-6% -12% 0%)']}, {at:.02,duration:.66}],
      ['.hero-eyebrow, .hero-sub, .hero-ctas a, .hero-note, .nav-links, .theme-toggle, .nav-burger',
        {opacity:[0,1],transform:['translateY(10px)','translateY(0px)']},
        {at:.06, delay:Motion.stagger(.032),duration:.38}]
    );
    hero.classList.add('hero-entering');
    playing = Motion.animateSequence(steps, {defaultTransition:{ease}});
    root.classList.remove('intro-pending','intro-playing');
    intro.remove();
    playing.then(dismiss);
  }

  function playIntro() {
    if (events.signal.aborted || !root.classList.contains('intro-pending') || window.scrollY) return dismiss();
    const face = intro.querySelector('.intro-mark');
    const name = intro.querySelector('.intro-name');
    const offset = name.offsetWidth / 2;
    const start = face.getBoundingClientRect();
    const end = anchor.getBoundingClientRect();
    const dx = end.left + end.width/2 - (start.left + start.width/2 - offset);
    const dy = end.top + end.height/2 - (start.top + start.height/2);
    root.classList.add('intro-playing');
    playing = Motion.animateSequence([
      [face, {clipPath:['polygon(0% 100%, 0% 100%, 0% 100%, 0% 100%)', 'polygon(0% -5%, 110% -5%, 110% 110%, 0% 110%)']}, {at:0,duration:.48}],
      [face.firstElementChild, {transform:['translateY(55%) rotate(18deg)','translateY(0%) rotate(0deg)'],opacity:[0,1]}, {at:.18,duration:.38}],
      ['.intro-lockup', {transform:['translateX(0px)', 'translateX(' + -offset + 'px)']}, {at:.30,duration:.50}],
      [name.children[0], {transform:['translateX(-110%)','translateX(0%)']}, {at:.35,duration:.50}],
      [name.children[1], {opacity:[0,1],transform:['translateX(-42%)','translateX(0%)']}, {at:.46,duration:.46}],
      // Let the fully revealed name breathe briefly before the mark travels to the masthead.
      [name, {opacity:[1,0]}, {at:1.17,duration:.22}],
      [face, {transform:['translate(0px,0px) scale(1)', 'translate(' + dx + 'px,' + dy + 'px) scale(' + end.width/start.width + ')']}, {at:1.18,duration:.48}]
    ], {defaultTransition:{ease}});
    // The mark travels a shorter distance on phones. Start the portrait sooner.
    if (matchMedia('(max-width: 700px)').matches) playing.speed = 1.25;
    playing.then(() => {
      if (events.signal.aborted) return;
      if (!root.classList.contains('intro-pending')) return dismiss();
      try { revealHero(); } catch { dismiss(); }
    });
    try { sessionStorage.setItem('ayush-intro','seen'); } catch {}
  }

  function setupPointer() {
    let frame = 0;
    let active;
    function release() {
      active?.style.removeProperty('--pull-x');
      active?.style.removeProperty('--pull-y');
      active = null;
    }
    function reset() {
      cancelAnimationFrame(frame);
      hero.style.removeProperty('--depth-x');
      hero.style.removeProperty('--depth-y');
      release();
    }
    hero.addEventListener('pointermove', event => {
      if (!mouse.matches || reduced.matches || event.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const word = event.target.closest('.magnetic');
        const box = word?.getBoundingClientRect();
        if (active !== word) release();
        hero.style.setProperty('--depth-x', (event.clientX / innerWidth - .5) * 8 + 'px');
        hero.style.setProperty('--depth-y', (event.clientY / innerHeight - .5) * 6 + 'px');
        if (!box) return;
        active = word;
        word.style.setProperty('--pull-x', ((event.clientX - box.left) / box.width - .5) * 12 + 'px');
        word.style.setProperty('--pull-y', ((event.clientY - box.top) / box.height - .5) * 8 + 'px');
      });
    });
    hero.addEventListener('pointerleave', reset);
    reduced.addEventListener('change', reset);
    mouse.addEventListener('change', reset);
  }

  if (!window.Motion || reduced.matches) return dismiss();
  try {
    hero.querySelectorAll('.hero-word').forEach(split);
    setupPointer();
    if (!root.classList.contains('intro-pending')) return dismiss();
    const options = {signal:events.signal, passive:true};
    for (const type of ['pointerdown','keydown','focusin','wheel','resize','pagehide']) {
      window.addEventListener(type, skip, options);
    }
    reduced.addEventListener('change', skip, options);
    // Measure only after both faces used by the lockup are ready.
    Promise.all([
      document.fonts.load('700 32px "DM Sans"'),
      document.fonts.load('600 78px "Instrument Sans"')
    ]).then(playIntro).catch(dismiss);
  } catch { dismiss(); }
})();
