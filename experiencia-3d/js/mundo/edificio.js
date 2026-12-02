/* Edificio, calle y entorno (v0.2, según fotos de la fachada y el tablero) */
import * as THREE from "three";
import { EDIFICIO, ESCALERA, ATRIO, MARCA } from "../config/escena.js";
import { mat, caja, planoImagen, interactivo } from "./utilidades.js";
import * as T from "./texturas.js";

export function crearEdificio(tx) {
  const g = new THREE.Group();
  // ext: se oculta en la vista general (fachada, muros, vecinos) · p2: piso 2 · cortes: muros bajos de la vista general
  const ext = new THREE.Group(), p2 = new THREE.Group(), cortes1 = new THREE.Group(), cortes2 = new THREE.Group();
  g.add(ext, p2, cortes1); p2.add(cortes2);
  const suelos = [];
  const { ancho, fondo, niveles: N } = EDIFICIO;
  const X0 = -ancho / 2, X1 = ancho / 2, Z1 = -fondo, ALTO = N[4];

  /* ---------- Materiales ---------- */
  const mGrafito = mat(MARCA.grafito, { roughness: 0.38, metalness: 0.55 });
  const mPanel = new THREE.MeshStandardMaterial({ map: T.panelGrafito([6, 4]), roughness: 0.4, metalness: 0.5 });
  const mPared = mat("#f4f6f6", { roughness: 0.95 });
  const mTecho = mat("#fbfbfb", { roughness: 1 });
  const mBlanco = mat("#ffffff", { roughness: 0.5 });
  const mAcero = mat("#b9c0c4", { metalness: 0.85, roughness: 0.25 });
  const mVidrio = new THREE.MeshPhysicalMaterial({
    color: "#cfeaf0", transparent: true, opacity: 0.14, roughness: 0.03, metalness: 0, depthWrite: false, side: THREE.DoubleSide
  });
  const mVidrioOscuro = new THREE.MeshPhysicalMaterial({ color: "#20303a", roughness: 0.06, metalness: 0.6 });
  const mBaranda = new THREE.MeshPhysicalMaterial({ color: "#d9f1f4", transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const mLuz = new THREE.MeshBasicMaterial({ color: "#fffdf6" });
  const vidrio = (w, h, x, y, z = 0, ry = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mVidrio);
    m.position.set(x, y, z); m.rotation.y = ry; m.userData.vidrio = true; m.renderOrder = 2; return m;
  };
  const plano = (tex, w, h, x, y, z, ry = 0, basico = false) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      basico ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
    m.position.set(x, y, z); m.rotation.y = ry; return m;
  };
  const luz = (w, d, x, y, z) => { const l = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), mLuz); l.position.set(x, y, z); return l; };

  /* ---------- Calle 45 ---------- */
  const terreno = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#c3ccc9", { roughness: 1 }));
  terreno.rotation.x = -Math.PI / 2; terreno.position.y = -0.16; terreno.receiveShadow = true; g.add(terreno);
  const anden = new THREE.Mesh(new THREE.BoxGeometry(90, 0.16, 6.5),
    new THREE.MeshStandardMaterial({ map: T.adoquines([30, 2.2]), roughness: 0.95 }));
  anden.position.set(0, -0.08, 3.25); anden.receiveShadow = true; g.add(anden);
  g.add(caja(90, 0.22, 0.3, mat("#b8bdbd"), 0, -0.05, 6.6));                    // sardinel
  g.add(caja(90, 0.02, 11, mat("#4f5458", { roughness: 0.9 }), 0, -0.15, 12.2)); // vía
  for (let x = -44; x < 46; x += 7) g.add(caja(3, 0.02, 0.22, mat("#f0efe6"), x, -0.13, 12.2));
  g.add(caja(90, 0.16, 5, new THREE.MeshStandardMaterial({ map: T.adoquines([30, 1.7]) }), 0, -0.08, 20.2));

  const mTronco = mat("#6f5644"), mHoja = mat("#5f9a3c", { roughness: 0.9 }), mHoja2 = mat("#7db44a", { roughness: 0.9 });
  [[-26, 5.6], [17, 5.6], [-12, 20], [6, 20], [24, 20]].forEach(([x, z], i) => {
    g.add(caja(0.35, 3.4, 0.35, mTronco, x, 1.6, z));
    [[0, 4.4, 0, 1.9], [0.9, 3.9, 0.4, 1.3], [-0.9, 4, -0.3, 1.4]].forEach(([dx, y, dz, r]) => {
      const h = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), i % 2 ? mHoja2 : mHoja);
      h.position.set(x + dx, y, z + dz); h.castShadow = true; g.add(h);
    });
  });
  [-16, 2, 20].forEach(x => {
    ext.add(caja(0.14, 6.5, 0.14, mGrafito, x, 3.25, 6.2));
    ext.add(caja(1.4, 0.12, 0.3, mGrafito, x, 6.5, 5.6));
  });
  // montañas de Medellín al fondo
  const mMonte = mat("#8fb0a6", { roughness: 1 });
  [[-90, -150, 70, 34], [-20, -170, 90, 42], [70, -160, 80, 30], [140, -140, 60, 26]].forEach(([x, z, r, h]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mMonte);
    m.scale.y = h / r; m.position.set(x, -1, z); g.add(m);
  });
  // vecinos: edificio antiguo a la derecha, torre de fondo
  const mConcreto = mat("#bfc1bd", { roughness: 1 });
  ext.add(caja(12, 10.5, 16, mConcreto, X1 + 6.4, 5.25, -8));
  for (let y = 3.6; y < 10; y += 3.3) ext.add(caja(12.2, 0.25, 1, mConcreto, X1 + 6.4, y, 0.4));
  for (let y = 4.4; y < 10; y += 3.3) for (let x = X1 + 1.8; x < X1 + 12; x += 2.6) ext.add(caja(1.6, 1.6, 0.1, mat("#6d7478"), x, y, 0.06));
  ext.add(caja(9, 30, 9, mat("#c9cbc8", { roughness: 1 }), 18, 15, -34));
  ext.add(caja(0.2, 6, 0.2, mAcero, 18, 33, -34));
  ext.add(caja(14, 9, 16, mat("#d6d0c6", { roughness: 1 }), -36, 4.5, -8));

  /* ---------- Grupos ----------
     ext: fachada, muros y losas de arriba (se ocultan en la vista general)
     p2: losa del piso 2 y lo que va encima (se eleva en la vista general)
     cortes: muros bajos que solo se ven en la vista general */

  /* ---------- Estructura principal ---------- */
  ext.add(caja(0.3, ALTO, fondo, mPanel, X0 - 0.15, ALTO / 2, Z1 / 2));
  ext.add(caja(0.3, ALTO, fondo, mPanel, X1 + 0.15, ALTO / 2, Z1 / 2));
  ext.add(caja(ancho, ALTO, 0.3, mPared, 0, ALTO / 2, Z1 - 0.15));
  [X0 + 0.01, X1 - 0.01].forEach((x, i) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(fondo, N[2]), mPared);
    p.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; p.position.set(x, N[2] / 2, Z1 / 2); ext.add(p);
  });

  const piso1 = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.1, fondo),
    new THREE.MeshStandardMaterial({ map: T.baldosa([11, 9]), roughness: 0.55 }));
  piso1.position.set(0, -0.05, Z1 / 2); piso1.receiveShadow = true; piso1.userData.suelo = 1;
  suelos.push(piso1); g.add(piso1);

  // losa del piso 2 con el vacío del atrio
  const mPiso2 = new THREE.MeshStandardMaterial({ map: T.baldosa([4, 9]), color: "#f6f1ea", roughness: 0.6 });
  [[X0, ATRIO.xMin, Z1, 0], [ATRIO.xMax, X1, Z1, 0], [ATRIO.xMin, ATRIO.xMax, Z1, ATRIO.zMin]].forEach(([xa, xb, za, zb]) => {
    const p = caja(xb - xa, 0.35, zb - za, mPiso2, (xa + xb) / 2, N[1] - 0.175, (za + zb) / 2);
    p.userData.suelo = 2; suelos.push(p); p2.add(p);
  });
  p2.add(caja(0.12, 0.42, -ATRIO.zMin, mGrafito, ATRIO.xMin, N[1] - 0.2, ATRIO.zMin / 2));
  p2.add(caja(0.12, 0.42, -ATRIO.zMin, mGrafito, ATRIO.xMax, N[1] - 0.2, ATRIO.zMin / 2));
  p2.add(caja(ATRIO.xMax - ATRIO.xMin, 0.42, 0.12, mGrafito, 0, N[1] - 0.2, ATRIO.zMin));
  [2, 3, 4].forEach(i => ext.add(caja(ancho, 0.35, fondo, mTecho, 0, N[i] - 0.175, Z1 / 2)));
  [[ATRIO.xMin, -5.5], [ATRIO.xMax, -5.5], [ATRIO.xMin, ATRIO.zMin], [ATRIO.xMax, ATRIO.zMin]].forEach(([x, z]) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, N[2], 20), mBlanco);
    c.position.set(x, N[2] / 2, z); c.castShadow = true; ext.add(c);
  });

  // barandas de vidrio del piso 2 alrededor del atrio
  const baranda = (largo, x, z, ry) => {
    const b = new THREE.Group();
    const v = new THREE.Mesh(new THREE.PlaneGeometry(largo, 1), mBaranda); v.position.y = 0.55; v.userData.vidrio = true; b.add(v);
    b.add(caja(largo, 0.06, 0.08, mAcero, 0, 1.08, 0));
    b.position.set(x, N[1], z); b.rotation.y = ry; return b;
  };
  p2.add(baranda(-ATRIO.zMin - 0.6, ATRIO.xMin, ATRIO.zMin / 2 - 0.3, Math.PI / 2));
  p2.add(baranda(-ATRIO.zMin - 0.6, ATRIO.xMax, ATRIO.zMin / 2 - 0.3, Math.PI / 2));
  p2.add(baranda(1.8, -2.05, ATRIO.zMin, 0), baranda(1.8, 2.05, ATRIO.zMin, 0));

  // luces lineales
  [-9, -6.5, 6.5, 9].forEach(x => { p2.add(luz(0.16, 15, x, N[1] - 0.37, -9)); ext.add(luz(0.16, 15, x, N[2] - 0.37, -9)); });
  [-2, 0, 2].forEach(x => ext.add(luz(0.18, 10, x, N[2] - 0.37, -5.6)));
  [-3, 0, 3].forEach(x => { p2.add(luz(0.16, 5, x, N[1] - 0.37, -15)); ext.add(luz(0.16, 5, x, N[2] - 0.37, -15)); });

  // pendón colgado en el atrio, sobre la escalera
  if (tx.carolo) {
    const pend = new THREE.Group();
    pend.add(caja(5.2, 1.6, 0.06, mBlanco, 0, 0, 0));
    const l1 = planoImagen(tx.carolo, 4.2); l1.position.z = 0.04; pend.add(l1);
    const l2 = planoImagen(tx.carolo, 4.2); l2.position.z = -0.04; l2.rotation.y = Math.PI; pend.add(l2);
    pend.add(caja(0.02, 1.5, 0.02, mAcero, -2.2, 1.55, 0), caja(0.02, 1.5, 0.02, mAcero, 2.2, 1.55, 0));
    pend.position.set(0, N[2] - 2.2, -8.6); ext.add(pend);
  }

  /* ---------- Fachada (según fotos) ---------- */
  const fach = new THREE.Group();
  [[-10.6, 0.8], [-3.6, 0.9], [3.6, 0.9], [10.6, 0.8]].forEach(([x, w]) => fach.add(caja(w, N[1], 0.7, mPanel, x, N[1] / 2, 0.2)));
  fach.add(plano(T.placaDireccion(), 0.62, 0.39, -10.6, 3.1, 0.56, 0, true));
  fach.add(vidrio(6.1, N[1], -7.1, N[1] / 2), vidrio(6.1, N[1], 7.1, N[1] / 2));
  fach.add(vidrio(1.4, 3.4, -2.45, 1.7), vidrio(1.4, 3.4, 2.45, 1.7), vidrio(6.3, 1.1, 0, 3.95));
  fach.add(caja(6.3, 0.1, 0.12, mGrafito, 0, 3.4, 0.02));
  // franja LED detrás del vidrio
  [[-7.1, 6.1], [0, 6.3], [7.1, 6.1]].forEach(([x, w]) => {
    const t = T.franjaLED(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / 7, 1);
    fach.add(plano(t, w, 0.42, x, 3.95, -0.25, 0, true));
  });
  // banda de avisos: rositex · Distribuidora carolo · lolo
  fach.add(caja(ancho + 0.5, 2.3, 0.6, mPanel, 0, N[1] + 1.15, 0.25));
  [[tx.rositexB, 4.4, -6.2], [tx.caroloB, 5.6, 0.9], [tx.loloB, 2.1, 7.7]].forEach(([t, w, x]) => {
    if (t) { const l = planoImagen(t, w); l.position.set(x, N[1] + 1.15, 0.56); fach.add(l); }
  });
  // pisos superiores: paneles, ventanas y pendón de Rositex
  const yS = N[1] + 2.3;
  fach.add(caja(ancho + 0.5, ALTO - yS, 0.3, mPanel, 0, yS + (ALTO - yS) / 2, 0.02));
  [[yS + 0.3, N[2] - 0.2], [N[2] + 0.5, N[3] - 0.4], [N[3] + 0.4, N[4] - 0.5]].forEach(([y0, y1]) => {
    for (let x = -9.2; x <= 0.6; x += 3.25) {
      fach.add(caja(3, y1 - y0, 0.1, mVidrioOscuro, x, (y0 + y1) / 2, 0.2));
      fach.add(caja(0.06, y1 - y0, 0.12, mGrafito, x, (y0 + y1) / 2, 0.22));
    }
  });
  fach.add(plano(T.pendonRositex(), 7.4, 7.9, 6.4, yS + 4.1, 0.19, 0));
  fach.add(caja(7.7, 0.12, 0.2, mGrafito, 6.4, yS + 0.1, 0.22), caja(7.7, 0.12, 0.2, mGrafito, 6.4, yS + 8.1, 0.22));
  fach.add(caja(ancho + 0.7, 0.6, 0.6, mGrafito, 0, ALTO + 0.3, 0.1));
  // aviso en volumen sobre la cubierta (idea del tablero)
  if (tx.carolo) {
    const vol = new THREE.Group();
    vol.add(caja(6.4, 1.8, 0.7, mBlanco, 0, 0, 0));
    const l = planoImagen(tx.carolo, 5.2); l.position.z = 0.36; vol.add(l);
    vol.add(caja(0.12, 1, 0.12, mGrafito, -2.6, -1.3, -0.2), caja(0.12, 1, 0.12, mGrafito, 2.6, -1.3, -0.2));
    vol.position.set(-3.5, ALTO + 2.2, -1.2); vol.rotation.y = 0.12; fach.add(vol);
  }
  ext.add(fach);

  // mural en el costado izquierdo (se ve al llegar en diagonal)
  const yMural = 7.6;
  ext.add(plano(T.mural(), fondo, ALTO - yMural, X0 - 0.31, yMural + (ALTO - yMural) / 2, Z1 / 2, -Math.PI / 2));

  /* ---------- Ala izquierda: vitrina con banner de ondas ---------- */
  const aX0 = -21.5, aX1 = X0 - 0.3, aW = aX1 - aX0, aCx = (aX0 + aX1) / 2;
  ext.add(caja(aW, yMural, 14, mat("#dfe3e4", { roughness: 0.9 }), aCx, yMural / 2, -7.2));
  ext.add(plano(T.cajasVitrina(), aW - 0.6, 4.3, aCx, 2.45, 0.04, 0));
  ext.add(vidrio(aW - 0.4, 4.8, aCx, 2.4, 0.12));
  ext.add(plano(T.bannerOndas(), aW, 1.9, aCx, 5.75, 0.14, 0, true));
  ext.add(caja(aW + 0.4, 0.95, 2.1, mat("#c7cbcd", { roughness: 0.5, metalness: 0.3 }), aCx, yMural - 0.3, 0.75));

  /* ---------- Canastos de balones en el andén (como en la foto) ---------- */
  const colBalones = ["#ff7a1a", "#2fbf4a", "#ffffff", "#e8463e", "#2d6be0", "#f5d21f", "#c6f04a", "#ff9ad5"];
  const malla = new THREE.LineBasicMaterial({ color: "#e9eef0" });
  const xs = [-9.4, -8.4, -7.4, -6.4, -5.4, 5.2, 6.2, 7.2];
  const bolas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 12, 8), mat("#ffffff", { roughness: 0.5 }), xs.length * 24);
  const mtx = new THREE.Matrix4(), col = new THREE.Color();
  let k = 0;
  xs.forEach((x, ci) => {
    const c = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.9, 1, 0.6)), malla);
    c.position.set(x, 0.5, 1.2); g.add(c);
    for (let j = 0; j < 24; j++) {
      mtx.makeTranslation(x - 0.32 + (j % 4) * 0.21, 0.14 + Math.floor(j / 8) * 0.22, 1.02 + (Math.floor(j / 4) % 2) * 0.22);
      bolas.setMatrixAt(k, mtx);
      bolas.setColorAt(k, col.set(colBalones[(j + ci * 3) % colBalones.length]));
      k++;
    }
  });
  bolas.castShadow = true; g.add(bolas);

  /* ---------- Puertas corredizas ---------- */
  const hoja = () => {
    const p = new THREE.Group();
    const v = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 3.3), mVidrio); v.position.y = 1.65; v.userData.vidrio = true; p.add(v);
    p.add(caja(1.75, 0.07, 0.06, mGrafito, 0, 0.04, 0), caja(1.75, 0.07, 0.06, mGrafito, 0, 3.3, 0));
    p.add(caja(0.06, 3.3, 0.06, mGrafito, -0.86, 1.65, 0), caja(0.06, 3.3, 0.06, mGrafito, 0.86, 1.65, 0));
    return p;
  };
  const pIzq = hoja(), pDer = hoja();
  pIzq.position.set(-0.875, 0, 0.1); pDer.position.set(0.875, 0, 0.1);
  ext.add(pIzq, pDer);
  const abrirPuertas = t => {
    const e = t * t * (3 - 2 * t);
    pIzq.position.x = -0.875 - e * 1.55; pDer.position.x = 0.875 + e * 1.55;
  };

  /* ---------- Escalera central (peldaños verde-turquesa, como en la foto) ---------- */
  const esc = new THREE.Group();
  const n = 24, largo = ESCALERA.zInicio - ESCALERA.zFin, huella = largo / n, contra = N[1] / n;
  const cV = new THREE.Color(MARCA.verde), cT = new THREE.Color(MARCA.turquesa);
  const mHuella = mat("#3a3d42", { roughness: 0.6 });
  for (let i = 0; i < n; i++) {
    const zc = ESCALERA.zInicio - huella * (i + 0.5);
    esc.add(caja(ESCALERA.ancho, contra, 0.04, mat(cV.clone().lerp(cT, i / n), { roughness: 0.5 }),
      ESCALERA.x, contra * (i + 0.5), ESCALERA.zInicio - huella * i));
    esc.add(caja(ESCALERA.ancho, 0.05, huella, mHuella, ESCALERA.x, contra * (i + 1) - 0.025, zc));
  }
  const largoInc = Math.hypot(largo, N[1]), ang = Math.atan2(N[1], largo);
  const zMedio = (ESCALERA.zInicio + ESCALERA.zFin) / 2;
  const inclinada = (x, w, h, material, dy = 0) => {
    const b = caja(w, h, largoInc, material, x, N[1] / 2 + dy, zMedio);
    b.rotation.x = ang; return b;
  };
  esc.add(inclinada(0, ESCALERA.ancho, 0.2, mBlanco, -0.2));
  [-1, 1].forEach(s => {
    const xb = ESCALERA.x + s * (ESCALERA.ancho / 2 + 0.06);
    esc.add(inclinada(xb, 0.12, 0.45, mGrafito, -0.05));
    const vid = new THREE.Mesh(new THREE.PlaneGeometry(largoInc, 0.95), mBaranda);
    vid.rotation.order = "YXZ"; vid.rotation.set(0, Math.PI / 2, ang);
    vid.position.set(xb, N[1] / 2 + 0.6, zMedio); vid.userData.vidrio = true; esc.add(vid);
    esc.add(inclinada(xb, 0.06, 0.06, mAcero, 1.1));
  });
  interactivo(esc, { tipo: "escalera", id: "escalera" });
  g.add(esc);

  /* ---------- Muros bajos para la vista desplegada ---------- */
  const mCorte = mat("#d9dfe1", { roughness: 0.8 });
  [[cortes1, 0], [cortes2, N[1]]].forEach(([grp, y]) => {
    const h = 0.9;
    grp.add(caja(0.25, h, fondo, mCorte, X0 - 0.12, y + h / 2, Z1 / 2), caja(0.25, h, fondo, mCorte, X1 + 0.12, y + h / 2, Z1 / 2));
    grp.add(caja(ancho + 0.5, h, 0.25, mCorte, 0, y + h / 2, Z1 - 0.12));
    grp.visible = false;
  });

  // e = 0: edificio normal · e = 1: piso 2 elevado `separacion` metros
  let separacion = 7;
  const extrasPiso2 = [];
  function explosion(e) {
    const dy = e * separacion;
    p2.position.y = dy;
    extrasPiso2.forEach(o => (o.position.y = dy));
    esc.scale.y = 1 + dy / N[1];
    cortes1.visible = cortes2.visible = e > 0.02;
  }

  return {
    grupo: g, suelos, abrirPuertas, escalera: esc, exterior: ext, piso2: p2,
    explosion, setSeparacion: v => (separacion = v), agregarAlPiso2: o => extrasPiso2.push(o)
  };
}
