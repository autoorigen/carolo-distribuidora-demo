/* =========================================================
   CAROLO · Experiencia 3D (prototipo v0.1)
   Arranque: escena, luces, mundo, navegación e interfaz.
   ========================================================= */
import * as THREE from "three";
import { RoomEnvironment } from "../vendor/RoomEnvironment.js";
import { INTRO, PISOS, ZONAS } from "./config/escena.js";
import { crearEdificio } from "./mundo/edificio.js";
import { crearTienda } from "./mundo/tienda.js";
import { crearRecepcion } from "./mundo/recepcion.js";
import { crearControles } from "./navegacion/controles.js";
import { crearPaneles } from "./ui/paneles.js";
import { crearMinimapa } from "./ui/minimapa.js";

const $ = s => document.querySelector(s);
const lienzo = $("#lienzo");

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
  // reflejos suaves en vidrios y paneles metálicos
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
  [[-7, 3.7, -6], [7, 3.7, -6], [0, 3.7, -15], [0, 7.6, -6], [-7, 7.8, -7], [7, 7.8, -7], [0, 7.8, -15]].forEach(([x, y, z]) => {
    const l = new THREE.PointLight("#fff6ea", 16, 14, 1.6);
    l.position.set(x, y, z); escena.add(l);
  });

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

  /* ---------- Interfaz ---------- */
  const paneles = crearPaneles({});
  const accion = d => {
    if (d.tipo === "zona") paneles.abrirZona(d.id);
    else if (d.tipo === "recepcion") paneles.abrirRecepcion();
    else if (d.tipo === "caja") paneles.abrirCaja();
    else if (d.tipo === "mayor") paneles.abrirMayor();
  };

  const fundidoEl = $("#fundido");
  const fundido = (medio, fin) => {
    fundidoEl.classList.add("visible");
    setTimeout(() => { medio(); fundidoEl.classList.remove("visible"); setTimeout(() => fin?.(), 320); }, 320);
  };

  const indicador = $("#piso");
  const mostrarPiso = n => { indicador.innerHTML = `<b>${PISOS[n - 1].nombre}</b> · ${PISOS[n - 1].desc}`; };

  const irA = id => {
    const z = ZONAS.find(q => q.id === id);
    ctrl.irAZona(id, () => accion({ tipo: z.tipo === "linea" ? "zona" : z.tipo, id }));
  };
  const minimapa = crearMinimapa({ contenedor: $("#minimapa"), alElegirZona: irA });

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
    camara, lienzo, escena, edificio,
    objetivos: [tienda.grupo, recepcion.grupo, edificio.escalera],
    suelos: edificio.suelos,
    fundido,
    eventos: {
      alIntro: (p, i) => {
        progreso.style.width = `${p * 100}%`;
        mostrarCapitulo(i);
        document.body.classList.toggle("intro-inicio", p < 0.03);
      },
      alModo: m => {
        document.body.classList.toggle("modo-intro", m === "intro");
        document.body.classList.toggle("modo-explorar", m === "explorar");
        if (m === "explorar") { mostrarCapitulo(-1); minimapa.setPiso(1); mostrarPiso(1); }
        else paneles.cerrar();
      },
      alAccion: accion,
      alHover: (d, x, y) => paneles.mostrarTooltip(d, x, y),
      alPiso: n => { minimapa.setPiso(n); mostrarPiso(n); },
      alPisoCambiando: () => paneles.cerrar()
    }
  });

  // botones del HUD
  $("#saltar").addEventListener("click", () => ctrl.saltarIntro());
  $("#btnFachada").addEventListener("click", () => ctrl.salirAFachada());
  const menu = $("#menuZonas");
  menu.innerHTML = PISOS.filter(p => p.tipo === "tienda").map(p => `
    <p class="menu__piso">${p.nombre}</p>
    ${ZONAS.filter(z => z.piso === p.n && z.tipo !== "escalera").map(z =>
      `<button type="button" data-ir="${z.id}"><span style="--c:${z.color}"></span>${z.nombre}</button>`).join("")}`).join("");
  $("#btnZonas").addEventListener("click", () => {
    const abierto = menu.hidden;
    menu.hidden = !abierto;
    $("#btnZonas").setAttribute("aria-expanded", abierto);
  });
  menu.addEventListener("click", e => {
    const b = e.target.closest("[data-ir]");
    if (!b) return;
    menu.hidden = true; $("#btnZonas").setAttribute("aria-expanded", false);
    irA(b.dataset.ir);
  });
  // teclado en la entrada (accesibilidad)
  addEventListener("keydown", e => {
    if (!document.body.classList.contains("modo-intro")) return;
    if (["ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); ctrl.avanzarIntro(0.08); }
    if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); ctrl.avanzarIntro(-0.08); }
    if (e.key === "Enter") ctrl.saltarIntro();
  });

  addEventListener("resize", () => {
    camara.aspect = innerWidth / innerHeight; camara.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  /* ---------- Ciclo ---------- */
  const reloj = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(reloj.getDelta(), 0.1);
    ctrl.actualizar(dt);
    recepcion.actualizar(dt, camara);
    if (ctrl.estado.modo === "explorar") minimapa.actualizar(ctrl.estado);
    renderer.render(escena, camara);
  });

  mostrarPiso(1);
  document.body.classList.add("listo", "modo-intro", "intro-inicio");
  setTimeout(() => ($("#carga").hidden = true), 600);
  window.__carolo3d = { ctrl, paneles, escena, camara }; // para pruebas
}

iniciar().catch(err => {
  console.error(err);
  $("#carga").hidden = true;
  $("#sinWebgl").hidden = false;
});
