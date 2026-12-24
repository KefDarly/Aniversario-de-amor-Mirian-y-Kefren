// Base de datos en Supabase (sin pantalla de login) + respaldo local
const BUCKET = 'recuerdos';
const HAS_CONFIG =
  typeof SUPABASE_URL === 'string' &&
  typeof SUPABASE_KEY === 'string' &&
  !SUPABASE_URL.includes('TU-PROYECTO') &&
  !SUPABASE_KEY.startsWith('TU_');

const db =
  HAS_CONFIG && window.supabase?.createClient
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;

const $ = (id) => document.getElementById(id);
const openState = {};
const hoy = () => new Date().toLocaleDateString('en-CA');

const LS_KEYS = {
  photos: 'mk_photos_fallback',
  letters: 'mk_letters_fallback',
  wishes: 'mk_wishes_fallback'
};

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function fallo(err) {
  console.error(err);
}

function avisar(msg) {
  alert(msg);
}

function nuevoId() {
  // randomUUID no existe si la página se abre por http://
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const AVISO_LOCAL = 'No se pudo conectar con la base de datos. Se guardó solo en este dispositivo y se subirá cuando vuelva la conexión.';

// Junta lo de Supabase con lo que quedó guardado solo en este dispositivo
function unir(remotos, locales) {
  return [...locales, ...remotos].sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
}

function leerLocal(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function guardarLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
}

async function comprimir(blob) {
  try {
    const bmp = await createImageBitmap(blob);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob((b) => r(b || blob), 'image/jpeg', 0.85));
  } catch {
    if (['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(blob.type)) return blob;
    throw new Error('Este formato de imagen no es compatible. Usa JPG o PNG.');
  }
}

function leerArchivoDataURL(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });
}

async function subirABase(blob, { kind, path, caption, photo_date }) {
  const up = await db.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || 'image/jpeg' });
  if (up.error) throw up.error;
  const ins = await db.from('photos').insert({ kind, path, caption, photo_date });
  if (ins.error) {
    await db.storage.from(BUCKET).remove([path]);
    throw ins.error;
  }
}

async function subirFoto(file, kind, caption = null, date = null) {
  const blob = await comprimir(file);
  const foto = { kind, path: `${kind}/${nuevoId()}.jpg`, caption, photo_date: date || hoy() };

  if (db) {
    try {
      await subirABase(blob, foto);
      return true;
    } catch (e) {
      fallo(e);
    }
  }

  const items = leerLocal(LS_KEYS.photos);
  items.unshift({ id: nuevoId(), ...foto, src: await leerArchivoDataURL(blob), created_at: new Date().toISOString() });
  if (!guardarLocal(LS_KEYS.photos, items)) {
    throw new Error('No se pudo guardar la foto: no hay conexión y el dispositivo no tiene espacio.');
  }
  return false;
}

async function borrarFoto(p) {
  if (p.src?.startsWith('data:')) {
    guardarLocal(LS_KEYS.photos, leerLocal(LS_KEYS.photos).filter((item) => item.id !== p.id));
    return;
  }
  if (!db) throw new Error('Sin conexión con la base de datos.');
  const res = await db.from('photos').delete().eq('id', p.id).select('id');
  if (res.error) throw res.error;
  if (!res.data?.length) throw new Error('La base de datos no permitió borrar la foto.');
  if (p.path) {
    const del = await db.storage.from(BUCKET).remove([p.path]);
    if (del.error) fallo(del.error);
  }
}

// Sube a Supabase lo que antes quedó guardado solo en este dispositivo
let sincronizando = null;
function sincronizar() {
  if (!db) return Promise.resolve();
  sincronizando ??= (async () => {
    const tareas = [
      [LS_KEYS.photos, async (p) => {
        const blob = await (await fetch(p.src)).blob();
        await subirABase(blob, { ...p, path: `${p.kind}/${nuevoId()}.jpg` });
      }],
      [LS_KEYS.letters, async ({ from_name, to_name, title, body, unlock_date }) => {
        const res = await db.from('capsule_letters').insert({ from_name, to_name, title, body, unlock_date });
        if (res.error) throw res.error;
      }],
      [LS_KEYS.wishes, async ({ content, wish_date }) => {
        const res = await db.from('wishes').insert({ content, wish_date });
        if (res.error) throw res.error;
      }]
    ];
    for (const [key, subir] of tareas) {
      // del más antiguo al más nuevo, para conservar el orden
      for (const item of leerLocal(key).reverse()) {
        try {
          await subir(item);
          guardarLocal(key, leerLocal(key).filter((x) => x.id !== item.id));
        } catch (e) {
          fallo(e);
          break;
        }
      }
    }
  })().finally(() => {
    sincronizando = null;
  });
  return sincronizando;
}

async function cargarFotos() {
  let rows = [];

  if (db) {
    const res = await db.from('photos').select('*').order('created_at', { ascending: false });
    if (!res.error && Array.isArray(res.data)) {
      rows = res.data;
      if (rows.length) {
        const paths = rows.map((r) => r.path).filter(Boolean);
        const signed = await db.storage.from(BUCKET).createSignedUrls(paths, 604800);
        if (!signed.error && Array.isArray(signed.data)) {
          const map = new Map(signed.data.map((u) => [u.path, u.signedUrl]));
          rows = rows.map((r) => ({ ...r, src: map.get(r.path) || '' }));
        } else if (signed.error) {
          fallo(signed.error);
        }
      }
    }
  }

  rows = unir(rows, leerLocal(LS_KEYS.photos));

  [['hero', 'hero-photo'], ['keepsake', 'keepsake-photo']].forEach(([kind, id]) => {
    const p = rows.find((r) => r.kind === kind && r.src);
    if (p && $(id)) $(id).src = p.src;
  });

  const grid = $('gallery-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const galeria = rows.filter((r) => r.kind === 'gallery' && r.src);
  if (!galeria.length) {
    grid.appendChild(el('p', 'caption', 'Aún no han subido fotos. Elijan una imagen arriba para comenzar.'));
    return;
  }

  galeria.forEach((m) => {
    const card = el('figure', 'photo-card');
    const img = el('img');
    img.src = m.src;
    img.alt = m.caption || '';

    const meta = el('figcaption', 'photo-meta');
    const info = el('div');
    info.append(el('p', 'photo-caption', m.caption || 'Recuerdo'), el('p', 'photo-date', m.photo_date || ''));

    const del = el('button', 'link-btn', 'Quitar');
    del.onclick = async () => {
      if (!confirm('¿Eliminar esta foto?')) return;
      try {
        await borrarFoto(m);
        await cargarFotos();
      } catch (e) {
        fallo(e);
        avisar('No se pudo eliminar la foto. Inténtalo de nuevo.');
      }
    };

    meta.append(info, del);
    card.append(img, meta);
    grid.appendChild(card);
  });
}

async function cargarCartas() {
  let rows = [];
  if (db) {
    const res = await db.from('capsule_letters').select('*').order('created_at', { ascending: false });
    if (!res.error && Array.isArray(res.data)) rows = res.data;
  }
  rows = unir(rows, leerLocal(LS_KEYS.letters));

  const list = $('capsule-list');
  if (!list) return;
  list.innerHTML = '';

  rows.forEach((l) => {
    const card = el('article', 'capsule-card');
    card.append(
      el('p', 'capsule-meta', `De ${l.from_name} · Para ${l.to_name} · Abrir el ${l.unlock_date}`),
      el('h3', '', l.title)
    );
    if (openState[l.id]) {
      const btn = el('button', 'link-btn', 'Volver a sellar');
      btn.onclick = () => {
        openState[l.id] = false;
        cargarCartas().catch(fallo);
      };
      card.append(el('p', 'capsule-body', l.body), btn);
    } else {
      const row = el('div', 'capsule-row');
      const btn = el('button', 'btn btn-primary', 'Abrir carta');
      btn.onclick = () => {
        openState[l.id] = true;
        if (typeof launchPetals === 'function') launchPetals();
        cargarCartas().catch(fallo);
      };
      row.append(el('span', 'caption', 'Carta sellada para abrir el ' + l.unlock_date), btn);
      card.appendChild(row);
    }
    list.appendChild(card);
  });
}

async function cargarDeseos() {
  let rows = [];
  if (db) {
    const res = await db.from('wishes').select('*').order('created_at', { ascending: false });
    if (!res.error && Array.isArray(res.data)) rows = res.data;
  }
  rows = unir(rows, leerLocal(LS_KEYS.wishes));

  const box = $('wishes-list');
  if (!box) return;
  box.innerHTML = '';
  box.hidden = !rows.length;

  rows.forEach((w) => {
    const row = el('div', 'wish-item');
    const p = el('p', '', '“' + w.content + '”');
    p.style.fontStyle = 'italic';
    row.append(p, el('span', 'photo-date', w.wish_date || hoy()));
    box.appendChild(row);
  });
}

async function guardarRegistro(tabla, key, payload) {
  if (db) {
    const res = await db.from(tabla).insert(payload);
    if (!res.error) return;
    fallo(res.error);
  }
  const items = leerLocal(key);
  items.unshift({ id: nuevoId(), ...payload, created_at: new Date().toISOString() });
  if (!guardarLocal(key, items)) throw new Error('No se pudo guardar. Inténtalo de nuevo.');
  avisar(AVISO_LOCAL);
}

async function subirArchivos(files, kind, caption, date) {
  let soloLocal = false;
  try {
    for (const f of files) {
      if (!(await subirFoto(f, kind, caption, date))) soloLocal = true;
    }
    if (typeof launchPetals === 'function') launchPetals();
    if (soloLocal) avisar(AVISO_LOCAL);
  } catch (err) {
    fallo(err);
    avisar(err.message || 'No se pudo subir la foto.');
  }
  await cargarFotos();
}

function conectarFormularios() {
  [['hero-upload', 'hero'], ['keepsake-upload', 'keepsake']].forEach(([id, kind]) => {
    $(id)?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      await subirArchivos([file], kind, kind, hoy()).catch(fallo);
      e.target.value = '';
    });
  });

  $('mem-upload')?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const caption = $('mem-caption')?.value.trim() || 'Un recuerdo guardado con amor';
    const date = $('mem-date')?.value || hoy();
    await subirArchivos(files, 'gallery', caption, date).catch(fallo);
    e.target.value = '';
  });

  // Evita que un doble clic guarde dos veces
  const alEnviar = (formId, accion) => {
    const form = $(formId);
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type="submit"]');
      if (btn.disabled) return;
      btn.disabled = true;
      try {
        await accion(form);
      } catch (err) {
        fallo(err);
        avisar(err.message || 'No se pudo guardar.');
      } finally {
        btn.disabled = false;
      }
    });
  };

  alEnviar('capsule-form', async (form) => {
    const payload = {
      from_name: $('cap-from').value,
      to_name: $('cap-to').value,
      title: $('cap-title').value.trim(),
      unlock_date: $('cap-date').value,
      body: $('cap-body').value.trim()
    };
    if (!payload.title || !payload.body) return avisar('Escribe un título y tu carta.');
    await guardarRegistro('capsule_letters', LS_KEYS.letters, payload);
    form.reset();
    if (typeof launchPetals === 'function') launchPetals();
    await cargarCartas();
  });

  alEnviar('wish-form', async () => {
    const content = $('wish-input')?.value.trim();
    if (!content) return;
    await guardarRegistro('wishes', LS_KEYS.wishes, { content, wish_date: hoy() });
    $('wish-input').value = '';
    await cargarDeseos();
  });
}

(async () => {
  conectarFormularios();
  const refrescar = async () => {
    await sincronizar().catch(fallo);
    await Promise.all([cargarFotos(), cargarCartas(), cargarDeseos()]).catch(fallo);
  };
  await refrescar();
  window.addEventListener('online', refrescar);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refrescar();
  });
})();
