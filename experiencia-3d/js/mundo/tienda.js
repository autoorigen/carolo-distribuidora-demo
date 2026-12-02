/* Pasillos de la tienda: góndolas bajas por línea, avisos colgantes,
   caja y zona de compras por mayor (v0.2) */
import * as THREE from "three";
import { ZONAS, PISOS, MARCA, EDIFICIO, ESCALERA } from "../config/escena.js";
import { mat, caja, interactivo } from "./utilidades.js";
import { avisoColgante } from "./texturas.js";

const mMueble = mat("#f7f8f8", { roughness: 0.5 });
const mGris = mat("#cfd5d7", { roughness: 0.5 });
const mMetal = mat("#9aa1a6", { metalness: 0.7, roughness: 0.35 });
const mMadera = mat("#c8a27a", { roughness: 0.85 });

// Colores reales de los productos de la tienda (../js/data.js)
function coloresDe(linea, respaldo) {
  const todos = typeof PRODUCTOS !== "undefined" ? PRODUCTOS : [];
  const c = todos.filter(p => p.linea === linea).flatMap(p => p.colores.map(x => x.hex));
  return c.length ? c : respaldo;
}

/* Acumula objetos pequeños y los dibuja como InstancedMesh (rápido) */
const GEO = {
  caja: new THREE.BoxGeometry(1, 1, 1),
  esfera: new THREE.SphereGeometry(0.5, 14, 10),
  cilindro: new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
  plato: new THREE.CylinderGeometry(0.5, 0.36, 1, 20)
};
class Llenador {
  constructor() { this.items = {}; }
  add(tipo, x, y, z, sx, sy, sz, color, ry = 0) {
    (this.items[tipo] ||= []).push({ x, y, z, sx, sy, sz, color, ry });
  }
  construir() {
    const g = new THREE.Group();
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), e = new THREE.Euler();
    Object.entries(this.items).forEach(([tipo, lista]) => {
      const im = new THREE.InstancedMesh(GEO[tipo], mat("#ffffff", { roughness: tipo === "plato" ? 0.25 : 0.6 }), lista.length);
      lista.forEach((it, i) => {
        q.setFromEuler(e.set(0, it.ry, 0));
        m4.compose(new THREE.Vector3(it.x, it.y, it.z), q, new THREE.Vector3(it.sx, it.sy, it.sz));
        im.setMatrixAt(i, m4); im.setColorAt(i, c.set(it.color));
      });
      im.castShadow = true; im.receiveShadow = true;
      g.add(im);
    });
    return g;
  }
}

/* Góndola de doble cara a lo largo del eje x local (alto ~1.6 m, no de piso a techo) */
const NIVELES = [0.32, 0.72, 1.12, 1.5];
function gondola(largo, llenar, ll) {
  const g = new THREE.Group();
  g.add(caja(largo, 0.12, 0.92, mGris, 0, 0.06, 0));            // zócalo
  g.add(caja(largo, 1.7, 0.06, mMueble, 0, 0.85, 0));           // espaldar central
  NIVELES.forEach(y => [-1, 1].forEach(s => g.add(caja(largo, 0.035, 0.4, mMueble, 0, y - 0.02, s * 0.24))));
  [-1, 1].forEach(s => g.add(caja(0.05, 1.72, 0.92, mMueble, s * largo / 2, 0.86, 0)));
  // los productos se agregan en coordenadas de la góndola y luego se transforman al grupo de la zona
  const slots = [];
  const porNivel = Math.max(3, Math.floor(largo / 0.42));
  NIVELES.forEach((y, n) => [-1, 1].forEach(s => {
    for (let i = 0; i < porNivel; i++) slots.push({ x: -largo / 2 + (i + 0.5) * (largo / porNivel), y, z: s * 0.26, s, n, i });
  }));
  g.userData.slots = slots;
  g.userData.llenar = llenar;
  return g;
}

/* Cómo se llena cada línea */
const PRODUCTOS_LINEA = {
  jugueteria: (ll, p, c) => (p.i + p.n) % 2
    ? ll.add("esfera", p.x, p.y + 0.15, p.z, 0.3, 0.3, 0.3, c)
    : ll.add("caja", p.x, p.y + 0.14, p.z, 0.3, 0.26, 0.26, c),
  cacharreria: (ll, p, c) => p.n % 2
    ? ll.add("cilindro", p.x, p.y + 0.18, p.z, 0.16, 0.34, 0.16, c)
    : ll.add("caja", p.x, p.y + 0.09, p.z, 0.34, 0.16, 0.28, c),
  cocina: (ll, p, c) => {
    if (p.n % 2) for (let k = 0; k < 4; k++) ll.add("plato", p.x, p.y + 0.02 + k * 0.035, p.z, 0.32, 0.03, 0.32, k % 2 ? "#ffffff" : c);
    else { ll.add("cilindro", p.x, p.y + 0.12, p.z, 0.28, 0.22, 0.28, c); ll.add("cilindro", p.x, p.y + 0.24, p.z, 0.3, 0.02, 0.3, MARCA.gris); }
  },
  ropa: (ll, p, c) => { for (let k = 0; k < 3; k++) ll.add("caja", p.x, p.y + 0.03 + k * 0.06, p.z, 0.34, 0.055, 0.28, k % 2 ? "#ffffff" : c); },
  linos: (ll, p, c) => { for (let k = 0; k < 3; k++) ll.add("caja", p.x, p.y + 0.04 + k * 0.08, p.z, 0.36, 0.075, 0.3, c); }
};

function armarLinea(z, colores) {
  const grupo = new THREE.Group();
  const ll = new Llenador();
  const largoZona = z.pasillos === "x" ? z.w : z.d;
  const anchoZona = z.pasillos === "x" ? z.d : z.w;
  const cuantas = Math.max(1, Math.floor((anchoZona + 0.4) / 2.3));
  const largo = Math.min(largoZona - (z.linea === "ropa" || z.linea === "linos" ? 3.6 : 1.6), 7);
  const dx = z.vista.x - z.x, dz = z.vista.z - z.z;
  // punto al final de los pasillos, del lado del visitante
  const pF = z.pasillos === "x" ? new THREE.Vector3(Math.sign(dx) * (largo / 2 + 0.95), 0, 0) : new THREE.Vector3(0, 0, Math.sign(dz) * (largo / 2 + 0.95));
  for (let k = 0; k < cuantas; k++) {
    const g = gondola(largo);
    const off = (k - (cuantas - 1) / 2) * 2.3;
    if (z.pasillos === "x") g.position.set(0, 0, off);
    else { g.position.set(off, 0, 0); g.rotation.y = Math.PI / 2; }
    grupo.add(g);
    g.updateMatrix();
    const v = new THREE.Vector3();
    g.userData.slots.forEach((s, j) => {
      const fake = new Llenador();
      PRODUCTOS_LINEA[z.linea](fake, s, colores[(j + k) % colores.length]);
      Object.entries(fake.items).forEach(([tipo, lista]) => lista.forEach(it => {
        v.set(it.x, it.y, it.z).applyMatrix4(g.matrix);
        ll.add(tipo, v.x, v.y, v.z, it.sx, it.sy, it.sz, it.color, g.rotation.y);
      }));
    });
  }
  // exhibición destacada al frente de la zona (punta de góndola)
  const frente = new THREE.Group();
  const lf = new Llenador(); // productos del exhibidor del frente (se mueven con él)
  if (z.linea === "jugueteria") {
    // canasto de balones como en el andén
    const malla = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.9, 1, 0.9)), new THREE.LineBasicMaterial({ color: "#9aa1a6" }));
    malla.position.y = 0.5; frente.add(malla);
    for (let j = 0; j < 16; j++) lf.add("esfera", (j % 4) * 0.2 - 0.3, 0.14 + Math.floor(j / 8) * 0.22, (Math.floor(j / 4) % 2) * 0.3 - 0.15, 0.22, 0.22, 0.22, colores[j % colores.length]);
  } else if (z.linea === "ropa" || z.linea === "linos") {
    // ropa: percheros; linos: cama de exhibición (abajo)
  } else {
    frente.add(caja(1.6, 0.06, 0.9, mMadera, 0, 0.8, 0));
    [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].forEach(([a, b]) => frente.add(caja(0.05, 0.8, 0.05, mMetal, a, 0.4, b)));
    for (let j = 0; j < 4; j++) lf.add(z.linea === "cocina" ? "plato" : "cilindro", j * 0.36 - 0.54, z.linea === "cocina" ? 0.85 : 1.0, 0, 0.3, z.linea === "cocina" ? 0.04 : 0.36, 0.3, colores[j % colores.length]);
  }
  frente.position.copy(pF);
  frente.add(lf.construir());
  grupo.add(frente);
  // percheros extra en ropa
  if (z.linea === "ropa") {
    [-1, 1].forEach(s => {
      const r = new THREE.Group();
      r.add(caja(0.05, 1.7, 0.05, mMetal, -1, 0.85, 0), caja(0.05, 1.7, 0.05, mMetal, 1, 0.85, 0), caja(2.05, 0.04, 0.04, mMetal, 0, 1.66, 0));
      for (let j = 0; j < 4; j++) {
        const c = colores[(j + (s > 0 ? 2 : 0)) % colores.length];
        r.add(caja(0.46, 0.64, 0.04, mat(c, { roughness: 0.95 }), -0.72 + j * 0.48, 1.26, 0.015 * j));
      }
      r.position.set(pF.x + s * 1.1, 0, pF.z); grupo.add(r);
    });
  }
  // cama de exhibición en linos
  if (z.linea === "linos") {
    const cama = new THREE.Group();
    cama.add(caja(1.9, 0.35, 2.1, mMadera, 0, 0.18, 0), caja(1.85, 0.22, 2, mat("#ffffff"), 0, 0.46, 0));
    cama.add(caja(1.92, 0.1, 1.4, mat(colores[0], { roughness: 1 }), 0, 0.6, 0.3));
    cama.add(caja(0.7, 0.15, 0.4, mat("#ffffff"), -0.45, 0.65, -0.75), caja(0.7, 0.15, 0.4, mat("#ffffff"), 0.45, 0.65, -0.75));
    cama.add(caja(1.95, 1, 0.1, mMadera, 0, 0.5, -1.05));
    cama.position.set(pF.x, 0, pF.z + Math.sign(pF.z) * 0.15); cama.rotation.y = Math.PI / 2;
    grupo.add(cama);
  }
  grupo.add(ll.construir());
  return grupo;
}

function armarMayor(z) {
  const grupo = new THREE.Group();
  const ll = new Llenador();
  const tonos = ["#c9a477", "#b98f62", "#d6b68c", MARCA.coral, MARCA.azul, MARCA.verde];
  [-4.2, -1.4, 1.4, 4.2].forEach((x, k) => {
    grupo.add(caja(1.2, 0.14, 1, mMadera, x, 0.07, -0.3));   // estiba
    for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++)
      ll.add("caja", x - 0.29 + b * 0.58, 0.36 + a * 0.44, -0.55 + c * 0.5, 0.55, 0.42, 0.46, tonos[(a + b + c + k) % 3]);
    ll.add("caja", x, 1.6, -0.3, 1.16, 0.02, 0.96, tonos[3 + (k % 3)]); // cinta de color de la línea
  });
  grupo.add(ll.construir());
  return grupo;
}

function aviso(z, ancho = 3.4) {
  const tex = avisoColgante(z.nombre, z.sub || null, z.color, z.color2);
  const g = new THREE.Group();
  const h = ancho * 300 / 1024;
  const m = new THREE.MeshBasicMaterial({ map: tex });
  const f1 = new THREE.Mesh(new THREE.PlaneGeometry(ancho, h), m); f1.position.z = 0.02;
  const f2 = new THREE.Mesh(new THREE.PlaneGeometry(ancho, h), m); f2.position.z = -0.02; f2.rotation.y = Math.PI;
  g.add(f1, f2, caja(ancho, h, 0.03, mat("#ffffff"), 0, 0, 0));
  g.add(caja(0.015, 1.2, 0.015, mMetal, -ancho * 0.4, h / 2 + 0.6, 0), caja(0.015, 1.2, 0.015, mMetal, ancho * 0.4, h / 2 + 0.6, 0));
  return g;
}

export function crearTienda() {
  const grupo = new THREE.Group();
  const piso1 = new THREE.Group(), piso2 = new THREE.Group();
  grupo.add(piso1, piso2);
  const objetos = {};

  ZONAS.filter(z => ["linea", "caja", "mayor"].includes(z.tipo)).forEach(z => {
    const y = PISOS[z.piso - 1].y;
    const techo = EDIFICIO.niveles[z.piso] - y;
    const zona = new THREE.Group();
    zona.position.set(z.x, y, z.z);

    const tapete = new THREE.Mesh(new THREE.BoxGeometry(z.w, 0.02, z.d),
      mat(new THREE.Color(z.color).lerp(new THREE.Color("#ffffff"), 0.8), { roughness: 0.95 }));
    tapete.position.y = 0.01; tapete.receiveShadow = true; zona.add(tapete);

    if (z.tipo === "linea") zona.add(armarLinea(z, coloresDe(z.linea, [z.color, z.color2])));
    else if (z.tipo === "mayor") zona.add(armarMayor(z));
    else {
      zona.add(caja(3, 1, 0.8, mat("#ffffff"), 0, 0.5, 0));
      zona.add(caja(3.04, 0.06, 0.84, mat(z.color), 0, 1.02, 0));
      zona.add(caja(0.42, 0.3, 0.36, mat(MARCA.gris), 0.6, 1.2, 0));
      zona.add(caja(0.36, 0.24, 0.03, mat("#9fe0ea", { emissive: "#4CC0E4", emissiveIntensity: 0.5 }), 0.6, 1.45, 0.12));
      zona.rotation.y = -Math.PI / 2;
    }

    // aviso colgante orientado hacia el visitante
    const a = aviso(z);
    const ang = Math.atan2(z.vista.x - z.x, z.vista.z - z.z);
    a.position.set(0, Math.min(techo - 0.8, 3.3), 0);
    a.rotation.y = ang - zona.rotation.y;
    zona.add(a);

    interactivo(zona, { tipo: z.tipo === "linea" ? "zona" : z.tipo, id: z.id });
    objetos[z.id] = zona;
    (z.piso === 2 ? piso2 : piso1).add(zona);
  });

  // aviso de la escalera
  const esc = aviso({ nombre: "Piso 2", sub: "Ropa · Linos · Por mayor", color: "#9aa1a6", color2: MARCA.gris }, 2.3);
  esc.position.set(ESCALERA.x, 3.9, ESCALERA.zInicio - 0.2);
  piso1.add(esc);

  return { grupo, piso1, piso2, objetos };
}
