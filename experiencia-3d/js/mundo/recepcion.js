/* Recepción: mostrador + personaje guía "Caro" (inspirado en la cápsula del logo) */
import * as THREE from "three";
import { ZONAS, PISOS, MARCA, EDIFICIO } from "../config/escena.js";
import { mat, caja, pintarDegradado, etiqueta, planoImagen, interactivo } from "./utilidades.js";

export function crearRecepcion(texturas) {
  const z = ZONAS.find(x => x.id === "recepcion");
  const y0 = PISOS[z.piso - 1].y;
  const grupo = new THREE.Group();

  // tapete y mostrador (el frente mira hacia +x, hacia el visitante)
  const tapete = caja(z.w, 0.03, z.d, mat(new THREE.Color(z.color).lerp(new THREE.Color("#fff"), 0.75)), z.x, y0 + 0.015, z.z);
  grupo.add(tapete);
  const mostrador = new THREE.Group();
  const frente = new THREE.Mesh(
    pintarDegradado(new THREE.BoxGeometry(0.7, 1.05, 2.6), MARCA.verde, MARCA.cielo),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })
  );
  frente.position.y = 0.525; frente.castShadow = true; mostrador.add(frente);
  mostrador.add(caja(0.9, 0.06, 2.8, mat("#ffffff", { roughness: 0.3 }), 0, 1.08, 0));
  mostrador.position.set(z.x + 1, y0, z.z);
  grupo.add(mostrador);

  // logo en la pared lateral
  if (texturas.carolo) {
    const l = planoImagen(texturas.carolo, 2.4);
    l.rotation.y = Math.PI / 2;
    l.position.set(-EDIFICIO.ancho / 2 + 0.03, y0 + 3.2, z.z - 1.4);
    grupo.add(l);
  }

  /* ---------- Personaje ---------- */
  const caro = new THREE.Group();
  const cuerpo = new THREE.Mesh(
    pintarDegradado(new THREE.CapsuleGeometry(0.36, 0.9, 10, 28), MARCA.verde, MARCA.cielo),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 })
  );
  cuerpo.position.y = 0.81; cuerpo.castShadow = true;
  caro.add(cuerpo);
  // cara: anillo blanco del logo con ojos y sonrisa
  const cara = new THREE.Group();
  cara.add(new THREE.Mesh(new THREE.CircleGeometry(0.24, 32), mat("#ffffff", { roughness: 0.4 })));
  const anillo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 10, 40), mat("#ffffff", { roughness: 0.3 }));
  cara.add(anillo);
  const mOjo = mat(MARCA.gris, { roughness: 0.2 });
  const ojos = [-0.08, 0.08].map(x => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), mOjo);
    o.position.set(x, 0.05, 0.02); cara.add(o); return o;
  });
  const sonrisa = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 6, 20, Math.PI), mOjo);
  sonrisa.rotation.z = Math.PI; sonrisa.position.set(0, -0.03, 0.02);
  cara.add(sonrisa);
  cara.position.set(0, 1.28, 0.335);
  caro.add(cara);
  // manos flotantes
  const manos = [-1, 1].map(s => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), mat(MARCA.cielo, { roughness: 0.4 }));
    m.position.set(s * 0.5, 0.95, 0.12); caro.add(m); return m;
  });
  const nombre = etiqueta("Caro", "Asesora virtual · clic para hablar", MARCA.verde, MARCA.cielo);
  nombre.scale.multiplyScalar(0.85);
  nombre.position.set(0, 2.25, 0);
  caro.add(nombre);

  caro.position.set(z.x - 0.4, y0, z.z);
  const anguloBase = Math.PI / 2; // mira hacia +x
  caro.rotation.y = anguloBase;
  grupo.add(caro);

  interactivo(grupo, { tipo: "recepcion", id: "recepcion" });

  let t = 0, parpadeo = 2;
  const v = new THREE.Vector3();
  function actualizar(dt, camara) {
    t += dt;
    cuerpo.position.y = 0.81 + Math.sin(t * 2) * 0.03;
    cara.position.y = 1.28 + Math.sin(t * 2) * 0.03;
    manos[0].position.y = 0.95 + Math.sin(t * 2 + 1) * 0.04;
    // saluda con la mano derecha cada pocos segundos
    const ola = Math.max(0, Math.sin(t * 0.9)) ** 8;
    manos[1].position.y = 0.95 + ola * 0.55 + Math.sin(t * 2 + 2) * 0.04;
    manos[1].position.x = 0.5 + Math.sin(t * 14) * 0.06 * ola;
    // parpadeo
    parpadeo -= dt;
    const cerrado = parpadeo < 0.12;
    ojos.forEach(o => (o.scale.y = cerrado ? 0.15 : 1));
    if (parpadeo < 0) parpadeo = 2 + Math.random() * 3;
    // gira suavemente hacia el visitante cuando está cerca
    caro.getWorldPosition(v);
    const dx = camara.position.x - v.x, dz = camara.position.z - v.z;
    const cerca = Math.hypot(dx, dz) < 9 && Math.abs(camara.position.y - v.y - 1.6) < 2;
    let objetivo = anguloBase;
    if (cerca) objetivo = THREE.MathUtils.clamp(Math.atan2(dx, dz), anguloBase - 0.9, anguloBase + 0.9);
    caro.rotation.y += (objetivo - caro.rotation.y) * Math.min(1, dt * 3);
  }

  return { grupo, actualizar, caro };
}
