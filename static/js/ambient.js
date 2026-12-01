(function () {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let windTarget = 0.08;
  let windCurrent = 0.08;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticle(randomY) {
    const isPetal = Math.random() < 0.32;
    const depth = 0.45 + Math.random() * 0.7;
    return {
      type: isPetal ? 'petal' : 'snow',
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -18 - Math.random() * 50,
      size: isPetal ? (3.6 + Math.random() * 3.8) * depth : (1.4 + Math.random() * 2.4) * depth,
      vy: (isPetal ? 0.38 + Math.random() * 0.42 : 0.28 + Math.random() * 0.42) * depth,
      vx: (isPetal ? 0.18 + Math.random() * 0.28 : 0.04 + Math.random() * 0.22) * depth,
      swayAmp: 0.28 + Math.random() * 0.5,
      swayFreq: 0.007 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.014,
      tilt: Math.random() * Math.PI * 2,
      tiltSpeed: 0.01 + Math.random() * 0.016,
      alpha: isPetal ? 0.22 + Math.random() * 0.24 : 0.55 + Math.random() * 0.35,
      tint: Math.random()
    };
  }

  function initParticles() {
    particles = [];
    const count = Math.max(32, Math.min(68, Math.floor((width * height) / 28000)));
    for (let i = 0; i < count; i++) {
      particles.push(createParticle(true));
    }
  }

  function drawSnow(p) {
    const r = p.size * 1.7;
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    grad.addColorStop(0, 'rgba(255, 255, 255, ' + p.alpha + ')');
    grad.addColorStop(0.55, 'rgba(255, 255, 255, ' + (p.alpha * 0.5) + ')');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.scale(1, 0.42 + 0.58 * Math.abs(Math.cos(p.tilt)));

    const s = p.size;
    const color = p.tint > 0.5 ? '216, 158, 172' : '192, 168, 198';
    ctx.fillStyle = 'rgba(' + color + ', ' + p.alpha + ')';

    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 0.9, s * 0.3, -s * 0.8, -s * 0.72, -s * 0.14, -s);
    ctx.lineTo(0, -s * 0.76);
    ctx.lineTo(s * 0.14, -s);
    ctx.bezierCurveTo(s * 0.8, -s * 0.72, s * 0.9, s * 0.3, 0, s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    ctx.clearRect(0, 0, width, height);
    windCurrent += (windTarget - windCurrent) * 0.025;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += p.swayFreq;
      p.x += p.vx + Math.sin(p.phase) * p.swayAmp + windCurrent;
      p.y += p.vy;
      p.angle += p.spin;
      p.tilt += p.tiltSpeed;

      if (p.y > height + 20) {
        particles[i] = createParticle(false);
        continue;
      }
      if (p.x > width + 20) p.x = -18;
      if (p.x < -20) p.x = width + 18;

      if (p.type === 'petal') {
        drawPetal(p);
      } else {
        drawSnow(p);
      }
    }

    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', function () {
    resize();
    initParticles();
  });

  window.addEventListener('mousemove', function (e) {
    const norm = (e.clientX / Math.max(width, 1)) - 0.5;
    windTarget = 0.08 + norm * 0.25;
  }, { passive: true });

  resize();
  initParticles();
  requestAnimationFrame(frame);
})();
