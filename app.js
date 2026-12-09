/* ============================================================================
   MEP · Movimiento Electoral del Pueblo — app.js
   ========================================================================== */
'use strict';

/* ------------------------------------------------------------------ base */
const $ = (id) => document.getElementById(id);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function safeUrl(u) {
  if (typeof u !== 'string' || !u.trim()) return null;
  try {
    const x = new URL(u, location.origin);
    if (!['http:', 'https:'].includes(x.protocol)) return null;
    return x.toString();
  } catch { return null; }
}

const PB_URL = 'https://api.andresdig.org';
const pb = new PocketBase(PB_URL);
pb.autoCancellation(false);

const PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250">' +
  '<rect width="400" height="250" fill="#1a0b30"/>' +
  '<text x="50%" y="50%" fill="#ffd700" font-size="16" text-anchor="middle" font-family="sans-serif">Imagen no disponible</text></svg>'
);

/* ------------------------------------------- división político-territorial */
const VENEZUELA_DATA = {
  'Amazonas': ['Alto Orinoco', 'Atabapo', 'Atures', 'Autana', 'Manapiare', 'Maroa', 'Río Negro'],
  'Anzoátegui': ['Anaco', 'Aragua', 'Bolívar', 'Bruzual', 'Cajigal', 'Carvajal', 'Freites', 'Guanipa', 'Guanta', 'Independencia', 'Libertad', 'McGregor', 'Miranda', 'Monagas', 'Peñalver', 'Píritu', 'San Juan de Capistrano', 'Santa Ana', 'Simón Rodríguez', 'Sotillo', 'Diego Bautista Urbaneja'],
  'Apure': ['Achaguas', 'Biruaca', 'Pedro Camejo', 'Muñoz', 'Páez', 'Rómulo Gallegos', 'San Fernando'],
  'Aragua': ['Alcántara', 'Bolívar', 'Camatagua', 'Girardot', 'Iragorry', 'Lamas', 'Libertador', 'Mariño', 'Michelena', 'Ocumare de la Costa de Oro', 'Revenga', 'Ribas', 'San Casimiro', 'San Sebastián', 'Sucre', 'Tovar', 'Urdaneta', 'Zamora'],
  'Barinas': ['Alberto Arvelo Torrealba', 'Andrés Eloy Blanco', 'Antonio José de Sucre', 'Arismendi', 'Barinas', 'Bolívar', 'Cruz Paredes', 'Ezequiel Zamora', 'Obispos', 'Pedraza', 'Rojas', 'Sosa'],
  'Bolívar': ['Angostura', 'Angostura del Orinoco', 'Caroní', 'Cedeño', 'Chien', 'El Callao', 'Gran Sabana', 'Piar', 'Roscio', 'Sifontes', 'Sucre'],
  'Carabobo': ['Bejuma', 'Carlos Arvelo', 'Diego Ibarra', 'Guacara', 'Juan José Mora', 'Libertador', 'Los Guayos', 'Miranda', 'Montalbán', 'Naguanagua', 'Puerto Cabello', 'San Diego', 'San Joaquín', 'Valencia'],
  'Cojedes': ['Anzoátegui', 'San Carlos', 'Girardot', 'Lima Blanco', 'Pao de San Juan Bautista', 'Ricaurte', 'Rómulo Gallegos', 'Tinaco', 'Tinaquillo'],
  'Delta Amacuro': ['Antonio Díaz', 'Casacoima', 'Pedernales', 'Tucupita'],
  'Distrito Capital': ['Libertador'],
  'Falcón': ['Acosta', 'Bolívar', 'Buchivacoa', 'Carirubana', 'Colina', 'Dabajuro', 'Democracia', 'Falcón', 'Federación', 'Iturriza', 'Jacura', 'Los Taques', 'Manaure', 'Mauroa', 'Miranda', 'Palmasola', 'Petit', 'Píritu', 'San Francisco', 'Sucre', 'Silva', 'Tocópero', 'Unión', 'Urumaco', 'Zamora'],
  'Guárico': ['Camaguán', 'Chaguaramas', 'El Socorro', 'Francisco de Miranda', 'José Félix Ribas', 'José Tadeo Monagas', 'Juan Germán Roscio', 'Juan José Rondón', 'Julián Mellado', 'Leonardo Infante', 'Ortiz', 'San Gerónimo de Guayabal', 'San José de Guaribe', 'Santa María de Ipire', 'Zaraza'],
  'Guayana Esequiba': ['Guayana Esequiba'],
  'Lara': ['Andrés Eloy Blanco', 'Crespo', 'Iribarren', 'Jiménez', 'Morán', 'Palavecino', 'Simón Planas', 'Torres', 'Urdaneta'],
  'La Guaira': ['Vargas'],
  'Mérida': ['Alberto Adriani', 'Andrés Bello', 'Antonio Pinto Salinas', 'Aricagua', 'Arzobispo Chacón', 'Campo Elías', 'Caracciolo Parra Olmedo', 'Cardenal Quintero', 'Guaraque', 'Julio César Salas', 'Justo Briceño', 'Libertador', 'Miranda', 'Obispo Ramos de Lora', 'Padre Noguera', 'Pueblo Llano', 'Rangel', 'Rivas Dávila', 'Santos Marquina', 'Sucre', 'Tovar', 'Tulio Febres Cordero', 'Zea'],
  'Miranda': ['Acevedo', 'Andrés Bello', 'Baruta', 'Bolívar', 'Brión', 'Buroz', 'Carrizal', 'Chacao', 'Cristóbal Rojas', 'El Hatillo', 'Guaicaipuro', 'Gual', 'Independencia', 'Lander', 'Los Salias', 'Páez', 'Paz Castillo', 'Plaza', 'Sucre', 'Urdaneta', 'Zamora'],
  'Monagas': ['Acosta', 'Aguasay', 'Bolívar', 'Caripe', 'Cedeño', 'Libertador', 'Maturín', 'Piar', 'Punceres', 'Santa Bárbara', 'Sotillo', 'Uracoa', 'Zamora'],
  'Nueva Esparta': ['Antolín del Campo', 'Antonio Díaz', 'Arismendi', 'García', 'Gómez', 'Macanao', 'Maneiro', 'Marcano', 'Mariño', 'Tubores', 'Villalba'],
  'Portuguesa': ['Agua Blanca', 'Araure', 'Esteller', 'Guanare', 'Guanarito', 'José Vicente de Unda', 'Ospino', 'Páez', 'Papelón', 'San Genaro de Boconoíto', 'San Rafael de Onoto', 'Santa Rosalía', 'Sucre', 'Turén'],
  'Sucre': ['Andrés Eloy Blanco', 'Andrés Mata', 'Arismendi', 'Benítez', 'Bermúdez', 'Bolívar', 'Cajigal', 'Cruz Salmerón Acosta', 'Libertador', 'Mariño', 'Mejía', 'Montes', 'Ribero', 'Sucre', 'Valdez'],
  'Táchira': ['Andrés Bello', 'Antonio Rómulo Costa', 'Ayacucho', 'Bolívar', 'Cárdenas', 'Córdoba', 'Fernández Feo', 'Francisco de Miranda', 'García de Hevia', 'Guásimos', 'Independencia', 'Jáuregui', 'José María Vargas', 'Junín', 'Libertad', 'Libertador', 'Lobatera', 'Michelena', 'Panamericano', 'Pedro María Ureña', 'Rafael Urdaneta', 'Samuel Darío Maldonado', 'San Cristóbal', 'San Judas Tadeo', 'Seboruco', 'Simón Rodríguez', 'Sucre', 'Torbes', 'Uribante'],
  'Trujillo': ['Andrés Bello', 'Boconó', 'Bolívar', 'Candelaria', 'Carache', 'Carvajal', 'Escuque', 'Juan Vicente Campo Elías', 'La Ceiba', 'Márquez Cañizales', 'Miranda', 'Monte Carmelo', 'Motatán', 'Pampán', 'Pampanito', 'Rangel', 'Sucre', 'Trujillo', 'Urdaneta', 'Valera'],
  'Yaracuy': ['Arístides Bastidas', 'Bolívar', 'Bruzual', 'Cocorote', 'Independencia', 'José Antonio Páez', 'La Trinidad', 'Manuel Monge', 'Nirgua', 'Peña', 'San Felipe', 'Sucre', 'Urachiche', 'Veroes'],
  'Zulia': ['Almirante Padilla', 'Baralt', 'Cabimas', 'Catatumbo', 'Colón', 'Francisco Javier Pulgar', 'Guajira', 'Jesús Enrique Lossada', 'Jesús María Semprún', 'La Cañada de Urdaneta', 'Lagunillas', 'Machiques de Perijá', 'Mara', 'Maracaibo', 'Miranda', 'Rosario de Perijá', 'San Francisco', 'Santa Rita', 'Simón Bolívar', 'Sucre', 'Valmore Rodríguez']
};

/* ----------------------------------------------------------------- estado */
const DB = { galeria: [], agenda: [], reglamentos: [], envivo: [], subapps: [], orden_combate: [], directorio: [] };
const VIEWS = ['galeria', 'inicio', 'subapp', 'agenda', 'reglamentos', 'envivo', 'orden_combate', 'chat', 'intranet', 'admin'];
const editando = { galeria: null, envivo: null, agenda: null, reglamentos: null, subapps: null, orden_combate: null };

/* La galería admite un máximo de 6 elementos (imágenes + videos) y se
   recuerda actualizarla cada 15 días. El mismo tope se aplica en el
   servidor (pb_hooks/main.pb.js) para que no se pueda saltar por API. */
const GALERIA_MAX = 6;
const GALERIA_DIAS_AVISO = 15;

let currentUser = null;
let isAdmin = false;
let currentView = null;
let subappActual = null;
let cargado = false;
let quitarImagenAgenda = false;
let quitarImagenOrden = false;
let adminSeccion = null;
let confirmarResolver = null;
let usuariosMepistasCache = null;

let rtMensajes = null;
let rtIntranet = null;
let rtNotif = null;
let instalarEvento = null;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fechaFmt = new Intl.DateTimeFormat('es-VE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

/* -------------------------------------------------------------- utilidades */
function authRecord() {
  return pb.authStore.record || pb.authStore.model || null;
}

function fmtFecha(iso) {
  if (!iso) return '';
  const soloFecha = String(iso).split(' ')[0];
  const p = soloFecha.split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
}

function mesCorto(iso) {
  const soloFecha = String(iso || '').split(' ')[0];
  const m = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  const i = parseInt(soloFecha.split('-')[1], 10);
  return m[i - 1] || '';
}

function ytEmbed(u) {
  if (!u) return null;
  const m = String(u).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#]|$)/);
  return m ? 'https://www.youtube.com/embed/' + m[1] : null;
}

function ytId(u) {
  const e = ytEmbed(u);
  return e ? e.split('/embed/')[1] : null;
}

function fmtCreado(iso) {
  const d = new Date(String(iso || '').replace(' ', 'T'));
  return isNaN(d.getTime()) ? '' : fechaFmt.format(d);
}

function hace12h() {
  return new Date(Date.now() - 12 * 60 * 60 * 1000);
}

/* Fecha/hora más tardía entre la actividad y sus sub-actividades.
   Se usa para determinar cuándo expira (12 horas después). */
function fechaDe(a) {
  if (!a || !a.fecha) return null;
  const fMain = String(a.fecha).split(' ')[0];
  const parse = (f, h) => {
    if (!f) return null;
    const hh = /^\d{2}:\d{2}$/.test(String(h || '')) ? String(h).slice(0, 5) : '00:00';
    const t = new Date(`${f}T${hh}:00`).getTime();
    return isNaN(t) ? null : t;
  };
  const tiempos = [];
  const tm = parse(fMain, a.hora);
  if (tm != null) tiempos.push(tm);
  normalizarCronograma(a.cronograma).forEach((x) => {
    const t = parse(x.fecha || fMain, x.hora);
    if (t != null) tiempos.push(t);
  });
  if (!tiempos.length) return null;
  return new Date(Math.max(...tiempos));
}

function vigentes(lista) {
  const limite = hace12h();
  return lista.filter((a) => {
    const d = fechaDe(a);
    return d && d >= limite;
  });
}

function mensajeError(e, fallback) {
  if (e && e.status === 0) return 'Sin conexión. Revisa tu red e inténtalo de nuevo.';
  if (e && e.status === 429) return 'Demasiados intentos. Espera un momento.';
  const m = (e && e.response && e.response.message) || '';
  if (m && !/^(failed|the )/i.test(m)) return m;
  return fallback;
}

function toast(msg, tipo) {
  const t = $('toast');
  if (!t) return;
  const error = tipo === 'err' || String(msg).includes('❌') || String(msg).startsWith('⚠');
  t.innerHTML =
    `<svg class="ico" aria-hidden="true"><use href="#i-${error ? 'warn' : 'check'}"/></svg><span>${esc(msg)}</span>`;
  t.classList.toggle('err', error);
  t.classList.add('show');
  clearTimeout(t._tid);
  t._tid = setTimeout(() => t.classList.remove('show'), 3200);
}

function setFallbacks(root) {
  if (!root) return;
  root.querySelectorAll('img').forEach((img) => {
    if (img.dataset.fb) return;
    img.dataset.fb = '1';
    img.addEventListener('error', () => {
      img.removeAttribute('srcset');
      img.src = PLACEHOLDER;
    }, { once: true });
  });
}

function imgDe(rec, file) {
  try { return pb.files.getUrl(rec, file); } catch { return ''; }
}

function avatarUsuario(rec, size = 96) {
  if (!rec || !rec.foto) return 'icon-192.png';
  try { return `${pb.files.getUrl(rec, rec.foto)}?thumb=${size}x${size}`; } catch { return 'icon-192.png'; }
}

/* Miniaturas reales. PocketBase genera estos anchos a partir del campo `archivo`
   (ver thumbs en la colección `galeria`), así el móvil no descarga el original. */
const ANCHOS_IMG = [480, 960, 1600];

function srcsetDe(it) {
  if (!it || !it.archivo || it.tipo === 'video') return '';
  try {
    const base = pb.files.getUrl(it, it.archivo);
    return ANCHOS_IMG.map((w) => `${base}?thumb=${w}x0 ${w}w`).join(', ');
  } catch { return ''; }
}

function thumbDe(it, w = 480) {
  if (!it) return '';
  if (!it.archivo) return safeUrl(it.url) || '';
  try { return `${pb.files.getUrl(it, it.archivo)}?thumb=${w}x0`; } catch { return ''; }
}

function imgHtml(it, opciones = {}) {
  const { clase = 'gal-media', sizes = '(max-width:640px) 100vw, (max-width:960px) 50vw, 380px', eager = false, prioridad = '', alt = '' } = opciones;
  const src = it.tipo === 'video' ? posterDe(it) : (safeUrl(it.url) || '');
  if (!src) return '';
  const ss = srcsetDe(it);
  const prio = prioridad ? ` fetchpriority="${prioridad}"` : '';
  return `<img class="${clase}" src="${esc(src)}"${ss ? ` srcset="${esc(ss)}" sizes="${esc(sizes)}"` : ''} alt="${esc(alt || it.titulo || '')}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${prio}>`;
}

/* Reduce fotos grandes antes de subirlas (máx. 2000 px de lado). Conserva PNG
   con transparencia; todo lo demás se convierte a JPEG calidad 0.85. */
async function optimizarImagen(file) {
  if (!file || !file.type || !file.type.startsWith('image/')) return file;
  if (file.size <= 900 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const maxLado = 2000;
    const escala = Math.min(1, maxLado / Math.max(bmp.width, bmp.height));
    const conAlfa = /png|webp|gif|avif/i.test(file.type);
    const w = Math.max(1, Math.round(bmp.width * escala));
    const h = Math.max(1, Math.round(bmp.height * escala));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (!conAlfa) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const tipo = conAlfa ? 'image/png' : 'image/jpeg';
    const blob = await new Promise((res) => canvas.toBlob(res, tipo, 0.85));
    if (!blob || blob.size >= file.size) return file;
    const nombre = file.name.replace(/\.[^.]+$/, conAlfa ? '.png' : '.jpg');
    return new File([blob], nombre, { type: tipo, lastModified: Date.now() });
  } catch {
    return file;
  }
}

/* ------------------------------------------------------------- modales */
function abrirModal(id) {
  const m = $(id);
  if (!m) return;
  m.classList.add('show');
  m.style.display = 'flex';
  m.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function cerrarModal(id) {
  const m = $(id);
  if (!m) return;
  m.classList.remove('show');
  m.style.display = '';
  m.setAttribute('aria-hidden', 'true');
  if (!document.querySelector('.modal-overlay.show')) document.body.classList.remove('modal-open');
}

function cerrarTodosLosModales() {
  document.querySelectorAll('.modal-overlay.show').forEach((m) => {
    m.classList.remove('show');
    m.style.display = '';
  });
  document.body.classList.remove('modal-open');
}

/* --------------------------------------------------------------- datos */
async function cargarDatos() {
  try {
    const [galeria, agenda, reglamentos, envivo, subapps, ordenes] = await Promise.all([
      pb.collection('galeria').getFullList({ sort: '-fecha,-created' }),
      pb.collection('agenda').getFullList({ sort: 'fecha,hora' }),
      pb.collection('reglamentos').getFullList({ sort: 'titulo' }),
      pb.collection('envivo').getFullList({ sort: '-created' }),
      pb.collection('subapps').getFullList({ sort: 'nombre' }),
      pb.collection('orden_combate').getFullList({ sort: '-created' })
    ]);

    DB.galeria = galeria.map((r) => ({
      ...r,
      url: r.archivo ? imgDe(r, r.archivo) : (safeUrl(r.url) || '')
    }));

    DB.agenda = agenda.map((r) => ({ ...r }));

    DB.reglamentos = reglamentos.map((r) => ({
      ...r,
      url: r.archivo ? imgDe(r, r.archivo) : (r.enlace || '')
    }));

    DB.envivo = envivo.map((r) => ({ ...r }));
    DB.subapps = subapps.map((r) => ({ ...r }));
    DB.orden_combate = ordenes.map((r) => ({ ...r }));

    try {
      DB.directorio = await pb.collection('directorio').getFullList({ sort: 'nombre' });
    } catch (_) {
      DB.directorio = [];
    }

    cargado = true;
  } catch (e) {
    console.error('Error cargando datos:', e);
    cargado = false;
    toast(mensajeError(e, 'No se pudo cargar el contenido. Revisa tu conexión.'), 'err');
  }
}

/* ------------------------------------------------------------- sesión */
function aplicarSesion(rec) {
  if (!rec) return limpiarSesionUI();

  currentUser = rec;
  isAdmin = String(rec.role || '').trim().toLowerCase() === 'admin';

  $('btnLogin').style.display = 'none';
  $('btnProfile').style.display = 'flex';
  $('btnLogout').style.display = 'flex';
  $('adminNavWrap').style.display = isAdmin ? 'block' : 'none';
  $('navItemIntranet').style.display = isAdmin ? 'flex' : 'none';

  $('topbarAvatar').src = avatarUsuario(rec, 96);
  $('topbarName').textContent = rec.nombre_completo ? String(rec.nombre_completo).split(' ')[0] : 'Perfil';
  $('topbarCargo').textContent = rec.cargo || 'Usuario';

  actualizarZonaChat();
  if (isAdmin) renderAdminListas();
  renderAvisoGaleria();
  recordarGaleria();
  suscribirRealtime();
}

function limpiarSesionUI() {
  currentUser = null;
  isAdmin = false;
  chatModo.tipo = 'publico';
  chatModo.con = null;
  chatModo.nombre = '';

  $('btnLogin').style.display = 'inline-flex';
  $('btnProfile').style.display = 'none';
  $('btnLogout').style.display = 'none';
  $('adminNavWrap').style.display = 'none';
  $('navItemIntranet').style.display = 'none';
  $('topbarAvatar').src = 'icon-192.png';

  desuscribirIntranet();
  desuscribirRealtime();

  ['chatBox', 'adminChatBox', 'intranetChatBox'].forEach((id) => {
    const el = $(id);
    if (el) el.innerHTML = '';
  });
  $('chatForm').style.display = 'none';
  $('chatLoginPrompt').style.display = 'block';
  $('adminChatInput').value = '';
  $('intranetChatInput').value = '';

  if (currentView === 'admin' || currentView === 'intranet') go('galeria', { push: false });
  renderAvisoGaleria();
  actualizarZonaChat();
}

async function refrescarSesion() {
  try {
    const r = await pb.collection('users').authRefresh();
    const rec = (r && (r.record || r.model)) || authRecord();
    if (rec) aplicarSesion(rec);
  } catch (e) {
    if (e && (e.status === 401 || e.status === 403)) {
      pb.authStore.clear();
      limpiarSesionUI();
    }
  }
}

function actualizarZonaChat() {
  if (currentView !== 'chat') return;
  const logueado = !!currentUser;
  $('chatLoginPrompt').style.display = logueado ? 'none' : 'block';
  $('chatForm').style.display = logueado ? 'flex' : 'none';

  const barra = $('chatDestinoBar');
  if (barra) barra.style.display = logueado ? 'flex' : 'none';

  if (logueado) {
    pintarDestinosChat();
    renderChat();
  } else {
    $('chatBox').innerHTML = '';
  }
}

/* --------------------------------------------------------------- router */
function vistaDeHash() {
  const v = (location.hash || '').replace('#', '').trim();
  return VIEWS.includes(v) ? v : 'galeria';
}

function go(view, opts = {}) {
  if (!VIEWS.includes(view)) view = 'galeria';

  if (view === 'admin' && !isAdmin) {
    toast('No tienes permisos de administrador', 'err');
    view = 'inicio';
  }

  if (currentView === 'subapp' && view !== 'subapp') {
    const f = $('subappFrame');
    if (f) f.src = 'about:blank';
  }
  if (view === 'subapp' && subappActual && subappActual.url) {
    const f = $('subappFrame');
    if (f && (f.src === 'about:blank' || !f.src)) f.src = subappActual.url;
  }

  currentView = view;

  if (view === 'chat' || view === 'admin') suscribirMensajes();
  else desuscribirMensajes();

  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + view));
  document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n.dataset.view === view));

  const conVolver = view !== 'galeria' && view !== 'inicio';
  $('backBtnWrap').classList.toggle('show', conVolver);
  document.body.classList.toggle('subapp-mode', view === 'subapp');

  cerrarMenu();
  window.scrollTo({ top: 0, behavior: 'auto' });

  if (view === 'chat') actualizarZonaChat();
  if (view === 'intranet') checkIntranetAuth();
  if (view === 'admin') {
    volverAdmin();
    renderAdminListas();
    renderAdminChat();
  }
  actualizarGaleriaPersistente(view);

  if (opts.push !== false && location.hash !== '#' + view) {
    history.pushState({ view }, '', '#' + view);
  }
}

function goBack() {
  if ($('ordenLb') && $('ordenLb').classList.contains('show')) { cerrarOrdenLb(); return; }
  if ($('editorOrden') && $('editorOrden').classList.contains('show')) { cerrarEditorOrden(); return; }
  if (document.querySelector('.sheet-overlay.show')) { cerrarSheets(); return; }
  if (currentView === 'admin' && adminSeccion) { volverAdmin(); return; }
  if (history.length > 1) history.back();
  else go('galeria');
}

function actualizarGaleriaPersistente(view) {
  const pg = $('persistentGallery');
  if (!pg) return;
  pg.style.display = view === 'galeria' || view === 'subapp' ? 'none' : 'block';
}

/* ---------------------------------------------------------------- menú */
const sidebar = $('sidebar');
const overlay = $('overlay');

function abrirMenu() { sidebar.classList.add('open'); overlay.classList.add('show'); }
function cerrarMenu() { sidebar.classList.remove('open'); overlay.classList.remove('show'); }

function aplicarSidebarColapsada() {
  const colapsada = localStorage.getItem('mep_sidebar_collapsed') === '1';
  document.body.classList.toggle('sidebar-collapsed', colapsada);
  const btn = $('collapseToggle');
  if (btn) btn.setAttribute('aria-pressed', colapsada ? 'true' : 'false');
}

/* --------------------------------------------------------------- render */
function renderNavSubapps() {
  const cont = $('navSubapps');
  if (!cont) return;
  // Las sub-apps destacadas viven en el botón flotante de la galería, no en el menú.
  const visibles = DB.subapps.filter((s) => !s.destacado);
  cont.innerHTML = visibles.length
    ? visibles.map((s) => `
        <div class="nav-item" data-subapp="${esc(s.id)}" role="button" tabindex="0">
          <span style="font-size:16px;line-height:1;width:18px;text-align:center;flex:none" aria-hidden="true">${esc(s.icono || '🔗')}</span>
          <span class="label">${esc(s.nombre || 'Sub-app')}</span>
        </div>`).join('')
    : '<div class="nav-item" style="opacity:.5;font-size:13px"><span class="label">Sin sub-apps</span></div>';
}

function renderEventoFab() {
  const fab = $('eventoFab');
  if (!fab) return;
  const ev = DB.subapps.find((s) => s.destacado && s.activo !== false);
  const url = ev ? safeUrl(ev.url) : null;
  if (!ev || !url) {
    fab.hidden = true;
    fab.removeAttribute('href');
    return;
  }
  fab.href = url;
  fab.title = `Abrir ${ev.nombre || 'evento'} en una pestaña nueva`;
  $('eventoFabIco').textContent = ev.icono || '🔗';
  $('eventoFabNombre').textContent = ev.nombre || 'Abrir evento';
  fab.hidden = false;
}

function normalizarCronograma(valor) {
  const limpia = (lista) => (Array.isArray(lista) ? lista : [])
    .filter((x) => x && (x.titulo || x.fecha || x.hora || x.lugar || x.descripcion))
    .map((x) => ({
      titulo: String(x.titulo || '').slice(0, 120),
      fecha: String(x.fecha || '').slice(0, 10),
      hora: String(x.hora || '').slice(0, 5),
      lugar: String(x.lugar || '').slice(0, 160),
      descripcion: String(x.descripcion || '').slice(0, 300)
    }))
    .sort((a, b) => (`${a.fecha || ''} ${a.hora || '99:99'}`).localeCompare(`${b.fecha || ''} ${b.hora || '99:99'}`));
  if (Array.isArray(valor)) return limpia(valor);
  if (typeof valor === 'string' && valor.trim()) {
    try { return limpia(JSON.parse(valor)); } catch { return []; }
  }
  return [];
}

function imgAgenda(a, size = 480) {
  if (!a || !a.imagen) return '';
  try { return `${pb.files.getUrl(a, a.imagen)}?thumb=${size}x0`; } catch { return ''; }
}

function imgOrden(o, size = 960) {
  if (!o || !o.imagen) return '';
  try { return `${pb.files.getUrl(o, o.imagen)}?thumb=${size}x0`; } catch { return ''; }
}

function itemAgenda(a, conFecha) {
  const linkVideo = a.enlace ? safeUrl(a.enlace) : null;
  const botonVideo = linkVideo ? `
    <div style="margin-top: 6px;">
      <a href="${esc(linkVideo)}" target="_blank" rel="noopener noreferrer" class="btn sm primary" style="display: inline-flex; align-items: center; gap: 8px; text-decoration: none;">
        <svg class="ico" aria-hidden="true"><use href="#i-video"/></svg> Unirse a Videoconferencia
      </a>
    </div>
  ` : '';

  const cronograma = normalizarCronograma(a.cronograma);
  const horarioHtml = cronograma.length
    ? `<ul class="ag-horario">${cronograma.map((x) => `
        <li><span class="ag-hora">${esc(x.hora || '—')}</span><span>${esc(x.titulo || '')}</span></li>`).join('')}
      </ul>`
    : '';
  const subDetalle = cronograma.length
    ? `<div class="ag-sub-list">${cronograma.map((x) => `
        <div class="ag-sub">
          <div class="ag-sub-head">
            <b>${esc(x.titulo || 'Sin título')}</b>
            ${x.fecha ? `<span>${esc(fmtFecha(x.fecha))}</span>` : ''}
            ${x.hora ? `<span>${esc(x.hora)}</span>` : ''}
          </div>
          ${x.lugar ? `<div class="ag-sub-lugar"><svg class="ico" aria-hidden="true"><use href="#i-pin"/></svg>${esc(x.lugar)}</div>` : ''}
          ${x.descripcion ? `<p>${esc(x.descripcion)}</p>` : ''}
        </div>`).join('')}</div>`
    : '';
  const imagen = imgAgenda(a, 480);
  const imagenGrande = imgAgenda(a, 960);
  const hayDetalle = !!(imagenGrande || subDetalle || botonVideo || a.descripcion);

  return `
    <div class="ag-item${imagen ? ' has-img' : ''}" data-agenda-id="${esc(a.id)}" role="button" tabindex="0" aria-expanded="false">
      <div class="ag-date">
        <b>${esc(String(a.fecha || '').split(' ')[0].split('-')[2] || '--')}</b>
        <small>${mesCorto(a.fecha)}</small>
      </div>
      <div class="ag-body">
        <h3>${esc(a.titulo || 'Sin título')}</h3>
        <div class="ag-meta">
          ${conFecha && a.fecha ? `<span><svg class="ico" aria-hidden="true"><use href="#i-calendar"/></svg>${esc(fmtFecha(a.fecha))}</span>` : ''}
          ${!cronograma.length && a.hora ? `<span><svg class="ico" aria-hidden="true"><use href="#i-clock"/></svg>${esc(a.hora)}</span>` : ''}
          ${a.lugar ? `<span><svg class="ico" aria-hidden="true"><use href="#i-pin"/></svg>${esc(a.lugar)}</span>` : ''}
          ${!conFecha ? `<span><svg class="ico" aria-hidden="true"><use href="#i-shield"/></svg>${esc(a.nivel || 'Nacional')}</span>` : ''}
        </div>
        ${horarioHtml}
        ${hayDetalle ? `<span class="ag-toggle"><svg class="ico" aria-hidden="true"><use href="#i-caret"/></svg> Ver detalle</span>` : ''}
      </div>
      ${imagen ? `<img class="ag-thumb" src="${esc(imagen)}" alt="${esc(a.titulo || 'Imagen de la actividad')}" loading="lazy" width="112" height="112">` : ''}
      <div class="ag-detail">
        ${imagenGrande ? `<img class="ag-detail-img" src="${esc(imagenGrande)}" alt="${esc(a.titulo || '')}" loading="lazy">` : ''}
        ${a.descripcion ? `<p class="ag-detail-desc">${esc(a.descripcion)}</p>` : ''}
        ${subDetalle}
        ${botonVideo}
      </div>
    </div>`;
}

function renderInicio() {
  $('statAgenda').textContent = DB.agenda.length;
  $('statGaleria').textContent = DB.galeria.length;
  $('statSubapps').textContent = DB.subapps.length;
  $('statRegs').textContent = DB.reglamentos.length;

  const prox = vigentes(DB.agenda).slice(0, 3);
  $('inicioAgenda').innerHTML = prox.length
    ? prox.map((a) => itemAgenda(a, false)).join('')
    : '<p class="muted">No hay actividades próximas.</p>';
}

function renderAgenda() {
  const validas = vigentes(DB.agenda);
  const grupos = {
    Nacional: validas.filter((a) => a.nivel === 'Nacional' || !a.nivel),
    Regional: validas.filter((a) => a.nivel === 'Regional'),
    Municipal: validas.filter((a) => a.nivel === 'Municipal')
  };
  const vacio = '<div class="empty"><span class="em"><svg class="ico ico-2xl" aria-hidden="true"><use href="#i-calendar"/></svg></span><h3>Sin actividades</h3><p>No hay actividades en este nivel.</p></div>';

  Object.entries(grupos).forEach(([nivel, lista]) => {
    const cont = $('agendaList' + nivel)?.querySelector('.agenda-container');
    if (cont) cont.innerHTML = lista.length ? lista.map((a) => itemAgenda(a, true)).join('') : vacio;
  });
}

/* ----------------------------------------------------- orden de combate */
function normalizarMomentos(valor) {
  const limpia = (lista) => (Array.isArray(lista) ? lista : [])
    .filter((x) => x && (x.titulo || x.descripcion || x.horario))
    .map((x) => {
      if (x.descripcion !== undefined) {
        return { titulo: String(x.titulo || '').slice(0, 200), descripcion: String(x.descripcion || '') };
      }
      const act = Array.isArray(x.actividades) ? x.actividades : String(x.actividades || '').split('\n');
      return { titulo: String(x.titulo || '').slice(0, 200), descripcion: act.map((l) => l.trim()).filter(Boolean).join('\n') };
    });
  if (Array.isArray(valor)) return limpia(valor);
  if (typeof valor === 'string' && valor.trim()) {
    try { return limpia(JSON.parse(valor)); } catch { return []; }
  }
  return [];
}

function normalizarParticipantes(valor) {
  if (Array.isArray(valor)) return valor.map((x) => String(x || '').trim()).filter(Boolean);
  return String(valor || '').split('\n').map((l) => l.trim()).filter(Boolean);
}

function itemOrden(o) {
  const raw = o.imagen ? (() => { try { return pb.files.getUrl(o, o.imagen); } catch { return ''; } })() : '';
  const thumb = imgOrden(o, 960);
  return `
    <article class="orden-card">
      ${thumb ? `
        <div class="orden-imgwrap" data-zoom="${esc(raw)}">
          <img class="orden-img" src="${esc(thumb)}" alt="${esc(o.titulo || 'Orden de combate')}" loading="eager">
          <div class="orden-zoom"><span><svg class="ico" aria-hidden="true"><use href="#i-eye"/></svg>Ampliar</span></div>
          <div class="orden-img-actions">
            <a class="btn sm primary" href="${esc(raw)}" download="orden-${esc(o.numero || 'combate')}.png"><svg class="ico" aria-hidden="true"><use href="#i-download"/></svg>Descargar</a>
          </div>
        </div>` : ''}
      <div class="orden-head">
        ${o.numero ? `<span class="orden-nro">NRO. ${esc(o.numero)}</span>` : ''}
        <h3>${esc(o.titulo || 'Orden de combate')}</h3>
      </div>
      ${o.fecha ? `<div class="orden-fecha"><svg class="ico" aria-hidden="true"><use href="#i-calendar"/></svg>${esc(o.fecha)}</div>` : ''}
      ${!thumb && o.descripcion ? `<p class="orden-desc">${esc(o.descripcion)}</p>` : ''}
    </article>`;
}

function renderOrden() {
  const actual = $('ordenActual');
  if (actual) {
    const ultima = DB.orden_combate[0];
    actual.innerHTML = ultima
      ? itemOrden(ultima)
      : '<div class="empty"><span class="em"><svg class="ico ico-2xl" aria-hidden="true"><use href="#i-broadcast"/></svg></span><h3>Sin órdenes</h3><p>Aún no hay órdenes de combate publicadas.</p></div>';
  }
  const historial = $('ordenHistorial');
  if (historial) {
    const previas = DB.orden_combate.slice(1);
    historial.innerHTML = previas.length
      ? previas.map((o) => `
          <div class="orden-mini" data-orden-id="${esc(o.id)}" role="button" tabindex="0">
            ${o.numero ? `<span class="orden-nro">${esc(o.numero)}</span>` : ''}
            <span>${esc(o.titulo || 'Orden de combate')}</span>
            ${o.fecha ? `<small>${esc(o.fecha)}</small>` : ''}
          </div>`).join('')
      : '<p class="muted">Sin órdenes anteriores.</p>';
  }
}

/* ------------------------- plantilla editable "Orden de combate" (editor) */
function plantillaOrdenHTML(d) {
  const momentos = (d.momentos || []).filter((m) => m.titulo || m.descripcion);
  const destinatarios = (d.destinatarios || []).filter(Boolean);
  const puntos = (d.puntos || []).filter(Boolean);
  const parrafos = (d.parrafos || []).filter(Boolean);
  const nro = d.numero ? `NRO. ${d.numero}` : 'NRO.';

  return `
    <div class="po-header">
      <div class="po-brand">
        <span class="po-siglas">MEP</span>
        <span class="po-brand-txt">
          <span class="po-sub">Partido Socialista de Venezuela</span>
          <span class="po-titulo">Movimiento Electoral del Pueblo</span>
        </span>
      </div>
    </div>
    <div class="po-cuerpo">
      <div class="po-izq">
        <span class="po-pill">ORDEN DE COMBATE</span>
        <div class="po-nro">${esc(nro)}</div>
        ${parrafos.length ? `<div class="po-parrafos">${parrafos.map((p) => `<p>${esc(p)}</p>`).join('')}</div>` : ''}
        ${momentos.map((m) => `
          <div class="po-momento">
            ${m.titulo ? `<div class="po-momento-t">${esc(m.titulo)}</div>` : ''}
            ${m.descripcion ? `<div class="po-momento-d">${esc(m.descripcion)}</div>` : ''}
          </div>`).join('')}
      </div>
      <div class="po-divider"></div>
      <div class="po-der">
        <span class="po-pill">Dirigido a:</span>
        ${destinatarios.length ? `<ul class="po-dest">${destinatarios.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <span class="po-pill">Motivo:</span>
        ${d.fecha ? `<div class="po-fecha">${esc(d.fecha)}</div>` : ''}
        ${puntos.length ? `<ul class="po-puntos">${puntos.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      </div>
    </div>
    <div class="po-cita">
      <h4>La Palabra de Prieto</h4>
      ${d.cita ? `<p class="po-frase">${esc(d.cita)}</p>` : ''}
      ${d.cita_autor ? `<div class="po-autor">${esc(d.cita_autor)}</div>` : ''}
    </div>`;
}

function leerPlantillaOrden() {
  const parrafos = ($('eo_parrafos') ? $('eo_parrafos').value : '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const momentos = [...document.querySelectorAll('#eo_momentos .eo-row')].map((row) => ({
    titulo: (row.querySelector('.eo-m-titulo')?.value || '').trim(),
    descripcion: (row.querySelector('.eo-m-desc')?.value || '').trim()
  })).filter((m) => m.titulo || m.descripcion);
  const destinatarios = [...document.querySelectorAll('#eo_destinatarios .eo-row input')].map((i) => i.value.trim()).filter(Boolean);
  const puntos = [...document.querySelectorAll('#eo_puntos .eo-row input')].map((i) => i.value.trim()).filter(Boolean);
  return {
    numero: $('eo_numero') ? $('eo_numero').value.trim() : '',
    titulo: $('eo_titulo') ? $('eo_titulo').value.trim() : '',
    parrafos,
    momentos,
    destinatarios,
    fecha: $('eo_fecha') ? $('eo_fecha').value.trim() : '',
    puntos,
    cita: $('eo_cita') ? $('eo_cita').value.trim() : '',
    cita_autor: $('eo_cita_autor') ? $('eo_cita_autor').value.trim() : ''
  };
}

function renderPreviewOrden() {
  const node = $('plantillaOrden');
  if (!node) return;
  node.innerHTML = plantillaOrdenHTML(leerPlantillaOrden());
  requestAnimationFrame(escalarPreviewOrden);
}

function escalarPreviewOrden() {
  const scaleEl = $('eo_scale');
  const fit = $('eo_fit');
  const node = $('plantillaOrden');
  if (!scaleEl || !fit || !node) return;
  const preview = scaleEl.closest('.editor-preview');
  const avail = preview ? preview.clientWidth - 48 : 1080;
  const scale = Math.min(1, Math.max(0.2, avail / 1080));
  const h = node.offsetHeight || 1400;
  scaleEl.style.transform = `scale(${scale})`;
  fit.style.width = (1080 * scale) + 'px';
  fit.style.height = (h * scale) + 'px';
}

function renumerarEoFilas() {
  [['eo_momentos', 'Momento'], ['eo_destinatarios', 'Destinatario'], ['eo_puntos', 'Punto']].forEach(([id, label]) => {
    const cont = $(id);
    if (!cont) return;
    [...cont.querySelectorAll('.eo-row')].forEach((r, i) => {
      const n = r.querySelector('.eo-num');
      if (n) n.textContent = `${label} ${i + 1}`;
    });
  });
}

function agregarFilaEoMomento(datos = {}) {
  const cont = $('eo_momentos');
  if (!cont) return;
  const row = document.createElement('div');
  row.className = 'eo-row';
  row.innerHTML = `
    <div class="eo-row-head">
      <span class="eo-num">Momento</span>
      <button type="button" class="eo-del" aria-label="Quitar"><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>
    </div>
    <input type="text" class="eo-m-titulo" maxlength="200" placeholder="Título (ej. MOMENTO 1: De 9:00am a 12:00m:)" value="${esc(datos.titulo || '')}">
    <textarea class="eo-m-desc" rows="3" placeholder="Descripción (usa ✓ para las viñetas)">${esc(datos.descripcion || '')}</textarea>`;
  cont.appendChild(row);
  renumerarEoFilas();
}

function agregarFilaEoDest(valor = '') {
  const cont = $('eo_destinatarios');
  if (!cont) return;
  const row = document.createElement('div');
  row.className = 'eo-row';
  row.innerHTML = `
    <div class="eo-row-head">
      <span class="eo-num">Destinatario</span>
      <button type="button" class="eo-del" aria-label="Quitar"><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>
    </div>
    <input type="text" placeholder="Ej. Comandos Municipales, CPM." value="${esc(valor)}">`;
  cont.appendChild(row);
  renumerarEoFilas();
}

function agregarFilaEoPunto(valor = '') {
  const cont = $('eo_puntos');
  if (!cont) return;
  const row = document.createElement('div');
  row.className = 'eo-row';
  row.innerHTML = `
    <div class="eo-row-head">
      <span class="eo-num">Punto</span>
      <button type="button" class="eo-del" aria-label="Quitar"><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>
    </div>
    <input type="text" placeholder="Punto del motivo…" value="${esc(valor)}">`;
  cont.appendChild(row);
  renumerarEoFilas();
}

function abrirEditorOrden(id) {
  const ov = $('editorOrden');
  if (!ov) return;
  $('eo_numero').value = '';
  $('eo_titulo').value = '';
  $('eo_parrafos').value = '';
  $('eo_fecha').value = '';
  $('eo_cita').value = '';
  $('eo_cita_autor').value = '';
  $('eo_momentos').innerHTML = '';
  $('eo_destinatarios').innerHTML = '';
  $('eo_puntos').innerHTML = '';

  editando.orden_combate = id || null;
  if (id) {
    const it = (DB.orden_combate || []).find((x) => x.id === id);
    if (it) {
      $('eo_numero').value = it.numero || '';
      $('eo_titulo').value = it.titulo || '';
      $('eo_parrafos').value = it.descripcion || '';
      $('eo_fecha').value = it.fecha || '';
      $('eo_cita').value = it.cita || '';
      $('eo_cita_autor').value = it.cita_autor || '';
      normalizarMomentos(it.momentos).forEach((m) => agregarFilaEoMomento(m));
      normalizarParticipantes(it.participantes).forEach((x) => agregarFilaEoDest(x));
      normalizarParticipantes(it.instrucciones).forEach((x) => agregarFilaEoPunto(x));
    }
  }
  if (!$('eo_momentos').children.length) agregarFilaEoMomento();

  ov.classList.add('show');
  ov.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sheet-open');
  renderPreviewOrden();
}

function cerrarEditorOrden() {
  const ov = $('editorOrden');
  if (!ov) return;
  ov.classList.remove('show');
  ov.setAttribute('aria-hidden', 'true');
  if (!document.querySelector('.sheet-overlay.show')) document.body.classList.remove('sheet-open');
}

function cargarEjemploOrden() {
  $('eo_numero').value = '01';
  $('eo_titulo').value = 'Jornada de Chequeo de Maquinaria';
  $('eo_parrafos').value = 'Las estructuras de Dirección de los partidos del GPPSB realizarán una JORNADA DE CHEQUEO DE MAQUINARIA DEL 1X10 Y 1X10X7 conjuntamente con el Comando de Campaña Nacional Venezuela Nuestra, con el Objetivo de consolidar y optimizar el funcionamiento de la maquinaria electoral.\n\nA partir de la 1:00pm, las estructuras concernidas se deberán conectar vía Videoconferencia por ZOOM, para establecer un encuentro con el Presidente Nicolás Maduro. El MEP debe participar con entusiasmo en todos los estados a esta actividad, en 3 tiempos:';
  $('eo_momentos').innerHTML = '';
  [
    { titulo: 'MOMENTO 1: De 9:00am a 12:00m:', descripcion: 'Jornada de agitación y propaganda mepista. ✓ Instalación del Punto Morado (mesas, sonido) ✓ Volanteo (brújulas electorales), Pinta de carros, de murales, entre otros de acuerdo a las capacidades logísticas de los estados.' },
    { titulo: 'MOMENTO 2: De 12:00m a 1:00pm:', descripcion: 'Encuentro de Estructuras mepistas. Activación de las Estructuras en el punto Morado (CPR, CPM, UCE, Jefes de Comunidad y Testigos electorales mepistas).' },
    { titulo: 'MOMENTO 3: De 1:00pm a 4:00pm:', descripcion: '✓ Chequeo de la Maquinaria mepista. ✓ Chequeo y encuentro de Jefes 1x10. ✓ Lectura del Decálogo del 1x10 electoral. ✓ Distribución de Cartas a los Jefes de 1x10 mepistas enviadas por nuestro candidato. ✓ Formación del Sistema de Reporte mepista.' }
  ].forEach((m) => agregarFilaEoMomento(m));

  $('eo_destinatarios').innerHTML = '';
  ['Comandos Municipales, CPM.', 'Comandos Políticos Regionales, CPR.', 'Comandos de Campaña Nicolás Maduro García.', 'Testigos de Mesas mepistas.', 'Jefes de 1x10 mepistas.', 'Jefes de Comunidad vinculados al MEP.', 'Miembros de las Unidades de Combate Electoral, UCE y maquinaria 1x10x7 mepista.'].forEach((x) => agregarFilaEoDest(x));

  $('eo_fecha').value = 'DOMINGO 14 DE JULIO:';
  $('eo_puntos').innerHTML = '';
  ['JORNADA DE CHEQUEO DE MAQUINARIA DEL 1X10 Y 1X10X7 con el Comando de Campaña Nacional Venezuela Nuestra.', 'VIDEOCONFERENCIA CON NUESTRO CANDIDATO NICOLÁS MADURO MOROS.'].forEach((x) => agregarFilaEoPunto(x));

  $('eo_cita').value = '“El porvenir puede ser brillante, pero el porvenir no se inventa, se prepara y se planifica en el presente”.';
  $('eo_cita_autor').value = 'Luís Beltrán Prieto Figueroa.';

  renderPreviewOrden();
  toast('Ejemplo cargado');
}

function dataUrlABlob(dataUrl) {
  const [head, b64] = dataUrl.split(',');
  const mime = (head.match(/data:(.*?);/) || [])[1] || 'image/png';
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

async function generarImagenOrden() {
  const node = $('plantillaOrden');
  if (!node) throw new Error('Sin plantilla');
  if (typeof htmlToImage === 'undefined') throw new Error('Librería html-to-image no disponible');
  const dataUrl = await htmlToImage.toPng(node, { pixelRatio: 2, cacheBust: true, backgroundColor: '#ffffff', skipFonts: true });
  const blob = dataUrlABlob(dataUrl);
  return new File([blob], 'orden-' + ($('eo_numero').value.trim() || 'combate') + '.png', { type: 'image/png' });
}

async function guardarPublicarOrden() {
  const d = leerPlantillaOrden();
  if (!d.numero && !d.titulo) { toast('Indica al menos el número o el título', 'err'); return; }

  const btn = $('eo_publicar');
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<svg class="ico" style="animation:spin 1s linear infinite"><use href="#i-reload"/></svg>Generando…';

  let archivo;
  try {
    archivo = await generarImagenOrden();
  } catch (e) {
    console.error(e);
    toast('No se pudo generar la imagen: ' + (e.message || e), 'err');
    btn.disabled = false;
    btn.innerHTML = original;
    return;
  }

  const fd = new FormData();
  fd.append('numero', d.numero);
  fd.append('titulo', d.titulo || ('Orden ' + (d.numero || 'sin número')));
  fd.append('descripcion', d.parrafos.join('\n\n'));
  fd.append('instrucciones', d.puntos.join('\n'));
  fd.append('fecha', d.fecha);
  fd.append('enlace', '');
  fd.append('momentos', JSON.stringify(d.momentos));
  fd.append('participantes', d.destinatarios.join('\n'));
  fd.append('cita', d.cita);
  fd.append('cita_autor', d.cita_autor);
  fd.append('imagen', archivo);

  try {
    if (editando.orden_combate) await pb.collection('orden_combate').update(editando.orden_combate, fd);
    else await pb.collection('orden_combate').create(fd);
    await cargarDatos();
    renderTodo();
    cerrarEditorOrden();
    toast('Orden publicada');
  } catch (e) {
    toast(mensajeError(e, 'No se pudo guardar'), 'err');
  } finally {
    btn.disabled = false;
    btn.innerHTML = original;
  }
}

async function descargarImagenOrden() {
  try {
    const file = await generarImagenOrden();
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (e) {
    toast('No se pudo generar la imagen', 'err');
  }
}

function abrirOrdenLb(src) {
  const lb = $('ordenLb');
  const img = $('ordenLbImg');
  if (!lb || !img || !src) return;
  img.src = src;
  const dl = $('ordenLbDescargar');
  if (dl) { dl.href = src; dl.setAttribute('download', 'orden-de-combate.png'); }
  lb.classList.add('show');
  lb.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sheet-open');
}
function cerrarOrdenLb() {
  const lb = $('ordenLb');
  if (!lb) return;
  lb.classList.remove('show');
  lb.setAttribute('aria-hidden', 'true');
  const img = $('ordenLbImg');
  if (img) img.removeAttribute('src');
  document.body.classList.remove('sheet-open');
}

/* ------------------------------------------------- usuarios mepistas (mapa) */
function nombreApellido(nombreCompleto) {
  const partes = String(nombreCompleto || '').trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return { nombre: '—', apellido: '' };
  return { nombre: partes[0], apellido: partes.slice(1).join(' ') };
}

function agruparUsuarios(usuarios) {
  const porEstado = {};
  usuarios.forEach((u) => {
    const estado = String(u.estado || '').trim() || 'Sin estado';
    const municipio = String(u.municipio || '').trim() || 'Sin municipio';
    if (!porEstado[estado]) porEstado[estado] = {};
    if (!porEstado[estado][municipio]) porEstado[estado][municipio] = [];
    porEstado[estado][municipio].push(u);
  });
  return porEstado;
}

function totalEstado(grupo, estado) {
  return Object.values(grupo[estado] || {}).reduce((s, arr) => s + arr.length, 0);
}

async function cargarUsuariosMepistas() {
  const cont = $('umEstados');
  if (cont) cont.innerHTML = '<p class="muted">Cargando combatientes…</p>';
  const det = $('umDetalle');
  if (det) det.innerHTML = '';
  try {
    const usuarios = await pb.collection('users').getFullList({ sort: 'estado,municipio' });
    usuariosMepistasCache = usuarios;
  } catch (e) {
    usuariosMepistasCache = [];
    const c = $('umEstados');
    if (c) c.innerHTML = '<p class="muted">No se pudieron cargar los usuarios.</p>';
    return;
  }
  renderEstadosUsuarios();
}

function renderEstadosUsuarios() {
  const cont = $('umEstados');
  if (!cont) return;
  const grupo = agruparUsuarios(usuariosMepistasCache || []);
  const estados = Object.keys(VENEZUELA_DATA);
  const estadosExtra = Object.keys(grupo).filter((e) => !estados.includes(e));
  const lista = [...estados, ...estadosExtra];
  const totalUsuarios = (usuariosMepistasCache || []).length;

  cont.innerHTML = `
    <div class="um-total">Total de combatientes registrados: <b>${totalUsuarios}</b></div>
    <div class="um-grid">
      ${lista.map((estado) => {
        const n = totalEstado(grupo, estado);
        return `<button type="button" class="um-estado" data-um-estado="${esc(estado)}">
          <span class="um-estado-nombre">${esc(estado)}</span>
          <span class="um-badge">${n}</span>
        </button>`;
      }).join('')}
    </div>`;
}

function mostrarMunicipiosEstado(estado) {
  const det = $('umDetalle');
  if (!det) return;
  const grupo = agruparUsuarios(usuariosMepistasCache || []);
  const municipios = VENEZUELA_DATA[estado] || [];
  const extra = Object.keys(grupo[estado] || {}).filter((m) => !municipios.includes(m));
  const lista = [...municipios, ...extra];

  det.innerHTML = `
    <div class="um-drill">
      <button type="button" class="btn sm ghost um-back" data-um-back><svg class="ico"><use href="#i-caret-left"/></svg>Volver a estados</button>
      <h3>${esc(estado)} <span class="um-badge">${totalEstado(grupo, estado)}</span></h3>
      <div class="um-grid">
        ${lista.length ? lista.map((m) => {
          const n = (grupo[estado] && grupo[estado][m]) ? grupo[estado][m].length : 0;
          return `<button type="button" class="um-muni" data-um-estado="${esc(estado)}" data-um-municipio="${esc(m)}">
            <span class="um-estado-nombre">${esc(m)}</span>
            <span class="um-badge">${n}</span>
          </button>`;
        }).join('') : '<p class="muted">Sin municipios.</p>'}
      </div>
    </div>`;
  det.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function mostrarUsuariosMunicipio(estado, municipio) {
  const det = $('umDetalle');
  if (!det) return;
  const grupo = agruparUsuarios(usuariosMepistasCache || []);
  const usuarios = (grupo[estado] && grupo[estado][municipio]) || [];
  det.innerHTML = `
    <div class="um-drill">
      <button type="button" class="btn sm ghost um-back-muni" data-um-back-muni data-um-estado="${esc(estado)}"><svg class="ico"><use href="#i-caret-left"/></svg>Volver a municipios</button>
      <h3>${esc(municipio)} <span class="um-badge">${usuarios.length}</span></h3>
      ${usuarios.length ? `<div class="um-users">${usuarios.map((u) => {
        const na = nombreApellido(u.nombre_completo);
        return `<div class="um-user">
          <img class="um-avatar" src="${esc(avatarUsuario(u, 96))}" alt="" loading="lazy">
          <div class="um-user-txt">
            <b>${esc(na.nombre)} ${esc(na.apellido)}</b>
            <small>${u.telefono ? `<svg class="ico ico-sm"><use href="#i-clock"/></svg>${esc(u.telefono)}` : 'Sin teléfono'}</small>
          </div>
        </div>`;
      }).join('')}</div>` : '<p class="muted">Sin combatientes en este municipio.</p>'}
    </div>`;
  det.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderReglamentos() {
  const cont = $('regList');
  if (!cont) return;
  if (!DB.reglamentos.length) {
    cont.innerHTML = '<div class="empty"><span class="em"><svg class="ico ico-2xl" aria-hidden="true"><use href="#i-scroll"/></svg></span><h3>Sin reglamentos</h3><p>Aún no se han publicado reglamentos.</p></div>';
    return;
  }
  cont.innerHTML = DB.reglamentos.map((r) => {
    const u = safeUrl(r.url);
    const boton = u
      ? `<div class="row"><a class="btn sm primary" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><svg class="ico" aria-hidden="true"><use href="#i-external"/></svg>Ver documento</a></div>`
      : '';
    return `
      <div class="reg-item">
        <h3><svg class="ico ico-lg" aria-hidden="true"><use href="#i-scroll"/></svg>${esc(r.titulo || 'Documento')}</h3>
        ${r.descripcion ? `<p style="color:var(--text-dim);margin-bottom:12px">${esc(r.descripcion)}</p>` : ''}
        ${r.texto ? `<p>${esc(r.texto)}</p>` : ''}
        ${boton}
      </div>`;
  }).join('');
}

function renderEnVivo() {
  const cont = $('liveList');
  if (!cont) return;
  if (!DB.envivo.length) {
    cont.innerHTML = '<div class="empty"><span class="em"><svg class="ico ico-2xl" aria-hidden="true"><use href="#i-broadcast"/></svg></span><h3>Sin transmisiones</h3><p>No hay transmisiones en este momento.</p></div>';
    return;
  }
  cont.innerHTML = DB.envivo.map((v) => {
    const u = safeUrl(v.url);
    const activo = v.activo === true;
    const boton = u
      ? `<a class="btn ${activo ? 'primary' : 'purple'}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">
           <svg class="ico" aria-hidden="true"><use href="#i-${activo ? 'eye' : 'external'}"/></svg>${activo ? 'Ver ahora' : 'Abrir enlace'}
         </a>`
      : '';
    return `
      <div class="live-card ${activo ? 'is-live' : ''}">
        <div class="live-dot ${activo ? 'on' : ''}"></div>
        <div class="lc-body">
          <h3>${esc(v.titulo || 'Transmisión')} ${activo ? '<span class="tag">EN VIVO</span>' : ''}</h3>
          ${v.plataforma ? `<div class="ag-meta"><span><svg class="ico" aria-hidden="true"><use href="#i-broadcast"/></svg>${esc(v.plataforma)}</span></div>` : ''}
          ${v.descripcion ? `<p>${esc(v.descripcion)}</p>` : ''}
        </div>
        ${boton}
      </div>`;
  }).join('');
}

/* ------------------------------------------------------------- galería */
function posterDe(it) {
  const id = ytId(it.url);
  if (id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  if (it.tipo === 'video') return '';
  return safeUrl(it.url) || '';
}

function mediaReal(it, auto) {
  if (it.tipo === 'video') {
    const yt = ytEmbed(it.url);
    if (yt) {
      const extra = auto ? '&autoplay=1&mute=1' : '';
      return `<iframe class="gal-media" src="${esc(yt + '?rel=0' + extra)}" title="${esc(it.titulo || 'Video')}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    }
    const u = safeUrl(it.url);
    return u
      ? `<video class="gal-media" src="${esc(u)}" controls ${auto ? 'autoplay muted loop playsinline' : 'preload="metadata"'}></video>`
      : '';
  }
  return imgHtml(it, { clase: 'gal-media', sizes: '100vw', eager: !!auto });
}

function tarjetaGaleria(it, i) {
  const esVideo = it.tipo === 'video';
  const poster = posterDe(it);
  const media = poster
    ? imgHtml(it, { sizes: '(max-width:640px) 100vw, (max-width:960px) 50vw, 380px' })
    : '<div class="gal-media gal-media-ph"><svg class="ico ico-2xl" aria-hidden="true"><use href="#i-video"/></svg></div>';

  return `
    <div class="gal-card" data-gal="${i}" role="button" tabindex="0" aria-label="Abrir ${esc(it.titulo || 'contenido')}">
      <div class="gal-media-wrap">
        <span class="gal-badge"><svg class="ico" aria-hidden="true"><use href="#i-${esVideo ? 'video' : 'image'}"/></svg>${esVideo ? 'Video' : 'Imagen'}</span>
        ${media}
        ${esVideo ? `<button type="button" class="gal-play" data-play="${i}" aria-label="Reproducir ${esc(it.titulo || 'video')}"><svg class="ico ico-lg" aria-hidden="true"><use href="#i-video"/></svg></button>` : ''}
      </div>
      <div class="gal-info">
        <h3>${esc(it.titulo || 'Sin título')}</h3>
        ${it.descripcion ? `<p>${esc(it.descripcion)}</p>` : ''}
        ${it.fecha ? `<span class="gal-fecha"><svg class="ico" aria-hidden="true"><use href="#i-calendar"/></svg>${esc(fmtFecha(it.fecha))}</span>` : ''}
      </div>
    </div>`;
}

function renderGaleria() {
  const g = $('galGrid');
  const gp = $('galGridPersistent');
  if (!g) return;

  if (!DB.galeria.length) {
    g.innerHTML = `<div class="empty" style="grid-column:1/-1">
      <span class="em"><svg class="ico ico-2xl" aria-hidden="true"><use href="#i-images"/></svg></span>
      <h3>Galería vacía</h3>
      <p>${cargado ? 'El administrador puede agregar contenido.' : 'No se pudo cargar el contenido.'}</p>
      ${cargado ? '' : '<button type="button" class="btn sm primary" data-retry style="margin-top:16px">Reintentar</button>'}
    </div>`;
    if (gp) gp.innerHTML = '';
    return;
  }

  const tarjetas = DB.galeria.map((it, i) => tarjetaGaleria(it, i));
  g.innerHTML = tarjetas.join('');
  setFallbacks(g);
  if (gp) { gp.innerHTML = tarjetas.slice(0, 8).join(''); setFallbacks(gp); }
}

/* Días transcurridos desde la última actualización de la galería.
   Devuelve Infinity cuando todavía no hay contenido. */
function diasDesdeUltimaGaleria() {
  let ultima = 0;
  for (const it of DB.galeria) {
    const t = Date.parse(String(it.created || '').replace(' ', 'T'));
    if (Number.isFinite(t) && t > ultima) ultima = t;
  }
  if (!ultima) return Infinity;
  return Math.floor((Date.now() - ultima) / 86400000);
}

function galeriaVencida() {
  return diasDesdeUltimaGaleria() >= GALERIA_DIAS_AVISO;
}

/* Aviso persistente en el Panel de Control + punto en el menú. */
function renderAvisoGaleria() {
  const aviso = $('galeriaAviso');
  const punto = $('adminNavAlerta');
  const vencida = isAdmin && galeriaVencida();

  if (punto) punto.hidden = !vencida;
  if (!aviso) return;
  if (!vencida) { aviso.hidden = true; return; }

  const dias = diasDesdeUltimaGaleria();
  const texto = $('galeriaAvisoTexto');
  if (texto) {
    texto.textContent = Number.isFinite(dias)
      ? `Han pasado ${dias} días desde la última actualización. Súbele contenido nuevo (máximo ${GALERIA_MAX} elementos).`
      : `La galería está vacía. Súbele contenido nuevo (máximo ${GALERIA_MAX} elementos).`;
  }
  aviso.hidden = false;
}

/* Recordatorio al entrar como administrador: una vez por día. */
function recordarGaleria() {
  if (!isAdmin || !galeriaVencida()) return;
  const hoy = new Date().toISOString().slice(0, 10);
  if (localStorage.getItem('mep_aviso_galeria_dia') === hoy) return;
  localStorage.setItem('mep_aviso_galeria_dia', hoy);
  const dias = diasDesdeUltimaGaleria();
  toast(
    Number.isFinite(dias)
      ? `La galería lleva ${dias} días sin actualizarse. Súbele contenido nuevo.`
      : 'La galería está vacía. Súbele contenido nuevo.',
    'err'
  );
}

/* ------------------------------------------------------------------ visor */
let lbIdx = -1;

function abrirLightbox(i) {
  const total = DB.galeria.length;
  if (!total) return;
  lbIdx = ((Number(i) % total) + total) % total;
  pintarLightbox();
  const lb = $('lightbox');
  if (!lb) return;
  lb.classList.add('open');
  lb.setAttribute('aria-hidden', 'false');
  document.body.classList.add('lb-open');
  $('lbClose').focus({ preventScroll: true });
}

function cerrarLightbox() {
  const lb = $('lightbox');
  if (!lb || !lb.classList.contains('open')) return;
  lb.classList.remove('open');
  lb.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('lb-open');
  $('lbStage').innerHTML = '';
  lbIdx = -1;
}

function moverLightbox(paso) {
  if (lbIdx < 0 || !DB.galeria.length) return;
  lbIdx = (lbIdx + paso + DB.galeria.length) % DB.galeria.length;
  pintarLightbox();
}

function pintarLightbox() {
  const it = DB.galeria[lbIdx];
  const stage = $('lbStage');
  if (!it || !stage) return;
  const yt = ytEmbed(it.url);
  if (it.tipo === 'video' && yt) {
    stage.innerHTML = `<iframe src="${esc(yt + '?rel=0&autoplay=1')}" title="${esc(it.titulo || 'Video')}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  } else if (it.tipo === 'video') {
    const u = safeUrl(it.url);
    stage.innerHTML = u ? `<video src="${esc(u)}" controls autoplay playsinline></video>` : '';
  } else {
    stage.innerHTML = imgHtml(it, { clase: 'lb-img', sizes: '100vw', eager: true });
    setFallbacks(stage);
  }
  $('lbTitle').textContent = it.titulo || '';
  $('lbCount').textContent = `${lbIdx + 1} / ${DB.galeria.length}`;
  const varios = DB.galeria.length > 1;
  $('lbPrev').style.display = varios ? '' : 'none';
  $('lbNext').style.display = varios ? '' : 'none';
}

/* ------------------------------------------------------------ carrusel */
const CARRUSEL_MS = 5500;
let cIdx = 0;
let cTimer = null;
let cPausado = false;

function slideHtml(it, i) {
  return `
    <div class="carousel-slide" data-slide="${i}">
      <div class="slide-media">
        ${imgHtml(it, { clase: 'slide-img', sizes: '100vw', eager: true, prioridad: i === 0 ? 'high' : 'low' }) || '<div class="slide-ph"></div>'}
      </div>
      <div class="carousel-overlay"></div>
      <div class="carousel-caption">
        <h3>${esc(it.titulo || 'Sin título')}</h3>
        ${it.descripcion ? `<p>${esc(it.descripcion)}</p>` : ''}
        ${it.fecha ? `<span class="carousel-meta"><svg class="ico" aria-hidden="true"><use href="#i-calendar"/></svg>${esc(fmtFecha(it.fecha))}</span>` : ''}
      </div>
    </div>`;
}

function montarSlide(el, i) {
  if (!el || el.dataset.montado === '1') return;
  const it = DB.galeria[i];
  if (!it) return;
  const cont = el.querySelector('.slide-media');
  if (!cont) return;
  cont.innerHTML = mediaReal(it, true);
  el.dataset.montado = '1';
  setFallbacks(cont);
}

function desmontarSlide(el, i) {
  if (!el || el.dataset.montado !== '1') return;
  const it = DB.galeria[i];
  const cont = el.querySelector('.slide-media');
  if (!cont) return;
  const poster = it ? posterDe(it) : '';
  cont.innerHTML = poster
    ? `<img src="${esc(poster)}" alt="${esc((it && it.titulo) || '')}" loading="lazy" decoding="async">`
    : '<div class="slide-ph"></div>';
  el.dataset.montado = '';
}

function reiniciarProgreso() {
  const bar = $('carouselProgressBar');
  if (!bar) return;
  bar.style.transition = 'none';
  bar.style.width = '0%';
  void bar.offsetWidth;
  if (!reduceMotion && !cPausado) {
    bar.style.transition = `width ${CARRUSEL_MS}ms linear`;
    bar.style.width = '100%';
  }
}

function aplicarIndice(n, animar = true) {
  const total = DB.galeria.length;
  if (!total) return;
  cIdx = ((n % total) + total) % total;

  const track = $('carouselTrack');
  track.style.transition = animar && !reduceMotion ? 'transform .9s cubic-bezier(.65,0,.35,1)' : 'none';
  track.style.transform = `translateX(-${cIdx * 100}%)`;

  document.querySelectorAll('#carouselTrack .carousel-slide').forEach((s, i) => {
    if (i === cIdx) montarSlide(s, i);
    else desmontarSlide(s, i);
  });
  document.querySelectorAll('#carouselDots .carousel-dot').forEach((d, i) => {
    d.classList.toggle('active', i === cIdx);
    d.setAttribute('aria-current', i === cIdx ? 'true' : 'false');
  });
  reiniciarProgreso();
}

function renderCarrusel() {
  const track = $('carouselTrack');
  const dots = $('carouselDots');
  const controls = $('carouselControls');
  const wrap = $('carouselWrap');
  if (!track || !dots || !controls) return;

  if (!DB.galeria.length) {
    track.innerHTML = '<div class="carousel-empty"><span class="em"><svg class="ico" aria-hidden="true"><use href="#i-images"/></svg></span><h3>No hay contenido</h3><p>El administrador puede agregar imágenes y videos.</p></div>';
    dots.style.display = 'none';
    controls.style.display = 'none';
    pararAutoplay();
    return;
  }

  track.innerHTML = DB.galeria.map((it, i) => slideHtml(it, i)).join('');
  setFallbacks(track);
  dots.style.display = 'flex';
  controls.style.display = 'flex';
  dots.innerHTML = DB.galeria.map((_, i) =>
    `<button type="button" class="carousel-dot" data-dot="${i}" aria-label="Diapositiva ${i + 1}"></button>`).join('');

  if (wrap) wrap.classList.remove('pausado');
  aplicarIndice(0, false);
  iniciarAutoplay();
}

function pararAutoplay() {
  if (cTimer) { clearInterval(cTimer); cTimer = null; }
}

function iniciarAutoplay() {
  pararAutoplay();
  if (reduceMotion || cPausado || document.hidden || DB.galeria.length < 2) return;
  cTimer = setInterval(() => aplicarIndice(cIdx + 1), CARRUSEL_MS);
}

/* --------------------------------------------------------------- chat */
function avatarDe(m) {
  return safeUrl(m.foto_url) || 'icon-192.png';
}

const chatModo = { tipo: 'publico', con: null, nombre: '' };

function mensajeHtml(m, admin) {
  const esMio = !!currentUser && m.user_id === currentUser.id;
  const privado = !!m.receptor_id;
  return `
    <div class="msg ${esMio ? 'mine' : ''}" data-msg="${esc(m.id)}">
      <img src="${esc(avatarDe(m))}" class="msg-avatar" alt="" loading="lazy" decoding="async">
      <div class="msg-content">
        <div class="msg-head">
          <b>${esc(m.usuario || 'Usuario')} <span class="msg-cargo">${esc(m.cargo || 'Usuario')}</span>${privado ? '<span class="msg-privado">Privado</span>' : ''}</b>
          <span>${esc(fmtCreado(m.created))}</span>
          ${admin && !esMio && m.user_id ? `<button type="button" class="btn sm danger" style="padding:2px 8px;margin-left:8px;font-size:10px" data-action="ban" data-userid="${esc(m.user_id)}" data-usuario="${esc(m.usuario || '')}">Suspender</button>` : ''}
        </div>
        <div class="msg-body">${esc(m.texto || '')}</div>
      </div>
    </div>`;
}

function vacioChat(titulo, texto) {
  return `<div class="empty" style="margin:auto;background:transparent;border:0"><h3>${esc(titulo)}</h3><p>${esc(texto)}</p></div>`;
}

function pintarMensajes(box, items, admin, tituloVacio, textoVacio) {
  if (!box) return;
  const alFinal = box.scrollTop + box.clientHeight >= box.scrollHeight - 80;
  box.innerHTML = items.length
    ? items.map((m) => mensajeHtml(m, admin)).join('')
    : vacioChat(tituloVacio || 'Sin mensajes', textoVacio || 'Envía el primer mensaje.');
  setFallbacks(box);
  if (alFinal) box.scrollTop = box.scrollHeight;
}

async function renderChat() {
  const box = $('chatBox');
  if (!box || !currentUser) return;

  const esPrivado = chatModo.tipo === 'privado' && !!chatModo.con;

  try {
    const filtro = esPrivado
      ? pb.filter('(user_id = {:yo} && receptor_id = {:otro}) || (user_id = {:otro} && receptor_id = {:yo})', { yo: currentUser.id, otro: chatModo.con })
      : 'receptor_id = ""';

    const res = await pb.collection('mensajes').getList(1, 100, { filter: filtro, sort: 'created' });

    pintarMensajes(
      box, res.items, false,
      esPrivado ? 'Sin mensajes privados' : 'Sin mensajes',
      esPrivado ? `Todavía no hay mensajes en tu conversación con ${chatModo.nombre}.` : 'Envía el primer mensaje.'
    );
  } catch (e) {
    console.error('Error cargando chat:', e);
    box.innerHTML = '<p class="muted">No se pudo cargar el chat.</p>';
  }
}

async function renderAdminChat() {
  const box = $('adminChatBox');
  if (!box) return;
  try {
    const res = await pb.collection('mensajes').getList(1, 100, { filter: 'receptor_id = ""', sort: 'created' });
    pintarMensajes(box, res.items, true);
  } catch (e) {
    box.innerHTML = '<p class="muted">No se pudo cargar el chat.</p>';
  }
}

async function cargarConversacionesPrivadas() {
  if (!isAdmin || !currentUser) return [];
  try {
    const msgs = await pb.collection('mensajes').getFullList({
      filter: pb.filter('receptor_id = {:yo} && user_id != {:yo}', { yo: currentUser.id }),
      sort: '-created',
      fields: 'user_id,usuario,cargo'
    });
    const vistos = new Map();
    msgs.forEach((m) => {
      if (m.user_id && !vistos.has(m.user_id)) {
        vistos.set(m.user_id, { id: m.user_id, nombre: m.usuario || 'Usuario', cargo: m.cargo || '' });
      }
    });
    return [...vistos.values()];
  } catch (e) {
    console.warn('Conversaciones privadas:', e);
    return [];
  }
}

async function pintarDestinosChat() {
  const sel = $('chatDestino');
  if (!sel || !currentUser) return;

  const anterior = sel.value;
  sel.innerHTML = '<option value="">Todos (público)</option>';

  const admins = (DB.directorio || []).filter((d) => d.user_id && d.user_id !== currentUser.id);
  if (admins.length) {
    const grupo = document.createElement('optgroup');
    grupo.label = 'Administradores';
    admins.forEach((d) => {
      const o = document.createElement('option');
      o.value = d.user_id;
      o.dataset.nombre = d.nombre || 'Administrador';
      o.dataset.cargo = d.cargo || '';
      o.textContent = `${d.nombre || 'Administrador'}${d.cargo ? ' · ' + d.cargo : ''}`;
      grupo.appendChild(o);
    });
    sel.appendChild(grupo);
  }

  if (isAdmin) {
    const convs = await cargarConversacionesPrivadas();
    if (convs.length) {
      const grupo = document.createElement('optgroup');
      grupo.label = 'Conversaciones privadas';
      convs.forEach((c) => {
        const o = document.createElement('option');
        o.value = c.id;
        o.dataset.nombre = c.nombre;
        o.dataset.cargo = c.cargo;
        o.textContent = `${c.nombre}${c.cargo ? ' · ' + c.cargo : ''}`;
        grupo.appendChild(o);
      });
      sel.appendChild(grupo);
    }
  }

  if (anterior && Array.from(sel.options).some((o) => o.value === anterior)) sel.value = anterior;
}

function aplicarDestinoChat() {
  const sel = $('chatDestino');
  if (!sel) return;
  const opt = sel.options[sel.selectedIndex];
  const info = $('chatDestinoInfo');

  if (!sel.value) {
    chatModo.tipo = 'publico';
    chatModo.con = null;
    chatModo.nombre = '';
    if (info) info.textContent = 'Todos los usuarios ven estos mensajes';
  } else {
    chatModo.tipo = 'privado';
    chatModo.con = sel.value;
    chatModo.nombre = (opt && opt.dataset.nombre) || 'usuario';
    if (info) info.textContent = `Conversación privada con ${chatModo.nombre}`;
  }

  if (currentView === 'chat') renderChat();
}

function appendMensaje(box, m, admin) {
  if (!box) return;
  if (box.querySelector(`[data-msg="${m.id}"]`)) return;
  if (!box.querySelector('.msg')) box.innerHTML = '';
  const alFinal = box.scrollTop + box.clientHeight >= box.scrollHeight - 80;
  box.insertAdjacentHTML('beforeend', mensajeHtml(m, admin));
  setFallbacks(box);
  if (alFinal) box.scrollTop = box.scrollHeight;
}

function sanitizarChatPublico(texto) {
  // Restringe caracteres especiales/emoji: deja letras, números, espacios y puntuación básica.
  return String(texto || '').replace(new RegExp("[^\\p{L}\\p{N}\\s.,;:!?¿¡()_'\"+-]", 'gu'), '').trim();
}

async function enviarMensaje(texto, input) {
  if (!currentUser) { toast('Inicia sesión para escribir', 'err'); return; }
  if (!texto) return;
  let textoLimpio = texto.trim().slice(0, 600);
  if (chatModo.tipo === 'publico') textoLimpio = sanitizarChatPublico(textoLimpio);
  if (!textoLimpio) return;

  const payload = { user_id: currentUser.id, texto: textoLimpio };
  if (chatModo.tipo === 'privado' && chatModo.con) payload.receptor_id = chatModo.con;

  try {
    const creado = await pb.collection('mensajes').create(payload);
    if (input) input.value = '';
    if (creado) {
      const esPrivado = !!creado.receptor_id;
      if (currentView === 'chat' && esPrivado === (chatModo.tipo === 'privado')) {
        appendMensaje($('chatBox'), creado, false);
      }
      if (currentView === 'admin' && !esPrivado) appendMensaje($('adminChatBox'), creado, true);
    }
  } catch (e) {
    toast(mensajeError(e, 'No se pudo enviar el mensaje'), 'err');
  }
}

async function banearUsuario(userId, usuario) {
  if (!userId) return;
  if (!confirm(`¿Suspender a ${usuario || 'este usuario'} del chat?`)) return;
  try {
    await pb.collection('bloqueados').create({ user_id: userId, usuario: usuario || '' });
    toast(`${usuario || 'Usuario'} suspendido`);
    renderBlockedUsers();
  } catch (e) {
    toast(mensajeError(e, 'No se pudo suspender al usuario'), 'err');
  }
}

async function desbloquearUsuario(id, nombre) {
  if (!confirm(`¿Desbloquear a ${nombre || 'este usuario'}?`)) return;
  try {
    await pb.collection('bloqueados').delete(id);
    toast(`${nombre || 'Usuario'} desbloqueado`);
    renderBlockedUsers();
  } catch (e) {
    toast(mensajeError(e, 'No se pudo desbloquear'), 'err');
  }
}

async function renderBlockedUsers() {
  const cont = $('blockedUsersList');
  if (!cont || !isAdmin) return;
  try {
    const lista = await pb.collection('bloqueados').getFullList({ sort: '-created' });
    cont.innerHTML = lista.length
      ? lista.map((b) => `
        <div class="ad-row">
          <div class="thumb" style="background:#7f1d1d;color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px" aria-hidden="true">🚫</div>
          <div class="ad-txt"><b>${esc(b.usuario || 'Usuario')}</b><small>ID: ${esc(b.user_id || '')}</small></div>
          <button type="button" class="btn sm primary" data-action="unban" data-id="${esc(b.id)}" data-usuario="${esc(b.usuario || '')}"><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg>Desbloquear</button>
        </div>`).join('')
      : '<p class="muted">No hay usuarios suspendidos.</p>';
  } catch {
    cont.innerHTML = '<p class="muted">No se pudo cargar la lista.</p>';
  }
}

/* ------------------------------------------------------------ realtime */
async function suscribirMensajes() {
  if (rtMensajes || !pb.authStore.isValid || !currentUser) return;
  try {
    rtMensajes = await pb.collection('mensajes').subscribe('*', manejarEventoMensaje);
  } catch (e) {
    console.warn('Realtime mensajes:', e);
  }
}

async function desuscribirMensajes() {
  if (rtMensajes) {
    try { await rtMensajes(); } catch (_) {}
    rtMensajes = null;
  }
}

function manejarEventoMensaje(e) {
  if (e.action === 'create') {
    const m = e.record;
    const esPrivado = !!m.receptor_id;
    const mio = !!currentUser && m.user_id === currentUser.id;

    if (!esPrivado) {
      if (currentView === 'chat' && chatModo.tipo === 'publico') appendMensaje($('chatBox'), m, false);
      if (currentView === 'admin') appendMensaje($('adminChatBox'), m, true);
      return;
    }

    const enEstaConversacion = chatModo.tipo === 'privado' && chatModo.con &&
      ((mio && m.receptor_id === chatModo.con) ||
       (m.user_id === chatModo.con && m.receptor_id === (currentUser && currentUser.id)));

    if (currentView === 'chat' && enEstaConversacion) {
      appendMensaje($('chatBox'), m, false);
    } else if (currentUser && m.receptor_id === currentUser.id) {
      toast(`🔒 Mensaje privado de ${m.usuario || 'un usuario'}`);
      if (isAdmin) pintarDestinosChat();
    }
  } else if (e.action === 'delete') {
    const nodo = document.querySelector(`[data-msg="${e.record.id}"]`);
    if (nodo) nodo.remove();
    else if (currentView === 'chat') renderChat();
    else if (currentView === 'admin') renderAdminChat();
  }
}

async function suscribirRealtime() {
  if (currentView === 'chat' || currentView === 'admin') suscribirMensajes();
}

async function desuscribirRealtime() {
  await desuscribirMensajes();
  desuscribirIntranet();
}

async function suscribirIntranet(otroId) {
  await desuscribirIntranet();
  if (!otroId || !isAdmin || !pb.authStore.isValid) return;
  try {
    const filtro = pb.filter('(user_id = {:yo} && destinatario = {:el}) || (user_id = {:el} && destinatario = {:yo})', { yo: currentUser.id, el: otroId });
    rtIntranet = await pb.collection('chat_intranet').subscribe('*', () => {
      if (currentView === 'intranet') renderIntranetChat();
    }, { filter: filtro });
  } catch (e) { console.warn('Realtime intranet:', e); }
}

async function desuscribirIntranet() {
  if (rtIntranet) { try { await rtIntranet(); } catch { } rtIntranet = null; }
}

async function suscribirNotificaciones() {
  if (rtNotif) return;
  try {
    rtNotif = await pb.collection('notificaciones').subscribe('*', (e) => {
      if (e.action !== 'create') return;
      const d = e.record || {};
      toast('🔔 ' + (d.titulo || 'Nueva notificación'));
      mostrarNotificacion(d.titulo, d.mensaje);
    });
  } catch (e) { console.warn('Realtime notificaciones:', e); }
}

function mostrarNotificacion(titulo, cuerpo) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body: cuerpo || '', icon: '/icon-192.png', badge: '/icon-192.png', lang: 'es' };
  if (navigator.serviceWorker && navigator.serviceWorker.ready) {
    navigator.serviceWorker.ready
      .then((reg) => reg.showNotification(titulo || 'MEP', opts))
      .catch(() => { try { new Notification(titulo || 'MEP', opts); } catch { } });
  }
}

async function activarNotificaciones() {
  if (!('Notification' in window)) { toast('Este navegador no permite notificaciones', 'err'); return; }
  if (Notification.permission === 'granted') { toast('Las notificaciones ya están activas'); return; }
  if (Notification.permission === 'denied') { toast('Bloqueaste las notificaciones en este navegador', 'err'); return; }
  try {
    const p = await Notification.requestPermission();
    toast(p === 'granted' ? 'Notificaciones activadas' : 'No se activaron las notificaciones', p === 'granted' ? '' : 'err');
  } catch { toast('No se pudieron activar las notificaciones', 'err'); }
}

/* ----------------------------------------------------------- intranet */
function checkIntranetAuth() {
  const login = $('intranetLoginView');
  const chat = $('intranetChatView');
  if (!login || !chat) return;

  if (isAdmin && currentUser) {
    login.style.display = 'none';
    chat.style.display = 'block';
    $('intranetUserLabel').textContent = currentUser.nombre_completo || 'Administrador';
    loadIntranetContacts();
  } else {
    login.style.display = 'block';
    chat.style.display = 'none';
  }
}

async function loadIntranetContacts() {
  const select = $('intranetRecipient');
  if (!select || !isAdmin || !currentUser) return;

  try {
    const users = await pb.collection('users').getFullList({
      sort: 'nombre_completo',
      filter: pb.filter('role = {:rol} && id != {:id}', { rol: 'admin', id: currentUser.id })
    });

    if (!users.length) {
      select.innerHTML = '<option value="">No hay otros administradores disponibles</option>';
      select.disabled = true;
      $('intranetChatInput').disabled = true;
      $('intranetSendBtn').disabled = true;
      return;
    }

    select.innerHTML = '<option value="">Selecciona un destinatario...</option>' +
      users.map((u) => `<option value="${esc(u.id)}">${esc(u.nombre_completo || u.email || 'Administrador')}</option>`).join('');
    select.disabled = false;
  } catch (e) {
    console.error('Error cargando contactos:', e);
    select.innerHTML = '<option value="">No se pudieron cargar los contactos</option>';
    select.disabled = true;
  }
}

async function renderIntranetChat() {
  const box = $('intranetChatBox');
  const dest = $('intranetRecipient').value;
  if (!box || !currentUser || !dest) return;

  try {
    const filtro = pb.filter('(user_id = {:yo} && destinatario = {:el}) || (user_id = {:el} && destinatario = {:yo})', { yo: currentUser.id, el: dest });
    const res = await pb.collection('chat_intranet').getList(1, 100, { filter: filtro, sort: 'created' });

    const alFinal = box.scrollTop + box.clientHeight >= box.scrollHeight - 80;
    box.innerHTML = res.items.length
      ? res.items.map((m) => {
        const mio = m.user_id === currentUser.id;
        const adjunto = m.archivo
          ? (() => {
            const u = imgDe(m, m.archivo);
            return u
              ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" class="btn sm" style="margin-top:10px;display:inline-flex;background:var(--purple-800);border-color:var(--gold-400)"><svg class="ico" aria-hidden="true"><use href="#i-download"/></svg>Descargar PDF</a>`
              : '';
          })()
          : '';
        return `
          <div class="msg ${mio ? 'mine' : ''}">
            <div class="msg-head">
              <b style="color:var(--gold-400)">${mio ? 'Tú' : esc(m.usuario || 'Administrador')}</b>
              <span>${esc(fmtCreado(m.created))}</span>
            </div>
            <div class="msg-body">
              ${m.texto ? esc(m.texto) : ''}
              ${adjunto}
            </div>
          </div>`;
      }).join('')
      : vacioChat('Sin mensajes', 'Inicia la conversación privada con este dirigente.');

    if (alFinal) box.scrollTop = box.scrollHeight;
  } catch (e) {
    console.error('Error cargando intranet:', e);
    box.innerHTML = '<p class="muted">No se pudo cargar el chat privado.</p>';
  }
}

/* -------------------------------------------------------------- admin */
function setEtiquetaBoton(id, texto) {
  const b = $(id);
  if (!b) return;
  const icono = texto === 'Actualizar' ? 'pencil' : 'plus';
  b.innerHTML = `<svg class="ico" aria-hidden="true"><use href="#i-${icono}"/></svg>${texto}`;
}

/* ---------- Dashboard de administración: secciones, sheets y confirmación ---------- */
const SECCIONES = {
  galeria:     { panel: 'panelGaleria',      sheet: 'sheetGaleria',      titulo: 'Galería',                ico: 'i-images' },
  agenda:      { panel: 'panelAgenda',       sheet: 'sheetAgenda',       titulo: 'Agenda Institucional',   ico: 'i-calendar' },
  envivo:      { panel: 'panelEnvivo',       sheet: 'sheetEnvivo',       titulo: 'Transmisiones En Vivo',  ico: 'i-broadcast' },
  reglamentos: { panel: 'panelReglamentos',  sheet: 'sheetReglamentos',  titulo: 'Reglamentos',            ico: 'i-scroll' },
  subapps:     { panel: 'panelSubapps',      sheet: 'sheetSubapps',      titulo: 'Sub-Aplicaciones',       ico: 'i-squares' },
  orden_combate: { panel: 'panelOrden',      sheet: 'sheetOrden',        titulo: 'Orden de combate',       ico: 'i-broadcast' },
  usuarios:   { panel: 'panelUsuarios',    titulo: 'Usuarios Mepistas',   ico: 'i-pin' },
  notif:       { panel: 'panelNotif',        titulo: 'Notificación Push',     ico: 'i-broadcast' },
  chat:        { panel: 'panelChat',         titulo: 'Chat en Vivo',          ico: 'i-chat' },
  suspendidos: { panel: 'panelSuspendidos',  titulo: 'Usuarios Suspendidos',  ico: 'i-warn' }
};

function abrirSheet(id) {
  const s = $(id);
  if (!s) return;
  s.classList.add('show');
  s.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sheet-open');
}
function cerrarSheet(id) {
  const s = $(id);
  if (!s) return;
  s.classList.remove('show');
  s.setAttribute('aria-hidden', 'true');
  if (!document.querySelector('.sheet-overlay.show')) document.body.classList.remove('sheet-open');
}
function cerrarSheets() {
  document.querySelectorAll('.sheet-overlay.show').forEach((s) => {
    s.classList.remove('show');
    s.setAttribute('aria-hidden', 'true');
  });
  document.body.classList.remove('sheet-open');
}
function sheetPorTipo(tipo) { return (SECCIONES[tipo] && SECCIONES[tipo].sheet) || null; }
function abrirSheetPorTipo(tipo) { const id = sheetPorTipo(tipo); if (id) abrirSheet(id); }

function volverAdmin() {
  adminSeccion = null;
  document.querySelectorAll('.admin-panel').forEach((p) => { p.hidden = true; });
  const home = $('adminHome');
  if (home) home.hidden = false;
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function irAdminSeccion(seccion) {
  if (!SECCIONES[seccion]) return;
  adminSeccion = seccion;
  const home = $('adminHome');
  if (home) home.hidden = true;
  document.querySelectorAll('.admin-panel').forEach((p) => { p.hidden = true; });
  const panel = $(SECCIONES[seccion].panel);
  if (panel) panel.hidden = false;
  window.scrollTo({ top: 0, behavior: 'auto' });
  if (seccion === 'usuarios') cargarUsuariosMepistas();
}

function pedirConfirmacion(titulo, texto) {
  return new Promise((resolve) => {
    confirmarResolver = resolve;
    const t = $('confirmTitle');
    const p = $('confirmText');
    if (t) t.textContent = titulo || '¿Eliminar?';
    if (p) p.textContent = texto || 'Esta acción no se puede deshacer.';
    abrirSheet('confirmSheet');
  });
}

function renderAdminDashboard() {
  const saludo = $('adminSaludoNombre');
  if (saludo) saludo.textContent = (currentUser && (currentUser.nombre_completo || currentUser.name)) || 'Admin';

  const metricas = [
    { ico: 'i-images',    label: 'Galería',     valor: `${DB.galeria.length}/${GALERIA_MAX}` },
    { ico: 'i-calendar',  label: 'Agenda',      valor: vigentes(DB.agenda).length },
    { ico: 'i-broadcast', label: 'En vivo',     valor: DB.envivo.filter((v) => v.activo).length },
    { ico: 'i-scroll',    label: 'Reglamentos', valor: DB.reglamentos.length },
    { ico: 'i-squares',   label: 'Sub-Apps',    valor: DB.subapps.length }
  ];
  const m = $('adminMetrics');
  if (m) m.innerHTML = metricas.map((x) => `
    <div class="metric">
      <span class="m-ico"><svg class="ico" aria-hidden="true"><use href="#${x.ico}"/></svg></span>
      <div class="m-txt"><b>${x.valor}</b><small>${x.label}</small></div>
    </div>`).join('');

  const tiles = [
    { id: 'galeria',     ico: 'i-images',    label: 'Galería',      badge: `${DB.galeria.length}/${GALERIA_MAX}` },
    { id: 'agenda',      ico: 'i-calendar',  label: 'Agenda',       badge: vigentes(DB.agenda).length },
    { id: 'envivo',      ico: 'i-broadcast', label: 'En Vivo',      badge: DB.envivo.filter((v) => v.activo).length },
    { id: 'reglamentos', ico: 'i-scroll',    label: 'Reglamentos',  badge: DB.reglamentos.length },
    { id: 'subapps',     ico: 'i-squares',   label: 'Sub-Apps',     badge: DB.subapps.length },
    { id: 'orden_combate', ico: 'i-broadcast', label: 'Orden de combate', badge: DB.orden_combate.length },
    { id: 'usuarios',    ico: 'i-pin',       label: 'Usuarios Mepistas', badge: null },
    { id: 'notif',       ico: 'i-broadcast', label: 'Notificación', badge: null },
    { id: 'chat',        ico: 'i-chat',      label: 'Chat',         badge: null },
    { id: 'suspendidos', ico: 'i-warn',      label: 'Suspendidos',  badge: null }
  ];
  const t = $('adminTiles');
  if (t) t.innerHTML = tiles.map((x) => `
    <button type="button" class="admin-tile" data-admin-seccion="${x.id}">
      <span class="t-ico"><svg class="ico" aria-hidden="true"><use href="#${x.ico}"/></svg></span>
      <span class="t-label">${x.label}</span>
      ${x.badge != null ? `<span class="t-badge">${x.badge}</span>` : ''}
    </button>`).join('');
}

function renderAdminListas() {
  if (!isAdmin) return;
  renderAdminDashboard();

  const contador = $('g_contador');
  if (contador) {
    const total = DB.galeria.length;
    contador.textContent = `${total} / ${GALERIA_MAX}`;
    contador.classList.toggle('full', total >= GALERIA_MAX);
    contador.title = total >= GALERIA_MAX ? 'Límite alcanzado: elimina uno para subir otro' : 'Elementos en la galería';
  }
  const ultima = $('g_ultima');
  if (ultima) {
    const dias = diasDesdeUltimaGaleria();
    ultima.textContent = Number.isFinite(dias)
      ? (dias === 0 ? 'Última actualización: hoy' : `Última actualización: hace ${dias} día${dias === 1 ? '' : 's'}`)
      : 'La galería está vacía';
  }

  const g = $('g_list');
  if (g) g.innerHTML = DB.galeria.length ? DB.galeria.map((it) => `
    <div class="ad-row">
      ${it.tipo === 'imagen'
        ? `<img class="thumb" src="${esc(thumbDe(it, 480))}" alt="" loading="lazy">`
        : '<div class="thumb" style="display:flex;align-items:center;justify-content:center;color:var(--gold-300)"><svg class="ico ico-lg" aria-hidden="true"><use href="#i-video"/></svg></div>'}
      <div class="ad-txt"><b>${esc(it.titulo || 'Sin título')}</b><small>${esc(it.tipo || 'imagen')} · ${esc(fmtFecha(it.fecha) || 'sin fecha')}</small></div>
      <button type="button" class="btn sm icon" data-action="edit" data-type="galeria" data-id="${esc(it.id)}" aria-label="Editar"><svg class="ico" aria-hidden="true"><use href="#i-pencil"/></svg></button>
      <button type="button" class="btn sm icon danger" data-action="del" data-type="galeria" data-id="${esc(it.id)}" aria-label="Eliminar"><svg class="ico" aria-hidden="true"><use href="#i-trash"/></svg></button>
    </div>`).join('') : '<p class="muted">Sin elementos.</p>';

  const a = $('a_list');
  if (a) a.innerHTML = DB.agenda.length ? DB.agenda.map((x) => {
    const horarios = normalizarCronograma(x.cronograma).length;
    const foto = imgAgenda(x, 480);
    return `
    <div class="ad-row">
      ${foto ? `<img class="thumb" src="${esc(foto)}" alt="" loading="lazy">` : ''}
      <div class="ad-txt"><b>${esc(x.titulo || '')} <span style="font-size:10px;color:var(--gold-500)">[${esc(x.nivel || 'Nacional')}]</span></b><small>${esc(fmtFecha(x.fecha))} ${esc(x.hora || '')}${horarios ? ` · ${horarios} horario${horarios === 1 ? '' : 's'}` : ''}${x.imagen ? ' · con imagen' : ''}</small></div>
      <button type="button" class="btn sm icon" data-action="edit" data-type="agenda" data-id="${esc(x.id)}" aria-label="Editar"><svg class="ico" aria-hidden="true"><use href="#i-pencil"/></svg></button>
      <button type="button" class="btn sm icon danger" data-action="del" data-type="agenda" data-id="${esc(x.id)}" aria-label="Eliminar"><svg class="ico" aria-hidden="true"><use href="#i-trash"/></svg></button>
    </div>`;
  }).join('') : '<p class="muted">Sin actividades.</p>';

  const e = $('e_list');
  if (e) e.innerHTML = DB.envivo.length ? DB.envivo.map((v) => `
    <div class="ad-row">
      <span class="live-dot ${v.activo ? 'on' : ''}"></span>
      <div class="ad-txt"><b>${esc(v.titulo || '')}</b><small>${esc(v.plataforma || 'plataforma')}</small></div>
      <button type="button" class="btn sm icon" data-action="edit" data-type="envivo" data-id="${esc(v.id)}" aria-label="Editar"><svg class="ico" aria-hidden="true"><use href="#i-pencil"/></svg></button>
      <button type="button" class="btn sm icon danger" data-action="del" data-type="envivo" data-id="${esc(v.id)}" aria-label="Eliminar"><svg class="ico" aria-hidden="true"><use href="#i-trash"/></svg></button>
    </div>`).join('') : '<p class="muted">Sin transmisiones.</p>';

  const r = $('r_list');
  if (r) r.innerHTML = DB.reglamentos.length ? DB.reglamentos.map((x) => `
    <div class="ad-row">
      <div class="ad-txt"><b>${esc(x.titulo || '')}</b><small>${esc(x.descripcion || 'documento')}</small></div>
      <button type="button" class="btn sm icon" data-action="edit" data-type="reglamentos" data-id="${esc(x.id)}" aria-label="Editar"><svg class="ico" aria-hidden="true"><use href="#i-pencil"/></svg></button>
      <button type="button" class="btn sm icon danger" data-action="del" data-type="reglamentos" data-id="${esc(x.id)}" aria-label="Eliminar"><svg class="ico" aria-hidden="true"><use href="#i-trash"/></svg></button>
    </div>`).join('') : '<p class="muted">Sin reglamentos.</p>';

  const s = $('s_list');
  if (s) s.innerHTML = DB.subapps.length ? DB.subapps.map((x) => `
    <div class="ad-row">
      <div class="thumb" style="display:flex;align-items:center;justify-content:center;font-size:24px;background:transparent;border-color:var(--glass-border-subtle)">${esc(x.icono || '🔗')}</div>
      <div class="ad-txt"><b>${esc(x.nombre || '')}${x.destacado ? ' <span style="font-size:10px;color:var(--gold-500)">[Destacada]</span>' : ''}</b><small>${esc(x.url || '')}</small></div>
      <button type="button" class="btn sm icon" data-action="edit" data-type="subapps" data-id="${esc(x.id)}" aria-label="Editar"><svg class="ico" aria-hidden="true"><use href="#i-pencil"/></svg></button>
      <button type="button" class="btn sm icon danger" data-action="del" data-type="subapps" data-id="${esc(x.id)}" aria-label="Eliminar"><svg class="ico" aria-hidden="true"><use href="#i-trash"/></svg></button>
    </div>`).join('') : '<p class="muted">Sin sub-apps.</p>';

  const o = $('o_list');
  if (o) o.innerHTML = DB.orden_combate.length ? DB.orden_combate.map((x) => `
    <div class="ad-row">
      <div class="thumb" style="display:flex;align-items:center;justify-content:center;color:var(--gold-300);background:var(--purple-600)"><svg class="ico ico-lg" aria-hidden="true"><use href="#i-broadcast"/></svg></div>
      <div class="ad-txt"><b>${esc(x.numero ? (x.numero + ' · ') : '')}${esc(x.titulo || 'Orden de combate')}</b><small>${esc(x.fecha || '')}${normalizarMomentos(x.momentos).length ? ` · ${normalizarMomentos(x.momentos).length} momento(s)` : ''}</small></div>
      <button type="button" class="btn sm icon" data-action="edit" data-type="orden_combate" data-id="${esc(x.id)}" aria-label="Editar"><svg class="ico" aria-hidden="true"><use href="#i-pencil"/></svg></button>
      <button type="button" class="btn sm icon danger" data-action="del" data-type="orden_combate" data-id="${esc(x.id)}" aria-label="Eliminar"><svg class="ico" aria-hidden="true"><use href="#i-trash"/></svg></button>
    </div>`).join('') : '<p class="muted">Sin órdenes de combate.</p>';

  renderBlockedUsers();
}

/* Editor de sub-actividades con hora (se guarda en agenda.cronograma). */
function renumerarYEstadoCronograma() {
  const cont = $('a_horarios');
  if (!cont) return;
  const rows = [...cont.querySelectorAll('.crono-row')];
  rows.forEach((r, i) => {
    const n = r.querySelector('.crono-num');
    if (n) n.textContent = `Sub-actividad ${i + 1}`;
  });
  const btn = $('a_addHora');
  if (btn) {
    const lleno = rows.length >= 5;
    btn.disabled = lleno;
    btn.style.opacity = lleno ? '0.5' : '';
    btn.title = lleno ? 'Máximo 5 sub-actividades' : '';
  }
}

function agregarFilaHorario(datos = {}) {
  const cont = $('a_horarios');
  if (!cont) return;
  const row = document.createElement('div');
  row.className = 'crono-row';
  row.innerHTML = `
    <div class="crono-row-head">
      <span class="crono-num">Sub-actividad</span>
      <button type="button" class="btn sm icon danger crono-del" aria-label="Quitar sub-actividad"><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>
    </div>
    <input type="text" class="crono-titulo" maxlength="120" placeholder="Título de la sub-actividad" value="${esc(datos.titulo || '')}">
    <div class="crono-grid">
      <div><label>Fecha</label><input type="date" class="crono-fecha" value="${esc(datos.fecha || (($('a_fecha') && $('a_fecha').value) || ''))}"></div>
      <div><label>Hora</label><input type="time" class="crono-hora" value="${esc(datos.hora || '')}"></div>
    </div>
    <input type="text" class="crono-lugar" maxlength="160" placeholder="Lugar" value="${esc(datos.lugar || '')}">
    <textarea class="crono-desc" maxlength="300" rows="2" placeholder="Breve descripción">${esc(datos.descripcion || '')}</textarea>`;
  cont.appendChild(row);
  renumerarYEstadoCronograma();
}

function leerCronograma() {
  const cont = $('a_horarios');
  if (!cont) return [];
  return [...cont.querySelectorAll('.crono-row')]
    .map((row) => ({
      titulo: (row.querySelector('.crono-titulo')?.value || '').trim(),
      fecha: row.querySelector('.crono-fecha')?.value || '',
      hora: row.querySelector('.crono-hora')?.value || '',
      lugar: (row.querySelector('.crono-lugar')?.value || '').trim(),
      descripcion: (row.querySelector('.crono-desc')?.value || '').trim()
    }))
    .filter((x) => x.titulo || x.fecha || x.hora || x.lugar || x.descripcion)
    .slice(0, 5)
    .sort((a, b) => (`${a.fecha || ''} ${a.hora || '99:99'}`).localeCompare(`${b.fecha || ''} ${b.hora || '99:99'}`));
}

/* Editor de momentos de la Orden de combate. */
function renumerarMomentos() {
  const cont = $('o_momentos');
  if (!cont) return;
  const rows = [...cont.querySelectorAll('.m-row')];
  rows.forEach((r, i) => {
    const n = r.querySelector('.m-num');
    if (n) n.textContent = `Momento ${i + 1}`;
  });
}

function agregarFilaMomento(datos = {}) {
  const cont = $('o_momentos');
  if (!cont) return;
  const act = Array.isArray(datos.actividades) ? datos.actividades : String(datos.actividades || '').split('\n');
  const row = document.createElement('div');
  row.className = 'm-row';
  row.innerHTML = `
    <div class="m-head">
      <span class="m-num">Momento</span>
      <button type="button" class="btn sm icon danger m-del" aria-label="Quitar momento"><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>
    </div>
    <input type="text" class="m-titulo" maxlength="160" placeholder="Título del momento" value="${esc(datos.titulo || '')}">
    <input type="text" class="m-horario" maxlength="120" placeholder="Horario (ej. De 9:00am a 12:00m)" value="${esc(datos.horario || '')}">
    <textarea class="m-actividades" rows="3" placeholder="Actividades (una por línea)">${esc(act.filter(Boolean).join('\n'))}</textarea>`;
  cont.appendChild(row);
  renumerarMomentos();
}

function leerMomentos() {
  const cont = $('o_momentos');
  if (!cont) return [];
  return [...cont.querySelectorAll('.m-row')]
    .map((row) => ({
      horario: (row.querySelector('.m-horario')?.value || '').trim(),
      titulo: (row.querySelector('.m-titulo')?.value || '').trim(),
      actividades: (row.querySelector('.m-actividades')?.value || '').trim()
    }))
    .filter((x) => x.titulo || x.horario || x.actividades);
}

function mostrarImagenAgenda(src) {
  const wrap = $('a_imgWrap');
  const prev = $('a_imgPreview');
  const quitar = $('a_quitarImg');
  if (!wrap || !prev) return;
  if (src) {
    prev.src = src;
    wrap.hidden = false;
    if (quitar) quitar.hidden = false;
  } else {
    prev.removeAttribute('src');
    wrap.hidden = true;
    if (quitar) quitar.hidden = true;
  }
}

function mostrarImagenOrden(src) {
  const wrap = $('o_imgWrap');
  const prev = $('o_imgPreview');
  const quitar = $('o_quitarImg');
  if (!wrap || !prev) return;
  if (src) {
    prev.src = src;
    wrap.hidden = false;
    if (quitar) quitar.hidden = false;
  } else {
    prev.removeAttribute('src');
    wrap.hidden = true;
    if (quitar) quitar.hidden = true;
  }
}

async function limpiarForm(type) {
  editando[type] = null;
  if (type === 'galeria') {
    ['g_titulo', 'g_desc', 'g_fecha', 'g_url'].forEach((i) => { $(i).value = ''; });
    $('g_file').value = '';
    $('g_tipo').value = 'imagen';
    setEtiquetaBoton('g_save', 'Agregar');
    $('g_cancel').style.display = '';
  }
  if (type === 'envivo') {
    ['e_titulo', 'e_plat', 'e_url', 'e_desc'].forEach((i) => { $(i).value = ''; });
    $('e_activo').value = 'no';
    setEtiquetaBoton('e_save', 'Agregar');
    $('e_cancel').style.display = '';
  }
  if (type === 'agenda') {
    ['a_titulo', 'a_fecha', 'a_hora', 'a_lugar', 'a_link', 'a_desc'].forEach((i) => { $(i).value = ''; });
    $('a_nivel').value = 'Nacional';
    if ($('a_file')) $('a_file').value = '';
    if ($('a_horarios')) $('a_horarios').innerHTML = '';
    quitarImagenAgenda = false;
    mostrarImagenAgenda('');
    setEtiquetaBoton('a_save', 'Agregar');
    $('a_cancel').style.display = '';
  }
  if (type === 'reglamentos') {
    ['r_titulo', 'r_desc', 'r_url', 'r_texto'].forEach((i) => { $(i).value = ''; });
    if ($('r_file')) $('r_file').value = '';
    setEtiquetaBoton('r_save', 'Agregar');
    $('r_cancel').style.display = '';
  }
  if (type === 'subapps') {
    ['s_nombre', 's_icono', 's_url'].forEach((i) => { $(i).value = ''; });
    if ($('s_destacado')) $('s_destacado').checked = false;
    setEtiquetaBoton('s_save', 'Agregar');
    $('s_cancel').style.display = '';
  }
  if (type === 'orden_combate') {
    ['o_numero', 'o_titulo', 'o_fecha', 'o_link', 'o_cita_autor'].forEach((i) => { if ($(i)) $(i).value = ''; });
    ['o_desc', 'o_instr', 'o_participantes', 'o_cita'].forEach((i) => { if ($(i)) $(i).value = ''; });
    if ($('o_momentos')) $('o_momentos').innerHTML = '';
    if ($('o_file')) $('o_file').value = '';
    quitarImagenOrden = false;
    mostrarImagenOrden('');
    setEtiquetaBoton('o_save', 'Agregar');
    $('o_cancel').style.display = '';
  }
  const _sid = sheetPorTipo(type);
  if (_sid) cerrarSheet(_sid);
}

function cargarParaEditar(type, id) {
  const it = (DB[type] || []).find((x) => x.id === id);
  if (!it) return;
  if (type === 'orden_combate') { abrirEditorOrden(id); return; }
  editando[type] = id;

  if (type === 'galeria') {
    $('g_titulo').value = it.titulo || '';
    $('g_desc').value = it.descripcion || '';
    $('g_fecha').value = String(it.fecha || '').split(' ')[0];
    $('g_tipo').value = it.tipo || 'imagen';
    $('g_url').value = it.archivo ? '' : (it.url || '');
    $('g_url').placeholder = it.archivo ? 'Archivo cargado (sube otro para reemplazarlo)' : 'https://...';
    $('g_file').value = '';
    setEtiquetaBoton('g_save', 'Actualizar');
    $('g_cancel').style.display = 'inline-flex';
  }

  if (type === 'envivo') {
    $('e_titulo').value = it.titulo || '';
    $('e_plat').value = it.plataforma || '';
    $('e_url').value = it.url || '';
    $('e_desc').value = it.descripcion || '';
    $('e_activo').value = it.activo ? 'si' : 'no';
    setEtiquetaBoton('e_save', 'Actualizar');
    $('e_cancel').style.display = 'inline-flex';
  }

  if (type === 'agenda') {
    $('a_titulo').value = it.titulo || '';
    $('a_fecha').value = String(it.fecha || '').split(' ')[0];
    $('a_hora').value = it.hora || '';
    $('a_lugar').value = it.lugar || '';
    $('a_link').value = it.enlace || '';
    $('a_desc').value = it.descripcion || '';
    $('a_nivel').value = it.nivel || 'Nacional';

    const cont = $('a_horarios');
    if (cont) {
      cont.innerHTML = '';
      const lista = normalizarCronograma(it.cronograma);
      lista.forEach((x) => agregarFilaHorario(x));
      renumerarYEstadoCronograma();
    }

    quitarImagenAgenda = false;
    if ($('a_file')) $('a_file').value = '';
    mostrarImagenAgenda(it.imagen ? imgAgenda(it, 480) : '');

    setEtiquetaBoton('a_save', 'Actualizar');
    $('a_cancel').style.display = 'inline-flex';
  }

  if (type === 'reglamentos') {
    $('r_titulo').value = it.titulo || '';
    $('r_desc').value = it.descripcion || '';
    $('r_url').value = it.enlace || '';
    $('r_texto').value = it.texto || '';
    if ($('r_file')) $('r_file').value = '';
    setEtiquetaBoton('r_save', 'Actualizar');
    $('r_cancel').style.display = 'inline-flex';
  }

  if (type === 'subapps') {
    $('s_nombre').value = it.nombre || '';
    $('s_icono').value = it.icono || '';
    $('s_url').value = it.url || '';
    if ($('s_destacado')) $('s_destacado').checked = !!it.destacado;
    setEtiquetaBoton('s_save', 'Actualizar');
    $('s_cancel').style.display = 'inline-flex';
  }

  if (type === 'orden_combate') {
    $('o_numero').value = it.numero || '';
    $('o_titulo').value = it.titulo || '';
    $('o_desc').value = it.descripcion || '';
    $('o_instr').value = it.instrucciones || '';
    $('o_fecha').value = it.fecha || '';
    $('o_link').value = it.enlace || '';
    $('o_participantes').value = it.participantes || '';
    $('o_cita').value = it.cita || '';
    $('o_cita_autor').value = it.cita_autor || '';
    const contM = $('o_momentos');
    if (contM) {
      contM.innerHTML = '';
      normalizarMomentos(it.momentos).forEach((m) => agregarFilaMomento(m));
    }
    quitarImagenOrden = false;
    if ($('o_file')) $('o_file').value = '';
    mostrarImagenOrden(it.imagen ? imgOrden(it, 480) : '');
    setEtiquetaBoton('o_save', 'Actualizar');
    $('o_cancel').style.display = 'inline-flex';
  }

  const primerCampo = { galeria: 'g_titulo', agenda: 'a_titulo', envivo: 'e_titulo', reglamentos: 'r_titulo', subapps: 's_nombre', orden_combate: 'o_titulo' }[type];
  abrirSheetPorTipo(type);
  if (primerCampo) {
    setTimeout(() => {
      const c = $(primerCampo);
      if (c && typeof c.focus === 'function') c.focus({ preventScroll: true });
    }, 320);
  }
}

const COLECCIONES_PERMITIDAS = new Set(['galeria', 'agenda', 'envivo', 'reglamentos', 'subapps', 'orden_combate']);

async function eliminarItem(type, id) {
  if (!COLECCIONES_PERMITIDAS.has(type) || !id) return;
  const ok = await pedirConfirmacion(
    '¿Eliminar este elemento?',
    'Se quitará de forma permanente. Esta acción no se puede deshacer.'
  );
  if (!ok) return;
  try {
    await pb.collection(type).delete(id);
    await cargarDatos();
    renderTodo();
    await limpiarForm(type);
    toast('Elemento eliminado');
  } catch (e) {
    toast(mensajeError(e, 'No se pudo eliminar'), 'err');
  }
}

async function guardarGaleria() {
  if (!editando.galeria && DB.galeria.length >= GALERIA_MAX) {
    toast(`La galería admite máximo ${GALERIA_MAX} elementos. Elimina uno antes de subir otro.`, 'err');
    return;
  }

  const titulo = $('g_titulo').value.trim();
  const url = $('g_url').value.trim();
  let archivo = $('g_file').files[0];
  if (!titulo) { toast('Escribe un título', 'err'); return; }
  if (!url && !archivo && !editando.galeria) { toast('Indica una URL o un archivo', 'err'); return; }

  if (archivo && archivo.type.startsWith('image/')) {
    const original = archivo;
    archivo = await optimizarImagen(archivo);
    if (archivo !== original) toast('Foto optimizada para carga rápida');
  }

  const fd = new FormData();
  fd.append('titulo', titulo);
  fd.append('descripcion', $('g_desc').value.trim());
  fd.append('fecha', $('g_fecha').value);
  fd.append('tipo', $('g_tipo').value);
  if (archivo) fd.append('archivo', archivo);
  else if (url) fd.append('url', url);

  try {
    if (editando.galeria) await pb.collection('galeria').update(editando.galeria, fd);
    else await pb.collection('galeria').create(fd);
    await cargarDatos();
    renderTodo();
    await limpiarForm('galeria');
    toast('Guardado');
  } catch (e) {
    toast(mensajeError(e, 'No se pudo guardar'), 'err');
  }
}

async function guardarAgenda() {
  const titulo = $('a_titulo').value.trim();
  const fecha = $('a_fecha').value;
  if (!titulo || !fecha) { toast('Escribe título y fecha', 'err'); return; }

  const cronograma = leerCronograma();
  let archivo = $('a_file') ? $('a_file').files[0] : null;

  if (archivo) {
    if (!archivo.type.startsWith('image/')) {
      toast('La imagen debe ser JPG, PNG o WEBP', 'err');
      return;
    }
    if (archivo.size > 5 * 1024 * 1024) {
      toast('La imagen supera los 5 MB permitidos', 'err');
      return;
    }
    const original = archivo;
    archivo = await optimizarImagen(archivo);
    if (archivo !== original) toast('Imagen optimizada para carga rápida');
  }

  const fd = new FormData();
  fd.append('titulo', titulo);
  fd.append('fecha', fecha);
  fd.append('hora', $('a_hora').value || (cronograma[0] && cronograma[0].hora) || '');
  fd.append('nivel', $('a_nivel').value);
  fd.append('lugar', $('a_lugar').value.trim());
  fd.append('enlace', $('a_link') ? $('a_link').value.trim() : '');
  fd.append('descripcion', $('a_desc').value.trim());
  fd.append('cronograma', JSON.stringify(cronograma));
  if (archivo) fd.append('imagen', archivo);
  else if (editando.agenda && quitarImagenAgenda) fd.append('imagen', '');

  try {
    if (editando.agenda) await pb.collection('agenda').update(editando.agenda, fd);
    else await pb.collection('agenda').create(fd);
    await cargarDatos();
    renderTodo();
    await limpiarForm('agenda');
    toast('Guardado');
  } catch (e) {
    toast(mensajeError(e, 'No se pudo guardar'), 'err');
  }
}

async function guardarOrden() {
  const titulo = $('o_titulo').value.trim();
  if (!titulo) { toast('Escribe un título', 'err'); return; }

  let archivo = $('o_file') ? $('o_file').files[0] : null;
  if (archivo) {
    if (!archivo.type.startsWith('image/')) {
      toast('La imagen debe ser JPG, PNG o WEBP', 'err');
      return;
    }
    if (archivo.size > 5 * 1024 * 1024) {
      toast('La imagen supera los 5 MB permitidos', 'err');
      return;
    }
    const original = archivo;
    archivo = await optimizarImagen(archivo);
    if (archivo !== original) toast('Imagen optimizada para carga rápida');
  }

  const fd = new FormData();
  fd.append('numero', $('o_numero').value.trim());
  fd.append('titulo', titulo);
  fd.append('descripcion', $('o_desc').value.trim());
  fd.append('instrucciones', $('o_instr').value.trim());
  fd.append('fecha', $('o_fecha').value.trim());
  fd.append('enlace', $('o_link') ? $('o_link').value.trim() : '');
  fd.append('momentos', JSON.stringify(leerMomentos()));
  fd.append('participantes', $('o_participantes').value.trim());
  fd.append('cita', $('o_cita').value.trim());
  fd.append('cita_autor', $('o_cita_autor').value.trim());
  if (archivo) fd.append('imagen', archivo);
  else if (editando.orden_combate && quitarImagenOrden) fd.append('imagen', '');

  try {
    if (editando.orden_combate) await pb.collection('orden_combate').update(editando.orden_combate, fd);
    else await pb.collection('orden_combate').create(fd);
    await cargarDatos();
    renderTodo();
    await limpiarForm('orden_combate');
    toast('Guardado');
  } catch (e) {
    toast(mensajeError(e, 'No se pudo guardar'), 'err');
  }
}

async function guardarEnVivo() {
  const titulo = $('e_titulo').value.trim();
  const url = $('e_url').value.trim();
  if (!titulo) { toast('Escribe un título', 'err'); return; }

  const payload = {
    titulo,
    plataforma: $('e_plat').value.trim(),
    url,
    descripcion: $('e_desc').value.trim(),
    activo: $('e_activo').value === 'si'
  };

  try {
    if (editando.envivo) await pb.collection('envivo').update(editando.envivo, payload);
    else await pb.collection('envivo').create(payload);
    await cargarDatos();
    renderTodo();
    await limpiarForm('envivo');
    toast('Guardado');
  } catch (e) {
    toast(mensajeError(e, 'No se pudo guardar'), 'err');
  }
}

async function guardarReglamento() {
  const titulo = $('r_titulo').value.trim();
  if (!titulo) { toast('Escribe un título', 'err'); return; }

  const fd = new FormData();
  fd.append('titulo', titulo);
  fd.append('descripcion', $('r_desc').value.trim());
  fd.append('enlace', $('r_url').value.trim());
  fd.append('texto', $('r_texto').value.trim());
  const archivo = $('r_file') && $('r_file').files[0];
  if (archivo) fd.append('archivo', archivo);

  try {
    if (editando.reglamentos) await pb.collection('reglamentos').update(editando.reglamentos, fd);
    else await pb.collection('reglamentos').create(fd);
    await cargarDatos();
    renderTodo();
    await limpiarForm('reglamentos');
    toast('Guardado');
  } catch (e) {
    toast(mensajeError(e, 'No se pudo guardar'), 'err');
  }
}

function normalizarUrlSubapp(valor) {
  let u = String(valor || '').trim();
  if (!u) return '';
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try {
    const x = new URL(u);
    x.hostname = x.hostname.replace(/\.+$/, '');
    return x.toString();
  } catch { return u; }
}

async function guardarSubapp() {
  const nombre = $('s_nombre').value.trim();
  const url = safeUrl(normalizarUrlSubapp($('s_url').value));
  if (!nombre || !url) { toast('Escribe el nombre y una URL válida', 'err'); return; }

  const payload = {
    nombre,
    icono: $('s_icono').value.trim() || '🔗',
    url,
    activo: true,
    destacado: !!$('s_destacado').checked
  };

  try {
    if (payload.destacado) {
      const otras = DB.subapps.filter((x) => x.destacado && x.id !== editando.subapps);
      await Promise.all(otras.map((x) => pb.collection('subapps').update(x.id, { destacado: false })));
    }
    if (editando.subapps) {
      await pb.collection('subapps').update(editando.subapps, payload);
    } else {
      await pb.collection('subapps').create(payload);
    }
    await cargarDatos();
    renderTodo();
    await limpiarForm('subapps');
    toast('Guardado');
  } catch (e) {
    toast(mensajeError(e, 'No se pudo guardar. Revisa la URL.'), 'err');
  }
}

async function enviarNotificacion() {
  const titulo = $('n_titulo').value.trim();
  const mensaje = $('n_mensaje').value.trim();
  if (!titulo || !mensaje) { toast('Escribe título y mensaje', 'err'); return; }

  const btn = $('n_send');
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = 'Enviando...';
  try {
    await pb.collection('notificaciones').create({ titulo, mensaje });
    $('n_titulo').value = '';
    $('n_mensaje').value = '';
    toast('Notificación enviada');
  } catch (e) {
    toast(mensajeError(e, 'No se pudo enviar la notificación'), 'err');
  } finally {
    btn.disabled = false;
    btn.innerHTML = original;
  }
}

/* ----------------------------------------------------------- subapps */
function abrirSubapp(id) {
  const s = DB.subapps.find((x) => x.id === id);
  if (!s) return;
  const u = safeUrl(s.url);
  if (!u) { toast('La URL de esta sub-app no es válida', 'err'); return; }

  subappActual = { ...s, url: u };
  $('subappTitle').textContent = s.nombre || 'Sub-app';
  const frame = $('subappFrame');
  frame.src = 'about:blank';
  go('subapp');
  setTimeout(() => { if (currentView === 'subapp') frame.src = u; }, 60);
}

function abrirPrimeraSubapp() {
  if (!DB.subapps.length) { toast('Todavía no hay sub-apps configuradas'); return; }
  const normal = DB.subapps.find((s) => !s.destacado && s.activo !== false) || DB.subapps.find((s) => !s.destacado);
  if (!normal) { toast('La sub-app está disponible en el botón de la galería'); return; }
  abrirSubapp(normal.id);
}

/* ------------------------------------------------------------ eventos */
function enlazarEventos() {
  aplicarSidebarColapsada();
  inicializarFormularioRegistro();

  const regUsername = $('regUsername');
  if (regUsername) {
    regUsername.addEventListener('input', () => {
      const limpio = regUsername.value.toLowerCase().replace(/[^a-z0-9._-]/g, '');
      if (regUsername.value !== limpio) regUsername.value = limpio;
    });
  }

  $('btnMenu').addEventListener('click', () => (sidebar.classList.contains('open') ? cerrarMenu() : abrirMenu()));
  overlay.addEventListener('click', cerrarMenu);

  $('collapseToggle').addEventListener('click', () => {
    const nueva = !document.body.classList.contains('sidebar-collapsed');
    document.body.classList.toggle('sidebar-collapsed', nueva);
    localStorage.setItem('mep_sidebar_collapsed', nueva ? '1' : '0');
    $('collapseToggle').setAttribute('aria-pressed', nueva ? 'true' : 'false');
  });

  document.querySelectorAll('.nav-head').forEach((head) => {
    head.addEventListener('click', () => head.parentElement.classList.toggle('open'));
    head.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); head.parentElement.classList.toggle('open'); }
    });
  });

  $('nav').addEventListener('click', (e) => {
    const item = e.target.closest('.nav-item');
    if (!item) return;
    if (item.dataset.link) { window.location.href = item.dataset.link; return; }
    if (item.dataset.subapp) { abrirSubapp(item.dataset.subapp); return; }
    if (item.dataset.view) go(item.dataset.view);
  });

  $('brand').addEventListener('click', () => go('galeria'));
  $('btnBack').addEventListener('click', goBack);

  document.addEventListener('click', (e) => {
    const agItem = e.target.closest('.ag-item');
    if (agItem) {
      if (e.target.closest('a, button, input, textarea, select')) return;
      const abierto = agItem.classList.toggle('open');
      agItem.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      return;
    }

    const miniOrden = e.target.closest('.orden-mini');
    if (miniOrden) {
      const o = DB.orden_combate.find((x) => x.id === miniOrden.dataset.ordenId);
      const actual = $('ordenActual');
      if (o && actual) { actual.innerHTML = itemOrden(o); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      return;
    }

    const ordZoom = e.target.closest('.orden-imgwrap[data-zoom]');
    if (ordZoom && !e.target.closest('a, button')) {
      abrirOrdenLb(ordZoom.dataset.zoom);
      return;
    }

    const umBackMuni = e.target.closest('[data-um-back-muni]');
    if (umBackMuni) { mostrarMunicipiosEstado(umBackMuni.dataset.umEstado); return; }
    const umBack = e.target.closest('[data-um-back]');
    if (umBack) { renderEstadosUsuarios(); return; }
    const umItem = e.target.closest('[data-um-estado]');
    if (umItem) {
      if (umItem.dataset.umMunicipio) mostrarUsuariosMunicipio(umItem.dataset.umEstado, umItem.dataset.umMunicipio);
      else mostrarMunicipiosEstado(umItem.dataset.umEstado);
      return;
    }

    const goto = e.target.closest('[data-goto]');
    if (goto) { go(goto.dataset.goto); return; }

    if (e.target.closest('[data-open-subapps]')) { abrirPrimeraSubapp(); return; }
    if (e.target.closest('#linkOpenAuth')) { e.preventDefault(); abrirModalAuth(); return; }
    if (e.target.closest('[data-retry]')) { recargarTodo(); return; }

    const authToggle = e.target.closest('[data-auth-toggle]');
    if (authToggle) {
      e.preventDefault();
      toggleAuthForms(authToggle.dataset.authToggle === 'register');
      return;
    }

    const passToggle = e.target.closest('[data-toggle-pass]');
    if (passToggle) { togglePassword(passToggle.dataset.togglePass, passToggle); return; }

    const play = e.target.closest('[data-play]');
    if (play) {
      e.preventDefault();
      abrirLightbox(Number(play.dataset.play));
      return;
    }

    const gal = e.target.closest('[data-gal]');
    if (gal) { abrirLightbox(Number(gal.dataset.gal)); return; }

    if (e.target.closest('#lbClose')) { cerrarLightbox(); return; }
    if (e.target.closest('#lbPrev')) { moverLightbox(-1); return; }
    if (e.target.closest('#lbNext')) { moverLightbox(1); return; }
    if (e.target.id === 'lightbox' || e.target.id === 'lbStage') { cerrarLightbox(); return; }

    const accion = e.target.closest('[data-action]');
    if (!accion) return;
    const { action, type, id, userid, usuario } = accion.dataset;
    if (action === 'del') eliminarItem(type, id);
    else if (action === 'edit') cargarParaEditar(type, id);
    else if (action === 'ban') banearUsuario(userid, usuario);
    else if (action === 'unban') desbloquearUsuario(id, usuario);
  });

  document.addEventListener('keydown', (e) => {
    if ($('lightbox') && $('lightbox').classList.contains('open')) {
      if (e.key === 'Escape') { cerrarLightbox(); return; }
      if (e.key === 'ArrowLeft') { moverLightbox(-1); return; }
      if (e.key === 'ArrowRight') { moverLightbox(1); return; }
      if (e.key === 'Tab') return;
    }
    if (e.key === 'Escape') {
      if (document.querySelector('.modal-overlay.show')) { cerrarTodosLosModales(); return; }
      cerrarMenu();
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-goto],[role="button"].nav-item,.gal-card,.ag-item')) {
      e.preventDefault();
      if (e.target.dataset.goto) go(e.target.dataset.goto);
      else if (e.target.dataset.gal !== undefined) abrirLightbox(Number(e.target.dataset.gal));
      else if (e.target.dataset.link) window.location.href = e.target.dataset.link;
      else if (e.target.dataset.subapp) abrirSubapp(e.target.dataset.subapp);
      else if (e.target.classList.contains('ag-item')) {
        const abierto = e.target.classList.toggle('open');
        e.target.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      }
    }
  });

  /* visor: cerrar al tocar fuera y deslizar en móvil */
  (() => {
    const lb = $('lightbox');
    if (!lb) return;
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0]?.clientX ?? null; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = (e.changedTouches[0]?.clientX ?? x0) - x0;
      x0 = null;
      if (Math.abs(dx) > 50) moverLightbox(dx > 0 ? -1 : 1);
    }, { passive: true });
  })();

  /* auth */
  $('btnLogin').addEventListener('click', abrirModalAuth);
  $('authModalClose').addEventListener('click', () => cerrarModal('authModal'));
  $('profileModalClose').addEventListener('click', () => cerrarModal('profileModal'));
  $('btnLogout').addEventListener('click', cerrarSesion);
  $('logoutBtnAdmin').addEventListener('click', cerrarSesion);
  $('intranetLogoutBtn').addEventListener('click', () => { cerrarSesion(); toast('Sesión cerrada'); });

  $('btnProfile').addEventListener('click', () => {
    if (!currentUser) return;
    $('profFoto').src = avatarUsuario(currentUser, 192);
    $('profNombre').textContent = currentUser.nombre_completo || '';
    $('profCargo').textContent = currentUser.cargo || '';
    $('profEstado').textContent = currentUser.estado || '—';
    $('profMunicipio').textContent = currentUser.municipio || '—';
    $('profRole').textContent = currentUser.role || 'municipal';
    abrirModal('profileModal');
  });

  $('loginForm').addEventListener('submit', iniciarSesion);
  $('registerForm').addEventListener('submit', registrarUsuario);

  /* chat */
  $('chatDestino').addEventListener('change', aplicarDestinoChat);
  $('chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    enviarMensaje($('chatInput').value, $('chatInput'));
  });
  $('adminChatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    enviarMensaje($('adminChatInput').value, $('adminChatInput'));
  });

  /* intranet */
  $('intranetLoginForm').addEventListener('submit', entrarIntranet);
  $('intranetRecipient').addEventListener('change', () => {
    const dest = $('intranetRecipient').value;
    const input = $('intranetChatInput');
    const btn = $('intranetSendBtn');

    input.disabled = !dest;
    btn.disabled = !dest;

    if (dest) {
      input.focus();
      renderIntranetChat();
      suscribirIntranet(dest);
    } else {
      $('intranetChatBox').innerHTML = vacioChat('Selecciona un destinatario', 'Elige a otro administrador de la lista para ver la conversación privada.');
      desuscribirIntranet();
    }
  });

  $('btnAttachFile').addEventListener('click', () => $('intranetFile').click());
  $('intranetFile').addEventListener('change', () => {
    const f = $('intranetFile').files[0];
    const label = $('intranetFileName');
    if (f) {
      if (f.size > 10 * 1024 * 1024) {
        toast('El PDF supera los 10 MB', 'err');
        $('intranetFile').value = '';
        label.style.display = 'none';
        return;
      }
      label.textContent = `Adjunto: ${f.name}`;
      label.style.display = 'block';
    } else {
      label.style.display = 'none';
    }
  });

  $('intranetChatForm').addEventListener('submit', enviarIntranet);

  /* admin */
  $('g_save').addEventListener('click', guardarGaleria);
  $('galeriaAvisoBtn').addEventListener('click', () => {
    irAdminSeccion('galeria');
    limpiarForm('galeria');
    abrirSheetPorTipo('galeria');
    setTimeout(() => { const t = $('g_titulo'); if (t) t.focus({ preventScroll: true }); }, 350);
  });
  $('a_save').addEventListener('click', guardarAgenda);
  $('a_addHora').addEventListener('click', () => {
    const actuales = ($('a_horarios')?.querySelectorAll('.crono-row').length) || 0;
    if (actuales >= 5) { toast('Máximo 5 sub-actividades por actividad', 'err'); return; }
    agregarFilaHorario();
  });
  $('a_horarios').addEventListener('click', (e) => {
    const del = e.target.closest('.crono-del');
    if (del) { del.closest('.crono-row')?.remove(); renumerarYEstadoCronograma(); }
  });
  $('a_file').addEventListener('change', () => {
    const f = $('a_file').files[0];
    const prev = $('a_imgPreview');
    if (!f || !prev) return;
    if (!f.type.startsWith('image/')) {
      toast('Selecciona una imagen (JPG, PNG o WEBP)', 'err');
      $('a_file').value = '';
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast('La imagen supera los 5 MB permitidos', 'err');
      $('a_file').value = '';
      return;
    }
    quitarImagenAgenda = false;
    prev.src = URL.createObjectURL(f);
    $('a_imgWrap').hidden = false;
    $('a_quitarImg').hidden = false;
  });
  $('a_quitarImg').addEventListener('click', () => {
    quitarImagenAgenda = true;
    $('a_file').value = '';
    mostrarImagenAgenda('');
  });
  $('e_save').addEventListener('click', guardarEnVivo);
  $('r_save').addEventListener('click', guardarReglamento);
  $('s_save').addEventListener('click', guardarSubapp);
  $('n_send').addEventListener('click', enviarNotificacion);
  $('o_save').addEventListener('click', guardarOrden);
  $('o_addMomento').addEventListener('click', () => agregarFilaMomento());
  $('o_momentos').addEventListener('click', (e) => {
    const del = e.target.closest('.m-del');
    if (del) { del.closest('.m-row')?.remove(); renumerarMomentos(); }
  });
  $('o_file').addEventListener('change', () => {
    const f = $('o_file').files[0];
    const prev = $('o_imgPreview');
    if (!f || !prev) return;
    if (!f.type.startsWith('image/')) {
      toast('Selecciona una imagen (JPG, PNG o WEBP)', 'err');
      $('o_file').value = '';
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast('La imagen supera los 5 MB permitidos', 'err');
      $('o_file').value = '';
      return;
    }
    quitarImagenOrden = false;
    prev.src = URL.createObjectURL(f);
    $('o_imgWrap').hidden = false;
    $('o_quitarImg').hidden = false;
  });
  $('o_quitarImg').addEventListener('click', () => {
    quitarImagenOrden = true;
    $('o_file').value = '';
    mostrarImagenOrden('');
  });

  /* editor split-screen de orden de combate */
  $('eo_volver').addEventListener('click', cerrarEditorOrden);
  $('eo_ejemplo').addEventListener('click', cargarEjemploOrden);
  $('eo_descargar').addEventListener('click', descargarImagenOrden);
  $('eo_publicar').addEventListener('click', guardarPublicarOrden);
  $('eo_addMomento').addEventListener('click', () => { agregarFilaEoMomento(); renderPreviewOrden(); });
  $('eo_addDest').addEventListener('click', () => { agregarFilaEoDest(); renderPreviewOrden(); });
  $('eo_addPunto').addEventListener('click', () => { agregarFilaEoPunto(); renderPreviewOrden(); });
  ['eo_momentos', 'eo_destinatarios', 'eo_puntos'].forEach((id) => {
    $(id).addEventListener('click', (e) => {
      const del = e.target.closest('.eo-del');
      if (!del) return;
      del.closest('.eo-row')?.remove();
      renumerarEoFilas();
      renderPreviewOrden();
    });
  });
  const eoForm = document.querySelector('.editor-form');
  if (eoForm) eoForm.addEventListener('input', () => renderPreviewOrden());
  $('ordenLbCerrar').addEventListener('click', cerrarOrdenLb);
  $('ordenLb').addEventListener('click', (e) => { if (e.target === e.currentTarget) cerrarOrdenLb(); });

  [['g_cancel', 'galeria'], ['a_cancel', 'agenda'], ['e_cancel', 'envivo'], ['r_cancel', 'reglamentos'], ['s_cancel', 'subapps'], ['o_cancel', 'orden_combate']]
    .forEach(([id, tipo]) => $(id).addEventListener('click', () => limpiarForm(tipo)));

  /* navegación del dashboard (tiles, paneles, sheets, confirmación) */
  $('adminTiles').addEventListener('click', (e) => {
    const tile = e.target.closest('[data-admin-seccion]');
    if (tile) irAdminSeccion(tile.dataset.adminSeccion);
  });
  document.querySelectorAll('[data-back-admin]').forEach((b) => b.addEventListener('click', volverAdmin));
  document.querySelectorAll('[data-admin-add]').forEach((b) => b.addEventListener('click', () => {
    const tipo = b.dataset.adminAdd;
    if (tipo === 'orden_combate') { abrirEditorOrden(); return; }
    limpiarForm(tipo);
    abrirSheetPorTipo(tipo);
  }));
  document.querySelectorAll('[data-close-sheet]').forEach((b) => b.addEventListener('click', (e) => {
    const overlay = b.closest('.sheet-overlay');
    if (overlay) cerrarSheet(overlay.id);
  }));
  document.querySelectorAll('.sheet-overlay').forEach((ov) => {
    ov.addEventListener('click', (e) => {
      if (e.target === ov) cerrarSheet(ov.id);
    });
  });
  $('confirmOk').addEventListener('click', () => {
    if (confirmarResolver) { const r = confirmarResolver; confirmarResolver = null; r(true); }
    cerrarSheet('confirmSheet');
  });
  $('confirmCancel').addEventListener('click', () => {
    if (confirmarResolver) { const r = confirmarResolver; confirmarResolver = null; r(false); }
    cerrarSheet('confirmSheet');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if ($('ordenLb') && $('ordenLb').classList.contains('show')) { cerrarOrdenLb(); return; }
    if ($('editorOrden') && $('editorOrden').classList.contains('show')) { cerrarEditorOrden(); return; }
    const sheet = document.querySelector('.sheet-overlay.show');
    if (!sheet) return;
    if (sheet.id === 'confirmSheet' && confirmarResolver) {
      const r = confirmarResolver; confirmarResolver = null; r(false);
    }
    cerrarSheet(sheet.id);
  });

  $('btnEnableNotifications').addEventListener('click', activarNotificaciones);

  /* carrusel */
  $('carouselPrev').addEventListener('click', () => { aplicarIndice(cIdx - 1); iniciarAutoplay(); });
  $('carouselNext').addEventListener('click', () => { aplicarIndice(cIdx + 1); iniciarAutoplay(); });
  $('carouselDots').addEventListener('click', (e) => {
    const dot = e.target.closest('[data-dot]');
    if (!dot) return;
    aplicarIndice(Number(dot.dataset.dot));
    iniciarAutoplay();
  });

  const wrap = $('carouselWrap');
  wrap.addEventListener('mouseenter', () => { cPausado = true; pararAutoplay(); });
  wrap.addEventListener('mouseleave', () => { cPausado = false; iniciarAutoplay(); });
  wrap.addEventListener('focusin', () => { cPausado = true; pararAutoplay(); });
  wrap.addEventListener('focusout', () => { cPausado = false; iniciarAutoplay(); });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pararAutoplay();
    else iniciarAutoplay();
  });

  /* subapp */
  $('subappBack').addEventListener('click', goBack);
  $('subappOpen').addEventListener('click', () => {
    const u = subappActual && safeUrl(subappActual.url);
    if (u) window.open(u, '_blank', 'noopener,noreferrer');
  });

  /* términos */
  $('acceptTermsBtn').addEventListener('click', () => {
    localStorage.setItem('mep_terms_accepted_v1', 'true');
    cerrarModal('termsModal');
  });

  /* historial */
  window.addEventListener('popstate', (e) => {
    const v = (e.state && e.state.view) || vistaDeHash();
    go(v, { push: false });
  });

  window.addEventListener('unhandledrejection', (e) => {
    console.error('Promesa rechazada:', e.reason);
  });

  /* instalación PWA */
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    instalarEvento = e;
    if (localStorage.getItem('mep_install_dismissed') !== '1') $('installBar').classList.add('show');
  });
  $('installOk').addEventListener('click', async () => {
    $('installBar').classList.remove('show');
    if (!instalarEvento) return;
    instalarEvento.prompt();
    try { await instalarEvento.userChoice; } catch { }
    instalarEvento = null;
  });
  $('installNo').addEventListener('click', () => {
    localStorage.setItem('mep_install_dismissed', '1');
    $('installBar').classList.remove('show');
  });
  window.addEventListener('appinstalled', () => {
    localStorage.setItem('mep_install_dismissed', '1');
    $('installBar').classList.remove('show');
  });
}

/* ------------------------------------------------- formulario de registro */
function inicializarFormularioRegistro() {
  const selEstado = $('regEstado');
  const selMunicipio = $('regMunicipio');
  if (!selEstado || !selMunicipio) return;

  if (selEstado.options.length <= 1) {
    Object.keys(VENEZUELA_DATA)
      .sort((a, b) => a.localeCompare(b, 'es'))
      .forEach((estado) => {
        const opt = document.createElement('option');
        opt.value = estado;
        opt.textContent = estado;
        selEstado.appendChild(opt);
      });
  }

  selEstado.addEventListener('change', () => {
    const estado = selEstado.value;
    const municipios = (VENEZUELA_DATA[estado] || []).slice().sort((a, b) => a.localeCompare(b, 'es'));

    selMunicipio.innerHTML = '<option value="">Selecciona...</option>';

    if (!municipios.length) {
      selMunicipio.disabled = true;
      selMunicipio.innerHTML = '<option value="">Elige un estado</option>';
      return;
    }

    municipios.forEach((municipio) => {
      const opt = document.createElement('option');
      opt.value = municipio;
      opt.textContent = municipio;
      selMunicipio.appendChild(opt);
    });
    selMunicipio.disabled = false;
  });
}

/* ---------------------------------------------------------------- auth */
const LOGIN_POR_USERNAME = true;

function identidadLogin(valor) {
  const v = String(valor || '').trim().toLowerCase();
  if (!v) return '';
  if (LOGIN_POR_USERNAME) return v;
  return v.includes('@') ? v : v + '@mep.local';
}

function abrirModalAuth() {
  $('authError').classList.remove('show');
  abrirModal('authModal');
  toggleAuthForms(false);
}

function toggleAuthForms(esRegistro) {
  $('loginForm').style.display = esRegistro ? 'none' : 'block';
  $('registerForm').style.display = esRegistro ? 'block' : 'none';
  $('authModalTitle').textContent = esRegistro ? 'Registro de Usuario' : 'Ingresar';
  $('authModalSubtitle').textContent = esRegistro ? 'Completa tus datos para unirte al movimiento' : 'Accede a tu cuenta';
  $('authError').classList.remove('show');
}

function togglePassword(inputId, btn) {
  const input = $(inputId);
  if (!input) return;
  const icon = btn.querySelector('use');
  const ver = input.type === 'password';
  input.type = ver ? 'text' : 'password';
  if (icon) icon.setAttribute('href', ver ? '#i-eye-off' : '#i-eye');
  btn.setAttribute('aria-pressed', ver ? 'true' : 'false');
}

function mostrarErrorAuth(msg) {
  $('authErrorText').textContent = msg;
  $('authError').classList.add('show');
}

async function iniciarSesion(e) {
  e.preventDefault();
  const identidad = identidadLogin($('loginEmail').value);
  const pass = $('loginPass').value;
  const btn = e.target.querySelector('button[type="submit"]');
  if (!identidad || !pass) { mostrarErrorAuth('Completa usuario y contraseña.'); return; }

  btn.disabled = true;
  btn.textContent = 'Verificando...';

  try {
    const auth = await pb.collection('users').authWithPassword(identidad, pass);
    const rec = auth.record || auth.user || authRecord();
    aplicarSesion(rec);
    cerrarModal('authModal');
    $('loginPass').value = '';
    toast(isAdmin ? 'Bienvenido, administrador' : 'Bienvenido al movimiento');
    go(isAdmin ? 'admin' : 'inicio');
  } catch (err) {
    if (err && err.status === 400) mostrarErrorAuth('Credenciales incorrectas o cuenta inexistente.');
    else if (err && err.status === 429) mostrarErrorAuth('Demasiados intentos. Espera un minuto.');
    else mostrarErrorAuth(mensajeError(err, 'No se pudo iniciar sesión. Revisa tu conexión.'));
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-lock"/></svg>Iniciar Sesión';
  }
}

async function registrarUsuario(e) {
  e.preventDefault();

  const nombre = $('regName').value.trim();
  const username = $('regUsername').value.trim().toLowerCase();
  const pass = $('regPass').value;

  if (!nombre) {
    mostrarErrorAuth('Escribe tu nombre completo.');
    return;
  }
  if (!/^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$/.test(username) || username.includes('..')) {
    mostrarErrorAuth('El usuario debe tener entre 3 y 30 caracteres, empezar y terminar con letra o número, sin puntos dobles, y usar solo minúsculas, números, punto, guion o guion bajo.');
    return;
  }
  if (pass !== $('regPassConfirm').value) {
    mostrarErrorAuth('Las contraseñas no coinciden.');
    return;
  }

  let foto = $('regFoto').files[0];
  if (foto) {
    if (!foto.type || !foto.type.startsWith('image/')) {
      mostrarErrorAuth('El archivo debe ser una imagen (JPG, PNG, WEBP).');
      return;
    }
    if (foto.size > 5 * 1024 * 1024) {
      mostrarErrorAuth('La foto pesa más de 5 MB. Usa una imagen más pequeña.');
      return;
    }
    foto = await optimizarImagen(foto);
  }

  const btn = e.target.querySelector('button[type="submit"]');
  const textoOriginal = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = 'Creando cuenta...';

  const fd = new FormData();
  fd.append('username', username);
  fd.append('email', username + '@mep.local');
  fd.append('password', pass);
  fd.append('passwordConfirm', pass);
  fd.append('nombre_completo', nombre);
  fd.append('name', nombre);
  fd.append('estado', $('regEstado').value);
  fd.append('municipio', $('regMunicipio').value);
  fd.append('telefono', $('regTelefono').value.trim());
  if (foto) fd.append('foto', foto);

  try {
    await pb.collection('users').create(fd);
    toggleAuthForms(false);
    $('loginEmail').value = username;
    $('authModalTitle').textContent = 'Cuenta creada';
    $('authModalSubtitle').textContent = `Tu usuario es "${username}". Ya puedes entrar con él y tu contraseña.`;
    $('loginPass').focus();
    toast(`Cuenta creada. Tu usuario es: ${username}`);
  } catch (err) {
    console.error('Registro falló:', err && err.status, err && err.response);

    const data = (err && err.response && err.response.data) || {};
    const servidor = (err && err.response && err.response.message) || '';
    let msg = '';

    if (data.username && data.username.code === 'validation_not_unique') msg = 'Ese usuario ya existe. Elige otro.';
    else if (data.email && data.email.code === 'validation_not_unique') msg = 'Ese usuario ya existe. Elige otro.';
    else if (data.username) msg = 'El usuario no es válido: 3 a 30 caracteres, minúsculas y sin espacios.';
    else if (data.email) msg = 'El usuario no es válido. Revisa los caracteres.';
    else if (data.passwordConfirm) msg = 'Las contraseñas no coinciden.';
    else if (data.password) msg = 'La contraseña debe tener al menos 8 caracteres.';
    else if (data.foto) msg = 'No se pudo subir la foto (imagen de hasta 5 MB).';
    else if (data.telefono) msg = 'Revisa el número de teléfono.';
    else if (data.estado || data.municipio) msg = 'Selecciona estado y municipio.';
    else if (data.nombre_completo) msg = 'Escribe tu nombre completo.';
    else if (err && err.status === 0) msg = 'Sin conexión con el servidor. Revisa tu red.';
    else if (err && err.status === 403) msg = 'El registro no está permitido en este momento.';
    else if (servidor && !/failed to create/i.test(servidor)) msg = servidor;
    else msg = 'No se pudo registrar. Revisa los datos e inténtalo de nuevo.';

    mostrarErrorAuth(msg);
  } finally {
    btn.disabled = false;
    btn.innerHTML = textoOriginal;
  }
}

function cerrarSesion() {
  pb.authStore.clear();
  cerrarTodosLosModales();
  cerrarSheets();
  volverAdmin();
  limpiarSesionUI();
  $('authError').classList.remove('show');
  toast('Sesión cerrada');
  go('galeria', { push: false });
}

async function entrarIntranet(e) {
  e.preventDefault();
  const identidad = identidadLogin($('intranetEmail').value);
  const pass = $('intranetPass').value;
  const btn = $('intranetLoginBtn');
  btn.disabled = true;

  try {
    const auth = await pb.collection('users').authWithPassword(identidad, pass);
    const rec = auth.record || auth.user || authRecord();
    aplicarSesion(rec);
    if (!isAdmin) { toast('Esta cuenta no tiene acceso a la intranet', 'err'); pb.authStore.clear(); limpiarSesionUI(); return; }
    $('intranetPass').value = '';
    toast('Acceso concedido');
    checkIntranetAuth();
  } catch (err) {
    toast(mensajeError(err, 'Credenciales incorrectas'), 'err');
  } finally {
    btn.disabled = false;
  }
}

async function enviarIntranet(e) {
  e.preventDefault();
  const input = $('intranetChatInput');
  const fileInput = $('intranetFile');
  const dest = $('intranetRecipient').value;
  const texto = input.value.trim();
  const archivo = fileInput.files[0];

  if (!currentUser || !dest) return;
  if (!texto && !archivo) return;

  const btn = $('intranetSendBtn');
  btn.disabled = true;
  btn.textContent = 'Enviando...';

  const fd = new FormData();
  fd.append('usuario', currentUser.nombre_completo || 'Dirigente');
  fd.append('user_id', currentUser.id);
  fd.append('destinatario', dest);
  if (texto) fd.append('texto', texto);
  if (archivo) fd.append('archivo', archivo);

  try {
    await pb.collection('chat_intranet').create(fd);
    input.value = '';
    fileInput.value = '';
    $('intranetFileName').style.display = 'none';
    await renderIntranetChat();
  } catch (err) {
    toast(mensajeError(err, 'No se pudo enviar el mensaje'), 'err');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-chat"/></svg>Enviar';
  }
}

/* ----------------------------------------------------------------- PWA */
function registrarSW() {
  if (!('serviceWorker' in navigator)) return;

  const teniaControl = !!navigator.serviceWorker.controller;
  let recargando = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!teniaControl || recargando) return;
    recargando = true;
    toast('Actualizando a la nueva versión…');
    setTimeout(() => location.reload(), 900);
  });

  navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch((e) => console.warn('Service worker:', e));
}

function mostrarTerminos() {
  if (localStorage.getItem('mep_terms_accepted_v1') === 'true') return;
  abrirModal('termsModal');
}

/* -------------------------------------------------------------- arranque */
function renderTodo() {
  renderNavSubapps();
  renderEventoFab();
  renderInicio();
  renderAgenda();
  renderReglamentos();
  renderGaleria();
  renderCarrusel();
  renderEnVivo();
  renderOrden();
  if (isAdmin) renderAdminListas();
  renderAvisoGaleria();
}

async function recargarTodo() {
  await cargarDatos();
  renderTodo();
}

async function init() {
  enlazarEventos();

  await cargarDatos();
  renderTodo();

  if (pb.authStore.isValid) {
    const rec = authRecord();
    if (rec) { aplicarSesion(rec); refrescarSesion(); }
    else { pb.authStore.clear(); limpiarSesionUI(); }
  } else {
    limpiarSesionUI();
  }

  suscribirNotificaciones();
  go(vistaDeHash(), { push: false });
  mostrarTerminos();
  registrarSW();

  pb.authStore.onChange((token, model) => {
    const rec = model || authRecord();
    if (token && pb.authStore.isValid && rec) {
      if (!currentUser || currentUser.id !== rec.id || currentUser.role !== rec.role) aplicarSesion(rec);
    } else if (currentUser) {
      limpiarSesionUI();
      go('galeria', { push: false });
    }
  });
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && pb.authStore.isValid && currentUser) refrescarSesion();
});

init();
