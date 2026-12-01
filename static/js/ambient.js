(function () {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let animId = null;
  let windTarget = 0;
  let windCurrent = 0;

  let mode = localStorage.getItem('ambient_mode') || 'mix';

  function updateButtons() {
    document.querySelectorAll('.text-trigger[data-mode]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
    });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticle(randomY) {
    const isPetal = mode === 'petal' ? true : mode === 'snow' ? false : Math.random() < 0.28;
    const depth = 0.45 + Math.random() * 0.75;
    return {
      type: isPetal ? 'petal' : 'snow',
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20 - Math.random() * 60,
      size: isPetal ? (4.2 + Math.random() * 4.5) * depth : (1.5 + Math.random() * 2.6) * depth,
      vy: (isPetal ? 0.48 + Math.random() * 0.55 : 0.35 + Math.random() * 0.52) * depth,
      vx: (isPetal ? 0.25 + Math.random() * 0.38 : -0.12 + Math.random() * 0.32) * depth,
      swayAmp: 0.35 + Math.random() * 0.65,
      swayFreq: 0.008 + Math.random() * 0.014,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.018,
      tilt: Math.random() * Math.PI * 2,
      tiltSpeed: 0.012 + Math.random() * 0.02,
      alpha: isPetal ? 0.26 + Math.random() * 0.3 : 0.52 + Math.random() * 0.38,
      hueShift: Math.random()
    };
  }

  function initParticles() {
    particles = [];
    if (mode === 'off') return;
    const density = Math.floor((width * height) / 26000);
    const count = Math.max(28, Math.min(72, density));
    for (let i = 0; i < count; i++) {
      particles.push(createParticle(true));
    }
  }

  function drawSnow(p) {
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 1.6);
    grad.addColorStop(0, 'rgba(255, 255, 255, ' + p.alpha + ')');
    grad.addColorStop(0.65, 'rgba(252, 250, 246, ' + (p.alpha * 0.55) + ')');
    grad.addColorStop(1, 'rgba(220, 224, 226, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.tilt)));

    const s = p.size;
    const r = p.hueShift > 0.5 ? '186, 108, 104' : '206, 136, 132';
    ctx.fillStyle = 'rgba(' + r + ', ' + p.alpha + ')';

    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 0.95, s * 0.35, -s * 0.85, -s * 0.75, -s * 0.16, -s);
    ctx.lineTo(0, -s * 0.74);
    ctx.lineTo(s * 0.16, -s);
    ctx.bezierCurveTo(s * 0.85, -s * 0.75, s * 0.95, s * 0.35, 0, s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    if (mode === 'off') return;

    windCurrent += (windTarget - windCurrent) * 0.03;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += p.swayFreq;
      p.x += p.vx + Math.sin(p.phase) * p.swayAmp + windCurrent;
      p.y += p.vy;
      p.angle += p.spin;
      p.tilt += p.tiltSpeed;

      if (p.y > height + 24) {
        particles[i] = createParticle(false);
        continue;
      }
      if (p.x > width + 24) p.x = -20;
      if (p.x < -24) p.x = width + 20;

      if (p.type === 'petal') {
        drawPetal(p);
      } else {
        drawSnow(p);
      }
    }

    animId = requestAnimationFrame(render);
  }

  function start() {
    if (animId) cancelAnimationFrame(animId);
    ctx.clearRect(0, 0, width, height);
    initParticles();
    if (mode !== 'off') {
      animId = requestAnimationFrame(render);
    }
  }

  window.addEventListener('resize', function () {
    resize();
    initParticles();
  });

  window.addEventListener('mousemove', function (e) {
    const norm = (e.clientX / Math.max(width, 1)) - 0.5;
    windTarget = norm * 0.35;
  }, { passive: true });

  document.querySelectorAll('.text-trigger[data-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      mode = btn.getAttribute('data-mode');
      localStorage.setItem('ambient_mode', mode);
      updateButtons();
      start();
    });
  });

  resize();
  updateButtons();
  start();
})();
