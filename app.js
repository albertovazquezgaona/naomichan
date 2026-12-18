/* =========================================================
   El jardín de Naomi — lógica del sitio
   (el contenido se edita en canciones.js)
   ========================================================= */

const $ = (s) => document.querySelector(s);
const CLAVE = "jardin-naomi-abiertas";

/* ---------- Utilidades ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => 1 - Math.pow(1 - x, 3);
const esc = (c) => (c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === "&" ? "&amp;" : c);
const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function leerAbiertas() {
  try { return new Set(JSON.parse(localStorage.getItem(CLAVE) || "[]")); }
  catch { return new Set(); }
}
function guardarAbiertas(set) {
  try { localStorage.setItem(CLAVE, JSON.stringify([...set])); } catch {}
}

/* Efecto máquina de escribir; devuelve una función para terminar al instante */
function escribir(el, texto, vel = 24) {
  if (el._cancelar) el._cancelar();
  let i = 0, vivo = true, timer;
  el.textContent = "";
  el.classList.remove("listo");
  const paso = () => {
    if (!vivo) return;
    i++;
    el.textContent = texto.slice(0, i);
    if (i < texto.length) {
      const ch = texto[i - 1];
      const pausa = ".,:;!?\n".includes(ch) ? vel * 8 : vel;
      timer = setTimeout(paso, pausa);
    } else el.classList.add("listo");
  };
  const terminar = () => { vivo = false; clearTimeout(timer); el.textContent = texto; el.classList.add("listo"); };
  el._cancelar = () => { vivo = false; clearTimeout(timer); };
  el.onclick = terminar;
  if (reducido) terminar(); else timer = setTimeout(paso, vel);
  return terminar;
}

/* =========================================================
   Flores ASCII procedurales (la animación grande)
   ========================================================= */
const RAMPA = " .:-=+*#%@";

function dibujarFlores(W, H, t, tiempo, flores, extras = {}) {
  const ch = Array.from({ length: H }, () => Array(W).fill(" "));
  const cl = Array.from({ length: H }, () => Array(W).fill(""));
  const poner = (x, y, c, k) => {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < H) { ch[y][x] = c; cl[y][x] = k; }
  };

  flores.forEach((f, n) => {
    const fase = n * 1.7;
    const sway = (y) => Math.sin(tiempo * 1.3 + fase + y * 0.22) * 0.7 * ((H - y) / H);

    // --- Tallo (de la base a la cabeza) ---
    const gT = clamp(t / 0.35);
    const largo = H - 1 - f.hy;
    const hasta = Math.round(largo * gT);
    let xPrev = null;
    for (let s = 0; s <= hasta; s++) {
      const y = H - 1 - s;
      const u = s / Math.max(largo, 1);
      const x = f.bx + (f.hx - f.bx) * u + sway(y);
      let c = "|";
      if (xPrev !== null) {
        const d = x - xPrev;
        if (d > 0.35) c = "/"; else if (d < -0.35) c = "\\";
      }
      poner(x, y, c, "t");
      xPrev = x;
    }

    // --- Hojas ---
    if (f.hojas) {
      const gH = ease(clamp((t - 0.25) / 0.3));
      [[H - 6, 1], [H - 11, -1]].forEach(([yh, lado], j) => {
        if (yh <= f.hy + 2) return;
        const u = (H - 1 - yh) / largo;
        const x0 = f.bx + (f.hx - f.bx) * u + sway(yh);
        for (let dx = 1; dx <= 7; dx++) for (let dy = -2; dy <= 1; dy++) {
          const ex = (dx - 3.8) / 3.6, ey = (dy + 0.4) / 1.5 + (dx - 4) * 0.12;
          const d = ex * ex + ey * ey;
          if (d < gH * 0.95) {
            const v = 1 - d;
            poner(x0 + dx * lado, yh + dy, RAMPA[clamp(Math.floor(v * 6) + 1, 1, 6)], "t");
          }
        }
      });
    }

    // --- Cabeza de la flor ---
    const b = ease(clamp((t - 0.38) / 0.62));
    if (b <= 0) {
      if (gT >= 1) poner(f.hx + sway(f.hy), f.hy, "o", "c2");
      return;
    }
    const cx = f.hx + sway(f.hy), cy = f.hy;
    const Rm = f.R, k = f.k, rot = tiempo * 0.08 + fase;
    const asp = 2.1;
    for (let y = Math.floor(cy - Rm - 1); y <= cy + Rm + 1; y++) {
      for (let x = Math.floor(cx - Rm * asp - 2); x <= cx + Rm * asp + 2; x++) {
        const dx = (x - cx) / asp, dy = y - cy;
        const r = Math.hypot(dx, dy);
        const th = Math.atan2(dy, dx) + rot;
        const forma = 0.3 + 0.7 * Math.pow(Math.abs(Math.cos((k * th) / 2)), 0.7);
        const R = b * Rm * forma;
        if (r < R) {
          const interior = r < b * Rm * 0.4;
          let v = Math.pow(1 - r / R, 0.8) * 0.85 + 0.1 + Math.sin(tiempo * 2 + r * 1.1) * 0.04;
          const idx = clamp(Math.floor(v * (RAMPA.length - 1)) + 1, 1, RAMPA.length - 1);
          poner(x, y, RAMPA[idx], interior ? (f.tono2 || "c3") : (f.tono || "c2"));
        }
      }
    }
    // Centro
    if (b > 0.3) {
      poner(cx, cy, "@", "ce");
      if (b > 0.6) { poner(cx - 1, cy, "(", "ce"); poner(cx + 1, cy, ")", "ce"); }
    }
  });

  // Moño del ramo
  if (extras.mono && t > 0.5) {
    const y = H - 5, x = extras.mono;
    "<(@)>".split("").forEach((c, i) => poner(x - 2 + i, y, c, "c3"));
    poner(x - 3, y + 1, "/", "c3"); poner(x + 3, y + 1, "\\", "c3");
  }

  // Destellitos alrededor cuando ya floreció
  if (t >= 1 && extras.destellos) {
    extras.destellos.forEach(([x, y, f]) => {
      const brillo = Math.sin(tiempo * 2 + f);
      if (brillo > 0.2 && ch[y] && ch[y][x] === " ") poner(x, y, brillo > 0.75 ? "*" : "·", "c2");
    });
  }

  // A HTML agrupando colores
  let html = "";
  for (let y = 0; y < H; y++) {
    let actual = null;
    for (let x = 0; x < W; x++) {
      const k = ch[y][x] === " " ? "" : cl[y][x];
      if (k !== actual) {
        if (actual) html += "</span>";
        if (k) html += `<span class="${k}">`;
        actual = k;
      }
      html += esc(ch[y][x]);
    }
    if (actual) html += "</span>";
    html += "\n";
  }
  return html;
}

/* Anima una o varias flores dentro de un <pre> */
function animarFlores(pre, { W, H, flores, duracion = 5000, extras = {} }) {
  let inicio = null, vivo = true;
  extras.destellos = extras.destellos || Array.from({ length: 14 }, () => [
    Math.floor(Math.random() * W), Math.floor(Math.random() * (H * 0.6)), Math.random() * 6,
  ]);
  let ultimo = 0;
  const frame = (ts) => {
    if (!vivo) return;
    if (inicio === null) inicio = ts;
    if (ts - ultimo > 45) { // ~22 fps, ligero para celular
      const t = reducido ? 1 : clamp((ts - inicio) / duracion);
      pre.innerHTML = dibujarFlores(W, H, t, ts / 1000, flores, extras);
      ultimo = ts;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return () => { vivo = false; };
}

/* =========================================================
   Flores pequeñas del jardín (arte fijo)
   ========================================================= */
const CABEZAS = [
  [String.raw`  .-.  `, String.raw`-( o )-`, String.raw`  '-'  `],
  [String.raw` \/V\/ `, String.raw` | * | `, String.raw`  \_/  `],
  [String.raw` .@@@. `, String.raw`(@(@)@)`, String.raw` '@@@' `],
  [String.raw` \ | / `, String.raw`-- * --`, String.raw` / | \ `],
  [String.raw`  ___  `, String.raw` ( o ) `, String.raw` /\/\/\ `.slice(0, 7)],
];
const BOTON = [String.raw`       `, String.raw`  /^\  `, String.raw`  \_/  `];
const TALLOS = [
  [String.raw`   |   `, String.raw`  \|/  `],
  [String.raw`   |/  `, String.raw`  \|   `],
  [String.raw`  \|   `, String.raw`   |/  `],
];
const TONOS = ["c", "c2", "c3"];

function htmlFlorChica(i, abierta) {
  const cab = abierta ? CABEZAS[i % CABEZAS.length] : BOTON;
  const tono = TONOS[i % 3];
  let html = "";
  cab.forEach((linea, li) => {
    [...linea].forEach((c, ci) => {
      if (c === " ") { html += " "; return; }
      const k = abierta && li === 1 && ci === 3 ? "ce" : tono;
      html += `<span class="${k}">${esc(c)}</span>`;
    });
    html += "\n";
  });
  TALLOS[i % TALLOS.length].forEach((l) => (html += `<span class="t">${l}</span>\n`));
  return html;
}

/* =========================================================
   Lluvia de pétalos y chispas al tocar
   ========================================================= */
const PETALOS = ["*", "·", "°", "✿", "❀", "'", "❁"];
function lanzarPetalo() {
  const lluvia = $("#lluvia");
  if (lluvia.childElementCount > 26) return;
  const p = document.createElement("span");
  p.className = "petalo";
  p.textContent = PETALOS[Math.floor(Math.random() * PETALOS.length)];
  p.style.left = Math.random() * 100 + "vw";
  p.style.fontSize = 10 + Math.random() * 12 + "px";
  p.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
  p.style.setProperty("--rot", (Math.random() * 540 - 270) + "deg");
  p.style.animationDuration = 7 + Math.random() * 7 + "s";
  p.addEventListener("animationend", () => p.remove());
  lluvia.appendChild(p);
}
function chispas(x, y, n = 7) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "chispa";
    s.textContent = ["✿", "*", "❀", "·", "♡"][i % 5];
    s.style.left = x + "px"; s.style.top = y + "px";
    const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 50;
    s.style.setProperty("--dx", Math.cos(a) * d + "px");
    s.style.setProperty("--dy", Math.sin(a) * d - 20 + "px");
    s.style.setProperty("--rot", Math.random() * 360 + "deg");
    s.addEventListener("animationend", () => s.remove());
    document.body.appendChild(s);
  }
}

/* =========================================================
   Pantalla de entrada
   ========================================================= */
let pararFlorGrande;
function iniciarEntrada() {
  pararFlorGrande = animarFlores($("#flor-grande"), {
    W: 46, H: 30, duracion: 5200,
    flores: [{ bx: 23, hx: 23, hy: 10, k: 5, R: 8.5, hojas: true }],
  });
  setTimeout(() => {
    escribir($("#titulo-entrada"), `Para ${CONFIG.nombre}`, 110);
  }, reducido ? 0 : 2600);
  setTimeout(() => $("#btn-abrir").classList.remove("oculto"), reducido ? 0 : 5600);
}

$("#btn-abrir").addEventListener("click", (e) => {
  chispas(e.clientX, e.clientY, 12);
  setTimeout(() => {
    pararFlorGrande && pararFlorGrande();
    $("#entrada").classList.remove("activa");
    $("#jardin").classList.add("activa");
    window.scrollTo(0, 0);
    construirJardin();
  }, 350);
});

/* =========================================================
   Jardín
   ========================================================= */
let abiertas = leerAbiertas();

function diasJuntos() {
  const { anio, mes, dia } = CONFIG.inicio;
  const ini = new Date(anio, mes - 1, dia);
  const hoy = new Date();
  const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.max(0, Math.round((h - ini) / 86400000));
}

function animarNumero(el, fin) {
  if (reducido) { el.textContent = fin; return; }
  const t0 = performance.now(), dur = 1600;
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
  CANCIONES.forEach((c, i) => {
    const b = document.createElement("button");
    b.className = "maceta";
    b.style.animationDelay = i * 0.06 + "s";
    b.setAttribute("aria-label", `${c.titulo} — ${c.artista}`);
    b.innerHTML = `<pre class="flor" style="--delay:${(-i * 0.37).toFixed(2)}s"></pre><span class="etiqueta"></span>`;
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
    b.querySelector(".flor").innerHTML = htmlFlorChica(i, ab);
  });
  const n = abiertas.size, total = CANCIONES.length;
  $("#abiertas").textContent = n;
  $("#barra-llena").style.width = (n / total) * 100 + "%";
  const btn = $("#btn-ramo");
  if (n >= total && btn.classList.contains("oculto")) {
    btn.classList.remove("oculto");
    for (let i = 0; i < 18; i++) setTimeout(lanzarPetalo, i * 90);
  }
}

/* =========================================================
   Tarjeta de canción
   ========================================================= */
let actual = 0, pararFlorTarjeta;

function abrirModal(id) { $(id).classList.add("abierto"); document.body.style.overflow = "hidden"; }
function cerrarModal(m) {
  m.classList.remove("abierto");
  document.body.style.overflow = "";
  if (m.id === "tarjeta") {
    $("#t-player").innerHTML = ""; // detiene la música
    pararFlorTarjeta && pararFlorTarjeta();
    if ($("#t-texto")._cancelar) $("#t-texto")._cancelar();
    actualizarJardin();
  }
  if (m.id === "ramo") { $("#player-playlist").innerHTML = ""; pararRamo && pararRamo(); }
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

  $("#t-num").textContent = `FLOR ${String(actual + 1).padStart(2, "0")} DE ${CANCIONES.length}`;
  $("#t-titulo").textContent = c.titulo;
  $("#t-artista").textContent = c.artista;
  $("#t-link").href = `https://open.spotify.com/track/${c.id}`;
  const pl = $("#t-player");
  pl.innerHTML = "";
  pl.appendChild(iframeSpotify("track", c.id, 152));

  pararFlorTarjeta && pararFlorTarjeta();
  pararFlorTarjeta = animarFlores($("#flor-tarjeta"), {
    W: 26, H: 12, duracion: 1600,
    flores: [{ bx: 13, hx: 13, hy: 4, k: [5, 6, 4, 7, 8][actual % 5], R: 3.6, tono: TONOS[actual % 3] === "c" ? "c" : "c2" }],
  });

  abrirModal("#tarjeta");
  escribir($("#t-texto"), c.texto, 26);
}

$("#t-prev").addEventListener("click", () => abrirTarjeta(actual - 1));
$("#t-next").addEventListener("click", () => abrirTarjeta(actual + 1));

/* =========================================================
   Ramo final
   ========================================================= */
let pararRamo;
$("#btn-ramo").addEventListener("click", (e) => {
  chispas(e.clientX, e.clientY, 14);
  pararRamo = animarFlores($("#flor-ramo"), {
    W: 56, H: 28, duracion: 4800,
    extras: { mono: 28 },
    flores: [
      { bx: 27, hx: 13, hy: 12, k: 6, R: 4.6, tono: "c2", tono2: "c" },
      { bx: 29, hx: 43, hy: 12, k: 5, R: 4.6, tono: "c",  tono2: "c3" },
      { bx: 28, hx: 28, hy: 6,  k: 7, R: 5.6, tono: "c2", tono2: "c3", hojas: true },
    ],
  });
  $("#firma").textContent = CONFIG.firma;
  const pp = $("#player-playlist");
  pp.innerHTML = "";
  pp.appendChild(iframeSpotify("playlist", CONFIG.playlistId, 352));
  abrirModal("#ramo");
  escribir($("#carta-final"), CONFIG.cartaFinal, 30);
  for (let i = 0; i < 20; i++) setTimeout(lanzarPetalo, i * 120);
});

/* =========================================================
   Palabra secreta: Maki 🐾
   ========================================================= */
const GATO = String.raw` /\_/\
( o.o )
 > ^ <`;
const GATO_CAMINA = String.raw` /\_/\
( ^.^ )~
 (")(")`;

function modoMaki() {
  const noche = document.body.classList.toggle("noche");
  cerrarModal($("#secreto"));
  if (!noche) { $("#maki").classList.add("oculto"); return; }
  $("#maki-gato").textContent = GATO;
  $("#maki").classList.remove("oculto");
  escribir($("#maki-texto"), CONFIG.textoMaki, 28);
  const g = document.createElement("pre");
  g.className = "gato-caminante";
  g.textContent = GATO_CAMINA;
  g.addEventListener("animationend", () => g.remove());
  document.body.appendChild(g);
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
  else if (v.length >= CONFIG.palabraSecreta.length) $("#pista").textContent = "pista: es pequeñita, peluda y siempre está con nosotros 🐾";
});
$("#maki-cerrar").addEventListener("click", () => $("#maki").classList.add("oculto"));

// En computadora también funciona escribiéndola en cualquier parte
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

/* ---------- Pétalos al tocar cualquier parte ---------- */
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button, a, input, iframe, .tarjeta, .maki")) return;
  chispas(e.clientX, e.clientY, 5);
});

/* ---------- Arranque ---------- */
const params = new URLSearchParams(location.search);
if (params.has("reiniciar")) { abiertas = new Set(); guardarAbiertas(abiertas); }
if (params.has("todas")) { abiertas = new Set(CANCIONES.map((_, i) => i)); }
if (!reducido) setInterval(lanzarPetalo, 900);
iniciarEntrada();
