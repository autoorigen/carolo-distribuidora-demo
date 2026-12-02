/* Recorrido de entrada: la cámara sigue una curva según el avance del scroll */
import * as THREE from "three";
import { INTRO } from "../config/escena.js";

const curva = pts => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, "centripetal");

export function crearIntro() {
  const cPos = curva(INTRO.camara);
  const cMira = curva(INTRO.mira);
  // el scroll avanza más despacio cerca de la puerta (más tiempo para "entrar")
  const ritmo = t => 1 - Math.pow(1 - t, 1.6);
  return {
    posicion: (t, v = new THREE.Vector3()) => cPos.getPoint(ritmo(THREE.MathUtils.clamp(t, 0, 1)), v),
    mira: (t, v = new THREE.Vector3()) => cMira.getPoint(ritmo(THREE.MathUtils.clamp(t, 0, 1)), v),
    puertas: t => THREE.MathUtils.clamp((t - INTRO.puertasAbren[0]) / (INTRO.puertasAbren[1] - INTRO.puertasAbren[0]), 0, 1),
    capitulo: t => INTRO.capitulos.findIndex(c => t >= c.desde && t <= c.hasta)
  };
}
