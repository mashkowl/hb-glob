const PALETTE = ['#E8834E', '#E56B8C', '#A9CB80', '#F2C94C', '#C0426B', '#F7EBC8'];

let canvas = null;
let ctx = null;
let particles = [];
let rafId = 0;

function resize() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function ensureCanvas() {
  if (canvas) {
    resize();
    return;
  }

  canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
}

function drawParticle(p) {
  if (!ctx) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, p.ttl / 60);
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.fillStyle = p.color;

  if (p.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.shape === 'ribbon') {
    ctx.fillRect(-p.size / 2, -p.size / 6, p.size, p.size / 3);
  } else {
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
  }

  ctx.restore();
}

function tick() {
  if (!ctx) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles = particles.filter((p) => p.ttl > 0 && p.y < window.innerHeight + 60);
  for (const p of particles) {
    p.vy += p.gravity;
    p.vx *= p.drag;
    p.vy *= p.drag;
    p.wobble += p.wobbleSpeed;
    p.x += p.vx + Math.sin(p.wobble) * 0.8;
    p.y += p.vy;
    p.rotation += p.spin;
    p.ttl -= 1;
    drawParticle(p);
  }

  if (particles.length > 0) {
    rafId = requestAnimationFrame(tick);
  } else {
    rafId = 0;
  }
}

export function burst(options = {}) {
  ensureCanvas();

  const {
    x = window.innerWidth / 2,
    y = window.innerHeight * 0.42,
    count = 90,
    angle = -90,
    spread = 75,
    power = 13,
  } = options;

  for (let i = 0; i < count; i++) {
    const a = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180;
    const v = power * (0.45 + Math.random() * 0.85);
    const shapeRoll = Math.random();

    particles.push({
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 20,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      gravity: 0.22 + Math.random() * 0.12,
      drag: 0.985,
      size: 6 + Math.random() * 8,
      color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.3,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.08 + Math.random() * 0.12,
      shape: shapeRoll < 0.55 ? 'rect' : shapeRoll < 0.8 ? 'ribbon' : 'circle',
      ttl: 170 + Math.random() * 90,
    });
  }

  if (!rafId) rafId = requestAnimationFrame(tick);
}

export function celebrate() {
  burst({ x: window.innerWidth * 0.5, y: window.innerHeight * 0.4, count: 140, power: 15 });
  setTimeout(
    () => burst({ x: window.innerWidth * 0.22, y: window.innerHeight * 0.32, count: 70, angle: -70, power: 12 }),
    200,
  );
  setTimeout(
    () => burst({ x: window.innerWidth * 0.78, y: window.innerHeight * 0.32, count: 70, angle: -110, power: 12 }),
    380,
  );
  setTimeout(
    () => burst({ x: window.innerWidth * 0.5, y: window.innerHeight * 0.3, count: 60, power: 10, spread: 180 }),
    700,
  );
}
