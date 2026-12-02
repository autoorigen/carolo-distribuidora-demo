/* =========================================================
   Navegación con el mouse (sin teclado)
   - Modo "intro": la rueda/deslizar avanza por la curva de entrada
   - Modo "explorar": arrastrar = mirar, clic en el piso = caminar,
     clic en un exhibidor = acercarse y abrir su ficha,
     rueda = avanzar/retroceder
   ========================================================= */
import * as THREE from "three";
import { EDIFICIO, ESCALERA, ZONAS, PISOS, OBSTACULOS } from "../config/escena.js";
import { crearIntro } from "./intro.js";

const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ang = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d; };
const suave = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const yawHacia = (dx, dz) => Math.atan2(-dx, -dz);

export function crearControles({ camara, lienzo, escena, objetivos, suelos, edificio, eventos, fundido }) {
  const intro = crearIntro();
  const ray = new THREE.Raycaster();
  const puntero = new THREE.Vector2();
  const ojos = EDIFICIO.ojos;

  const st = {
    modo: "intro", p: 0, pObj: 0,
    pos: new THREE.Vector3(), yaw: 0, pitch: 0, piso: 1,
    anim: null
  };

  // marcador en el piso (dónde vas a caminar)
  const marcador = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.32, 40),
    new THREE.MeshBasicMaterial({ color: "#4CC0E4", transparent: true, opacity: 0.85, depthWrite: false })
  );
  marcador.rotation.x = -Math.PI / 2; marcador.visible = false; marcador.renderOrder = 5;
  escena.add(marcador);

  /* ---------- Utilidades ---------- */
  const dentro = (r, x, z, m = 0) => x > r.xMin - m && x < r.xMax + m && z > r.zMin - m && z < r.zMax + m;

  function limitar(x, z, piso) {
    const L = EDIFICIO.limites;
    x = THREE.MathUtils.clamp(x, L.xMin, L.xMax);
    z = THREE.MathUtils.clamp(z, L.zMin, L.zMax);
    for (const r of OBSTACULOS[piso] || []) {
      if (!dentro(r, x, z, 0.3)) continue;
      // empuja al borde libre más cercano
      const op = [
        [r.xMin - 0.35, z], [r.xMax + 0.35, z], [x, r.zMin - 0.35], [x, r.zMax + 0.35]
      ].filter(([a, b]) => a >= L.xMin && a <= L.xMax && b >= L.zMin && b <= L.zMax);
      op.sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z));
      if (op.length) [x, z] = op[0];
    }
    return [x, z];
  }

  /* Camino de A a B en un piso: si atraviesa la escalera o el vacío del atrio, lo rodea */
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
    const opciones = [r.zMax + 0.7, r.zMin - 0.7].filter(z => z <= L.zMax && z >= L.zMin).map(z => {
      const p1 = new THREE.Vector3(a.x, y, z), p2 = new THREE.Vector3(b.x, y, z);
      const pts = [a, p1, p2, b];
      const ok = !cruza(piso, a, p1) && !cruza(piso, p1, p2) && !cruza(piso, p2, b);
      const largo = a.distanceTo(p1) + p1.distanceTo(p2) + p2.distanceTo(b);
      return { pts, ok, largo };
    }).filter(o => o.ok).sort((p, q) => p.largo - q.largo);
    return opciones.length ? opciones[0].pts : [a, b];
  }

  function animar({ ruta, yaw, pitch, dur, alTerminar }) {
    // ruta: array de Vector3 (polilínea); se recorre a velocidad constante
    const largos = [0];
    for (let i = 1; i < ruta.length; i++) largos.push(largos[i - 1] + ruta[i].distanceTo(ruta[i - 1]));
    st.anim = {
      t: 0, dur: reducido ? Math.min(dur, 0.35) : dur, ruta, largos, total: largos.at(-1) || 1,
      yaw0: st.yaw, yaw1: yaw === undefined ? st.yaw : ang(st.yaw, yaw),
      pitch0: st.pitch, pitch1: pitch === undefined ? st.pitch : pitch,
      alTerminar
    };
  }

  function puntoEnRuta(a, s, v) {
    const d = s * a.total;
    let i = 1;
    while (i < a.largos.length - 1 && a.largos[i] < d) i++;
    const seg = a.largos[i] - a.largos[i - 1] || 1;
    return v.copy(a.ruta[i - 1]).lerp(a.ruta[i], (d - a.largos[i - 1]) / seg);
  }

  function intersectar(cx, cy) {
    const r = lienzo.getBoundingClientRect();
    puntero.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(puntero, camara);
    const hits = ray.intersectObjects([...objetivos, ...suelos], true)
      .filter(h => !h.object.userData.vidrio && h.object.visible);
    for (const h of hits) {
      let o = h.object, datos = null, suelo = null;
      while (o) {
        if (o.userData.interactivo) { datos = o.userData.interactivo; break; }
        if (o.userData.suelo) { suelo = o.userData.suelo; break; }
        o = o.parent;
      }
      if (datos) return { tipo: "interactivo", datos, punto: h.point };
      if (suelo) {
        // solo el lado de arriba de la losa del piso actual
        if (suelo === st.piso && h.face && h.face.normal.y > 0.5) return { tipo: "suelo", piso: suelo, punto: h.point };
        return null;
      }
    }
    return null;
  }

  /* ---------- Acciones ---------- */
  function entrar() {
    st.modo = "explorar";
    st.p = st.pObj = 1;
    const pos = intro.posicion(1), mira = intro.mira(1);
    st.pos.copy(pos);
    st.yaw = yawHacia(mira.x - pos.x, mira.z - pos.z);
    st.pitch = 0; st.piso = 1;
    eventos.alModo?.("explorar");
  }

  function caminar(punto) {
    const [x, z] = limitar(punto.x, punto.z, st.piso);
    const destino = new THREE.Vector3(x, PISOS[st.piso - 1].y + ojos, z);
    const dist = destino.distanceTo(st.pos);
    if (dist < 0.2) return;
    const pts = ruta(st.piso, st.pos.clone(), destino);
    const ult = pts.at(-2);
    const yaw = yawHacia(destino.x - ult.x, destino.z - ult.z);
    const largo = pts.reduce((s, p, i) => s + (i ? p.distanceTo(pts[i - 1]) : 0), 0);
    animar({ ruta: pts, yaw: dist > 1.2 ? yaw : undefined, dur: THREE.MathUtils.clamp(largo / 3.4, 0.35, 3.4) });
  }

  function mirarA(x, y, z) {
    const dx = x - st.pos.x, dz = z - st.pos.z;
    return { yaw: yawHacia(dx, dz), pitch: Math.atan2(y - st.pos.y, Math.hypot(dx, dz)) };
  }

  function irAZona(id, alLlegar) {
    const z = ZONAS.find(q => q.id === id);
    if (!z) return;
    const y = PISOS[z.piso - 1].y + ojos;
    const destino = new THREE.Vector3(z.vista.x, y, z.vista.z);
    const yaw = yawHacia(z.mira.x - z.vista.x, z.mira.z - z.vista.z);
    const pitch = -0.1;
    if (st.modo === "intro") entrar();
    if (z.piso !== st.piso) {
      fundido(() => {
        st.piso = z.piso; st.pos.copy(destino); st.yaw = yaw; st.pitch = pitch;
        eventos.alPiso?.(st.piso);
      }, () => alLlegar?.());
      return;
    }
    const pts = ruta(st.piso, st.pos.clone(), destino);
    const largo = pts.reduce((s, p, i) => s + (i ? p.distanceTo(pts[i - 1]) : 0), 0);
    animar({ ruta: pts, yaw, pitch, dur: THREE.MathUtils.clamp(largo / 3.6, 0.45, 3.2), alTerminar: alLlegar });
  }

  function usarEscalera() {
    const y1 = PISOS[0].y + ojos, y2 = PISOS[1].y + ojos;
    const abajo = new THREE.Vector3(ESCALERA.abajo.x, y1, ESCALERA.abajo.z);
    const pie = new THREE.Vector3(ESCALERA.x, y1, ESCALERA.zInicio + 0.1);
    const cima = new THREE.Vector3(ESCALERA.x, y2, ESCALERA.zFin - 0.1);
    const arriba = new THREE.Vector3(ESCALERA.arriba.x, y2, ESCALERA.arriba.z);
    const subir = st.piso === 1;
    const llegada = subir ? ruta(1, st.pos.clone(), abajo) : ruta(2, st.pos.clone(), arriba);
    const tramo = subir ? [pie, cima, arriba] : [cima, pie, abajo];
    animar({
      ruta: [...llegada, ...tramo], yaw: subir ? yawHacia(-4.4, 9.6) : Math.PI, pitch: subir ? 0.05 : -0.08, dur: 4.2,
      alTerminar: () => { st.piso = subir ? 2 : 1; eventos.alPiso?.(st.piso); }
    });
    eventos.alPisoCambiando?.(subir ? 2 : 1);
  }

  function salirAFachada() {
    if (st.modo === "intro") return;
    const volver = () => {
      st.modo = "intro"; st.p = 1; st.pObj = 0.32;
      eventos.alModo?.("intro");
    };
    if (st.piso !== 1) {
      fundido(() => { st.piso = 1; eventos.alPiso?.(1); st.pos.copy(intro.posicion(1)); }, volver);
      return;
    }
    const fin = intro.posicion(1), mira = intro.mira(1);
    animar({
      ruta: ruta(1, st.pos.clone(), fin), yaw: yawHacia(mira.x - fin.x, mira.z - fin.z), pitch: 0,
      dur: THREE.MathUtils.clamp(st.pos.distanceTo(fin) / 4, 0.4, 2), alTerminar: volver
    });
  }

  function saltarIntro() { if (st.modo === "intro") st.pObj = 1; }

  /* ---------- Entradas ---------- */
  let abajo = null, arrastre = false, ultimo = null, hoverPendiente = null;

  lienzo.addEventListener("pointerdown", e => {
    abajo = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY };
    arrastre = false;
    lienzo.setPointerCapture(e.pointerId);
  });
  lienzo.addEventListener("pointermove", e => {
    ultimo = { x: e.clientX, y: e.clientY };
    if (abajo) {
      const dx = e.clientX - abajo.px, dy = e.clientY - abajo.py;
      if (Math.hypot(e.clientX - abajo.x, e.clientY - abajo.y) > 5) arrastre = true;
      abajo.px = e.clientX; abajo.py = e.clientY;
      if (!arrastre) return;
      if (st.modo === "intro") {
        st.pObj = THREE.MathUtils.clamp(st.pObj - dy * 0.0018, 0, 1);
      } else if (!st.anim) {
        st.yaw -= dx * 0.0042;
        st.pitch = THREE.MathUtils.clamp(st.pitch - dy * 0.0035, -1.1, 0.9);
      }
      lienzo.style.cursor = "grabbing";
    } else {
      hoverPendiente = ultimo;
    }
  });
  lienzo.addEventListener("pointerup", e => {
    const fueClic = abajo && !arrastre;
    abajo = null;
    lienzo.style.cursor = "";
    if (!fueClic || st.anim) return;
    if (st.modo === "intro") { st.pObj = Math.min(1, st.pObj + 0.12); return; }
    const hit = intersectar(e.clientX, e.clientY);
    if (!hit) return;
    if (hit.tipo === "suelo") {
      marcador.position.set(hit.punto.x, hit.punto.y + 0.02, hit.punto.z);
      caminar(hit.punto);
    } else {
      const d = hit.datos;
      if (d.tipo === "escalera") usarEscalera();
      else irAZona(d.id, () => eventos.alAccion?.(d));
    }
  });
  lienzo.addEventListener("pointerleave", () => { eventos.alHover?.(null); marcador.visible = false; });

  lienzo.addEventListener("wheel", e => {
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
    if (st.modo === "intro") {
      st.pObj = THREE.MathUtils.clamp(st.pObj + dy * 0.00055, 0, 1);
    } else if (!st.anim) {
      // cerca de la puerta y hacia atrás = salir a la fachada
      if (dy < 0 && st.piso === 1 && st.pos.z > -3.2 && Math.abs(st.pos.x) < 2.5 && Math.cos(st.yaw) > 0.5) {
        salirAFachada(); return;
      }
      const paso = THREE.MathUtils.clamp(dy * 0.006, -0.9, 0.9);
      const [x, z] = limitar(st.pos.x - Math.sin(st.yaw) * paso, st.pos.z - Math.cos(st.yaw) * paso, st.piso);
      st.pos.x = x; st.pos.z = z;
    }
  }, { passive: false });

  /* ---------- Ciclo ---------- */
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  function actualizar(dt) {
    if (st.modo === "intro") {
      const k = reducido ? 1 : Math.min(1, dt * 3);
      const dif = st.pObj - st.p;
      // suavizado con una velocidad mínima, para que siempre llegue
      const paso = Math.sign(dif) * Math.min(Math.abs(dif), Math.max(Math.abs(dif * k), 0.22 * dt));
      st.p += paso;
      if (Math.abs(st.pObj - st.p) < 0.0005) st.p = st.pObj;
      intro.posicion(st.p, tmp); intro.mira(st.p, tmp2);
      camara.position.copy(tmp); camara.lookAt(tmp2);
      edificio.abrirPuertas(intro.puertas(st.p));
      eventos.alIntro?.(st.p, intro.capitulo(st.p));
      if (st.p > 0.997 && st.pObj >= 1) entrar();
      camara.fov += (50 - camara.fov) * Math.min(1, dt * 2); camara.updateProjectionMatrix();
      return;
    }
    edificio.abrirPuertas(1);
    if (st.anim) {
      const a = st.anim;
      a.t += dt / a.dur;
      const s = suave(Math.min(1, a.t));
      puntoEnRuta(a, s, st.pos);
      st.yaw = a.yaw0 + (a.yaw1 - a.yaw0) * s;
      st.pitch = a.pitch0 + (a.pitch1 - a.pitch0) * s;
      if (a.t >= 1) { st.anim = null; marcador.visible = false; a.alTerminar?.(); }
    }
    camara.position.copy(st.pos);
    camara.rotation.set(st.pitch, st.yaw, 0, "YXZ");
    camara.fov += (64 - camara.fov) * Math.min(1, dt * 2); camara.updateProjectionMatrix();

    // hover (una vez por cuadro como máximo)
    if (hoverPendiente && !st.anim) {
      const h = intersectar(hoverPendiente.x, hoverPendiente.y);
      if (h && h.tipo === "suelo") {
        marcador.visible = true;
        marcador.position.set(h.punto.x, h.punto.y + 0.02, h.punto.z);
        lienzo.style.cursor = "pointer";
        eventos.alHover?.(null);
      } else {
        marcador.visible = false;
        lienzo.style.cursor = h ? "pointer" : "";
        eventos.alHover?.(h ? h.datos : null, hoverPendiente.x, hoverPendiente.y);
      }
      hoverPendiente = null;
    }
  }

  return {
    actualizar, irAZona, usarEscalera, salirAFachada, saltarIntro, entrar,
    avanzarIntro: d => { if (st.modo === "intro") st.pObj = THREE.MathUtils.clamp(st.pObj + d, 0, 1); },
    get estado() { return st; }
  };
}
