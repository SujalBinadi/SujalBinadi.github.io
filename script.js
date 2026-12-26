const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---------- Dark mode ----------
const theme = $('#theme');
function setDark(on) {
  root.classList.toggle('dark', on);
  theme.textContent = on ? 'Light mode' : 'Dark mode';
  try { localStorage.setItem('dark', on ? '1' : '0'); } catch (e) {}
}
try { setDark(localStorage.getItem('dark') === '1'); } catch (e) {}
theme.onclick = () => setDark(!root.classList.contains('dark'));

// ---------- Scroll progress + hide header on scroll down ----------
let lastY = 0;
addEventListener('scroll', () => {
  const p = scrollY / (root.scrollHeight - innerHeight);
  $('#progress').style.transform = `scaleX(${p})`;
  const header = $('header');
  header.classList.toggle('hide', scrollY > lastY && scrollY > 300 && !menuOpen());
  lastY = scrollY;
}, { passive: true });
const menuOpen = () => scrollY <= 300;

// ---------- Reveal on scroll + active menu link ----------
const reveal = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) e.target.classList.add('seen');
}));
const menu = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) $$('nav a').forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
$$('section').forEach(s => { if (s.id !== 'home') reveal.observe(s); menu.observe(s); });

// ---------- Typing effect ----------
const words = ['health data', 'Excel reports', 'Python and Django', 'FHIR standards', 'patients in mind'];
let w = 0, n = words[0].length, step = -1;
function type() {
  n += step;
  $('#type').textContent = words[w].slice(0, n);
  let wait = step > 0 ? 90 : 45;
  if (n === 0) { step = 1; w = (w + 1) % words.length; }
  else if (n === words[w].length) { step = -1; wait = 1600; }
  setTimeout(type, wait);
}
if (!calm) setTimeout(type, 1600);

// ---------- Skill chips and filters ----------
const dl = $('#skills dl'), filters = document.createElement('div');
filters.className = 'filters';
const terms = $$('#skills dt'), lists = $$('#skills dd');
lists.forEach(dd => dd.innerHTML = dd.textContent.split(', ').map(t => `<span>${t}</span>`).join(''));
['All', ...terms.map(t => t.textContent)].forEach((name, i) => {
  const b = document.createElement('button');
  b.className = 'chip-filter'; b.textContent = name; b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => {
    [...filters.children].forEach(c => c.setAttribute('aria-pressed', c === b));
    terms.forEach((t, j) => {
      const hide = i > 0 && j !== i - 1;
      t.classList.toggle('off', hide); lists[j].classList.toggle('off', hide);
    });
  };
  filters.append(b);
});
const wrap = document.createElement('div');
dl.before(wrap); wrap.append(filters, dl);

// ---------- 3D tilt on cards ----------
if (!calm) $$('#projects article, .glass-card').forEach(card => {
  card.onmousemove = e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
  };
  card.onmouseleave = () => card.style.transform = '';
});

// ---------- Live heartbeat line ----------
const canvas = $('#ecg'), ctx = canvas.getContext('2d');
let points = [], phase = 0, bpm = 72;
function size() { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; points = []; }
addEventListener('resize', size); size();
const excite = () => bpm = Math.min(160, bpm + 2);
$('#home').addEventListener('pointermove', excite);
$('#home').addEventListener('pointerdown', () => { for (let i = 0; i < 10; i++) excite(); });
const bump = (x, c, s, h) => h * Math.exp(-(((x - c) / s) ** 2));
function draw() {
  for (let i = 0; i < 3; i++) {
    phase = (phase + bpm / 60 / 180) % 1;
    points.push(bump(phase,.2,.03,.12) - bump(phase,.36,.012,.15) + bump(phase,.4,.014,1) - bump(phase,.44,.012,.25) + bump(phase,.65,.05,.22));
  }
  while (points.length > canvas.width) points.shift();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#3df5d0';
  ctx.lineWidth = 2.5;  ctx.beginPath();
  points.forEach((v, x) => ctx.lineTo(x, canvas.height * (.75 - v * .65)));
  ctx.stroke();
  bpm = Math.max(72, bpm - .15);
  $('#bpm').textContent = Math.round(bpm);
  if (!calm) requestAnimationFrame(draw);
}
draw();

// ---------- Custom cursor glow ----------
if (fine && !calm) {
  const ring = $('#cursor'), dot = $('#cursor-dot');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    ring.style.opacity = dot.style.opacity = 1;
    dot.style.left = mx + 'px'; dot.style.top = my + 'px';
  });
  document.addEventListener('mouseleave', () => ring.style.opacity = dot.style.opacity = 0);
  (function follow() {
    rx += (mx - rx) * .16; ry += (my - ry) * .16;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(follow);
  })();
  $$('a, button, dd span, article').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('grow'));
    el.addEventListener('mouseleave', () => ring.classList.remove('grow'));
  });
}

// ---------- Magnetic buttons ----------
if (fine && !calm) $$('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    btn.style.transform = `translate(${x * .25}px, ${y * .35}px)`;
  });
  btn.addEventListener('mouseleave', () => btn.style.transform = '');
});

// ---------- Click ripple on buttons ----------
$$('.button').forEach(btn => btn.addEventListener('pointerdown', e => {
  const r = btn.getBoundingClientRect();
  const d = Math.max(r.width, r.height);
  const s = document.createElement('span');
  s.className = 'ripple';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  btn.append(s);
  setTimeout(() => s.remove(), 700);
}));

// ---------- Sparkle burst on click anywhere ----------
const sparkleBox = $('#sparkles');
const colors = ['#3df5d0', '#ffb703', '#ff5d8f', '#8e2de2', '#ffffff'];
addEventListener('pointerdown', e => {
  if (calm) return;
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('span');
    s.className = 'sparkle';
    const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 70;
    s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;
      background:${colors[i % colors.length]};
      --dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;
      box-shadow:0 0 8px ${colors[i % colors.length]}`;
    sparkleBox.append(s);
    setTimeout(() => s.remove(), 750);
  }
});

// ---------- Hero parallax: orbs drift toward mouse ----------
if (fine && !calm) {
  const orbs = $$('.orb'), home = $('#home'), photo = $('.hero-photo');
  home.addEventListener('mousemove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    orbs.forEach((o, i) => {
      const f = (i + 1) * 22;
      o.style.translate = `${x * f}px ${y * f}px`;
    });
    if (photo) photo.style.translate = `${x * -30}px ${y * -30}px`;
  });
}

// ---------- Center hero photo over the name ----------
function alignPhoto() {
  const h1 = $('.hero-line'), ph = $('.hero-photo');
  if (!h1 || !ph) return;
  ph.style.marginLeft = Math.max(0, (h1.offsetWidth - ph.offsetWidth) / 2) + 'px';
}
addEventListener('load', alignPhoto);
addEventListener('resize', alignPhoto);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignPhoto);
setTimeout(alignPhoto, 300);

// ---------- Hero title letter pop on load ----------
if (!calm) {
  const h1 = $('.hero-line');
  h1.innerHTML = h1.textContent.split('').map((c, i) =>
    `<span style="display:inline-block;animation:rise .6s ${i * .05}s cubic-bezier(.22,1,.36,1) backwards">${c === ' ' ? '&nbsp;' : c}</span>`
  ).join('');
}

// Back to top button
const topButton = document.createElement('button');
topButton.id = 'top';
topButton.type = 'button';
topButton.textContent = '↑';
topButton.setAttribute('aria-label', 'Back to top');
topButton.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
document.body.append(topButton);
addEventListener('scroll', () => {
  const show = scrollY > 600;
  topButton.classList.toggle('show', show);
  topButton.tabIndex = show ? 0 : -1;
});
