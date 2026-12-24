// Mirian & Kefren — 2 Años y 10 Meses
const ANNIVERSARY_START = new Date('2024-02-17T00:00:00');
const REFERENCE_DATE = new Date('2026-12-17T16:43:51-08:00');
const REASONS = [
  'Por la forma en que me besas y te cuelgas de mi cuello y brazos.',
  'Por tu risa sincera, esas risas de Chucky con autismo.',
  'Porque en 2 años y 10 meses nunca hemos dejado de cuidarnos con amor, siempre estuvimos juntos en las buenas y malas.',
  'Por esas miradas cómplices en medio de cualquier lugar donde solo existimos nosotros.',
  'Porque contigo los silencios no pesan, se sienten tibios y llenos de paz, sobre todo cuando estas en mis brazos.',
  'Por la paciencia infinita con la que aprendemos (mas paciencia tengo yo, tu no xD) y crecemos juntos.',
  'Por cada detalle pequeño que dice “te extrañe” sin necesidad de pronunciarlo.',
  'Porque haces que cualquier tarde sencilla parezca escena de película.',
  'Por recordarme todos los días lo bonito que es sentirse verdaderamente amado.',
  'Por soñar en voz alta conmigo todos los meses y años que nos faltan.',
  'Porque nuestra canción siempre encuentra la manera de llevarnos al otro.',
  'Porque si tuviera que volver a empezar mil veces, te volvería a elegir a ti Mirian.'
];
const SEED_MEMORIES = [];
const SEED_LETTERS = [
  {
    id: 'seed-mes-35',
    from: 'Kefren',
    to: 'Mirian',
    title: 'Para nuestro mes 35',
    body: 'Mi amor Mirian: si estás leyendo esto un mes después, quiero que sepas que sigo enamorado de tu sonrisa igual que hoy. Gracias por caminar conmigo hasta nuestro mes 35 y por preparar el corazón para celebrar muy pronto nuestros 3 años juntos. Te escribi esto el dia de nuestro aniversario, pero hoy es otro dia pero ya acabe con mi sorpresa, te amo.',
    createdAt: '2026-12-17',
    unlockDate: '2027-01-17',
    openedEarly: false
  }
];
const SEED_WISHES = [];

function updateCounter() {
  const nowMs = Math.max(Date.now(), REFERENCE_DATE.getTime());
  const totalSeconds = Math.floor(Math.max(0, nowMs - ANNIVERSARY_START.getTime()) / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hh = String(Math.floor((totalSeconds % 86400) / 3600)).padStart(2, '0');
  const mm = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const ss = String(totalSeconds % 60).padStart(2, '0');
  const d = document.getElementById('elapsed-days');
  const c = document.getElementById('elapsed-clock');
  if (d) d.textContent = days.toLocaleString('es-MX') + ' días';
  if (c) c.textContent = hh + 'h · ' + mm + 'm · ' + ss + 's latiendo juntos';
}
updateCounter();
setInterval(updateCounter, 1000);

const PETAL_COLORS = ['#A61E42', '#D2637F', '#E799AD', '#F2B8C6'];
function spawnPetal(options = {}) {
  const layer = document.getElementById('petals-layer');
  if (!layer) return;
  const el = document.createElement('span');
  el.className = 'petal';
  const scale = options.scale ?? (0.72 + Math.random() * 0.64);
  el.style.left = (options.left ?? (2 + Math.random() * 96)) + '%';
  el.style.animationDelay = (options.delay ?? 0) + 's';
  el.style.setProperty('--fall-duration', (options.duration ?? (7.5 + Math.random() * 5.5)) + 's');
  el.style.setProperty('--drift-x', (options.drift ?? (-70 + Math.random() * 140)) + 'px');
  el.style.setProperty('--spin-deg', (options.spin ?? ((Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 340))) + 'deg');
  const color = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
  el.innerHTML = '<svg width="' + Math.round(18 * scale) + '" height="' + Math.round(22 * scale) + '" viewBox="0 0 24 28" fill="none"><path d="M12 2C17.5 6.2 21 12.2 19.6 18.6C18.3 24.4 13.7 26.8 12 27C10.3 26.8 5.7 24.4 4.4 18.6C3 12.2 6.5 6.2 12 2Z" fill="' + color + '" fill-opacity="0.86"/></svg>';
  layer.appendChild(el);
  el.addEventListener('animationend', () => el.remove(), { once: true });
  setTimeout(() => { if (el.isConnected) el.remove(); }, 15000);
}

function launchPetals() {
  for (let i = 0; i < 24; i++) {
    spawnPetal({
      left: 4 + ((i * 4.1) % 92),
      delay: (i % 7) * 0.18,
      duration: 6 + (i % 5) * 1.1,
      drift: (i % 2 === 0 ? 1 : -1) * (24 + (i % 4) * 18),
      spin: (i % 2 === 0 ? 1 : -1) * (180 + i * 16)
    });
  }
}

// Lluvia automática de pétalos desde el inicio
for (let i = 0; i < 14; i++) {
  setTimeout(() => spawnPetal(), i * 240);
}
setInterval(() => spawnPetal(), 950);

// Carta sellada (siempre inicia cerrada hasta romper el sello)
let letterOpen = false;
function syncElementHidden(el, shouldHide) {
  if (!el) return;
  el.hidden = shouldHide;
  if (shouldHide) {
    el.setAttribute('hidden', '');
    el.style.display = 'none';
  } else {
    el.removeAttribute('hidden');
    el.style.removeProperty('display');
  }
}

function setLetterOpen(open, withPetals = true) {
  letterOpen = Boolean(open);
  const sealed = document.getElementById('letter-sealed');
  const openArticle = document.getElementById('letter-open');
  const label = document.getElementById('toggle-letter-label');

  syncElementHidden(sealed, letterOpen);
  syncElementHidden(openArticle, !letterOpen);
  if (label) {
    label.textContent = letterOpen ? 'Doblar carta' : 'Romper el sello y leer';
  }
  if (letterOpen && withPetals) {
    launchPetals();
  }
}
setLetterOpen(false, false);

document.querySelectorAll('[data-open-letter]').forEach((b) =>
  b.addEventListener('click', () => {
    setLetterOpen(true, true);
    document.getElementById('carta')?.scrollIntoView({ behavior: 'smooth' });
  })
);
document.querySelectorAll('[data-launch-petals]').forEach((b) =>
  b.addEventListener('click', launchPetals)
);
document.getElementById('toggle-letter-btn')?.addEventListener('click', () => {
  setLetterOpen(!letterOpen, true);
});
document.getElementById('wax-seal-btn')?.addEventListener('click', () => {
  setLetterOpen(true, true);
});

// Cambiar foto principal y foto del diario
function bindSinglePhotoUpload(inputId, imgId, storageKey) {
  const input = document.getElementById(inputId);
  const img = document.getElementById(imgId);
  if (!input || !img) return;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) img.src = saved;
  } catch {}
  input.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        img.src = reader.result;
        try { localStorage.setItem(storageKey, reader.result); } catch {}
        launchPetals();
      }
    };
    reader.readAsDataURL(file);
  });
}
bindSinglePhotoUpload('hero-upload', 'hero-photo', 'mk_hero_custom');
bindSinglePhotoUpload('keepsake-upload', 'keepsake-photo', 'mk_keepsake_custom');

// Galería de recuerdos
let memories = SEED_MEMORIES.slice();
try {
  const saved = localStorage.getItem('mk_memories_zip');
  if (saved) memories = JSON.parse(saved);
} catch {}
function renderMemories() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;
  grid.innerHTML = '';
  if (!memories.length) {
    const p = document.createElement('p');
    p.className = 'caption';
    p.textContent = 'Aún no han subido fotos. Elijan una imagen arriba para comenzar.';
    grid.appendChild(p);
    return;
  }
  memories.forEach((m) => {
    const card = document.createElement('figure');
    card.className = 'photo-card';
    const img = document.createElement('img');
    img.src = m.src;
    img.alt = m.caption;
    const meta = document.createElement('figcaption');
    meta.className = 'photo-meta';
    const info = document.createElement('div');
    const cap = document.createElement('p');
    cap.className = 'photo-caption';
    cap.textContent = m.caption;
    const dt = document.createElement('p');
    dt.className = 'photo-date';
    dt.textContent = m.date;
    info.appendChild(cap);
    info.appendChild(dt);
    const del = document.createElement('button');
    del.className = 'link-btn';
    del.textContent = 'Quitar';
    del.onclick = () => {
      memories = memories.filter((x) => x.id !== m.id);
      try { localStorage.setItem('mk_memories_zip', JSON.stringify(memories)); } catch {}
      renderMemories();
    };
    meta.appendChild(info);
    meta.appendChild(del);
    card.appendChild(img);
    card.appendChild(meta);
    grid.appendChild(card);
  });
}
renderMemories();
document.getElementById('mem-upload')?.addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []);
  const caption = document.getElementById('mem-caption')?.value.trim() || 'Un recuerdo guardado con amor';
  const date = document.getElementById('mem-date')?.value || '2026-12-17';
  files.forEach((file) => {
    const r = new FileReader();
    r.onload = () => {
      if (typeof r.result === 'string') {
        memories.unshift({ id: 'm-' + Date.now() + Math.random(), src: r.result, caption, date });
        try { localStorage.setItem('mk_memories_zip', JSON.stringify(memories)); } catch {}
        renderMemories();
      }
    };
    r.readAsDataURL(file);
  });
  launchPetals();
  e.target.value = '';
});

// Cápsula del tiempo
let letters = SEED_LETTERS.slice();
try {
  const saved = localStorage.getItem('mk_capsule_zip');
  if (saved) letters = JSON.parse(saved);
} catch {}
const openState = {};
function renderLetters() {
  const list = document.getElementById('capsule-list');
  if (!list) return;
  list.innerHTML = '';
  letters.forEach((l) => {
    const card = document.createElement('article');
    card.className = 'capsule-card';
    const meta = document.createElement('p');
    meta.className = 'capsule-meta';
    meta.textContent = 'De ' + l.from + ' · Para ' + l.to + ' · Abrir el ' + l.unlockDate;
    const h3 = document.createElement('h3');
    h3.textContent = l.title;
    card.appendChild(meta);
    card.appendChild(h3);
    if (openState[l.id]) {
      const body = document.createElement('p');
      body.className = 'capsule-body';
      body.textContent = l.body;
      const btn = document.createElement('button');
      btn.className = 'link-btn';
      btn.textContent = 'Volver a sellar';
      btn.onclick = () => { openState[l.id] = false; renderLetters(); };
      card.appendChild(body);
      card.appendChild(btn);
    } else {
      const row = document.createElement('div');
      row.className = 'capsule-row';
      const note = document.createElement('span');
      note.className = 'caption';
      note.textContent = 'Carta sellada para abrir el ' + l.unlockDate;
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.textContent = 'Abrir carta';
      btn.onclick = () => { openState[l.id] = true; launchPetals(); renderLetters(); };
      row.appendChild(note);
      row.appendChild(btn);
      card.appendChild(row);
    }
    list.appendChild(card);
  });
}
renderLetters();
document.getElementById('capsule-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  letters.unshift({
    id: 'l-' + Date.now(),
    from: document.getElementById('cap-from').value,
    to: document.getElementById('cap-to').value,
    title: document.getElementById('cap-title').value.trim(),
    unlockDate: document.getElementById('cap-date').value,
    body: document.getElementById('cap-body').value.trim()
  });
  try { localStorage.setItem('mk_capsule_zip', JSON.stringify(letters)); } catch {}
  e.target.reset();
  document.getElementById('cap-date').value = '2027-01-17';
  launchPetals();
  renderLetters();
});

// Razones
let reasonIdx = 0;
function renderReason() {
  const counter = document.getElementById('reason-counter');
  const text = document.getElementById('reason-text');
  if (counter) counter.textContent = 'Razón ' + (reasonIdx + 1) + ' de ' + REASONS.length;
  if (text) text.textContent = '“' + REASONS[reasonIdx] + '”';
}
renderReason();
document.getElementById('prev-reason')?.addEventListener('click', () => {
  reasonIdx = (reasonIdx - 1 + REASONS.length) % REASONS.length;
  renderReason();
});
document.getElementById('next-reason')?.addEventListener('click', () => {
  reasonIdx = (reasonIdx + 1) % REASONS.length;
  renderReason();
});

// Deseos
let wishes = SEED_WISHES.slice();
try {
  const saved = localStorage.getItem('mk_wishes_zip');
  if (saved) wishes = JSON.parse(saved);
} catch {}
function renderWishes() {
  const box = document.getElementById('wishes-list');
  if (!box) return;
  if (!wishes.length) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = '';
  wishes.forEach((w) => {
    const row = document.createElement('div');
    row.className = 'wish-item';
    const p = document.createElement('p');
    p.style.fontStyle = 'italic';
    p.textContent = '“' + w + '”';
    const d = document.createElement('span');
    d.className = 'photo-date';
    d.textContent = '17 dic 2026';
    row.appendChild(p);
    row.appendChild(d);
    box.appendChild(row);
  });
}
renderWishes();
document.getElementById('wish-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('wish-input');
  const val = input?.value.trim();
  if (!val) return;
  wishes = [val, ...wishes].slice(0, 8);
  try { localStorage.setItem('mk_wishes_zip', JSON.stringify(wishes)); } catch {}
  input.value = '';
  renderWishes();
});

// Reproductor MP4 local de Nuestra Canción
(() => {
  const audio = document.getElementById('song-audio');
  const playBtn = document.getElementById('song-play-btn');
  const seek = document.getElementById('song-seek');
  const currentEl = document.getElementById('song-current');
  const durationEl = document.getElementById('song-duration');
  const volumeEl = document.getElementById('song-volume');
  const coverEl = document.getElementById('track-cover');
  const statusEl = document.getElementById('song-status');
  if (!audio || !playBtn) return;

  const fmt = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  if (volumeEl) audio.volume = Number(volumeEl.value);

  playBtn.addEventListener('click', async () => {
    try {
      if (audio.paused) {
        await audio.play();
      } else {
        audio.pause();
      }
    } catch {
      if (statusEl) statusEl.textContent = 'No se pudo reproducir assets/nuestra-cancion.mp4';
    }
  });

  audio.addEventListener('play', () => {
    playBtn.textContent = '❚❚ Pausar';
    coverEl?.classList.add('is-playing');
    if (statusEl) statusEl.textContent = 'Sonando para ustedes';
  });

  audio.addEventListener('pause', () => {
    playBtn.textContent = '▶ Reproducir';
    coverEl?.classList.remove('is-playing');
    if (statusEl) statusEl.textContent = 'En pausa';
  });

  audio.addEventListener('loadedmetadata', () => {
    if (durationEl) durationEl.textContent = fmt(audio.duration);
    if (seek) seek.max = audio.duration || 100;
    if (statusEl) statusEl.textContent = 'Lista para reproducir';
  });

  audio.addEventListener('timeupdate', () => {
    if (currentEl) currentEl.textContent = fmt(audio.currentTime);
    if (seek && !seek.matches(':active')) seek.value = audio.currentTime;
  });

  seek?.addEventListener('input', () => {
    audio.currentTime = Number(seek.value);
  });

  volumeEl?.addEventListener('input', () => {
    audio.volume = Number(volumeEl.value);
  });

  audio.addEventListener('error', () => {
    if (statusEl) statusEl.textContent = 'Revisa assets/nuestra-cancion.mp4';
  });
})();