const $ = (q) => document.querySelector(q);
const $$ = (q) => document.querySelectorAll(q);

// Textos desde config.js
$$('[data-texto]').forEach(el => {
  el.textContent = el.dataset.texto.split('.').reduce((o, k) => o[k], CONFIG);
});
$$('[data-mapa]').forEach(a => a.href = CONFIG[a.dataset.mapa].mapa);
$('#whatsapp').href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.mensaje)}`;

const fiesta = new Date(CONFIG.fecha);
const larga = new Intl.DateTimeFormat('es-AR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: CONFIG.zona
}).format(fiesta);
$$('.fecha-larga').forEach(el => el.textContent = larga.charAt(0).toUpperCase() + larga.slice(1));

$$('.dia').forEach(el => el.textContent = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: CONFIG.zona }).format(fiesta).replace(/de (\p{L})/u, (x, c) => 'de ' + c.toUpperCase()));

// Imágenes: busca img/<nombre>.png, .jpg, .jpeg o .webp
if (CONFIG.mostrarGuias) document.body.classList.add('guias');
$$('[data-img]').forEach(hueco => {
  const base = hueco.dataset.img;
  const ext = ['png', 'jpg', 'jpeg', 'webp', 'PNG', 'JPG', 'JPEG'];
  hueco.dataset.ruta = `${base}.png`;
  (function probar(i) {
    if (i >= ext.length) return;
    const img = new Image();
    img.alt = '';
    img.onload = () => { hueco.replaceChildren(img); hueco.classList.add('lista'); };
    img.onerror = () => probar(i + 1);
    img.src = `${base}.${ext[i]}`;
  })(0);
});

// Cuenta regresiva
function contar() {
  let t = Math.max(0, Math.floor((fiesta - Date.now()) / 1000));
  if (!t) $('#falta').textContent = '¡Llegó el gran día!';
  $('#d').textContent = Math.floor(t / 86400);
  $('#h').textContent = String(Math.floor(t / 3600) % 24).padStart(2, '0');
  $('#m').textContent = String(Math.floor(t / 60) % 60).padStart(2, '0');
  $('#s').textContent = String(t % 60).padStart(2, '0');
}
contar();
setInterval(contar, 1000);

// Hojas, luciérnagas y mariposas
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
function crear(clase, cantidad) {
  for (let i = 0; i < cantidad; i++) {
    const e = document.createElement('i');
    e.className = clase;
    e.style.setProperty('--x', Math.random() * 100 + 'vw');
    e.style.setProperty('--y', Math.random() * 100 + 'vh');
    e.style.setProperty('--t', 8 + Math.random() * 10 + 's');
    e.style.setProperty('--r', -Math.random() * 18 + 's');
    e.style.setProperty('--k', 0.6 + Math.random() * 0.8);
    $('#ambiente').append(e);
  }
}
if (!quieto) { crear('hoja', 10); crear('petalo', 10); crear('brillo', 30); crear('luz', 16); crear('mariposa', 4); }

// Abrir invitación + música
const musica = $('#musica'), sonido = $('#sonido');
$('#abrir').addEventListener('click', () => {
  document.body.classList.remove('cerrada');
  $('#invitacion').inert = false;
  $('#portada').inert = true;
  sonido.hidden = false;
  musica.play().catch(() => sonido.classList.add('pausa'));
});
function alternar() {
  if (musica.paused) musica.play().then(() => sonido.classList.remove('pausa')).catch(() => {});
  else { musica.pause(); sonido.classList.add('pausa'); }
}
sonido.addEventListener('click', alternar);
$('#tocar').addEventListener('click', alternar);
musica.addEventListener('play', () => $('#tocar').textContent = '❚❚');
musica.addEventListener('pause', () => $('#tocar').textContent = '▶');

// Aparición al hacer scroll
const ojo = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting && !document.body.classList.contains('cerrada')) e.target.classList.add('visible');
}), { threshold: 0.12 });
$$('.revela').forEach(el => ojo.observe(el));
$('#abrir').addEventListener('click', () => $$('.revela').forEach(el => { ojo.unobserve(el); ojo.observe(el); }));

// "hs" más pequeño que los números
$$('.hora').forEach(el => el.innerHTML = el.textContent.replace(/\s*hs\.?$/i, ' <small>hs</small>'));
