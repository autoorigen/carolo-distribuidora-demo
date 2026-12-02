/* =========================================================
   CAROLO · Experiencia 3D (prototipo v0.3)
   Arranque: escena, luces, mundo, navegación e interfaz.
   ========================================================= */
import * as THREE from "three";
import { RoomEnvironment } from "../vendor/RoomEnvironment.js";
import { INTRO, PISOS, ZONAS, RECORRIDO, VISTA_GENERAL } from "./config/escena.js";
import { crearEdificio } from "./mundo/edificio.js";
import { crearTienda } from "./mundo/tienda.js";
import { crearRecepcion } from "./mundo/recepcion.js";
import { crearControles } from "./navegacion/controles.js";
import { crearPaneles } from "./ui/paneles.js";

const $ = s => document.querySelector(s);
const lienzo = $("#lienzo");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function hayWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); }
  catch { return false; }
}

async function iniciar() {
  if (!hayWebGL()) { $("#sinWebgl").hidden = false; $("#carga").hidden = true; return; }

  /* ---------- Renderizador y escena ---------- */
  const movil = matchMedia("(max-width: 760px)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: !movil, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.5 : 1.75));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const escena = new THREE.Scene();
  const cielo = document.createElement("canvas"); cielo.width = 2; cielo.height = 256;
  const cx = cielo.getContext("2d"), gr = cx.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#7fd0dc"); gr.addColorStop(0.55, "#cdeef2"); gr.addColorStop(1, "#f5fbfb");
  cx.fillStyle = gr; cx.fillRect(0, 0, 2, 256);
  const texCielo = new THREE.CanvasTexture(cielo); texCielo.colorSpace = THREE.SRGBColorSpace;
  escena.background = texCielo;
  escena.fog = new THREE.Fog("#d7eef1", 70, 230);
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.55;

  const camara = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.05, 420);

  // luces
  escena.add(new THREE.HemisphereLight("#f2fbfc", "#c9d3d2", 1.0));
  const sol = new THREE.DirectionalLight("#fff1dc", 2.6);
  sol.position.set(-22, 34, 26);
  sol.castShadow = true;
  sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 110 });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
  escena.add(sol);
  const luces2 = new THREE.Group(); // luces del piso 2 (suben con él en la vista general)
  [[-7, 3.7, -6], [7, 3.7, -6], [0, 3.7, -15], [0, 7.6, -6]].forEach(([x, y, z]) => {
    const l = new THREE.PointLight("#fff6ea", 16, 14, 1.6); l.position.set(x, y, z); escena.add(l);
  });
  [[-7, 7.8, -7], [7, 7.8, -7], [0, 7.8, -15]].forEach(([x, y, z]) => {
    const l = new THREE.PointLight("#fff6ea", 16, 14, 1.6); l.position.set(x, y, z); luces2.add(l);
  });
  escena.add(luces2);

  /* ---------- Carga de recursos ---------- */
  const barra = $("#cargaBarra");
  const gestor = new THREE.LoadingManager();
  gestor.onProgress = (_, hechos, total) => (barra.style.width = `${(hechos / total) * 100}%`);
  const cargador = new THREE.TextureLoader(gestor);
  const cargar = nombre => cargador.loadAsync(`../assets/img/logo-${nombre}.png`)
    .then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })
    .catch(() => null);
  const [carolo, rositex, lolo, caroloB, rositexB, loloB] = await Promise.all(
    ["carolo", "rositex", "lolo", "carolo-blanco", "rositex-blanco", "lolo-blanco"].map(cargar));
  await document.fonts?.ready;
  const texturas = { carolo, rositex, lolo, caroloB, rositexB, loloB };

  /* ---------- Mundo ---------- */
  const edificio = crearEdificio(texturas);
  const tienda = crearTienda();
  const recepcion = crearRecepcion(texturas);
  escena.add(edificio.grupo, tienda.grupo, recepcion.grupo);
  // en pantallas verticales los pisos se separan más (hay más alto que ancho)
  if (innerWidth < innerHeight) { VISTA_GENERAL.separacion = 8.5; VISTA_GENERAL.mira[1] = 8.2; }
  edificio.setSeparacion(VISTA_GENERAL.separacion);
  edificio.agregarAlPiso2(tienda.piso2);
  edificio.agregarAlPiso2(luces2);

  const mundo = {
    exterior: v => (edificio.exterior.visible = v),
    explosion: e => { edificio.explosion(e); estado.e = e; },
    abrirPuertas: t => edificio.abrirPuertas(t)
  };
  const estado = { e: 0 };

  /* ---------- Interfaz ---------- */
  const paneles = crearPaneles({});
  const zonaDe = id => ZONAS.find(z => z.id === id);
  const accion = id => {
    const z = zonaDe(id);
    if (!z) return;
    if (z.tipo === "linea") paneles.abrirZona(id);
    else if (z.tipo === "recepcion") paneles.abrirRecepcion();
    else if (z.tipo === "caja") paneles.abrirCaja();
    else if (z.tipo === "mayor") paneles.abrirMayor();
  };
  const irA = id => (id === "general" ? ctrl.irGeneral() : ctrl.irAZona(id, () => accion(id)));

  const fundidoEl = $("#fundido");
  const fundido = (medio, fin) => {
    fundidoEl.classList.add("visible");
    setTimeout(() => { medio(); fundidoEl.classList.remove("visible"); setTimeout(() => fin?.(), 320); }, 320);
  };

  // botones flotantes sobre cada categoría (vista general)
  const capa = $("#etiquetas");
  const tituloParada = id => id === "general" ? "Vista general" : zonaDe(id).nombre;
  capa.innerHTML = ZONAS.map(z => `
    <button class="etiqueta" data-ir="${z.id}" style="--a:${z.color};--b:${z.color2}" tabindex="-1">
      <span class="etiqueta__cap"></span><span><b>${esc(z.nombre)}</b><small>Piso ${z.piso}</small></span>
    </button>`).join("") +
    PISOS.filter(p => p.tipo === "tienda").map(p => `<span class="etiqueta-piso" data-piso="${p.n}">${p.nombre}</span>`).join("");
  const etiquetas = [...capa.querySelectorAll(".etiqueta")].map(el => {
    const z = zonaDe(el.dataset.ir);
    // alturas escalonadas para que no se encimen: adelante más bajo, al fondo más alto
    const alto = z.z > -5 ? 1.7 : z.z < -12 ? 4.4 : 3.1;
    return { el, z, base: new THREE.Vector3(z.x, PISOS[z.piso - 1].y + alto, z.z) };
  });
  const pisosEt = [...capa.querySelectorAll(".etiqueta-piso")].map(el => {
    const n = +el.dataset.piso;
    return { el, n, base: new THREE.Vector3(-11.4, PISOS[n - 1].y + 0.4, 0.2) };
  });
  capa.addEventListener("click", e => { const b = e.target.closest("[data-ir]"); if (b) irA(b.dataset.ir); });
  const v = new THREE.Vector3();
  function actualizarEtiquetas() {
    const verlas = ctrl.estado.modo === "general" && estado.e > 0.6;
    capa.classList.toggle("visible", verlas);
    if (!verlas) return;
    const sep = estado.e * VISTA_GENERAL.separacion;
    const ubicar = (el, base, piso) => {
      v.copy(base); if (piso === 2) v.y += sep;
      v.project(camara);
      const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      el.style.visibility = v.z < 1 ? "visible" : "hidden";
    };
    etiquetas.forEach(t => ubicar(t.el, t.base, t.z.piso));
    pisosEt.forEach(t => ubicar(t.el, t.base, t.n));
  }

  // lista desplegable de categorías por piso
  const menu = $("#menuZonas");
  menu.innerHTML = `<button type="button" data-ir="general" class="menu__general"><span class="menu__icono">⌂</span>Vista general · 2 pisos</button>` +
    PISOS.filter(p => p.tipo === "tienda").map(p => `
      <p class="menu__piso">${p.nombre}</p>
      ${ZONAS.filter(z => z.piso === p.n).map(z =>
        `<button type="button" data-ir="${z.id}"><span style="--c:${z.color}"></span>${esc(z.nombre)}</button>`).join("")}`).join("");
  const btnMenu = $("#btnZonas");
  const cerrarMenu = () => { menu.hidden = true; btnMenu.setAttribute("aria-expanded", false); };
  btnMenu.addEventListener("click", () => { const ab = menu.hidden; menu.hidden = !ab; btnMenu.setAttribute("aria-expanded", ab); });
  menu.addEventListener("click", e => { const b = e.target.closest("[data-ir]"); if (b) { cerrarMenu(); irA(b.dataset.ir); } });
  document.addEventListener("click", e => { if (!e.target.closest(".menu-zonas")) cerrarMenu(); });

  // barra de pasos: anterior · actual · siguiente
  const pasoNombre = $("#pasoNombre"), pasoPiso = $("#pasoPiso");
  const btnAnt = $("#pasoAnt"), btnSig = $("#pasoSig");
  function mostrarParada(id) {
    const i = RECORRIDO.indexOf(id);
    pasoNombre.textContent = tituloParada(id);
    pasoPiso.textContent = id === "general" ? "Piso 1 y Piso 2" : PISOS[zonaDe(id).piso - 1].nombre;
    $("#pasoNum").textContent = `${i + 1} / ${RECORRIDO.length}`;
    btnAnt.disabled = i <= 0;
    btnSig.disabled = i >= RECORRIDO.length - 1;
    btnAnt.title = i > 0 ? `Anterior: ${tituloParada(RECORRIDO[i - 1])}` : "";
    btnSig.title = i < RECORRIDO.length - 1 ? `Siguiente: ${tituloParada(RECORRIDO[i + 1])}` : "";
    menu.querySelectorAll("[data-ir]").forEach(b => b.setAttribute("aria-current", b.dataset.ir === id));
  }
  btnAnt.addEventListener("click", () => ctrl.anterior());
  btnSig.addEventListener("click", () => ctrl.siguiente());

  // capítulos de la entrada
  const cap = { el: $("#capitulo"), idx: -2 };
  const progreso = $("#introBarra");
  function mostrarCapitulo(i) {
    if (i === cap.idx) return;
    cap.idx = i;
    cap.el.classList.remove("visible");
    if (i < 0) return;
    const c = INTRO.capitulos[i];
    setTimeout(() => {
      if (cap.idx !== i) return;
      cap.el.querySelector(".capitulo__eyebrow").textContent = c.eyebrow;
      cap.el.querySelector("h1").textContent = c.titulo;
      cap.el.querySelector("p:last-child").textContent = c.texto;
      cap.el.classList.add("visible");
    }, 180);
  }

  const ctrl = crearControles({
    camara, lienzo, mundo, fundido,
    objetivos: [tienda.grupo, recepcion.grupo],
    eventos: {
      alIntro: (p, i) => {
        progreso.style.width = `${p * 100}%`;
        mostrarCapitulo(i);
        document.body.classList.toggle("intro-inicio", p < 0.03);
      },
      alModo: m => {
        document.body.classList.toggle("modo-intro", m === "intro");
        document.body.classList.toggle("modo-explorar", m !== "intro");
        document.body.classList.toggle("modo-general", m === "general");
        if (m !== "intro") mostrarCapitulo(-1);
        else paneles.cerrar();
      },
      alParada: mostrarParada,
      alSaliendo: () => { paneles.cerrar(); paneles.mostrarTooltip(null); },
      alAccion: accion,
      alHover: (d, x, y) => paneles.mostrarTooltip(d, x, y)
    }
  });

  // botones del HUD
  $("#saltar").addEventListener("click", () => ctrl.saltarIntro());
  $("#btnFachada").addEventListener("click", () => ctrl.salirAFachada());
  addEventListener("keydown", e => {
    if (e.target.closest("input, textarea")) return;
    if (document.body.classList.contains("modo-intro")) {
      if (["ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); ctrl.avanzarIntro(0.08); }
      if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); ctrl.avanzarIntro(-0.08); }
      if (e.key === "Enter") ctrl.saltarIntro();
      return;
    }
    if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)) { e.preventDefault(); ctrl.siguiente(); }
    if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); ctrl.anterior(); }
  });

  addEventListener("resize", () => {
    camara.aspect = innerWidth / innerHeight; camara.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  /* ---------- Ciclo ---------- */
  const reloj = new THREE.Clock();
  let corrimiento = 0; // con la ficha abierta, la escena se corre a la izquierda
  renderer.setAnimationLoop(() => {
    const dt = Math.min(reloj.getDelta(), 0.1);
    ctrl.actualizar(dt);
    const meta = paneles.abierto && innerWidth > 760 ? Math.min(220, innerWidth * 0.16) : 0;
    corrimiento += (meta - corrimiento) * Math.min(1, dt * 4);
    if (corrimiento > 0.5) camara.setViewOffset(innerWidth, innerHeight, corrimiento, 0, innerWidth, innerHeight);
    else if (camara.view) camara.clearViewOffset();
    recepcion.actualizar(dt, camara);
    actualizarEtiquetas();
    renderer.render(escena, camara);
  });

  mostrarParada("general");
  document.body.classList.add("listo", "modo-intro", "intro-inicio");
  setTimeout(() => ($("#carga").hidden = true), 600);
  window.__carolo3d = { ctrl, paneles, escena, camara }; // para pruebas
}

iniciar().catch(err => {
  console.error(err);
  $("#carga").hidden = true;
  $("#sinWebgl").hidden = false;
});
