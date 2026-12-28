const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const profile = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'portfolio-browser-check-'));

// Local regression checks using Edge's DevTools protocol; no npm dependencies.
const browser = spawn(process.env.BROWSER_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-proxy-server', '--disable-extensions', '--disable-features=msEdgeSidebarV2,msEdgeSidebar', '--remote-debugging-port=0',
  `--user-data-dir=${profile}`, 'about:blank',
], { windowsHide: true });
let socket;
const timer = setTimeout(() => { browser.kill(); process.exit(1); }, 45000);
const endpoint = new Promise((resolve, reject) => {
  const poll = setInterval(() => {
    try {
      const [port, route] = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').trim().split(/\r?\n/);
      clearInterval(poll);
      resolve(`ws://127.0.0.1:${port}${route}`);
    } catch {}
  }, 100);
  browser.on('error', reject);
  browser.stderr.on('data', chunk => {
    const match = String(chunk).match(/DevTools listening on (ws:\/\/\S+)/);
    if (match) resolve(match[1]);
  });
});
(async () => {
  const url = await endpoint;
  console.log('Browser ready');
  const tabs = await (await fetch(`http://${new URL(url).host}/json`)).json();
  socket = new WebSocket(tabs.find(tab => tab.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let id = 0;
  const pending = new Map();
  const runtimeErrors = [];
  socket.addEventListener('message', event => {
    const data = JSON.parse(event.data);
    if (data.method === 'Runtime.exceptionThrown') runtimeErrors.push(data.params.exceptionDetails.text);
    if (data.id) { pending.get(data.id)?.(data); pending.delete(data.id); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, data => data.error ? reject(data.error) : resolve(data.result));
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const closeModal = () => evaluate(`new Promise(resolve => {
    if (!history.state?.portfolioProjectEntry) {document.querySelector('#modalClose').click(); resolve(); return;}
    window.addEventListener('popstate', resolve, {once:true});
    document.querySelector('#modalClose').click();
  })`);
  const travelHistory = direction => evaluate(`new Promise(resolve => {
    window.addEventListener('popstate', () => requestAnimationFrame(() => requestAnimationFrame(resolve)), {once:true});
    history.${direction}();
  })`);
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: ['http://*', 'https://*'] });
  // Keep gallery reveal transitions from shifting scroll measurements.
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const homeUrl = pathToFileURL(path.join(__dirname, '..', 'index.html'));
  const waitForPage = async path => {
    const expected = new URL(path, homeUrl).href;
    for (let attempt = 0; attempt < 100; attempt++) {
      if (await evaluate(`location.href === ${JSON.stringify(expected)} && document.readyState === 'complete' && !!window.portfolioCampaign`)) return;
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    throw Error('Page did not load: ' + path);
  };
  const follow = async (selector, path) => {
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    await waitForPage(path);
  };
  const pages = ['index.html', 'about.html', 'services.html', 'work.html', 'how-i-work.html', 'contact.html'];
  await send('Page.navigate', {url: homeUrl.href});
  await waitForPage('index.html');
  for (const path of pages) {
    if (path !== 'index.html') await follow(`.nav-links a[href="${path}"]`, path);
    assert.equal(await evaluate('document.querySelectorAll("main h1").length'), 1);
    for (const menu of ['.nav-links', '#navDrawer', '.footer-links']) {
      assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('${menu} a[href$=".html"]'), a => a.getAttribute('href'))`), pages);
      assert.equal(await evaluate(`document.querySelector('${menu} [aria-current="page"]').getAttribute('href')`), path);
    }
    assert.deepEqual(await evaluate('Array.from(document.links).filter(link => link.hash && link.getAttribute("href").startsWith("#") && !document.getElementById(link.hash.slice(1))).map(link => link.href)'), []);
    for (const width of [320, 360, 390, 430, 600, 601, 680, 768, 900, 901, 1024, 1280, 1440, 1920]) {
      await send('Emulation.setDeviceMetricsOverride', {width, height:900, deviceScaleFactor:1, mobile:false});
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Overflow on ' + path + ' at ' + width);
      assert.ok(await evaluate('document.querySelector("main h1").getBoundingClientRect().top >= document.querySelector("#navbar").getBoundingClientRect().bottom'), 'Heading hidden on ' + path);
    }
  }
  await follow('.nav-logo', 'index.html');
  await evaluate('location.hash = "about"');
  await waitForPage('about.html');
  await follow('.nav-logo', 'index.html');
  await follow('.hero-ctas .btn-primary', 'work.html');
  console.log('PASS: six standalone pages, responsive navigation, footer and home links.');
  assert.equal(await evaluate('document.querySelectorAll(".portfolio-card").length'), 22);
  assert.equal(await evaluate('document.querySelectorAll(".portfolio-card.project-6").length'), 1);
  assert.equal(await evaluate('document.querySelectorAll(".brand-grid .portfolio-card").length'), 8);
  assert.equal(await evaluate('document.querySelectorAll(".brand-swatches").length'), 8);
  assert.equal(await evaluate('document.querySelectorAll(".logo-grid .portfolio-card").length'), 11);
  const assertWidescreen = async selector => {
    const valid = await evaluate(`(() => {
      const frames = Array.from(document.querySelectorAll(${JSON.stringify(selector)}));
      return frames.length > 0 && frames.every(frame => {
        // Measure the frame before the hover perspective projects it onto the page.
        const style = getComputedStyle(frame);
        const width = parseFloat(style.width), height = parseFloat(style.height);
        return width > 0 && Math.abs(width * 9 / 16 - height) < 1
          && (!frame.matches("canvas") || frame.width * 9 === frame.height * 16);
      });
    })()`);
    assert.ok(valid, 'Expected 16:9 framing for ' + selector);
  };
  assert.equal(await evaluate('document.querySelectorAll(".project-3").length'), 0);
  assert.equal(await evaluate('document.querySelector("#posterHeading").textContent'), 'Poster design.');
  assert.equal(await evaluate('document.querySelectorAll(".poster-grid .portfolio-card").length'), 3);
  assert.deepEqual(await evaluate('Array.from(document.links).filter(link => link.getAttribute("href").startsWith("#") && !document.getElementById(link.getAttribute("href").slice(1))).map(link => link.getAttribute("href"))'), []);
  assert.equal(await evaluate('document.querySelectorAll(".portfolio-card-overlay, .photo-placeholder-label, #testimonials, .realtime-feedback").length'), 0);
  assert.equal(await evaluate('getComputedStyle(document.querySelector("#navbar")).position'), 'fixed');
  await evaluate('window.scrollTo({top: 500, behavior: "instant"})');
  assert.ok(await evaluate('document.querySelector("#navbar").getBoundingClientRect().top === 0'));
  await evaluate('window.scrollTo({top: 0, behavior: "instant"})');
  assert.deepEqual(await evaluate('Array.from(document.images).filter(img => img.loading !== "lazy" && (!img.complete || !img.naturalWidth)).map(img => img.src)'), []);
  for (const width of [320, 360, 390, 430, 600, 768, 1024, 1440, 1920]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    const layout = await evaluate(`({ width: innerWidth, scroll: document.documentElement.scrollWidth, columns: getComputedStyle(document.querySelector('#portfolioGrid')).gridTemplateColumns.split(' ').length })`);
    assert.ok(layout.scroll <= width, `Overflow at ${width}: ${layout.scroll}`);
    assert.equal(layout.columns, width <= 600 ? 1 : 2);
    assert.equal(await evaluate('getComputedStyle(document.querySelector(".brand-grid")).gridTemplateColumns.split(" ").length'), width <= 760 ? 1 : 2);
    assert.ok(await evaluate(`Array.from(document.querySelectorAll('.brand-mount, .poster-mount')).every(mount => {
      const img = mount.querySelector("img");
      const frame = mount.getBoundingClientRect();
      const bounds = img.getBoundingClientRect();
      return bounds.width > 0 && bounds.height > 0 && bounds.top >= frame.top && bounds.bottom <= frame.bottom
        && bounds.left >= frame.left && bounds.right <= frame.right
        && Math.abs(bounds.height - bounds.width * img.getAttribute("height") / img.getAttribute("width")) < 1;
    })`), 'Uncropped boards and posters at ' + width);
    const posterRows = await evaluate(`new Set(Array.from(document.querySelectorAll('.poster-grid img'), img => Math.round(img.getBoundingClientRect().top))).size`);
    assert.equal(posterRows, width <= 760 ? 3 : 1, 'Poster layout at ' + width);
    const logoRows = await evaluate(`Array.from(document.querySelectorAll('.logo-grid .portfolio-card')).reduce((rows, card) => {
      rows[card.offsetTop] = (rows[card.offsetTop] || 0) + 1;
      return rows;
    }, {})`);
    assert.deepEqual(Object.values(logoRows), width <= 600 ? Array(11).fill(1) : width <= 900 ? [1,2,2,2,2,2] : [2,3,3,3], 'Logo rows at ' + width);
    await assertWidescreen('.logo-grid .portfolio-card-bg, .logo-grid img');
  }
  // Every project opens its complete artwork.
  await send('Emulation.setDeviceMetricsOverride', {width:601, height:900, deviceScaleFactor:1, mobile:false});
  assert.deepEqual(await evaluate('Array.from(document.querySelectorAll(".portfolio-card")).slice(0, 2).map(card => card.dataset.id)'), ['7', '8']);
  for (const [id, title, image] of [
    [7, 'Everlast', 'assets/images/projects/Everlast Futuristic Brand Identity Board.png'],
    [8, 'Flash', 'assets/images/projects/flash full branding.png'],
    [5, 'ELGATO Branding', 'assets/images/projects/elgato-brand-identity.png'],
    [1, 'Bold Lobo', 'assets/images/projects/bold-lobo-brandboard.png'],
    [2, 'Curve', 'assets/images/projects/curve-brandboard.png'],
    [4, 'NEXORA Branding', 'assets/images/projects/nexora-branding.png'],
    [10, 'POD', 'assets/images/projects/POD luxury streetwear brand collage.png'],
    [6, 'Ray Inc.', 'assets/images/projects/Ray Inc. Brand Identity Board.png'],
    [11, 'A New Chapter in Japan', 'assets/images/projects/A New Chapter in Japan.png'],
    [12, 'BMW M4 Motorsport', 'assets/images/projects/Retro yellow BMW M4 motorsport poster.png'],
    [13, 'Babu Bhaiya and the Final File', 'assets/images/projects/Babu Bhaiya and the Final File.png'],
  ]) {
    await evaluate(`document.querySelector('.project-${id}').scrollIntoView({block:'center', behavior:'instant'}); document.querySelector('.project-${id}').focus()`);
    assert.equal(await evaluate(`(async () => {
      const image = document.querySelector('.project-${id} img');
      image.loading = 'eager';
      await image.decode();
      return image.naturalWidth === Number(image.getAttribute('width')) && image.naturalHeight === Number(image.getAttribute('height'));
    })()`), true, 'Artwork dimensions for ' + title);
    await evaluate(`document.querySelector('.project-${id}').click()`);
    assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), title);
    assert.equal(await evaluate('document.querySelector(".modal-hero-img-src").getAttribute("src")'), image);
    assert.equal(await evaluate('(async () => {await document.querySelector(".modal-hero-img-src").decode(); return true;})()'), true);
    assert.equal(await evaluate('document.querySelectorAll(".modal-process .process-step").length'), 4);
    assert.ok(await evaluate('Array.from(document.querySelectorAll(".process-step-title")).every(el => el.scrollWidth <= el.clientWidth)'), 'Process heading overflow for ' + title);
    assert.equal(await evaluate('document.querySelector(".modal-results .modal-section-title").textContent'), 'Results');
    assert.equal(await evaluate('document.querySelector(".modal-hero-image-link").getAttribute("href")'), image);
    await closeModal();
    assert.equal(await evaluate('document.activeElement.dataset.id'), String(id));
  }
  console.log('PASS: eight featured previews, three posters, full images, project details, and restored focus.');
  // Mobile Back returns to the same gallery; Forward restores the earlier project view.
  await send('Emulation.setDeviceMetricsOverride', {width:375, height:900, deviceScaleFactor:1, mobile:true});
  await evaluate('document.querySelector(".project-5").scrollIntoView({block:"center", behavior:"instant"})');
  const galleryScroll = await evaluate('scrollY');
  const galleryUrl = await evaluate('location.href');
  await evaluate('document.querySelector(".project-5").click()');
  assert.equal(await evaluate('history.state.portfolioProject'), 5);
  assert.equal(await evaluate('document.querySelectorAll(".artwork-viewport, .artwork-toolbar, .modal-rationale").length'), 0);
  assert.equal(await evaluate('document.querySelector(".modal-hero-image-link").contains(document.querySelector(".modal-hero-img-src"))'), true);
  await travelHistory('back');
  assert.equal(await evaluate('document.querySelector("#projectModal").inert'), true);
  assert.equal(await evaluate('document.body.style.overflow'), '');
  assert.equal(await evaluate('document.activeElement.dataset.id'), '5');
  assert.equal(await evaluate('location.href'), galleryUrl);
  const restoredScroll = await evaluate('scrollY');
  assert.ok(Math.abs(restoredScroll - galleryScroll) <= 2, `Mobile Back restored scroll ${restoredScroll}; expected ${galleryScroll}`);
  await travelHistory('forward');
  assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), 'ELGATO Branding');
  assert.equal(await evaluate('document.querySelector("#projectModal").inert'), false);
  await evaluate('applyTheme("dark", false)');
  assert.ok(await evaluate('document.querySelector(".modal-hero-image-link").href.endsWith("elgato-brand-identity-dark.png")'));
  await evaluate('document.querySelector("#modalClose").focus(); document.dispatchEvent(new KeyboardEvent("keydown", {key:"Tab", shiftKey:true}))');
  assert.equal(await evaluate('document.activeElement.className'), 'modal-hero-image-link');
  await closeModal();
  assert.equal(await evaluate('Boolean(history.state?.portfolioProject)'), false);
  await evaluate('applyTheme("light", false); document.querySelector(".project-8").click()');
  await evaluate('new Promise(resolve => {window.addEventListener("popstate", resolve, {once:true}); document.dispatchEvent(new KeyboardEvent("keydown", {key:"Escape"}));})');
  assert.equal(await evaluate('document.querySelector("#projectModal").inert'), true);
  assert.equal(await evaluate('Boolean(history.state?.portfolioProject)'), false);
  await evaluate('document.querySelector(".project-7").click()');
  await evaluate('new Promise(resolve => {window.addEventListener("popstate", resolve, {once:true}); document.querySelector("#projectModal").click();})');
  assert.equal(await evaluate('document.querySelector("#projectModal").inert'), true);
  await evaluate('document.querySelector(".project-6").scrollIntoView({block:"center", behavior:"instant"})');
  await new Promise(resolve => setTimeout(resolve, 750));
  assert.equal(await evaluate('document.querySelector(".project-6").classList.contains("visible")'), true);
  console.log('PASS: earlier project view, mobile Back/Forward, gallery position, close/Escape/backdrop, theme, and focus.');
  // Drag the music card with real mouse and touch input; preserve the existing player.
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await follow('.nav-links a[href="about.html"]', 'about.html');
  await evaluate(`window.musicFrameBefore = document.querySelector('.music-player'); document.querySelector('.music-card').scrollIntoView({block:'center', behavior:'instant'})`);
  await new Promise(resolve => setTimeout(resolve, 750));
  const handlePoint = await evaluate(`(() => { const r = document.querySelector('.music-drag-handle').getBoundingClientRect(); return {x:r.left + 40, y:r.top + r.height/2}; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...handlePoint, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: handlePoint.x - 120, y: handlePoint.y + 60, button: 'left', buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: handlePoint.x - 120, y: handlePoint.y + 60, button: 'left', clickCount: 1 });
  assert.equal(await evaluate(`document.querySelector('.music-card').classList.contains('is-floating')`), true);
  assert.equal(await evaluate(`document.querySelector('.music-card').classList.contains('is-dragging')`), false);
  const beforeKey = await evaluate(`document.querySelector('.music-card').getBoundingClientRect().left`);
  await evaluate(`document.querySelector('.music-drag-handle').dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowLeft', bubbles:true}))`);
  assert.equal(await evaluate(`document.querySelector('.music-card').getBoundingClientRect().left`), beforeKey - 10);
  await evaluate('window.scrollTo({top:0, behavior:"instant"})');
  assert.ok(await evaluate(`document.querySelector('.music-card').getBoundingClientRect().top >= 12`));
  await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 1, mobile: true });
  await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  await evaluate(`document.querySelector('.music-drag-handle').dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowUp', shiftKey:true, bubbles:true}))`);
  assert.ok(await evaluate('document.querySelector(".music-drag-handle").getBoundingClientRect().top >= document.querySelector("#navbar").getBoundingClientRect().bottom'));
  assert.ok(await evaluate(`(() => {const r = document.querySelector('.music-card').getBoundingClientRect();return r.left >= 12 && r.top >= 12 && r.right <= innerWidth - 12 && r.bottom <= innerHeight - 12;})()`));
  await evaluate(`document.querySelector('.music-reset').click()`);
  assert.equal(await evaluate(`document.querySelector('.music-card').classList.contains('is-floating')`), false);
  assert.equal(await evaluate(`document.querySelector('.music-card-slot').style.minHeight`), '');
  await evaluate(`document.querySelector('.music-card').scrollIntoView({block:'center', behavior:'instant'})`);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const touchPoint = await evaluate(`(() => {const r = document.querySelector('.music-drag-handle').getBoundingClientRect();return {x:r.left+40,y:r.top+r.height/2};})()`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{...touchPoint, id: 1}] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{x:touchPoint.x+50, y:touchPoint.y-60, id:1}] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.equal(await evaluate(`document.querySelector('.music-card').classList.contains('is-floating')`), true);
  assert.ok(await evaluate(`(() => {const r = document.querySelector('.music-card').getBoundingClientRect();return r.left >= 12 && r.right <= innerWidth - 12;})()`));
  await evaluate(`document.querySelector('.music-drag-handle').dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}))`);
  assert.equal(await evaluate(`document.querySelector('.music-card').classList.contains('is-floating')`), false);
  assert.equal(await evaluate(`window.musicFrameBefore === document.querySelector('.music-player') && window.musicFrameBefore.isConnected`), true);
  assert.ok(await evaluate(`document.querySelector('.music-player').allow.includes('encrypted-media')`));
  assert.equal(await evaluate(`document.querySelector('.music-playback-help a').href`), 'https://www.youtube.com/watch?v=QJO3ROT-A4E');
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  console.log('PASS: music mouse/touch drag, keyboard movement, resize bounds, reset, and unchanged Spotify iframe.');
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 900, deviceScaleFactor: 1, mobile: false });
  await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  assert.equal(await evaluate('document.querySelector("#navDrawer").inert'), true);
  await evaluate('document.querySelector("#burgerBtn").click()');
  await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  assert.equal(await evaluate('document.querySelector("#navDrawer").inert'), false);
  assert.equal(await evaluate('document.body.style.overflow'), 'hidden');
  assert.equal(await evaluate('document.activeElement.getAttribute("href")'), 'index.html');
  await evaluate('document.querySelector("#themeToggle").click()');
  assert.equal(await evaluate('document.querySelector("#navDrawer").classList.contains("open")'), true);
  await evaluate('document.querySelector("#themeToggle").click(); document.querySelector("#themeToggle").focus(); document.dispatchEvent(new KeyboardEvent("keydown", {key:"Tab", shiftKey:true}))');
  assert.equal(await evaluate('document.activeElement.getAttribute("href")'), 'contact.html');
  assert.equal(await evaluate('getComputedStyle(document.querySelector("#navDrawer")).visibility'), 'visible');
  await evaluate('document.dispatchEvent(new KeyboardEvent("keydown", {key:"Escape"}))');
  assert.equal(await evaluate('document.querySelector("#navDrawer").inert'), true);
  assert.equal(await evaluate('document.body.style.overflow'), '');
  await evaluate('document.querySelector("#burgerBtn").click()');
  await follow('#navDrawer a[href="services.html"]', 'services.html');
  assert.equal(await evaluate('document.querySelectorAll(".service-card").length'), 4);
  assert.equal(await evaluate('document.querySelector("#service-social-media-design a").getAttribute("href")'), 'contact.html');
  const checkStudio = async (type, count, first, second) => {
    const originalWidth = await evaluate('innerWidth');
    assert.equal(await evaluate('document.querySelectorAll("main h1.studio-title").length'), 1);
    assert.equal(await evaluate('document.querySelectorAll(".studio-sculpture canvas").length'), 1);
    assert.equal(await evaluate(`document.querySelectorAll(".${type}-mount").length`), count);
    for (const width of [320,390,600,760,768,1024,1440]) {
      await send('Emulation.setDeviceMetricsOverride', {width, height:900, deviceScaleFactor:1, mobile:false});
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'), type + ' gallery overflow at ' + width);
    }
    await send('Emulation.setDeviceMetricsOverride', {width:originalWidth, height:900, deviceScaleFactor:1, mobile:false});
    await evaluate('document.querySelector(".browse-projects").click()');
    assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), first);
    await evaluate('document.querySelector(".case-pager button:last-child").click()');
    assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), second);
    assert.equal(await evaluate('document.querySelector(".case-pager span").textContent'), '2 / ' + count);
    assert.equal(await evaluate('history.state.portfolioProject === Number(document.querySelector("#modalInner").dataset.id)'), true);
    await evaluate('document.querySelector(".case-pager button:first-child").click()');
    assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), first);
    await closeModal();
    assert.ok(await evaluate('document.activeElement.classList.contains("browse-projects")'));
  };
  await follow('#service-poster-design a', 'work.html?category=poster-design');
  await checkStudio('poster', 3, 'A New Chapter in Japan', 'BMW M4 Motorsport');
  assert.deepEqual(await evaluate('Array.from(document.querySelectorAll(".portfolio-card"), card => card.dataset.id)'), ['11', '12', '13']);
  await follow('[data-category=All]', 'work.html');
  await follow('[data-category="Poster Design"]', 'work.html?category=poster-design');
  assert.equal(await evaluate('document.querySelector(".filter-btn.active").dataset.category'), 'Poster Design');
  await evaluate('document.querySelector(".project-12").dispatchEvent(new KeyboardEvent("keydown", {key:"Enter", bubbles:true}))');
  assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), 'BMW M4 Motorsport');
  await closeModal();
  await follow('[data-category=Logo]', 'work.html?category=logo');
  assert.equal(await evaluate('document.querySelector(".poster-section")'), null);
  assert.equal(await evaluate('document.querySelectorAll("main h1").length'), 1);
  assert.equal(await evaluate('document.querySelector("main h1").id'), 'logoHeading');
  assert.equal(await evaluate('document.querySelectorAll(".logo-sculpture canvas").length'), 1);
  const logoWidth = await evaluate('innerWidth');
  for (const width of [320, 360, 390, 480, 600, 760, 768, 900, 1024, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', {width, height:900, deviceScaleFactor:1, mobile:false});
    assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Logo page overflow at ' + width);
    await assertWidescreen('.logo-mount, .logo-grid .portfolio-card-bg');
  }
  await send('Emulation.setDeviceMetricsOverride', {width:logoWidth, height:900, deviceScaleFactor:1, mobile:false});
  const logoNames = ['Everlast', 'ELGATO', 'Bold Lobo', 'Curve', 'NEXORA', 'Ray Inc.', 'Flash', 'POD', 'ORIVEX', 'YAX', 'Pine'];
  assert.deepEqual(await evaluate('Array.from(document.querySelectorAll(".portfolio-card .pcard-title"), el => el.textContent)'), logoNames);
  for (const [index, name] of logoNames.entries()) {
    const card = `document.querySelectorAll(".logo-grid .portfolio-card")[${index}]`;
    const src = await evaluate(`${card}.querySelector("img").getAttribute("src")`);
    assert.ok(src.startsWith('assets/images/logos/wide/'));
    await evaluate(`${card}.focus(); ${card}.dispatchEvent(new KeyboardEvent("keydown", {key:"Enter", bubbles:true}))`);
    assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), name);
    assert.equal(await evaluate('document.querySelector(".modal-hero-image-link").getAttribute("href")'), src);
    assert.equal(await evaluate('document.querySelectorAll(".logo-preview img").length'), name === 'POD' ? 2 : 1);
    assert.equal(await evaluate('document.querySelector(".logo-preview canvas")'), null, 'Respect reduced motion');
    assert.equal(await evaluate(`(async () => {
      const imgs = Array.from(document.querySelectorAll(".logo-preview img"));
      await Promise.all(imgs.map(img => img.decode()));
      return imgs.every(img => img.src.includes('/images/logos/wide/') && img.naturalWidth * 9 === img.naturalHeight * 16
        && img.naturalWidth === Number(img.getAttribute('width')) && img.naturalHeight === Number(img.getAttribute('height'))
        && img.closest('a').href === img.src);
    })()`), true, name);
    await assertWidescreen('.logo-stage, .logo-stage img');
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
    await closeModal();
    assert.equal(await evaluate(`document.activeElement === ${card}`), true);
  }
  // Explicit playback works with reduced motion and adds only one history entry.
  await evaluate('document.querySelector(".play-logos").click()');
  const motionAction = action => evaluate(`document.querySelector('[data-motion="${action}"]').click()`);
  const waitForMotion = selector => evaluate(`new Promise(resolve => {
    let tries = 0;
    function check() {
      if (document.querySelector(${JSON.stringify(selector)})) resolve(true);
      else if (++tries > 180) resolve(false);
      else requestAnimationFrame(check);
    }
    check();
  })`);
  assert.ok(await waitForMotion('.logo-stage canvas'));
  await motionAction('play');
  assert.equal(await evaluate('document.querySelector("[data-motion=play]").textContent'), 'Resume');
  await assertWidescreen('.logo-stage canvas');
  await motionAction('play');
  assert.equal(await evaluate('document.querySelector("[data-motion=play]").textContent'), 'Pause');
  await motionAction('next');
  assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), 'ELGATO');
  assert.equal(await evaluate('new URL(location).searchParams.get("project")'), 'elgato-logo');
  await motionAction('previous');
  await motionAction('previous');
  assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), 'Pine');
  await motionAction('replay');
  assert.ok(await waitForMotion('.logo-stage canvas'));
  await closeModal();
  assert.equal(await evaluate('document.activeElement.classList.contains("play-logos")'), true);
  assert.equal(await evaluate('document.querySelectorAll(".logo-preview canvas, .logo-grid canvas").length'), 0);
  // Finish scrolling before enabling playback so the observed cards stay in view.
  await evaluate('document.querySelector(".logo-grid").scrollIntoView({behavior:"instant"}); new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  assert.ok(await waitForMotion('.logo-grid canvas'));
  await assertWidescreen('.logo-grid canvas');
  assert.equal(await evaluate('document.querySelectorAll(".logo-grid canvas").length'), 1);
  assert.ok(await evaluate(`(() => {
    const mount = document.querySelector('.logo-mount');
    const panel = mount.querySelector('.portfolio-card-bg');
    const rect = mount.getBoundingClientRect();
    mount.dispatchEvent(new PointerEvent('pointermove', {pointerType:'mouse',clientX:rect.left+10,clientY:rect.top+10}));
    const lit = panel.style.getPropertyValue('--shine');
    mount.dispatchEvent(new PointerEvent('pointerleave'));
    return !!lit && !panel.style.getPropertyValue('--shine');
  })()`));
  await evaluate('document.querySelector(".project-21").click()');
  assert.ok(await waitForMotion('.logo-stage canvas'));
  assert.equal(await evaluate('document.querySelectorAll(".logo-grid canvas").length'), 0);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await closeModal();
  await evaluate('document.querySelector(".collection-link").click()');
  await waitForPage('work.html?category=logo&project=9');
  assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), 'Monochrome Logofolio 2026');
  assert.equal(await evaluate('document.querySelector(".modal-hero-img-src").getAttribute("src")'), 'assets/images/projects/Monochrome Logofolio 2026.png');
  await closeModal();
  assert.equal(await evaluate('document.activeElement.classList.contains("collection-link")'), true);
  await send('Page.navigate', {url:new URL('work.html?category=logo&project=ray-inc-logo', homeUrl).href});
  await waitForPage('work.html?category=logo&project=ray-inc-logo');
  assert.equal(await evaluate('document.querySelector(".modal-hero-img-src").getAttribute("src")'), 'assets/images/logos/wide/ray-inc.png');
  await closeModal();
  console.log('PASS: standalone logo previews, POD variants, original collection and shared logo link.');
  await follow('[data-category=Branding]', 'work.html?category=branding');
  await checkStudio('brand', 8, 'Everlast', 'Flash');
  assert.equal(await evaluate('document.querySelectorAll(".portfolio-card").length'), 8);
  assert.equal(await evaluate('document.querySelector(".logo-section")'), null);
  assert.equal(await evaluate('document.querySelector(".project-2 img").getAttribute("src")'), 'assets/images/projects/curve-brandboard.png');
  assert.equal(await evaluate('document.querySelectorAll(".portfolio-card.project-10").length'), 1);
  assert.equal(await evaluate('document.querySelectorAll(".portfolio-card.project-6").length'), 1);
  assert.equal(await evaluate('document.querySelector(".filter-btn[aria-current]").dataset.category'), 'Branding');
  await evaluate('document.querySelector(".project-1").focus()');
  assert.equal(await evaluate('document.querySelector(".project-1").classList.contains("visible")'), true);
  await evaluate('document.querySelector(".portfolio-card.project-5").focus(); document.querySelector(".portfolio-card.project-5").click()');
  assert.equal(await evaluate('document.activeElement.id'), 'modalClose');
  assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), 'ELGATO Branding');
  assert.equal(await evaluate('document.querySelector(".modal-hero-img-src").getAttribute("src")'), 'assets/images/projects/elgato-brand-identity.png');
  assert.equal(await evaluate('document.querySelector("#portfolio").inert'), true);
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".modal-title")).color'), 'rgb(17, 17, 17)');
  await closeModal();
  assert.equal(await evaluate('document.activeElement.classList.contains("portfolio-card")'), true);
  assert.equal(await evaluate('document.querySelector("#portfolio").inert'), false);
  await evaluate('document.querySelector("#themeToggle").click()');
  assert.equal(await evaluate('document.documentElement.dataset.theme'), 'dark');
  await send('Page.navigate', {url:new URL('index.html?project=bmw-m4-motorsport#portfolio', homeUrl).href});
  await waitForPage('work.html?project=bmw-m4-motorsport');
  assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), 'BMW M4 Motorsport');
  await closeModal();
  assert.equal(await evaluate('document.activeElement.dataset.id'), '12');
  assert.ok(await evaluate('document.activeElement.getBoundingClientRect().top < innerHeight && document.activeElement.getBoundingClientRect().bottom > document.querySelector("#navbar").offsetHeight'));
  await waitForPage('work.html');
  await send('Page.navigate', {url:new URL('index.html#contact', homeUrl).href});
  await waitForPage('contact.html');
  assert.equal(await evaluate('document.documentElement.dataset.theme'), 'dark');
  await evaluate('document.querySelector("#themeToggle").click()');
  await evaluate('document.querySelector("#contactForm").requestSubmit()');
  assert.equal(await evaluate('document.activeElement.id'), 'fname');
  await evaluate('document.querySelector("#lname").dispatchEvent(new Event("input"))');
  assert.ok(await evaluate('document.querySelector("#fname").nextElementSibling === document.querySelector("#formStatus") && document.querySelector("#formStatus").offsetHeight > 0'));
  await evaluate('document.querySelector("#fname").dispatchEvent(new Event("input"))');
  assert.equal(await evaluate('document.querySelector("#formStatus").offsetHeight'), 0);
  assert.equal(await evaluate('document.querySelector("#fname").hasAttribute("aria-invalid")'), false);
  await evaluate(`for (const [id,value] of Object.entries({fname:'Test',lname:'User',email:'test@example.com',message:'Please design a logo for my new business.'})) document.getElementById(id).value=value; document.querySelector('#contactForm').requestSubmit()`);
  assert.ok((await evaluate('document.querySelector("#formStatus").textContent')).includes('unavailable'));
  await evaluate(`window.emailjs = {send: () => {throw new Error('Simulated service failure')}}; document.querySelector('#contactForm').requestSubmit()`);
  assert.ok((await evaluate('document.querySelector("#formStatus").textContent')).includes('Unable to send'));
  assert.equal(await evaluate('document.querySelector("button[type=submit]").disabled'), false);
  await evaluate(`window.sendCount = 0; window.emailjs = {send: () => {window.sendCount++; return new Promise(resolve => {window.finishSend = resolve;});}}; document.querySelector('#contactForm').requestSubmit(); document.querySelector('#contactForm').requestSubmit()`);
  assert.equal(await evaluate('window.sendCount'), 1);
  assert.equal(await evaluate('Array.from(document.querySelectorAll("#contactForm input, #contactForm textarea, #contactForm select")).every(field => field.disabled)'), true);
  await evaluate('window.finishSend(); new Promise(resolve => setTimeout(resolve, 0))');
  assert.equal(await evaluate('Array.from(document.querySelectorAll("#contactForm input, #contactForm textarea, #contactForm select")).every(field => !field.disabled)'), true);
  assert.ok((await evaluate('document.querySelector("#formStatus").textContent')).includes('successfully'));
  assert.equal(await evaluate('document.querySelector("#fname").value'), '');
  // Simulate a delayed provider response after the user has started a new draft.
  await evaluate('sessionStorage.removeItem("portfolio-inquiry-sent-at")');
  await send('Page.navigate', {url:new URL('contact.html?test=delayed', homeUrl).href});
  await waitForPage('contact.html?test=delayed');
  await evaluate(`(() => {
    for (const [id,value] of Object.entries({fname:'Test',lname:'User',email:'test@example.com',message:'Please design a logo for my new business.'})) document.getElementById(id).value=value;
    window.sendCount = 0;
    window.emailjs = {send: () => { window.sendCount++; return new Promise(resolve => { window.finishSend = resolve; }); }};
    const timeout = window.setTimeout;
    window.setTimeout = (fn, ms) => timeout(fn, ms === 20000 ? 0 : ms);
    document.querySelector('#contactForm').requestSubmit();
    window.setTimeout = timeout;
    return new Promise(resolve => timeout(resolve, 20));
  })()`);
  assert.ok((await evaluate('document.querySelector("#formStatus").textContent')).includes('could not be confirmed'));
  await evaluate('document.querySelector("#message").value = "New draft"; document.querySelector("#contactForm").requestSubmit()');
  assert.equal(await evaluate('window.sendCount'), 1);
  await evaluate('window.finishSend(); new Promise(resolve => setTimeout(resolve, 0))');
  assert.equal(await evaluate('document.querySelector("#message").value'), 'New draft');
  assert.ok((await evaluate('document.querySelector("#formStatus").textContent')).includes('earlier message was sent'));
  assert.deepEqual(runtimeErrors, []);
  console.log('PASS: cleanup, drawer scroll/focus, duplicate-submit prevention, no runtime exceptions.');
  console.log('PASS: assets, 14 page widths, filters, drawer, modal focus, theme, validation, unavailable service, failed, delayed and successful submissions.');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => {
  clearTimeout(timer);
  socket?.close();
  browser.kill();
});

