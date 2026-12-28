// Sculptures and pointer lighting for the portfolio.
window.setupStudio = () => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // A stack of rotated sheets for the poster gallery.
  function drawPaper(ctx) {
    ctx.translate(500, 460);
    ctx.rotate(-.24);
    ctx.transform(1, -.14, .16, .67, 0, 0);
    for (let i = 0; i < 62; i++) {
      const t = i / 61;
      ctx.save();
      ctx.translate((t - .5) * 174, (t - .5) * -482);
      ctx.rotate(1.38 * (t - .5));
      const paper = ctx.createLinearGradient(-212, -290, 210, 330);
      paper.addColorStop(0, '#c4e2ff');
      paper.addColorStop(.19, '#619aff');
      paper.addColorStop(.49, '#2d63df');
      paper.addColorStop(.88, '#143da6');
      paper.addColorStop(1, '#4e86ff');
      ctx.fillStyle = paper;
      ctx.shadowColor = '#041847a3';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      ctx.beginPath();
      ctx.roundRect(-225, -302, 450, 604, 10);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = 'rgba(4,24,80,' + .37 * (1 - t) + ')';
      ctx.fill();
      ctx.strokeStyle = '#a2caff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Project pleated discs along a closed curve, painting the far side first.
  // This illustration is drawn once, independently of the logo playback clock.
  function drawSculpture(host) {
    const art = document.createElement('canvas');
    art.width = 1000;
    art.height = 920;
    const ctx = art.getContext('2d');
    if (!ctx) return;
    const { sin, cos, PI } = Math;
    const series = host.dataset.series || host.closest('.studio-intro')?.dataset.series;
    if (series === 'poster-design') {
      drawPaper(ctx);
      host.append(art);
      return;
    }
    const point = series === 'social-media' ? t => ({
      x: 2.65 * cos(t), y: 2.15 * sin(t), z: 1.4 * sin(3 * t),
    }) : series === 'branding' ? t => ({
      x: (2.43 + .53 * cos(5 * t)) * cos(t),
      y: (2.43 + .53 * cos(5 * t)) * sin(t),
      z: 1.12 * sin(5 * t),
    }) : series === 'all' ? t => ({
      x: 2.8 * cos(t), y: 2 * sin(2 * t), z: 1.37 * sin(t),
    }) : t => ({
      x: sin(t) + 2 * sin(2 * t),
      y: 2 * cos(2 * t) - cos(t),
      z: 1.4 * sin(3 * t),
    });
    const rings = Array.from({length: 184}, (_, i) => {
      const t = i * 2 * PI / 184;
      const p = point(t);
      const next = point(t + .001);
      const dx = next.x - p.x, dy = next.y - p.y, dz = next.z - p.z;
      const tilt = Math.abs(dz) / Math.hypot(dx, dy, dz);
      return { ...p, tilt, angle: Math.atan2(dy, dx) };
    });
    ctx.translate(500, 476);
    ctx.rotate(series === 'branding' ? -.23 : -.44);
    ctx.scale(119, 119);
    for (const ring of rings.sort((a, b) => a.z - b.z)) {
      const { x, y, z, angle, tilt } = ring;
      ctx.save();
      ctx.translate(x, y);
      const light = ctx.createLinearGradient(-.38, -.65, .38, .65);
      light.addColorStop(0, '#c3e5ff');
      light.addColorStop(.16, '#70acff');
      light.addColorStop(.44, '#326bf2');
      light.addColorStop(.78, '#153ea9');
      light.addColorStop(1, '#071b59');
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, .72 * tilt + .065, .79, 0, 0, PI * 2);
      ctx.fillStyle = light;
      ctx.fill();
      ctx.fillStyle = `rgba(3,20,79,${.25 - z * .17})`;
      ctx.fill();
      ctx.lineWidth = .019;
      ctx.strokeStyle = 'rgba(6,28,99,.68)';
      ctx.stroke();
      ctx.translate(-.008, -.008);
      ctx.lineWidth = .009;
      ctx.strokeStyle = 'rgba(173,218,255,.7)';
      ctx.stroke();
      ctx.restore();
    }
    host.append(art);
  }

  function setupPanelLighting(mount) {
    const panel = mount.querySelector('.portfolio-card-bg');
    mount.addEventListener('pointermove', event => {
      if (reduced.matches || event.pointerType !== 'mouse') return;
      const bounds = mount.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      panel.style.setProperty('--rx', (0.5 - y) * 9 + 'deg');
      panel.style.setProperty('--ry', (x - 0.5) * 10 + 'deg');
      panel.style.setProperty('--shine', x * 100 + '% ' + y * 100 + '%');
    });
    mount.addEventListener('pointerleave', () => {
      for (const prop of ['--rx', '--ry', '--shine']) panel.style.removeProperty(prop);
    });
  }

  qa('.studio-sculpture').forEach(drawSculpture);
  qa('.studio-mount').forEach(setupPanelLighting);
};
