/* =========================================================
   Navegación (v0.3): por botones y deslizando, sin caminar clic a clic
   - "intro": la rueda o el gesto acercan la cámara desde la calle
   - "general": el edificio desplegado, con los dos pisos a la vista
   - "zona": la cámara se desliza hasta una categoría y abre su ficha
   Rueda / deslizar / flechas = categoría siguiente o anterior.
   ========================================================= */
import * as THREE from "three";
import { EDIFICIO, ZONAS, PISOS, OBSTACULOS, RECORRIDO, VISTA_GENERAL } from "../config/escena.js";
import { crearIntro } from "./intro.js";

const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const suave = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function crearControles({ camara, lienzo, objetivos, mundo, eventos, fundido }) {
  const intro = crearIntro();
  const ray = new THREE.Raycaster();
  const ojos = EDIFICIO.ojos;
  const VG = VISTA_GENERAL;
  const centro = V(...VG.mira);

  const st = {
    modo: "intro", p: 0, pObj: 0,
    parada: "general", piso: 1,
    pos: V(0, 0, 0), mira: V(0, 0, 0),
    az: 0, offYaw: 0, offPitch: 0,
    e: 0, anim: null
  };

  /* ---------- Geometría de la cámara ---------- */
  function distanciaGeneral() {
    // en pantallas angostas se aleja para que quepa el edificio completo
    const vfov = THREE.MathUtils.degToRad(46);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camara.aspect);
    const media = 13.8 + Math.max(0, 1.5 - camara.aspect) * 5; // más margen en pantallas cuadradas o verticales
    return Math.max(VG.distancia, media / Math.tan(hfov / 2));
  }
  function poseGeneral(az = st.az) {
    const d = distanciaGeneral(), el = VG.elevacion;
    return V(centro.x + Math.sin(az) * Math.cos(el) * d, centro.y + Math.sin(el) * d, centro.z + Math.cos(az) * Math.cos(el) * d);
  }
  const yPiso = n => PISOS[n - 1].y;
  const ojoDe = z => V(z.vista.x, yPiso(z.piso) + ojos, z.vista.z);
  const miraDe = z => V(z.mira.x, yPiso(z.piso) + 1.1, z.mira.z);

  /* ---------- Rutas que rodean la escalera y el vacío del atrio ---------- */
  const dentro = (r, x, z, m = 0) => x > r.xMin - m && x < r.xMax + m && z > r.zMin - m && z < r.zMax + m;
  function cruza(piso, a, b) {
    for (const r of OBSTACULOS[piso] || []) for (let i = 1; i < 24; i++) {
      const t = i / 24;
      if (dentro(r, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, 0.15)) return r;
    }
    return null;
  }
  function ruta(piso, a, b) {
    const r = cruza(piso, a, b);
    if (!r) return [a, b];
    const L = EDIFICIO.limites, y = a.y;
    const op = [r.zMax + 0.7, r.zMin - 0.7].filter(z => z <= L.zMax && z >= L.zMin).map(z => {
      const p1 = V(a.x, y, z), p2 = V(b.x, y, z);
      const ok = !cruza(piso, a, p1) && !cruza(piso, p1, p2) && !cruza(piso, p2, b);
      return { pts: [a, p1, p2, b], ok, largo: a.distanceTo(p1) + p1.distanceTo(p2) + p2.distanceTo(b) };
    }).filter(o => o.ok).sort((p, q) => p.largo - q.largo);
    return op.length ? op[0].pts : [a, b];
  }

  /* ---------- Animación: posición por un camino; mira y despliegue interpolados ---------- */
  function animar({ puntos, mira, e, dur, curva = false, alTerminar }) {
    const limpios = puntos.filter((p, i) => !i || p.distanceTo(puntos[i - 1]) > 0.01);
    if (limpios.length < 2) limpios.push(limpios[0].clone());
    const largo = limpios.reduce((s, p, i) => s + (i ? p.distanceTo(limpios[i - 1]) : 0), 0);
    let camino;
    if (curva && limpios.length > 2) camino = new THREE.CatmullRomCurve3(limpios, false, "centripetal");
    else {
      camino = new THREE.CurvePath();
      for (let i = 1; i < limpios.length; i++) camino.add(new THREE.LineCurve3(limpios[i - 1], limpios[i]));
    }
    st.anim = {
      t: 0, dur: reducido ? Math.min(dur ?? 1, 0.4) : (dur ?? THREE.MathUtils.clamp(largo / 5.5, 0.9, 3)),
      camino, mira0: st.mira.clone(), mira1: mira.clone(), e0: st.e, e1: e ?? st.e,
      off0: [st.offYaw, st.offPitch], alTerminar
    };
  }

  /* ---------- Acciones ---------- */
  function irGeneral(alLlegar) {
    if (st.modo === "intro") {
      // entrada → vista general: fundido y el edificio se despliega
      fundido(() => {
        st.modo = "general"; st.parada = "general"; st.az = 0; st.piso = 1;
        mundo.exterior(false);
        st.e = 0; mundo.explosion(0);
        st.pos.copy(poseGeneral()); st.mira.copy(centro);
        eventos.alModo?.("general"); eventos.alParada?.("general");
      }, () => animar({ puntos: [st.pos.clone(), poseGeneral()], mira: centro, e: 1, dur: 1.4, alTerminar: alLlegar }));
      return;
    }
    eventos.alSaliendo?.();
    const desde = st.pos.clone();
    st.modo = "general"; st.parada = "general";
    mundo.exterior(false);
    eventos.alModo?.("general"); eventos.alParada?.("general");
    const fin = poseGeneral(st.az);
    const medio = V(desde.x * 0.6, Math.max(desde.y, 4) + 3, 5);
    animar({ puntos: [desde, medio, fin], curva: true, mira: centro, e: 1, dur: 2, alTerminar: alLlegar });
  }

  function irAZona(id, alLlegar) {
    const z = ZONAS.find(q => q.id === id);
    if (!z || st.anim) return;
    if (st.modo === "intro") { irGeneral(() => irAZona(id, alLlegar)); return; }
    eventos.alSaliendo?.();
    const destino = ojoDe(z), mira = miraDe(z);
    const llegar = () => { st.piso = z.piso; mundo.exterior(true); alLlegar?.(); };

    if (st.modo === "general") {
      // desde la vista general se desliza entrando por la fachada abierta
      const medio = V(destino.x * 0.55, yPiso(z.piso) + 5, 6);
      st.modo = "zona"; st.parada = id;
      eventos.alModo?.("zona"); eventos.alParada?.(id);
      animar({ puntos: [st.pos.clone(), medio, destino], curva: true, mira, e: 0, dur: 2.4, alTerminar: llegar });
      return;
    }
    st.parada = id;
    eventos.alParada?.(id);
    let puntos;
    if (z.piso === st.piso) puntos = ruta(st.piso, st.pos.clone(), destino);
    else {
      // cambio de piso: sube o baja por el vacío del atrio, frente a la escalera
      const a1 = V(0, yPiso(st.piso) + ojos, -2.2), a2 = V(0, yPiso(z.piso) + ojos, -2.2);
      puntos = [...ruta(st.piso, st.pos.clone(), a1), a2, destino];
    }
    animar({ puntos, mira, e: 0, alTerminar: llegar });
  }

  function paso(dir) {
    if (st.anim || st.modo === "intro") return;
    const i = RECORRIDO.indexOf(st.parada);
    const j = THREE.MathUtils.clamp(i + dir, 0, RECORRIDO.length - 1);
    if (j === i) return;
    const id = RECORRIDO[j];
    if (id === "general") irGeneral();
    else irAZona(id, () => eventos.alAccion?.(id));
  }

  function salirAFachada() {
    if (st.modo === "intro") return;
    eventos.alSaliendo?.();
    fundido(() => {
      st.anim = null; st.modo = "intro"; st.p = 1; st.pObj = 0.3; st.piso = 1; st.parada = "general";
      st.e = 0; mundo.explosion(0); mundo.exterior(true);
      eventos.alModo?.("intro");
    });
  }

  function saltarIntro() { if (st.modo === "intro") st.pObj = 1; }

  /* ---------- Entradas: arrastrar, clic, rueda, gesto ---------- */
  let abajo = null, arrastre = false, bloqueo = 0, hoverPend = null;
  const puntero = new THREE.Vector2();

  function intersectar(cx, cy) {
    const r = lienzo.getBoundingClientRect();
    puntero.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(puntero, camara);
    for (const h of ray.intersectObjects(objetivos, true)) {
      if (h.object.userData.vidrio || !h.object.visible) continue;
      let o = h.object;
      while (o) { if (o.userData.interactivo) return o.userData.interactivo; o = o.parent; }
    }
    return null;
  }

  lienzo.addEventListener("pointerdown", e => {
    abajo = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, tipo: e.pointerType };
    arrastre = false;
    lienzo.setPointerCapture(e.pointerId);
  });
  lienzo.addEventListener("pointermove", e => {
    if (!abajo) { hoverPend = { x: e.clientX, y: e.clientY }; return; }
    const dx = e.clientX - abajo.px, dy = e.clientY - abajo.py;
    abajo.px = e.clientX; abajo.py = e.clientY;
    if (Math.hypot(e.clientX - abajo.x, e.clientY - abajo.y) > 6) arrastre = true;
    if (!arrastre || st.anim) return;
    if (st.modo === "intro") st.pObj = THREE.MathUtils.clamp(st.pObj - dy * 0.0018, 0, 1);
    else if (st.modo === "general") st.az = THREE.MathUtils.clamp(st.az - dx * 0.004, -0.4, 0.4);
    else if (abajo.tipo === "mouse") {
      st.offYaw = THREE.MathUtils.clamp(st.offYaw - dx * 0.004, -1.2, 1.2);
      st.offPitch = THREE.MathUtils.clamp(st.offPitch - dy * 0.003, -0.5, 0.5);
    }
    lienzo.style.cursor = "grabbing";
  });
  lienzo.addEventListener("pointerup", e => {
    const a = abajo; abajo = null; lienzo.style.cursor = "";
    if (!a) return;
    const dx = e.clientX - a.x, dy = e.clientY - a.y;
    // gesto vertical en pantalla táctil = siguiente / anterior
    if (a.tipo !== "mouse" && st.modo !== "intro" && Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.3) { paso(dy < 0 ? 1 : -1); return; }
    if (arrastre || st.anim) return;
    if (st.modo === "intro") { st.pObj = Math.min(1, st.pObj + 0.12); return; }
    const d = intersectar(e.clientX, e.clientY);
    if (d && d.tipo !== "escalera") irAZona(d.id, () => eventos.alAccion?.(d.id));
  });
  lienzo.addEventListener("pointerleave", () => eventos.alHover?.(null));

  addEventListener("wheel", e => {
    if (e.target.closest && e.target.closest(".panel, .menu")) return; // deja desplazar los paneles
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
    if (st.modo === "intro") { st.pObj = THREE.MathUtils.clamp(st.pObj + dy * 0.00055, 0, 1); return; }
    const ahora = performance.now();
    if (st.anim || ahora < bloqueo || Math.abs(dy) < 6) return;
    bloqueo = ahora + 650;
    paso(dy > 0 ? 1 : -1);
  }, { passive: false });

  /* ---------- Ciclo ---------- */
  const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), dir = V(0, 0, 0), arriba = V(0, 1, 0), lado = V(0, 0, 0);
  function actualizar(dt) {
    if (st.modo === "intro") {
      const k = reducido ? 1 : Math.min(1, dt * 3), dif = st.pObj - st.p;
      st.p += Math.sign(dif) * Math.min(Math.abs(dif), Math.max(Math.abs(dif * k), 0.22 * dt));
      if (Math.abs(st.pObj - st.p) < 0.0005) st.p = st.pObj;
      intro.posicion(st.p, tmp); intro.mira(st.p, tmp2);
      camara.position.copy(tmp); camara.lookAt(tmp2);
      st.pos.copy(tmp); st.mira.copy(tmp2);
      mundo.abrirPuertas(intro.puertas(st.p));
      eventos.alIntro?.(st.p, intro.capitulo(st.p));
      if (st.p > 0.997 && st.pObj >= 1) irGeneral();
      camara.fov += (50 - camara.fov) * Math.min(1, dt * 2); camara.updateProjectionMatrix();
      return;
    }
    if (st.anim) {
      const a = st.anim;
      a.t = Math.min(1, a.t + dt / a.dur);
      const s = suave(a.t);
      a.camino.getPoint(s, st.pos);
      st.mira.lerpVectors(a.mira0, a.mira1, s);
      st.e = a.e0 + (a.e1 - a.e0) * s; mundo.explosion(st.e);
      st.offYaw = a.off0[0] * (1 - s); st.offPitch = a.off0[1] * (1 - s);
      if (a.t >= 1) { st.anim = null; a.alTerminar?.(); }
    } else if (st.modo === "general") {
      st.pos.lerp(poseGeneral(), Math.min(1, dt * 6));
    }
    camara.position.copy(st.pos);
    // mirada, con el giro que haga el visitante al arrastrar
    dir.subVectors(st.mira, st.pos);
    if (st.offYaw || st.offPitch) {
      dir.applyAxisAngle(arriba, st.offYaw);
      lado.crossVectors(arriba, dir).normalize();
      dir.applyAxisAngle(lado, -st.offPitch);
    }
    camara.lookAt(tmp.addVectors(st.pos, dir));
    const fovObj = st.modo === "zona" ? 62 : 46;
    camara.fov += (fovObj - camara.fov) * Math.min(1, dt * 2.5); camara.updateProjectionMatrix();

    if (hoverPend && !st.anim && !abajo) {
      const d = intersectar(hoverPend.x, hoverPend.y);
      const ok = d && d.tipo !== "escalera";
      lienzo.style.cursor = ok ? "pointer" : "";
      eventos.alHover?.(ok ? d : null, hoverPend.x, hoverPend.y);
      hoverPend = null;
    }
  }

  return {
    actualizar, irAZona, irGeneral, salirAFachada, saltarIntro,
    siguiente: () => paso(1), anterior: () => paso(-1),
    avanzarIntro: d => { if (st.modo === "intro") st.pObj = THREE.MathUtils.clamp(st.pObj + d, 0, 1); },
    get estado() { return st; }
  };
}
