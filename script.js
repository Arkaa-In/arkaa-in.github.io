/* ── Theme ── */
(function () {
  const saved = localStorage.getItem('theme');
  const system = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', saved || system);
})();

const themeBtn = document.getElementById('themeToggle');
themeBtn.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});


/* ── Text scramble ── */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@%&';
const TARGET = 'ARKAA';

function scramble(el, finalText, duration = 1400) {
  el.classList.add('scrambling');
  const steps = Math.floor(duration / 40);
  let step = 0;

  const interval = setInterval(() => {
    const progress = step / steps;
    let result = '';
    for (let i = 0; i < finalText.length; i++) {
      if (i < Math.floor(progress * finalText.length * 1.4)) {
        result += finalText[i];
      } else {
        result += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
    }
    el.textContent = result;
    step++;
    if (step > steps) {
      clearInterval(interval);
      el.textContent = finalText;
      el.classList.remove('scrambling');
    }
  }, 40);
}

window.addEventListener('load', () => {
  setTimeout(() => scramble(document.getElementById('brand'), TARGET), 300);
});


/* ── Canvas particle mesh ── */
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let W, H;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const COUNT = Math.min(90, Math.floor(window.innerWidth / 14));
const LINK_DIST = 140;
const particles = [];

class Particle {
  constructor() {
    this.init();
  }

  init() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.vx = (Math.random() - 0.5) * 0.22;
    this.vy = (Math.random() - 0.5) * 0.22;
    this.r = Math.random() * 1.2 + 0.4;
    this.baseAlpha = Math.random() * 0.35 + 0.15;
    this.glow = 0;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < -30) this.x = W + 30;
    else if (this.x > W + 30) this.x = -30;
    if (this.y < -30) this.y = H + 30;
    else if (this.y > H + 30) this.y = -30;

    if (this.glow > 0) this.glow -= 0.018;
  }
}

for (let i = 0; i < COUNT; i++) particles.push(new Particle());

/* Pulse waves */
const pulses = [];

function spawnPulse() {
  pulses.push({
    x: W * 0.2 + Math.random() * W * 0.6,
    y: H * 0.2 + Math.random() * H * 0.6,
    r: 0,
    maxR: Math.hypot(W, H) * 0.6,
    speed: 1.8,
  });
}

setInterval(spawnPulse, 5500);
setTimeout(spawnPulse, 800);

function getColors() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    particle: dark ? [200, 200, 200] : [40, 40, 40],
    line:     dark ? [180, 180, 180] : [50, 50, 50],
    pulse:    dark ? [210, 210, 210] : [30, 30, 30],
  };
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  const c = getColors();
  const [pr, pg, pb]  = c.particle;
  const [lr, lg, lb]  = c.line;
  const [psr, psg, psb] = c.pulse;

  /* Update pulses and brighten particles they cross */
  for (let i = pulses.length - 1; i >= 0; i--) {
    const p = pulses[i];
    p.r += p.speed;

    for (const pt of particles) {
      const d = Math.hypot(pt.x - p.x, pt.y - p.y);
      const delta = Math.abs(d - p.r);
      if (delta < 28) {
        pt.glow = Math.max(pt.glow, (1 - delta / 28) * 0.75);
      }
    }

    /* Draw pulse ring */
    const alpha = (1 - p.r / p.maxR) * 0.045;
    if (alpha > 0.001) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${psr},${psg},${psb},${alpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    if (p.r >= p.maxR) pulses.splice(i, 1);
  }

  /* Connection lines */
  for (let i = 0; i < particles.length; i++) {
    const a = particles[i];
    for (let j = i + 1; j < particles.length; j++) {
      const b = particles[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < LINK_DIST) {
        const lineAlpha = (1 - dist / LINK_DIST) * 0.18;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(${lr},${lg},${lb},${lineAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  }

  /* Particles */
  for (const p of particles) {
    p.update();
    const a = Math.min(1, p.baseAlpha + p.glow * 0.6);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + p.glow * 0.8, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${pr},${pg},${pb},${a.toFixed(3)})`;
    ctx.fill();
  }

  requestAnimationFrame(draw);
}

draw();
