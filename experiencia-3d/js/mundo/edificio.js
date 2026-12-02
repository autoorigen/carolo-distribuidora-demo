/* Edificio, calle y entorno. Lee las medidas de config/escena.js */
import * as THREE from "three";
import { EDIFICIO, ESCALERA, MARCA } from "../config/escena.js";
import { mat, caja, planoImagen, capsulaMarca, interactivo } from "./utilidades.js";

export function crearEdificio(texturas) {
  const g = new THREE.Group();
  const suelos = [];        // superficies caminables (para el clic)
  const { ancho, fondo, altoPiso } = EDIFICIO;
  const X0 = -ancho / 2, X1 = ancho / 2, Z1 = -fondo;
  const alto = altoPiso * 4;

  const mPared = mat("#eef2f2", { roughness: 0.9 });
  const mInterior = mat("#f7f9f9", { roughness: 0.95 });
  const mOscuro = mat(MARCA.gris, { roughness: 0.5, metalness: 0.3 });
  const mPiso1 = mat("#e9eff0", { roughness: 0.8 });
  const mPiso2 = mat("#f1ece6", { roughness: 0.85 });
  const mTecho = mat("#ffffff", { roughness: 1 });
  const mVidrio = new THREE.MeshPhysicalMaterial({
    color: "#bfe6ec", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false
  });
  const mVidrioOscuro = mat("#2d4a55", { roughness: 0.15, metalness: 0.4 });

  /* ---------- Entorno: calle, andenes, árboles, vecinos ---------- */
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), mat("#cfd8d8", { roughness: 1 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.14; suelo.receiveShadow = true;
  g.add(suelo);
  g.add(caja(80, 0.14, 5.5, mat("#dfe5e4"), 0, -0.07, 2.75));               // andén frontal
  g.add(caja(80, 0.02, 10, mat("#5b6166", { roughness: 0.9 }), 0, -0.13, 10.5)); // vía
  for (let x = -38; x < 40; x += 6) g.add(caja(2.6, 0.02, 0.2, mat("#f2f2ea"), x, -0.11, 10.5));
  g.add(caja(80, 0.14, 4, mat("#dfe5e4"), 0, -0.07, 17.5));                 // andén de enfrente

  const mTronco = mat("#7a5b45"), mHoja = mat("#86b84a", { roughness: 0.9 });
  [-14, -22, 14, 22].forEach(x => {
    const t = caja(0.35, 3, 0.35, mTronco, x, 1.4, 3.6);
    const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 1), mHoja);
    h.position.set(x, 4, 3.6); h.castShadow = true;
    g.add(t, h);
  });
  // edificios vecinos (contexto, sin detalle)
  [[-25, 11, "#d9d2c8"], [25, 13, "#cfd9de"], [-37, 9, "#e2dcd3"], [37, 10, "#d7d3cc"]].forEach(([x, h, c]) =>
    g.add(caja(14, h, 14, mat(c, { roughness: 1 }), x, h / 2, -7)));

  // Tótems con las cápsulas de las 3 marcas en el andén
  [[-4.2, MARCA.verde, MARCA.cielo], [-3.2, MARCA.azul, MARCA.lila], [3.2, MARCA.coral, MARCA.turquesa]]
    .forEach(([x, a, b], i) => {
      const c = capsulaMarca(i === 1 ? 2.3 : 2.6, 0.38, a, b);
      c.position.set(x, 0, 1.6);
      g.add(c);
    });

  /* ---------- Estructura ---------- */
  // paredes laterales y fondo
  g.add(caja(0.3, alto, fondo, mPared, X0 - 0.15, alto / 2, Z1 / 2));
  g.add(caja(0.3, alto, fondo, mPared, X1 + 0.15, alto / 2, Z1 / 2));
  g.add(caja(ancho, alto, 0.3, mPared, 0, alto / 2, Z1 - 0.15));

  // piso 1
  const p1 = caja(ancho, 0.1, fondo, mPiso1, 0, -0.05, Z1 / 2);
  p1.userData.suelo = 1; suelos.push(p1); g.add(p1);

  // losa del piso 2 con hueco de escalera
  const H = ESCALERA.hueco, yL = altoPiso - 0.15;
  const piezas = [
    [X0, H.xMin, Z1, 0], [H.xMin, H.xMax, Z1, H.zMin], [H.xMin, H.xMax, H.zMax, 0], [H.xMax, X1, Z1, 0]
  ];
  piezas.forEach(([xa, xb, za, zb]) => {
    const p = caja(xb - xa, 0.3, zb - za, mPiso2, (xa + xb) / 2, yL, (za + zb) / 2);
    p.userData.suelo = 2; suelos.push(p); g.add(p);
  });
  // losas superiores (pisos 3, 4 y cubierta)
  [2, 3, 4].forEach(n => g.add(caja(ancho, 0.3, fondo, mTecho, 0, altoPiso * n - 0.15, Z1 / 2)));

  // luces de techo (paneles) en los pisos de tienda
  const mLuz = new THREE.MeshBasicMaterial({ color: "#fffdf4" });
  [altoPiso - 0.31, altoPiso * 2 - 0.31].forEach(y => {
    for (let x = -7; x <= 7; x += 3.5) for (let z = -3; z >= -12; z -= 4.5) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.03, 0.5), mLuz);
      l.position.set(x, y, z); g.add(l);
    }
  });

  /* ---------- Fachada ---------- */
  const fach = new THREE.Group();
  // vidrio pisos 1 y 2 (deja libre la puerta)
  const vidrio = (w, h, x, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mVidrio);
    m.position.set(x, y, 0); m.userData.vidrio = true; m.renderOrder = 2; return m;
  };
  fach.add(vidrio(8.4, 3.2, -5.8, 1.6), vidrio(8.4, 3.2, 5.8, 1.6), vidrio(20, 4.8, 0, 5.6));
  // perfilería
  for (let x = X0; x <= X1 + 0.01; x += 2.5) {
    if (Math.abs(x) < 1.7) fach.add(caja(0.12, 4.8, 0.14, mOscuro, x, 5.6, 0.02)); // sobre la puerta
    else fach.add(caja(0.12, 8, 0.14, mOscuro, x, 4, 0.02));
  }
  [0.05, 3.2, 8].forEach(y => fach.add(caja(ancho, 0.12, 0.14, mOscuro, 0, y, 0.02)));
  fach.add(caja(ancho + 0.4, 0.42, 0.3, mOscuro, 0, altoPiso - 0.1, 0.1)); // canto de losa
  // aviso
  fach.add(caja(ancho + 0.4, 1.5, 0.45, mat("#ffffff", { roughness: 0.6 }), 0, 8.75, 0.15));
  const franja = caja(ancho + 0.4, 0.12, 0.47, mat(MARCA.verde), 0, 8.06, 0.15);
  fach.add(franja);
  if (texturas.carolo) {
    const logo = planoImagen(texturas.carolo, 5.2);
    logo.position.set(0, 8.78, 0.39); fach.add(logo);
  }
  // pisos 3 y 4: muro con ventanas
  fach.add(caja(ancho + 0.4, alto - 9.5, 0.3, mPared, 0, 9.5 + (alto - 9.5) / 2, -0.1));
  [[10.2, 11.6], [13.4, 14.9]].forEach(([y0, y1]) => {
    for (let x = -8.2; x <= 8.3; x += 3.3) {
      fach.add(caja(2.6, y1 - y0, 0.1, mVidrioOscuro, x, (y0 + y1) / 2, 0.08));
    }
  });
  fach.add(caja(ancho + 0.6, 0.6, 0.5, mOscuro, 0, alto + 0.3, 0)); // remate
  // logos de submarcas en la vitrina
  if (texturas.lolo) { const l = planoImagen(texturas.lolo, 2.6); l.position.set(-6.2, 2.1, 0.03); fach.add(l); }
  if (texturas.rositex) { const r = planoImagen(texturas.rositex, 3.2); r.position.set(5.6, 6.2, 0.03); fach.add(r); }
  g.add(fach);

  // logo grande en la pared del fondo del piso 1 (lo primero que se ve al entrar)
  if (texturas.carolo) {
    const fondoLogo = planoImagen(texturas.carolo, 4.2);
    fondoLogo.position.set(-0.4, 2.6, Z1 + 0.02); g.add(fondoLogo);
  }
  if (texturas.rositex) {
    const r2 = planoImagen(texturas.rositex, 3.4);
    r2.position.set(0.6, altoPiso + 2.9, Z1 + 0.02); g.add(r2);
  }

  /* ---------- Puertas corredizas ---------- */
  const mMarco = mOscuro;
  const hoja = () => {
    const p = new THREE.Group();
    const v = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.1), mVidrio);
    v.position.y = 1.55; v.userData.vidrio = true; p.add(v);
    p.add(caja(1.6, 0.08, 0.06, mMarco, 0, 0.04, 0), caja(1.6, 0.08, 0.06, mMarco, 0, 3.1, 0));
    p.add(caja(0.06, 3.1, 0.06, mMarco, -0.78, 1.55, 0), caja(0.06, 3.1, 0.06, mMarco, 0.78, 1.55, 0));
    p.add(caja(0.04, 0.9, 0.08, mat("#d9d9d6", { metalness: 0.8, roughness: 0.3 }), 0.6, 1.2, 0.06));
    return p;
  };
  const pIzq = hoja(), pDer = hoja();
  pDer.scale.x = -1;
  pIzq.position.set(-0.8, 0, 0.08); pDer.position.set(0.8, 0, 0.08);
  g.add(pIzq, pDer);
  const abrirPuertas = t => {
    const e = t * t * (3 - 2 * t);
    pIzq.position.x = -0.8 - e * 1.6;
    pDer.position.x = 0.8 + e * 1.6;
  };

  /* ---------- Escalera ---------- */
  const esc = new THREE.Group();
  const n = 20, largo = ESCALERA.zInicio - ESCALERA.zFin, huella = largo / n, contra = altoPiso / n;
  const mPeldano = mat("#d7dcdc", { roughness: 0.6 });
  for (let i = 0; i < n; i++) {
    const s = caja(ESCALERA.ancho, contra * (i + 1), huella, mPeldano,
      ESCALERA.x, contra * (i + 1) / 2, ESCALERA.zInicio - huella * (i + 0.5));
    esc.add(s);
  }
  // baranda
  const largoB = Math.hypot(largo, altoPiso);
  const baranda = caja(0.06, 0.06, largoB, mOscuro, ESCALERA.x - ESCALERA.ancho / 2, 0, 0);
  baranda.position.set(ESCALERA.x - ESCALERA.ancho / 2, altoPiso / 2 + 1, (ESCALERA.zInicio + ESCALERA.zFin) / 2);
  baranda.rotation.x = Math.atan2(altoPiso, largo);
  esc.add(baranda);
  for (let i = 0; i <= 4; i++) {
    const z = ESCALERA.zInicio - (largo * i) / 4, y = (altoPiso * i) / 4;
    esc.add(caja(0.05, 1, 0.05, mOscuro, ESCALERA.x - ESCALERA.ancho / 2, y + 0.5, z));
  }
  // baranda del hueco en el piso 2
  esc.add(caja(0.05, 1, H.zMax - H.zMin, mOscuro, H.xMin, altoPiso + 0.5, (H.zMax + H.zMin) / 2));
  esc.add(caja(H.xMax - H.xMin, 1, 0.05, mOscuro, (H.xMin + H.xMax) / 2, altoPiso + 0.5, H.zMax));
  interactivo(esc, { tipo: "escalera", id: "escalera" });
  g.add(esc);

  return { grupo: g, suelos, abrirPuertas, escalera: esc };
}
