/* =========================================================
   El jardín de Naomi — lógica del sitio
   (el contenido se edita en canciones.js)
   ========================================================= */

const $ = (s) => document.querySelector(s);
const CLAVE = "jardin-naomi-abiertas";
const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => 1 - Math.pow(1 - x, 3);
const dobleFrame = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));

function leerAbiertas() {
  try { return new Set(JSON.parse(localStorage.getItem(CLAVE) || "[]")); }
  catch { return new Set(); }
}
function guardarAbiertas(set) {
  try { localStorage.setItem(CLAVE, JSON.stringify([...set])); } catch {}
}

/* Efecto de escritura; tocar el texto lo completa al instante */
function escribir(el, texto, vel = 24) {
  if (el._cancelar) el._cancelar();
  let i = 0, vivo = true, timer;
  el.textContent = "";
  const paso = () => {
    if (!vivo) return;
    i++;
    el.textContent = texto.slice(0, i);
    if (i < texto.length) {
      const ch = texto[i - 1];
      timer = setTimeout(paso, ".,:;!?\n".includes(ch) ? vel * 8 : vel);
    }
  };
  const terminar = () => { vivo = false; clearTimeout(timer); el.textContent = texto; };
  el._cancelar = () => { vivo = false; clearTimeout(timer); };
  el.onclick = terminar;
  if (reducido) terminar(); else timer = setTimeout(paso, vel);
}

/* =========================================================
   Flores en SVG
   ========================================================= */
let uid = 0;

const FORMAS = {
  redondo: (L, W) => `M0 0C${W} ${-L * .25} ${W * .95} ${-L * .92} 0 ${-L}C${-W * .95} ${-L * .92} ${-W} ${-L * .25} 0 0Z`,
  muesca: (L, W) => `M0 0C${W} ${-L * .3} ${W * 1.05} ${-L * .82} ${W * .55} ${-L}Q${W * .2} ${-L * .86} 0 ${-L * .9}Q${-W * .2} ${-L * .86} ${-W * .55} ${-L}C${-W * 1.05} ${-L * .82} ${-W} ${-L * .3} 0 0Z`,
  copa: (L, W) => `M0 0C${W * 1.15} ${-L * .2} ${W * 1.1} ${-L * .78} ${W * .38} ${-L}Q0 ${-L * .86} ${-W * .38} ${-L}C${-W * 1.1} ${-L * .78} ${-W * 1.15} ${-L * .2} 0 0Z`,
};

const ESPECIES = {
  peonia: {
    capas: [
      { n: 8, L: 31, W: 18, forma: "redondo", g: ["--rosa-medio", "--peonia"], off: 0 },
      { n: 7, L: 24, W: 14, forma: "redondo", g: ["--rosa", "--peonia"], off: 22 },
      { n: 6, L: 15, W: 10, forma: "redondo", g: ["--rosa", "--rosa-medio"], off: 8 },
    ],
    centro: () => `<circle r="4.5" style="fill:var(--polen)"/><circle r="2" style="fill:var(--rosa)"/>`,
  },
  cosmos: {
    capas: [{ n: 8, L: 32, W: 12, forma: "muesca", g: ["--rosa", "--peonia"], off: 0 }],
    centro: () => `<circle r="6.5" style="fill:var(--polen)"/>` +
      Array.from({ length: 9 }, (_, k) => {
        const a = (k / 9) * Math.PI * 2;
        return `<circle cx="${(Math.cos(a) * 4.2).toFixed(2)}" cy="${(Math.sin(a) * 4.2).toFixed(2)}" r="1" style="fill:var(--tinta);opacity:.45"/>`;
      }).join(""),
  },
  margarita: {
    capas: [{ n: 16, L: 29, W: 5.2, forma: "redondo", g: ["--peonia", "--blanco-petalo"], off: 0 }],
    centro: () => `<circle r="7.5" style="fill:var(--polen)"/><circle r="7.5" style="fill:none;stroke:var(--tinta);stroke-opacity:.15;stroke-width:1.5"/>`,
  },
  anemona: {
    capas: [
      { n: 6, L: 28, W: 19, forma: "redondo", g: ["--rosa", "--peonia"], off: 0 },
      { n: 6, L: 17, W: 11, forma: "redondo", g: ["--rosa", "--rosa-medio"], off: 30 },
    ],
    centro: () => `<circle r="6" style="fill:var(--tinta)"/>` +
      Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return `<circle cx="${(Math.cos(a) * 8).toFixed(2)}" cy="${(Math.sin(a) * 8).toFixed(2)}" r="1.1" style="fill:var(--tinta)"/>`;
      }).join(""),
  },
  tulipan: {
    giros: [-30, 30, -11, 11, 0],
    capa: { L: 33, W: 13, forma: "copa", g: ["--rosa", "--peonia"] },
    centro: () => "",
  },
};
const TIPOS = ["peonia", "cosmos", "margarita", "anemona", "tulipan"];

function grad(id, base, punta) {
  return `<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" style="stop-color:var(${base})"/><stop offset="1" style="stop-color:var(${punta})"/></linearGradient>`;
}

function petalo(d, L, fill, rot, i) {
  return `<g class="p" style="--r:${rot.toFixed(1)}deg;--i:${i}">` +
    `<path d="${d}" style="fill:url(#${fill})"/>` +
    `<path d="M0 -3L0 ${(-L * .72).toFixed(1)}" style="stroke:var(--tinta);stroke-opacity:.09;stroke-width:.7;fill:none"/></g>`;
}

/* Devuelve { defs, html } de la cabeza de una flor centrada en 0,0 */
function cabeza(tipo) {
  const e = ESPECIES[tipo];
  const id = "g" + (uid++);
  let defs = "", html = "", i = 0;
  if (e.giros) {
    defs += grad(id + "a", ...e.capa.g);
    defs += grad(id + "b", "--rosa", "--rosa-medio");
    const d = FORMAS[e.capa.forma](e.capa.L, e.capa.W);
    e.giros.forEach((r, k) => (html += petalo(d, e.capa.L, k >= 2 && k < 4 ? id + "b" : id + "a", r, i++)));
  } else {
    e.capas.forEach((c, li) => {
      defs += grad(id + li, ...c.g);
      const d = FORMAS[c.forma](c.L, c.W);
      for (let k = 0; k < c.n; k++) html += petalo(d, c.L, id + li, (360 / c.n) * k + c.off, i++);
    });
  }
  const boton = `<g class="boton">
    <path d="M0 4C9 -2 8.5 -17 0 -25C-8.5 -17 -9 -2 0 4Z" style="fill:var(--rosa-medio)"/>
    <path d="M0 4C-6 0 -9.5 -8 -7.5 -14C-4 -7 -2 -3 0 4ZM0 4C6 0 9.5 -8 7.5 -14C4 -7 2 -3 0 4Z" style="fill:var(--salvia)"/></g>`;
  return { defs, html: `<g class="cabeza">${html}<g class="centro">${e.centro()}</g>${boton}</g>` };
}

/* Flor completa con tallo, 120 × 170 */
function florSVG(tipo, { semilla = 0, abierta = false, creciendo = false } = {}) {
  const c = cabeza(tipo);
  const curva = [-9, 7, -5, 10, -7][semilla % 5];
  const yCab = tipo === "tulipan" ? 76 : 58;
  const hojas = [
    `<path class="hoja-planta h1" style="--ox:61px;--oy:132px;fill:var(--salvia)" d="M61 132C70 118 86 113 97 115C89 128 75 136 61 132Z"/>`,
    `<path class="hoja-planta h2" style="--ox:59px;--oy:110px;fill:var(--salvia-osc)" d="M59 110C51 98 37 94 27 97C34 108 47 114 59 110Z"/>`,
  ];
  const usar = semilla % 3 === 1 ? [hojas[0]] : semilla % 3 === 2 ? [hojas[1]] : hojas;
  return `<svg viewBox="0 0 120 170" class="${abierta ? "abierta" : ""} ${creciendo ? "creciendo" : ""}">
    <defs>${c.defs}</defs>
    <path class="tallo" pathLength="1" d="M60 170C${60 + curva} 136 ${60 - curva} 102 60 ${yCab + 4}" style="fill:none;stroke:var(--salvia);stroke-width:3;stroke-linecap:round"/>
    ${usar.join("")}
    <g transform="translate(60 ${yCab}) scale(1.22)">${c.html}</g>
  </svg>`;
}

/* Solo la cabeza (para la tarjeta) */
function cabezaSVG(tipo) {
  const c = cabeza(tipo);
  const dy = tipo === "tulipan" ? 14 : 0;
  return `<svg viewBox="-42 -42 84 84"><defs>${c.defs}</defs><g transform="translate(0 ${dy})">${c.html}</g></svg>`;
}

/* Ramo final */
function ramoSVG() {
  const flores = [
    { t: "margarita", x: 102, y: 92, s: .85 },
    { t: "tulipan", x: 200, y: 96, s: .95 },
    { t: "cosmos", x: 80, y: 152, s: 1 },
    { t: "anemona", x: 220, y: 150, s: .95 },
    { t: "peonia", x: 150, y: 122, s: 1.35 },
  ];
  let defs = "", tallos = "", cabezas = "";
  flores.forEach((f, k) => {
    const c = cabeza(f.t);
    defs += c.defs;
    const yc = f.y + (f.t === "tulipan" ? 14 * f.s : 0);
    tallos += `<path class="tallo" pathLength="1" d="M${148 + k} 330Q${(148 + f.x) / 2 + (k - 2) * 6} 240 ${f.x} ${yc}" style="fill:none;stroke:var(--salvia);stroke-width:2.6;stroke-linecap:round"/>`;
    cabezas += `<g transform="translate(${f.x} ${yc}) scale(${f.s})">${c.html}</g>`;
  });
  const hojitas = `
    <path d="M140 232C124 214 104 210 92 214C104 230 124 238 140 232Z" style="fill:var(--salvia-osc)"/>
    <path d="M160 226C178 206 198 204 210 208C198 226 178 232 160 226Z" style="fill:var(--salvia)"/>`;
  const cono = `<path d="M86 240L214 240L172 366L128 366Z" style="fill:var(--peonia);fill-opacity:.55;stroke:var(--rosa);stroke-opacity:.35;stroke-width:1"/>
    <path d="M86 240L150 252L214 240" style="fill:none;stroke:var(--rosa);stroke-opacity:.35;stroke-width:1"/>`;
  const mono = `<g style="fill:var(--rosa)">
    <path d="M150 272C128 252 110 260 116 276C122 290 142 282 150 272Z"/>
    <path d="M150 272C172 252 190 260 184 276C178 290 158 282 150 272Z"/>
    <path d="M147 274L132 318L141 313L146 320Z"/><path d="M153 274L168 318L159 313L154 320Z"/>
    <ellipse cx="150" cy="273" rx="6" ry="5"/></g>`;
  return `<svg viewBox="0 0 300 380"><defs>${defs}</defs>${tallos}${hojitas}${cabezas}${cono}${mono}</svg>`;
}

/* Maki */
const GATO = `<svg viewBox="0 0 80 84"><g style="fill:var(--tinta)">
  <path d="M22 82C18 60 24 45 40 43C56 45 62 60 58 82Z"/>
  <circle cx="40" cy="32" r="16"/><path d="M26 25L25 8L37 19ZM54 25L55 8L43 19Z"/></g>
  <path d="M57 79C72 77 76 64 69 55" style="fill:none;stroke:var(--tinta);stroke-width:5;stroke-linecap:round"/>
  <ellipse class="ojo" cx="34" cy="31" rx="2.6" ry="3.3" style="fill:var(--polen)"/>
  <ellipse class="ojo" cx="46" cy="31" rx="2.6" ry="3.3" style="fill:var(--polen)"/>
  <path d="M38.4 37.2L40 38.8L41.6 37.2" style="fill:none;stroke:var(--peonia);stroke-width:1.3;stroke-linecap:round"/></svg>`;
const GATO_ASOMA = `<svg viewBox="0 0 80 60"><g style="fill:var(--tinta)">
  <circle cx="40" cy="42" r="22"/><path d="M21 33L19 8L35 24ZM59 33L61 8L45 24Z"/></g>
  <ellipse class="ojo" cx="32" cy="40" rx="3.4" ry="4.2" style="fill:var(--polen)"/>
  <ellipse class="ojo" cx="48" cy="40" rx="3.4" ry="4.2" style="fill:var(--polen)"/></svg>`;

/* =========================================================
   Pétalos que caen y chispas al tocar
   ========================================================= */
const COLORES_PETALO = ["--peonia", "--rosa-medio", "--blanco-petalo", "--peonia"];
const petaloSVG = (color) =>
  `<svg viewBox="-10 -23 20 25"><path d="${FORMAS.redondo(21, 8)}" style="fill:var(${color})"/></svg>`;

function lanzarPetalo() {
  const lluvia = $("#lluvia");
  if (lluvia.childElementCount > 22) return;
  const w = document.createElement("div");
  w.className = "petalo";
  w.innerHTML = petaloSVG(COLORES_PETALO[Math.floor(Math.random() * COLORES_PETALO.length)]);
  w.style.left = Math.random() * 100 + "vw";
  w.style.setProperty("--t", 9 + Math.random() * 10 + "px");
  w.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
  w.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
  w.style.animationDuration = 9 + Math.random() * 8 + "s";
  w.addEventListener("animationend", () => w.remove());
  lluvia.appendChild(w);
}
function chispas(x, y, n = 7) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("div");
    s.className = "chispa";
    s.innerHTML = petaloSVG(COLORES_PETALO[i % COLORES_PETALO.length]);
    s.style.left = x - 6 + "px"; s.style.top = y - 6 + "px";
    const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 50;
    s.style.setProperty("--dx", Math.cos(a) * d + "px");
    s.style.setProperty("--dy", Math.sin(a) * d - 20 + "px");
    s.style.setProperty("--rot", Math.random() * 360 + "deg");
    s.addEventListener("animationend", () => s.remove());
    document.body.appendChild(s);
  }
}

/* =========================================================
   Entrada
   ========================================================= */
function iniciarEntrada() {
  const cont = $("#flor-grande");
  cont.innerHTML = florSVG("peonia", { creciendo: !reducido, semilla: 0 });
  const svg = cont.querySelector("svg");
  setTimeout(() => svg.classList.add("abierta"), reducido ? 0 : 2100);

  setTimeout(() => {
    const h = $("#titulo-entrada");
    h.innerHTML = [...`Para ${CONFIG.nombre}`]
      .map((c, i) => `<span class="letra" style="--i:${i}" aria-hidden="true">${c === " " ? "&nbsp;" : c}</span>`)
      .join("");
  }, reducido ? 0 : 3000);
  setTimeout(() => $("#btn-abrir").classList.remove("escondido"), reducido ? 0 : 4600);
}

$("#btn-abrir").addEventListener("click", (e) => {
  chispas(e.clientX, e.clientY, 12);
  setTimeout(() => {
    $("#entrada").classList.remove("activa");
    $("#jardin").classList.add("activa");
    window.scrollTo(0, 0);
    construirJardin();
  }, 300);
});

/* =========================================================
   Jardín
   ========================================================= */
let abiertas = leerAbiertas();
const tipoDe = (i) => TIPOS[(i * 3) % TIPOS.length];

function diasJuntos() {
  const { anio, mes, dia } = CONFIG.inicio;
  const ini = new Date(anio, mes - 1, dia);
  const hoy = new Date();
  const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.max(0, Math.round((h - ini) / 86400000));
}
function animarNumero(el, fin) {
  if (reducido) { el.textContent = fin; return; }
  const t0 = performance.now(), dur = 1800;
  const paso = (t) => {
    const u = clamp((t - t0) / dur);
    el.textContent = Math.round(ease(u) * fin);
    if (u < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

function construirJardin() {
  document.querySelectorAll(".nombre").forEach((e) => (e.textContent = CONFIG.nombre));
  $("#total").textContent = CANCIONES.length;
  animarNumero($("#dias"), diasJuntos());

  const cont = $("#macetas");
  cont.innerHTML = "";
  const alturas = [0, 1.6, .5, 2, .9];
  CANCIONES.forEach((c, i) => {
    const b = document.createElement("button");
    b.className = "maceta";
    b.style.setProperty("--y", alturas[(i * 2) % 5] + "rem");
    b.setAttribute("aria-label", `${c.titulo}, de ${c.artista}`);
    b.innerHTML = `<div class="tallo-wrap" style="--delay:${(-i * .53).toFixed(2)}s">${florSVG(tipoDe(i), { semilla: i, abierta: abiertas.has(i) })}</div><span class="etiqueta"></span>`;
    b.querySelector(".etiqueta").textContent = c.titulo;
    b.addEventListener("click", (e) => { chispas(e.clientX, e.clientY); abrirTarjeta(i); });
    cont.appendChild(b);
  });
  actualizarJardin();
}

function actualizarJardin() {
  document.querySelectorAll(".maceta").forEach((b, i) => {
    const ab = abiertas.has(i);
    b.classList.toggle("cerrada", !ab);
    b.querySelector("svg").classList.toggle("abierta", ab);
  });
  const n = abiertas.size, total = CANCIONES.length;
  $("#abiertas").textContent = n;
  const btn = $("#btn-ramo");
  if (n >= total && btn.classList.contains("escondido")) {
    btn.classList.remove("escondido");
    for (let i = 0; i < 18; i++) setTimeout(lanzarPetalo, i * 90);
  }
}

/* =========================================================
   Tarjeta de canción
   ========================================================= */
let actual = 0;

function abrirModal(sel) { $(sel).classList.add("abierto"); document.body.style.overflow = "hidden"; }
function cerrarModal(m) {
  if (!m.classList.contains("abierto")) return;
  m.classList.remove("abierto");
  document.body.style.overflow = "";
  if (m.id === "tarjeta") {
    $("#t-player").innerHTML = ""; // detiene la música
    if ($("#t-texto")._cancelar) $("#t-texto")._cancelar();
    setTimeout(actualizarJardin, 250); // la flor se abre al volver al jardín
  }
  if (m.id === "ramo") $("#player-playlist").innerHTML = "";
}

function iframeSpotify(tipo, id, alto) {
  const f = document.createElement("iframe");
  f.src = `https://open.spotify.com/embed/${tipo}/${id}?utm_source=generator&theme=0`;
  f.height = alto;
  f.loading = "lazy";
  f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  f.title = "Reproductor de Spotify";
  return f;
}

function abrirTarjeta(i) {
  actual = (i + CANCIONES.length) % CANCIONES.length;
  const c = CANCIONES[actual];
  abiertas.add(actual);
  guardarAbiertas(abiertas);

  $("#t-num").textContent = `${actual + 1} de ${CANCIONES.length}`;
  $("#t-titulo").textContent = c.titulo;
  $("#t-artista").textContent = c.artista;
  $("#t-link").href = `https://open.spotify.com/track/${c.id}`;
  const pl = $("#t-player");
  pl.innerHTML = "";
  pl.appendChild(iframeSpotify("track", c.id, 152));

  const ft = $("#flor-tarjeta");
  ft.innerHTML = cabezaSVG(tipoDe(actual));
  dobleFrame(() => ft.querySelector("svg").classList.add("abierta"));

  abrirModal("#tarjeta");
  $("#tarjeta .hoja").scrollTop = 0;
  escribir($("#t-texto"), c.texto, 26);
}
$("#t-prev").addEventListener("click", () => abrirTarjeta(actual - 1));
$("#t-next").addEventListener("click", () => abrirTarjeta(actual + 1));

/* =========================================================
   Ramo final
   ========================================================= */
$("#btn-ramo").addEventListener("click", (e) => {
  chispas(e.clientX, e.clientY, 14);
  const fr = $("#flor-ramo");
  fr.innerHTML = ramoSVG();
  dobleFrame(() => setTimeout(() => fr.querySelector("svg").classList.add("abierta"), 350));
  $("#firma").textContent = CONFIG.firma;
  const pp = $("#player-playlist");
  pp.innerHTML = "";
  pp.appendChild(iframeSpotify("playlist", CONFIG.playlistId, 352));
  abrirModal("#ramo");
  escribir($("#carta-final"), CONFIG.cartaFinal, 30);
  for (let i = 0; i < 20; i++) setTimeout(lanzarPetalo, i * 120);
});

/* =========================================================
   Palabra secreta: Maki
   ========================================================= */
function modoMaki() {
  const noche = document.body.classList.toggle("noche");
  cerrarModal($("#secreto"));
  const asoma = $("#maki-asoma");
  if (!noche) { $("#maki").classList.add("escondido"); asoma.classList.remove("ve"); return; }
  $("#maki-gato").innerHTML = GATO;
  $("#maki").classList.remove("escondido");
  escribir($("#maki-texto"), CONFIG.textoMaki, 28);
  asoma.innerHTML = GATO_ASOMA;
  asoma.style.left = 8 + Math.random() * 60 + "vw";
  setTimeout(() => asoma.classList.add("ve"), 600);
  for (let i = 0; i < 15; i++) setTimeout(lanzarPetalo, i * 80);
}

$("#btn-secreto").addEventListener("click", () => {
  $("#input-secreto").value = "";
  $("#pista").textContent = "";
  abrirModal("#secreto");
  setTimeout(() => $("#input-secreto").focus(), 200);
});
$("#input-secreto").addEventListener("input", (e) => {
  const v = e.target.value.trim().toLowerCase();
  if (v === CONFIG.palabraSecreta) modoMaki();
  else if (v.length >= CONFIG.palabraSecreta.length) $("#pista").textContent = "Pista: es pequeñita, peluda y casi siempre está con nosotros.";
});
$("#maki-cerrar").addEventListener("click", () => $("#maki").classList.add("escondido"));

// En computadora también funciona escribiéndola en cualquier parte del jardín
let buffer = "";
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.querySelectorAll(".modal.abierto").forEach(cerrarModal);
  if (e.target.tagName === "INPUT" || e.key.length !== 1) return;
  buffer = (buffer + e.key.toLowerCase()).slice(-CONFIG.palabraSecreta.length);
  if (buffer === CONFIG.palabraSecreta && $("#jardin").classList.contains("activa")) { buffer = ""; modoMaki(); }
});

/* ---------- Cerrar modales ---------- */
document.querySelectorAll(".modal").forEach((m) => {
  m.addEventListener("click", (e) => { if (e.target === m || e.target.hasAttribute("data-cerrar")) cerrarModal(m); });
});

/* ---------- Pétalos al tocar el fondo ---------- */
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button, a, input, iframe, .hoja, .maki")) return;
  chispas(e.clientX, e.clientY, 5);
});

/* ---------- Arranque ---------- */
const params = new URLSearchParams(location.search);
if (params.has("reiniciar")) { abiertas = new Set(); guardarAbiertas(abiertas); }
if (params.has("todas")) abiertas = new Set(CANCIONES.map((_, i) => i));
if (!reducido) setInterval(lanzarPetalo, 1100);
iniciarEntrada();
