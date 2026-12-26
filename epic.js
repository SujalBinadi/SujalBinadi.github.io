(() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const add = (tag, id, html = '') => {
  const el = document.createElement(tag);
  if (id) el.id = id;
  el.innerHTML = html;
  return el;
};

// Intro screen, once per visit
let seenIntro = false;
try { seenIntro = sessionStorage.getItem('intro'); sessionStorage.setItem('intro', '1'); } catch (e) {}
if (!still && !seenIntro) {
  const boot = add('div', 'boot', '<div>Loading record: Sujal Binadi<i></i>Tap to skip</div>');
  document.body.append(boot);
  const done = () => boot.classList.add('done');
  boot.onclick = done; setTimeout(done, 1500);
}

// Moving tech banner
const words = 'Django ✦ Data Analytics ✦ FHIR ✦ Python ✦ Health Informatics ✦ R ✦ Excel ✦ ';
const banner = add('div', '', `<div>${words.repeat(4)}</div>`);
banner.className = 'marquee'; banner.setAttribute('aria-hidden', 'true');
document.querySelector('#home').after(banner);

// Spinning skill sphere (drag to spin)
const names = [...document.querySelectorAll('#skills dd span')].map(s => s.textContent).filter(t => t.length < 18);
const sphere = add('div', 'sphere');
sphere.setAttribute('aria-hidden', 'true');
document.querySelector('#skills h2').after(sphere);
const colors = ['#22d3ee', '#a78bfa', '#f472b6', '#fbbf24', '#a3e635'];
const tags = names.map((name, i) => {
  const el = add('span', '', name);
  el.style.color = colors[i % colors.length];
  sphere.append(el);
  const y = 1 - 2 * (i + .5) / names.length, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return { el, x: Math.cos(a) * r, y, z: Math.sin(a) * r };
});
let spin = .004, dragX = null, visible = false;
sphere.onpointerdown = e => dragX = e.clientX;
addEventListener('pointerup', () => dragX = null);
addEventListener('pointercancel', () => dragX = null);
sphere.onpointermove = e => {
  if (dragX === null) return;
  spin = (e.clientX - dragX) * .004; dragX = e.clientX;
  if (still) turn();
};
function turn() {
  const w = sphere.clientWidth * .36, h = sphere.clientHeight * .42, c = Math.cos(spin), s = Math.sin(spin);
  tags.forEach(t => {
    [t.x, t.z] = [t.x * c - t.z * s, t.x * s + t.z * c];
    const depth = (t.z + 2) / 3;
    t.el.style.transform = `translate(-50%,-50%) translate(${t.x * w}px,${t.y * h}px) scale(${depth * 1.25})`;
    t.el.style.opacity = depth * depth;
  });
}
turn();
new IntersectionObserver(e => visible = e[0].isIntersecting).observe(sphere);

// Glow that follows the pointer on cards
addEventListener('pointermove', e => {
  const card = e.target.closest('.glass-card, .game, .facts li');
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', e.clientX - r.left + 'px');
  card.style.setProperty('--my', e.clientY - r.top + 'px');
});

// Data network background
const net = add('canvas', 'net'), ctx = net.getContext('2d');
document.body.prepend(net);
let dots = [], mouse = { x: -999, y: -999 };
function size() {
  net.width = innerWidth; net.height = innerHeight;
  dots = Array.from({ length: innerWidth < 700 ? 35 : 80 }, () => ({
    x: Math.random() * net.width, y: Math.random() * net.height,
    vx: Math.random() - .5, vy: Math.random() - .5
  }));
}
addEventListener('resize', () => { if (innerWidth !== net.width) size(); });
addEventListener('pointermove', e => mouse = { x: e.clientX, y: e.clientY });
size();
function frame() {
  ctx.clearRect(0, 0, net.width, net.height);
  dots.forEach((d, i) => {
    d.x = (d.x + d.vx * .5 + net.width) % net.width;
    d.y = (d.y + d.vy * .5 + net.height) % net.height;
    ctx.fillStyle = '#67e8f9'; ctx.fillRect(d.x, d.y, 2, 2);
    [...dots.slice(i + 1), mouse].forEach(o => {
      const dist = Math.hypot(d.x - o.x, d.y - o.y);
      if (dist > 130) return;
      ctx.strokeStyle = `rgba(139,92,246,${1 - dist / 130})`;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke();
    });
  });
  if (visible) { turn(); spin += (.004 - spin) * .03; }
  if (!still) requestAnimationFrame(frame);
}
frame();

// Portfolio shown as a FHIR resource
const record = {
  resourceType: 'Practitioner',
  id: 'sujal-binadi',
  name: [{ text: 'Sujal Binadi', family: 'Binadi', given: ['Sujal'] }],
  telecom: [{ system: 'email', value: 'binadisujal7@gmail.com' }, { system: 'url', value: 'https://github.com/SujalBinadi' }],
  qualification: [
    { code: { text: 'Bachelor in Health Informatics (in progress)' }, issuer: { display: 'Kathmandu University' } },
    { code: { text: 'Diploma in General Medicine' }, period: { end: '2023' } },
    { code: { text: 'Health Assistant License' }, issuer: { display: 'Nepal Health Professional Council' }, period: { start: '2024' } }
  ]
};
const open = add('button', 'fhir-open', '{ } FHIR view');
const box = add('dialog', 'fhir', '<b>Me, as a FHIR resource</b><pre></pre><button type="button">Close</button>');
open.type = 'button';
box.querySelector('pre').textContent = JSON.stringify(record, null, 2);
box.querySelector('button').onclick = () => box.close();
open.onclick = () => box.showModal();
document.body.append(open, box);
})();
