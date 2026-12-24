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