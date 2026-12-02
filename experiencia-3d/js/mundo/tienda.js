/* Exhibidores de cada línea de negocio y la caja */
import * as THREE from "three";
import { ZONAS, PISOS, MARCA } from "../config/escena.js";
import { mat, caja, etiqueta, interactivo } from "./utilidades.js";

const mMueble = mat("#ffffff", { roughness: 0.55 });
const mMadera = mat("#d8c3a5", { roughness: 0.8 });
const mMetal = mat("#9aa1a6", { metalness: 0.7, roughness: 0.35 });

// Colores reales de los productos de la tienda (js/data.js), si están disponibles
function coloresDe(linea, respaldo) {
  const todos = typeof PRODUCTOS !== "undefined" ? PRODUCTOS : []; // definido por ../js/data.js
  const prods = todos.filter(p => p.linea === linea);
  const c = prods.flatMap(p => p.colores.map(x => x.hex));
  return c.length ? c : respaldo;
}

function estante(ancho, alto, fondo, niveles) {
  const g = new THREE.Group();
  g.add(caja(0.06, alto, fondo, mMueble, -ancho / 2, alto / 2, 0));
  g.add(caja(0.06, alto, fondo, mMueble, ancho / 2, alto / 2, 0));
  g.add(caja(ancho, alto, 0.04, mat("#f1f4f4"), 0, alto / 2, -fondo / 2));
  for (let i = 0; i <= niveles; i++) g.add(caja(ancho, 0.05, fondo, mMueble, 0, 0.1 + (alto - 0.2) * i / niveles, 0));
  g.userData.niveles = Array.from({ length: niveles }, (_, i) => 0.125 + (alto - 0.2) * i / niveles);
  return g;
}

function mesa(ancho, fondo, alto = 0.8) {
  const g = new THREE.Group();
  g.add(caja(ancho, 0.06, fondo, mMadera, 0, alto, 0));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) =>
    g.add(caja(0.06, alto, 0.06, mMetal, a * (ancho / 2 - 0.08), alto / 2, b * (fondo / 2 - 0.08))));
  return g;
}

/* ---------- Mobiliario por línea ---------- */
const MUEBLES = {
  jugueteria(z, colores) {
    const g = new THREE.Group();
    [-1.7, 1.7].forEach((x, k) => {
      const e = estante(2.6, 2.1, 0.5, 4); e.position.set(x, 0, -1.2);
      e.userData.niveles.forEach((y, i) => {
        for (let j = 0; j < 5; j++) {
          const c = colores[(i + j + k) % colores.length];
          const obj = (i + j) % 2
            ? new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), mat(c, { roughness: 0.5 }))
            : new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.3), mat(c));
          obj.position.set(-1 + j * 0.5, y + 0.17, 0.02); obj.castShadow = true;
          e.add(obj);
        }
      });
      g.add(e);
    });
    // balón grande en pedestal + camión
    g.add(caja(0.9, 0.5, 0.9, mMueble, -0.8, 0.25, 0.6));
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 16), mat(colores[0], { roughness: 0.4 }));
    b.position.set(-0.8, 0.88, 0.6); b.castShadow = true; g.add(b);
    const camion = new THREE.Group();
    camion.add(caja(0.8, 0.35, 0.45, mat("#F4C542"), 0, 0.35, 0), caja(0.35, 0.4, 0.45, mat(colores[1] || MARCA.coral), 0.55, 0.38, 0));
    [-0.25, 0.25, 0.6].forEach(x => [-0.24, 0.24].forEach(zz => {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 16), mat("#2f2f33"));
      r.rotation.x = Math.PI / 2; r.position.set(x, 0.13, zz); camion.add(r);
    }));
    camion.position.set(0.9, 0, 0.7); camion.rotation.y = -0.4; g.add(camion);
    return g;
  },

  cacharreria(z, colores) {
    const g = new THREE.Group();
    [-1.6, 1.6].forEach((x, k) => {
      const e = estante(2.6, 2.1, 0.5, 4); e.position.set(x, 0, -1.2);
      e.userData.niveles.forEach((y, i) => {
        for (let j = 0; j < 6; j++) {
          const c = colores[(i * 2 + j + k) % colores.length];
          const obj = i % 2
            ? new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.38, 16), mat(c, { roughness: 0.35, metalness: 0.2 }))
            : new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.3), mat(c));
          obj.position.set(-1.05 + j * 0.42, y + (i % 2 ? 0.19 : 0.1), 0.02); obj.castShadow = true;
          e.add(obj);
        }
      });
      g.add(e);
    });
    const m = mesa(1.6, 0.9); m.position.set(0, 0, 0.7); g.add(m);
    for (let j = 0; j < 4; j++) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 16), mat(colores[j % colores.length], { roughness: 0.35 }));
      t.position.set(-0.5 + j * 0.33, 1.04, 0.7); t.castShadow = true; g.add(t);
    }
    return g;
  },

  ropa(z, colores) {
    const g = new THREE.Group();
    // dos percheros con camisetas de frente
    [-1.8, 1.8].forEach((x, k) => {
      const r = new THREE.Group();
      r.add(caja(0.05, 1.75, 0.05, mMetal, -1.2, 0.875, 0), caja(0.05, 1.75, 0.05, mMetal, 1.2, 0.875, 0));
      r.add(caja(2.45, 0.04, 0.04, mMetal, 0, 1.72, 0));
      r.add(caja(2.5, 0.04, 0.5, mMetal, 0, 0.04, 0));
      for (let i = 0; i < 4; i++) {
        const c = colores[(i + k * 2) % colores.length];
        const cam = caja(0.52, 0.68, 0.04, mat(c, { roughness: 0.95 }), -0.87 + i * 0.58, 1.3, 0.02 * i);
        r.add(cam);
        r.add(caja(0.2, 0.08, 0.05, mat(c, { roughness: 0.95 }), -0.87 + i * 0.58, 1.66, 0.02 * i));
      }
      r.position.set(x, 0, -1);
      g.add(r);
    });
    // maniquí (cápsula clara) con camiseta
    const maniqui = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.1, 6, 16), mat("#e7e7e4"));
    maniqui.position.set(0, 0.85, -1.7); maniqui.castShadow = true; g.add(maniqui);
    g.add(caja(0.56, 0.6, 0.3, mat(colores[1] || MARCA.verde), 0, 1.2, -1.7));
    const m = mesa(1.4, 0.8); m.position.set(0, 0, 0.9); g.add(m);
    for (let i = 0; i < 4; i++) g.add(caja(0.45, 0.07, 0.35, mat(colores[i % colores.length]), -0.3 + (i % 2) * 0.6, 0.87 + Math.floor(i / 2) * 0.075, 0.9));
    return g;
  },

  cocina(z, colores) {
    const g = new THREE.Group();
    const e = estante(5.6, 2, 0.45, 3); e.position.set(0, 0, -1.25); g.add(e);
    e.userData.niveles.forEach((y, i) => {
      for (let j = 0; j < 9; j++) {
        const c = colores[(i + j) % colores.length];
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.04, 24), mat(j % 2 ? "#ffffff" : c, { roughness: 0.3 }));
        p.position.set(-2.4 + j * 0.6, y + 0.22, 0); p.rotation.x = Math.PI / 2.4; e.add(p);
      }
    });
    [-1.5, 1.5].forEach((x, k) => {
      const m = mesa(1.8, 1); m.position.set(x, 0, 0.6); g.add(m);
      for (let s = 0; s < 3; s++) {
        const pila = new THREE.Group();
        for (let i = 0; i < 5; i++) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.035, 24), mat(i % 2 ? "#ffffff" : colores[(s + k) % colores.length], { roughness: 0.3 }));
          p.position.y = i * 0.04; pila.add(p);
        }
        pila.position.set(x - 0.55 + s * 0.55, 0.85, 0.6); g.add(pila);
      }
      const coca = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        mat(colores[(k + 1) % colores.length], { side: THREE.DoubleSide, roughness: 0.3 }));
      coca.position.set(x, 1.02, 0.95); g.add(coca);
    });
    return g;
  },

  linos(z, colores) {
    const g = new THREE.Group();
    // cama
    const cama = new THREE.Group();
    cama.add(caja(1.9, 0.35, 2.2, mMadera, 0, 0.18, 0));
    cama.add(caja(1.85, 0.22, 2.1, mat("#ffffff"), 0, 0.46, 0));
    cama.add(caja(1.9, 0.1, 1.5, mat(colores[0], { roughness: 1 }), 0, 0.6, 0.3));
    cama.add(caja(0.7, 0.16, 0.4, mat("#ffffff"), -0.45, 0.66, -0.8), caja(0.7, 0.16, 0.4, mat("#ffffff"), 0.45, 0.66, -0.8));
    cama.add(caja(1.95, 1.1, 0.1, mMadera, 0, 0.55, -1.12));
    cama.position.set(-0.8, 0, -0.2); g.add(cama);
    // estante con pilas dobladas
    const e = estante(1.6, 2, 0.5, 4); e.position.set(1.4, 0, -1.2); g.add(e);
    e.userData.niveles.forEach((y, i) => {
      for (let j = 0; j < 3; j++) for (let s = 0; s < 3; s++) {
        e.add(caja(0.42, 0.08, 0.36, mat(colores[(i + j + s) % colores.length], { roughness: 1 }), -0.5 + j * 0.5, y + 0.05 + s * 0.085, 0));
      }
    });
    return g;
  }
};

export function crearTienda() {
  const grupo = new THREE.Group();
  const objetos = {}; // id → grupo (para resaltar)

  ZONAS.filter(z => z.tipo === "linea" || z.tipo === "caja").forEach(z => {
    const y = PISOS[z.piso - 1].y;
    const zona = new THREE.Group();
    zona.position.set(z.x, y, z.z);

    // tapete de color de la línea
    const tapete = new THREE.Mesh(
      new THREE.BoxGeometry(z.w, 0.03, z.d),
      mat(new THREE.Color(z.color).lerp(new THREE.Color("#ffffff"), 0.72), { roughness: 0.95 })
    );
    tapete.position.y = 0.015; tapete.receiveShadow = true;
    zona.add(tapete);

    if (z.tipo === "linea") {
      const colores = coloresDe(z.linea, [z.color, z.color2]);
      const m = MUEBLES[z.linea](z, colores);
      // los muebles se orientan hacia el punto de vista del visitante
      const ang = Math.atan2(z.vista.x - z.x, z.vista.z - z.z);
      m.rotation.y = ang;
      zona.add(m);
    } else {
      // caja registradora
      zona.add(caja(2.2, 1, 0.7, mat("#ffffff"), 0, 0.5, 0));
      zona.add(caja(2.24, 0.06, 0.74, mat(z.color), 0, 1.02, 0));
      zona.add(caja(0.4, 0.3, 0.35, mat(MARCA.gris), 0.5, 1.2, 0));
      zona.add(caja(0.35, 0.22, 0.03, mat("#9fe0ea", { emissive: "#4CC0E4", emissiveIntensity: 0.4 }), 0.5, 1.45, 0.12));
    }

    const et = etiqueta(z.nombre, z.tipo === "caja" ? z.sub : "Clic para ver productos", z.color, z.color2);
    et.position.set(0, 2.85, 0);
    et.userData.etiqueta = true;
    zona.add(et);

    interactivo(zona, { tipo: z.tipo === "caja" ? "caja" : "zona", id: z.id });
    objetos[z.id] = zona;
    grupo.add(zona);
  });

  // etiquetas de la escalera (no son exhibidores)
  ZONAS.filter(z => z.tipo === "escalera").forEach(z => {
    const et = etiqueta(z.nombre, z.sub, "#9aa1a6", MARCA.gris);
    et.scale.multiplyScalar(0.8);
    et.position.set(z.piso === 1 ? 7.2 : 7.4, PISOS[z.piso - 1].y + 2.6, z.piso === 1 ? -3.2 : -12.6);
    grupo.add(et);
  });

  return { grupo, objetos };
}
