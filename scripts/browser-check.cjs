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
const timer = setTimeout(() => { browser.kill(); process.exit(1); }, 65000);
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
      try {
        if (await evaluate(`location.href === ${JSON.stringify(expected)} && document.readyState === 'complete' && !!window.portfolioCampaign`)) return;
      } catch (error) {
        // Legacy links can replace the document while DevTools is reading its URL.
        if (error.code !== -32000 || !/navigated|context was destroyed/i.test(error.message)) throw error;
      }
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
  assert.equal(await evaluate('document.querySelector(".intro")'), null, 'Reduced motion bypasses intro');
  assert.equal(await evaluate('sessionStorage.getItem("ayush-intro")'), null);

  const checkEntrance = async () => {
    const motionPreference = value => send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value }]
    });
    const visit = async path => {
      await send('Page.navigate', {url: new URL(path, homeUrl).href});
      await waitForPage(path);
    };
    const resize = width => send('Emulation.setDeviceMetricsOverride',
      { width, height: 820, deviceScaleFactor: 1, mobile: false });
    const waitUntil = async condition => {
      for (let i = 0; i < 120; i++) {
        if (await evaluate(condition)) return;
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      throw Error('Timed out waiting for ' + condition);
    };

    await motionPreference('no-preference');
    await resize(1280);
    await visit('index.html?entrance');
    await waitUntil('document.documentElement.classList.contains("intro-playing")');
    assert.equal(await evaluate('document.querySelector(".intro-name").textContent'), 'Ayush Adhikari');
    assert.equal(await evaluate('document.querySelector(".intro-mark").textContent'), 'AA/');
    assert.equal(await evaluate('document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest(".intro") !== null'), true);
    await waitUntil('document.querySelector("#hero").classList.contains("hero-entering")');
    await waitUntil('!document.querySelector(".hero-entering")');
    assert.equal(await evaluate('document.querySelector(".intro")'), null);
    assert.equal(await evaluate('getComputedStyle(document.querySelector("#hero")).opacity'), '1');
    assert.equal(await evaluate('document.querySelectorAll(".hero-word").length'), 2);
    assert.equal(await evaluate('document.querySelector("h1").getAttribute("aria-label")'), 'Ayush Adhikari');
    assert.equal(await evaluate('getComputedStyle(document.querySelector(".hero-period")).backgroundColor'), 'rgb(36, 87, 230)');
    assert.ok(await evaluate('getComputedStyle(document.querySelector(".btn-primary")).transitionProperty.includes("scale")'));
    const [x, y] = await evaluate(`(() => {
      const box = document.querySelector('.magnetic').getBoundingClientRect();
      return [box.left + box.width * .7, box.top + box.height * .5];
    })()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    if (await evaluate('matchMedia("(pointer: fine) and (hover: hover)").matches')) {
      await waitUntil('!!document.querySelector(".magnetic").style.getPropertyValue("--pull-x")');
      // The approach effect should activate before the cursor enters a CTA.
      const near = await evaluate(`(() => {
        const box = document.querySelector('.hero-ctas .btn-primary').getBoundingClientRect();
        return {x:box.left-18,y:box.top+box.height/2};
      })()`);
      await send('Input.dispatchMouseEvent', {type:'mouseMoved', ...near});
      await waitUntil('parseFloat(document.querySelector(".hero-ctas .btn-primary").style.getPropertyValue("--pull-x")) < 0');
      assert.ok(await evaluate('Math.abs(parseFloat(document.querySelector(".hero-ctas .btn-primary").style.getPropertyValue("--pull-x"))) <= 8'));
      assert.equal(await evaluate('document.querySelector(".nav-links .nav-hire").style.getPropertyValue("--pull-x")'), '');
      await send('Input.dispatchMouseEvent', {type:'mouseMoved',x:0,y:0});
      await waitUntil('!document.querySelector(".hero-ctas .btn-primary").style.getPropertyValue("--pull-x")');
    }
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 });
    const point = await evaluate(`(() => {
      const box = document.querySelector('.btn-primary').getBoundingClientRect();
      return {x: box.left + box.width / 2, y: box.top + box.height / 2};
    })()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', button:'left', clickCount:1, ...point });
    await waitUntil('parseFloat(getComputedStyle(document.querySelector(".btn-primary")).scale) < 1');
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button:'left', x:0, y:0 });
    await visit('index.html?return');
    assert.equal(await evaluate('document.querySelector(".intro")'), null, 'Skip repeat visits');
    for (const width of [320, 390, 601, 768, 1024, 1440]) {
      await resize(width);
      assert.ok(await evaluate(`Array.from(document.querySelectorAll('.hero-line')).every(line => {
        const edge = innerWidth > 700 ? document.querySelector('.hero-image').getBoundingClientRect().left
          : document.documentElement.clientWidth;
        return line.getBoundingClientRect().right < edge;
      })`), 'Kinetic text fits at ' + width);
    }
    await resize(360);
    await evaluate('sessionStorage.removeItem("ayush-intro")');
    await visit('index.html?mobile');
    await waitUntil('document.documentElement.classList.contains("intro-playing")');
    await send('Input.dispatchKeyEvent', {type:'keyDown', key:'Escape'});
    assert.equal(await evaluate('document.querySelector(".intro")'), null, 'Keyboard skip');
    await evaluate('document.querySelector("#burgerBtn").click()');
    await waitUntil('getComputedStyle(document.querySelector("#burgerBtn span:nth-child(2)")).opacity === "0"');
    await visit('services.html');
    await waitUntil('document.querySelectorAll(".heading-line.visible").length === 2');
    await evaluate('window.scrollTo({top: document.body.scrollHeight, behavior: "instant"})');
    await waitUntil('document.querySelector(".service-card:last-child.visible") && document.querySelector(".footer-logo.visible")');
    await motionPreference('reduce');
    await visit('index.html');
    console.log('PASS: intro, hero, session replay prevention, pointer, mobile skip, drawer and reduced motion.');
  };
  await checkEntrance();
  const services = ['Logo Design', 'Brand Identity', 'Poster Design'];
  for (const path of pages) {
    if (path !== 'index.html') await follow(`.nav-links a[href="${path}"]`, path);
    assert.equal(await evaluate('document.querySelectorAll("main h1").length'), 1);
    assert.deepEqual(await evaluate(`JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent).knowsAbout`), services, path);
    if (path === 'contact.html') {
      assert.deepEqual(await evaluate('Array.from(document.querySelectorAll("#service option"), option => option.value)'), ['', ...services, 'Other']);
    }
    for (const menu of ['.nav-links', '#navDrawer', '.footer-links']) {
      assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('${menu} a[href$=".html"]'), a => a.getAttribute('href'))`), pages);
      assert.equal(await evaluate(`document.querySelector('${menu} [aria-current="page"]').getAttribute('href')`), path);
    }
    assert.deepEqual(await evaluate('Array.from(document.links).filter(link => link.hash && link.getAttribute("href").startsWith("#") && !document.getElementById(link.hash.slice(1))).map(link => link.href)'), []);
    for (const width of [320, 360, 375, 390, 430, 600, 601, 680, 768, 900, 901, 1024, 1280, 1440, 1920, 2560]) {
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
    assert.equal(await evaluate('document.querySelectorAll(".logo-grid .portfolio-card:not([hidden])").length'), 1, 'One logo visible at ' + width);
    assert.equal(await evaluate('document.querySelector(".logo-grid .portfolio-card:not([hidden]) .pcard-title").textContent'), 'Everlast');
    assert.ok(await evaluate('Array.from(document.querySelectorAll(".logo-grid .portfolio-card[hidden]")).every(card => card.getClientRects().length === 0 && card.inert && card.tabIndex === -1)'));
    await assertWidescreen('.logo-grid .portfolio-card:not([hidden]) .portfolio-card-bg, .logo-grid .portfolio-card:not([hidden]) img');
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
      const ratio = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
      return image.naturalWidth > 0 && Math.abs(image.naturalWidth / image.naturalHeight - ratio) < .003;
    })()`), true, 'Artwork dimensions for ' + title);
    await evaluate(`document.querySelector('.project-${id}').click()`);
    assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), title);
    assert.equal(await evaluate('document.querySelector(".modal-hero-img-src").getAttribute("src")'), image);
    assert.equal(await evaluate('(async () => {await document.querySelector(".modal-hero-img-src").decode(); const img=document.querySelector(".modal-hero-img-src");return Math.abs(img.naturalWidth / img.naturalHeight - img.width / img.height) < .025;})()'), true);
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
  assert.equal(await evaluate('document.querySelector(".music-player").hasAttribute("src")'), false);
  await evaluate('document.querySelector(".music-load").click()');
  assert.equal(await evaluate('document.querySelector(".music-player:not([hidden])").src'), 'https://open.spotify.com/embed/track/4cluDES4hQEUhmXj6TXkSo?utm_source=generator');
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
  assert.ok(await evaluate('["main","footer",".skip-link"].every(selector => document.querySelector(selector).inert)'));
  assert.equal(await evaluate('document.body.style.overflow'), 'hidden');
  assert.equal(await evaluate('document.activeElement.getAttribute("href")'), 'index.html');
  await evaluate('document.querySelector("#themeToggle").click()');
  assert.equal(await evaluate('document.querySelector("#navDrawer").classList.contains("open")'), true);
  await evaluate('document.querySelector("#themeToggle").click(); document.querySelector("#themeToggle").focus(); document.dispatchEvent(new KeyboardEvent("keydown", {key:"Tab", shiftKey:true}))');
  assert.equal(await evaluate('document.activeElement.getAttribute("href")'), 'contact.html');
  assert.equal(await evaluate('getComputedStyle(document.querySelector("#navDrawer")).visibility'), 'visible');
  await evaluate('document.dispatchEvent(new KeyboardEvent("keydown", {key:"Escape"}))');
  assert.equal(await evaluate('document.querySelector("#navDrawer").inert'), true);
  assert.ok(await evaluate('["main","footer",".skip-link"].every(selector => !document.querySelector(selector).inert)'));
  assert.equal(await evaluate('document.body.style.overflow'), '');
  await evaluate('document.querySelector("#burgerBtn").click()');
  await follow('#navDrawer a[href="services.html"]', 'services.html');
  assert.deepEqual(await evaluate('Array.from(document.querySelectorAll(".service-title"), el => el.textContent)'), services);
  assert.deepEqual(await evaluate('Array.from(document.querySelectorAll(".service-number"), el => el.textContent)'), ['01', '02', '03']);
  await evaluate('document.querySelector("#service-poster-design button").click()');
  assert.equal(await evaluate('document.querySelector("#service-poster-design-body").hidden'), false);
  assert.deepEqual(await evaluate('Array.from(document.querySelectorAll(".service-detail a"), link => link.getAttribute("href"))'),
    ['work.html?category=logo', 'work.html?category=branding', 'work.html?category=poster-design']);
  const resizeServices = async width => {
    await send('Emulation.setDeviceMetricsOverride', {width, height:900, deviceScaleFactor:1, mobile:false});
    await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  };
  const openServices = () => evaluate('Array.from(document.querySelectorAll(".service-detail:not([hidden])"), panel => panel.id)');
  await resizeServices(801);
  assert.equal((await openServices()).length, 3);
  assert.equal(await evaluate('document.querySelector(".service-trigger")'), null);
  await resizeServices(800);
  assert.deepEqual(await openServices(), ['service-logo-design-body', 'service-poster-design-body']);
  await resizeServices(375);
  await send('Page.navigate', {url:new URL('services.html?test=links#service-brand-identity', homeUrl).href});
  await waitForPage('services.html?test=links#service-brand-identity');
  assert.deepEqual(await openServices(), ['service-brand-identity-body']);
  assert.ok(await evaluate(`(async () => {
    const art = document.querySelector('#service-brand-identity img');
    art.loading = 'eager';
    applyTheme('dark', false);
    await art.decode();
    return art.currentSrc.endsWith('/5-dark.webp');
  })()`));
  await evaluate('applyTheme("light", false); location.hash = "service-poster-design"');
  await resizeServices(375);
  assert.deepEqual(await openServices(), ['service-brand-identity-body', 'service-poster-design-body']);
  assert.equal(await evaluate('document.querySelector("#service-poster-design button").getAttribute("aria-expanded")'), 'true');
  console.log('PASS: mobile service links, panel state across breakpoints and themed artwork.');
  const checkStudio = async (type, count, first, second) => {
    const originalWidth = await evaluate('innerWidth');
    assert.equal(await evaluate('document.querySelectorAll("main h1.studio-title").length'), 1);
    assert.equal(await evaluate('document.querySelectorAll(".studio-sculpture img").length'), 1);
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
    await travelHistory('forward');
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
  await evaluate('document.querySelector(".zoom-art").click()');
  assert.ok(await evaluate('document.querySelector(".project-modal").classList.contains("zoomed")'));
  await send('Input.dispatchKeyEvent', { type:'keyDown', key:'Escape' });
  assert.ok(await evaluate('document.querySelector(".project-modal.open:not(.zoomed)") !== null'));
  await send('Input.dispatchKeyEvent', { type:'keyDown', key:'ArrowRight' });
  assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), 'Babu Bhaiya and the Final File');
  await send('Input.dispatchKeyEvent', { type:'keyDown', key:'ArrowLeft' });
  assert.equal(await evaluate('document.querySelector("#projectTitle").textContent'), 'BMW M4 Motorsport');
  await closeModal();
  await follow('[data-category=Logo]', 'work.html?category=logo');
  assert.equal(await evaluate('document.querySelector(".poster-section")'), null);
  assert.equal(await evaluate('document.querySelectorAll("main h1").length'), 1);
  assert.equal(await evaluate('document.querySelector("main h1").id'), 'logoHeading');
  assert.equal(await evaluate('document.querySelectorAll(".logo-sculpture img").length'), 1);
  const logoWidth = await evaluate('innerWidth');
  for (const width of [320, 360, 390, 480, 600, 760, 768, 900, 1024, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', {width, height:900, deviceScaleFactor:1, mobile:false});
    assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Logo page overflow at ' + width);
    await assertWidescreen('.logo-grid .portfolio-card:not([hidden]) .logo-mount, .logo-grid .portfolio-card:not([hidden]) .portfolio-card-bg');
  }
  await send('Emulation.setDeviceMetricsOverride', {width:logoWidth, height:900, deviceScaleFactor:1, mobile:false});
  const logoNames = ['Everlast', 'ELGATO', 'Bold Lobo', 'Curve', 'NEXORA', 'Ray Inc.', 'Flash', 'POD', 'ORIVEX', 'YAX', 'Pine'];
  assert.deepEqual(await evaluate('Array.from(document.querySelectorAll(".portfolio-card .pcard-title"), el => el.textContent)'), logoNames);
  const activeLogo = () => evaluate('document.querySelector(".logo-grid .portfolio-card:not([hidden]) .pcard-title").textContent');
  const carouselStep = direction => evaluate(`document.querySelector('[data-logo-carousel="${direction}"]').click()`);
  assert.equal(await activeLogo(), 'Everlast');
  await carouselStep('prev');
  assert.equal(await activeLogo(), 'Pine', 'Previous wraps to last logo');
  await carouselStep('next');
  assert.equal(await activeLogo(), 'Everlast', 'Next wraps to first logo');
  await evaluate('document.querySelector(".logo-grid .portfolio-card:not([hidden])").focus()');
  await send('Input.dispatchKeyEvent', {type:'keyDown', key:'ArrowRight'});
  assert.equal(await activeLogo(), 'ELGATO');
  assert.equal(await evaluate('document.activeElement === document.querySelector(".logo-grid .portfolio-card:not([hidden])")'), true);
  await send('Input.dispatchKeyEvent', {type:'keyDown', key:'ArrowLeft'});
  assert.equal(await activeLogo(), 'Everlast');
  assert.equal(await evaluate('document.querySelectorAll(".logo-carousel-controls button").length'), 2, 'Only previous and next buttons are visible');
  assert.equal(await evaluate('document.querySelector(".logo-carousel").getAttribute("aria-keyshortcuts")'), 'ArrowLeft ArrowRight Space');
  await evaluate('document.querySelector(".logo-carousel").focus()');
  await send('Input.dispatchKeyEvent', {type:'keyDown', key:' ', code:'Space'});
  assert.match(await evaluate('document.querySelector(".logo-carousel-announcement").textContent'), /not enabled/, 'Reduced motion prevents auto cycling');

  for (const [index, name] of logoNames.entries()) {
    assert.equal(await activeLogo(), name);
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
    await carouselStep('next');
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
  assert.ok(await evaluate('history.state.portfolioProject === Number(document.querySelector("#modalInner").dataset.id)'));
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
  })()`), 'Logo highlight should follow the pointer and clear on leave');
  for (let i=0;i<7;i++) await carouselStep('next');
  assert.equal(await activeLogo(), 'POD');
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
  assert.equal(await evaluate('document.querySelector(".project-2 img").getAttribute("src")'), 'assets/images/previews/2.webp');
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
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".modal-title")).color'), 'rgb(20, 20, 20)');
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
  await evaluate(`document.querySelector('#contactForm').requestSubmit();
    const lastNameField = document.querySelector('#lname');
    lastNameField.dispatchEvent(new FocusEvent('blur'))`);
  assert.ok(await evaluate('document.querySelector("#lname-hint") !== null'));
  await evaluate(`lastNameField.value = 'User';
    lastNameField.dispatchEvent(new Event('input'))`);
  assert.ok(await evaluate('document.querySelector("#fname + #formStatus.visible") !== null'));
  assert.equal(await evaluate('document.querySelector("#lname-hint")'), null);
  await evaluate(`document.querySelector('#contactForm').reset();
    const details = document.querySelector('#message');
    details.value = 'Short';
    details.dispatchEvent(new FocusEvent('blur'))`);
  assert.ok(await evaluate('document.querySelector("#message-hint").textContent.includes("20")'));
  await evaluate(`document.querySelector('#message').value = 'A project with sufficient detail.';
    document.querySelector('#message').dispatchEvent(new Event('input'))`);
  assert.equal(await evaluate('document.querySelector("[aria-invalid], .field-error, #formStatus.visible")'), null);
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
  console.log('PASS: assets, 16 page widths, filters, drawer, modal focus, theme, validation, unavailable service, failed, delayed and successful submissions.');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => {
  clearTimeout(timer);
  socket?.close();
  browser.kill();
});
