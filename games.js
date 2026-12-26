(() => {
const el = id => document.getElementById(id);

// Mobile menu
const header = document.querySelector('header'), nav = header.querySelector('nav');
const menuButton = el('menu');
function setMenu(open) {
  header.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', open);
  menuButton.textContent = open ? '✕' : '☰';
}
menuButton.onclick = () => setMenu(!header.classList.contains('open'));
nav.addEventListener('click', e => { if (e.target.tagName === 'A') setMenu(false); });

// Game 1: Data Cleaner (all values are made up)
const good = ['Age 34', 'Pulse 76', 'Temp 98.6°F', 'BP 120/80', 'SpO2 98%', 'Age 8', 'Weight 62 kg', 'Pulse 88'];
const bad = ['Age 240', 'Pulse -5', 'Temp 986°F', 'BP 80/120', 'SpO2 140%', 'Age -3', 'Weight 0 kg', 'Pulse 7O'];
const grid = el('records'), info = el('clean-info');
let score = 0, time = 0, timer;
const pick = list => list[Math.floor(Math.random() * list.length)];
function fill(b) {
  b.dataset.bad = Math.random() < .4 ? '1' : '';
  b.textContent = pick(b.dataset.bad ? bad : good);
  b.className = 'record';
}
const show = () => info.textContent = `Score ${score} | ${time}s left`;
el('clean-start').onclick = () => {
  clearInterval(timer);
  score = 0; time = 30; grid.innerHTML = ''; show();
  for (let i = 0; i < 9; i++) {
    const b = document.createElement('button');
    b.type = 'button'; fill(b);
    b.onclick = () => {
      if (!time || b.classList.contains('hit') || b.classList.contains('miss')) return;
      const right = b.dataset.bad === '1';
      score += right ? 1 : -1;
      b.classList.add(right ? 'hit' : 'miss'); show();
      setTimeout(() => fill(b), 350);
    };
    grid.append(b);
  }
  timer = setInterval(() => {
    time--; show();
    if (!time) {
      clearInterval(timer);
      info.textContent = `Time! You scored ${score}. ${score >= 12 ? 'Data hero! 🏆' : 'Try again!'}`;
    } else if (time % 3 === 0) fill(pick([...grid.children]));
  }, 1000);
};

// Game 2: Heartbeat Tap
const marker = el('marker'), beatInfo = el('beat-info'), beatButton = el('beat');
let pos = 0, dir = 1, speed = .6, streak = 0, running = false, last;
function move(now) {
  if (!running) return;
  pos += dir * speed * Math.min(now - last, 50) / 1000; last = now;
  if (pos >= 1 || pos <= 0) { dir = -dir; pos = Math.max(0, Math.min(1, pos)); }
  marker.style.left = pos * 100 + '%';
  requestAnimationFrame(move);
}
beatButton.onclick = () => {
  if (!running) {
    running = true; streak = 0; speed = .6; last = performance.now();
    beatButton.textContent = 'Tap!'; beatInfo.textContent = 'Stop the heart in the green zone';
    requestAnimationFrame(move);
  } else if (pos > .4 && pos < .6) {
    streak++; speed += .12; beatInfo.textContent = `Nice beat! Streak ${streak}`;
  } else {
    running = false; beatButton.textContent = 'Play again';
    beatInfo.textContent = `Missed! Final streak ${streak}`;
  }
};
})();
