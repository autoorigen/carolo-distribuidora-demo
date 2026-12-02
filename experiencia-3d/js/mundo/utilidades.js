/* Piezas reutilizables: materiales, cápsula de marca, etiquetas */
import * as THREE from "three";

export const mat = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05, ...extra });

export function caja(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/* Degradado vertical aplicado como colores de vértice */
export function pintarDegradado(geo, cArriba, cAbajo) {
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox;
  const pos = geo.attributes.position;
  const a = new THREE.Color(cArriba), b = new THREE.Color(cAbajo), c = new THREE.Color();
  const colores = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const t = (pos.getY(i) - min.y) / (max.y - min.y || 1);
    c.copy(b).lerp(a, t);
    colores.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colores, 3));
  return geo;
}

/* El símbolo de la marca en 3D: cápsula con degradado y anillo blanco */
export function capsulaMarca(alto, radio, cArriba, cAbajo, conAnillo = true) {
  const g = new THREE.Group();
  const geo = pintarDegradado(new THREE.CapsuleGeometry(radio, alto - radio * 2, 8, 24), cArriba, cAbajo);
  const cuerpo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }));
  cuerpo.position.y = alto / 2;
  cuerpo.castShadow = true;
  g.add(cuerpo);
  if (conAnillo) {
    const anillo = new THREE.Mesh(
      new THREE.TorusGeometry(radio * 0.62, radio * 0.16, 12, 32),
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3 })
    );
    anillo.position.set(0, radio * 1.15, radio * 0.92);
    g.add(anillo);
  }
  return g;
}

/* Etiqueta tipo píldora que siempre mira a la cámara */
export function etiqueta(texto, sub, cA, cB) {
  const lienzo = document.createElement("canvas");
  const esc = 2, W = 560, H = sub ? 150 : 110;
  lienzo.width = W * esc; lienzo.height = H * esc;
  const x = lienzo.getContext("2d");
  x.scale(esc, esc);
  const r = 44;
  x.fillStyle = "rgba(255,255,255,0.94)";
  x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, r); x.fill();
  // símbolo cápsula
  const grad = x.createLinearGradient(0, 18, 0, H - 18);
  grad.addColorStop(0, cA); grad.addColorStop(1, cB);
  x.fillStyle = grad;
  x.beginPath(); x.roundRect(28, 20, 40, H - 40, 20); x.fill();
  x.strokeStyle = "#fff"; x.lineWidth = 5;
  x.beginPath(); x.arc(48, H - 42, 11, 0, Math.PI * 2); x.stroke();
  x.fillStyle = "#3A3A3C";
  x.font = "700 44px Quicksand, system-ui, sans-serif";
  x.textBaseline = "middle";
  x.fillText(texto, 92, sub ? 58 : H / 2 + 2, W - 120);
  if (sub) {
    x.font = "600 26px Quicksand, system-ui, sans-serif";
    x.fillStyle = "#6B6B70";
    x.fillText(sub, 94, 104, W - 120);
  }
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  const ancho = 2.4;
  s.scale.set(ancho, ancho * H / W, 1);
  s.renderOrder = 10;
  return s;
}

/* Plano con una imagen PNG (logos) */
export function planoImagen(textura, ancho) {
  const img = textura.image;
  const alto = ancho * (img ? img.height / img.width : 0.3);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false })
  );
  return m;
}

/* Marca un objeto (y sus hijos) como interactivo */
export function interactivo(obj, datos) {
  obj.traverse(o => { if (o.isMesh) o.userData.interactivo = datos; });
  obj.userData.interactivo = datos;
  return obj;
}
