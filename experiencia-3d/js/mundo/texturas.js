/* Texturas dibujadas con código (sin imágenes externas): se reemplazan
   por fotos o artes reales cuando la marca los entregue. */
import * as THREE from "three";
import { MARCA } from "../config/escena.js";

const FUENTE = "Quicksand, system-ui, sans-serif";

function lienzo(w, h, dibujar, { repetir = null } = {}) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d");
  dibujar(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repetir); }
  return t;
}

/* Andén de adoquines grises irregulares (como la Calle 45) */
export const adoquines = rep => lienzo(512, 512, (x, w, h) => {
  x.fillStyle = "#8f9496"; x.fillRect(0, 0, w, h);
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
  for (let fila = 0; fila < 8; fila++) {
    let px = -azar() * 60;
    while (px < w) {
      const ancho = 50 + azar() * 70, g = 150 + azar() * 60;
      x.fillStyle = `rgb(${g},${g + 3},${g + 5})`;
      const y0 = fila * 64 + 3, inclina = (azar() - 0.5) * 18;
      x.beginPath();
      x.moveTo(px + 3, y0); x.lineTo(px + ancho - 3 + inclina, y0);
      x.lineTo(px + ancho - 3 - inclina, y0 + 58); x.lineTo(px + 3, y0 + 58); x.closePath(); x.fill();
      px += ancho;
    }
  }
}, { repetir: rep });

/* Baldosa del interior */
export const baldosa = rep => lienzo(256, 256, (x, w, h) => {
  x.fillStyle = "#eef1f1"; x.fillRect(0, 0, w, h);
  x.strokeStyle = "rgba(120,130,135,.18)"; x.lineWidth = 2;
  x.strokeRect(1, 1, w - 2, h - 2);
}, { repetir: rep });

/* Paneles de fachada en grafito con juntas */
export const panelGrafito = rep => lienzo(256, 256, (x, w, h) => {
  x.fillStyle = MARCA.grafito; x.fillRect(0, 0, w, h);
  x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, h - 3, w, 3); x.fillRect(w - 3, 0, 3, h);
  x.fillStyle = "rgba(255,255,255,.04)"; x.fillRect(0, 0, w, 2);
}, { repetir: rep });

/* Franja LED verde-turquesa "Distribuidora carolo" (detrás del vidrio) */
export const franjaLED = () => lienzo(2048, 96, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, 0);
  for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, i % 2 ? MARCA.turquesa : MARCA.verde);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(0, 0, w, 10);
  x.textBaseline = "middle";
  for (let px = 30; px < w; px += 520) {
    x.font = `600 44px ${FUENTE}`; x.fillStyle = "#ffffff";
    x.fillText("Distribuidora", px, h / 2 + 2);
    x.font = `700 50px ${FUENTE}`; x.fillStyle = "#2B2E33";
    x.fillText("carolo", px + 300, h / 2);
  }
});

/* Banner de ondas de la vitrina izquierda */
export const bannerOndas = () => lienzo(1600, 300, (x, w, h) => {
  x.fillStyle = MARCA.turquesa; x.fillRect(0, 0, w, h);
  const onda = (color, base, amp, fase) => {
    x.fillStyle = color; x.beginPath(); x.moveTo(0, h);
    for (let i = 0; i <= w; i += 10) x.lineTo(i, base + Math.sin(i / 180 + fase) * amp);
    x.lineTo(w, h); x.closePath(); x.fill();
  };
  onda("#4CC0E4", 60, 30, 0); onda("#7fd0b0", 120, 40, 1.4); onda(MARCA.verde, 190, 34, 2.6); onda("#5bbf9a", 250, 22, 0.6);
  x.fillStyle = "#ffffff"; x.textBaseline = "middle";
  x.font = `600 96px ${FUENTE}`; x.fillText("Distribuidora", 120, 110);
  x.font = `700 120px ${FUENTE}`; x.fillText("carolo", 820, 104);
  x.font = `700 56px ${FUENTE}`; x.fillText("CALLE 45 # 54 - 45", 140, 228);
});

/* Pendón de Rositex (cobija rosada) */
export const pendonRositex = () => lienzo(600, 640, (x, w, h) => {
  const cielo = x.createLinearGradient(0, 0, 0, h);
  cielo.addColorStop(0, "#9fd2ec"); cielo.addColorStop(1, "#d9eef7");
  x.fillStyle = cielo; x.fillRect(0, 0, w, h);
  // cama con cobija acolchada
  x.fillStyle = "#c98da0"; x.beginPath(); x.roundRect(60, 230, 480, 360, 40); x.fill();
  x.fillStyle = "#e7a6b8"; x.beginPath(); x.roundRect(50, 260, 500, 330, 50); x.fill();
  x.strokeStyle = "rgba(160,70,95,.35)"; x.lineWidth = 6;
  for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(70, 300 + i * 60); x.bezierCurveTo(200, 280 + i * 60, 400, 320 + i * 60, 530, 300 + i * 60); x.stroke(); }
  // almohadas
  x.fillStyle = "#f3c4d0";
  x.beginPath(); x.roundRect(90, 170, 190, 110, 40); x.fill();
  x.beginPath(); x.roundRect(320, 170, 190, 110, 40); x.fill();
  x.fillStyle = "#ffffff"; x.font = `700 64px ${FUENTE}`; x.fillText("rositex", 40, 90);
  x.font = `600 28px ${FUENTE}`; x.fillText("Línea Hogar", 46, 128);
});

/* Mural del costado (idea del tablero): ondas, cápsulas y "Distribuidora" */
export const mural = () => lienzo(1800, 800, (x, w, h) => {
  x.fillStyle = "#2B2E33"; x.fillRect(0, 0, w, h);
  const colores = [MARCA.verde, MARCA.cielo, MARCA.azul, MARCA.lila, MARCA.coral, MARCA.turquesa];
  colores.forEach((c, i) => {
    x.strokeStyle = c; x.lineWidth = 46; x.lineCap = "round"; x.globalAlpha = 0.9;
    x.beginPath();
    for (let px = -40; px <= w + 40; px += 20) {
      const py = 120 + i * 95 + Math.sin(px / 210 + i * 0.9) * 70;
      px === -40 ? x.moveTo(px, py) : x.lineTo(px, py);
    }
    x.stroke();
  });
  x.globalAlpha = 1;
  // cápsulas de marca
  [[1250, 150, MARCA.verde, MARCA.cielo], [1420, 230, MARCA.azul, MARCA.lila], [1590, 170, MARCA.coral, MARCA.turquesa]]
    .forEach(([cx, cy, a, b]) => {
      const g = x.createLinearGradient(0, cy, 0, cy + 360); g.addColorStop(0, a); g.addColorStop(1, b);
      x.fillStyle = g; x.beginPath(); x.roundRect(cx, cy, 120, 360, 60); x.fill();
      x.strokeStyle = "#fff"; x.lineWidth = 18; x.beginPath(); x.arc(cx + 60, cy + 295, 34, 0, Math.PI * 2); x.stroke();
    });
  x.fillStyle = "#ffffff"; x.font = `700 170px ${FUENTE}`; x.textBaseline = "alphabetic";
  x.fillText("Distribuidora", 70, h - 70);
});

/* Placa de dirección en la columna */
export const placaDireccion = () => lienzo(256, 160, (x, w, h) => {
  x.fillStyle = MARCA.grafito; x.fillRect(0, 0, w, h);
  x.fillStyle = "#fff"; x.textAlign = "center";
  x.font = `700 46px ${FUENTE}`; x.fillText("Calle 45", w / 2, 64);
  x.font = `600 40px ${FUENTE}`; x.fillText("No. 54 - 45", w / 2, 120);
});

/* Vitrina con cajas de producto (genéricas) */
export const cajasVitrina = () => lienzo(1024, 512, (x, w, h) => {
  x.fillStyle = "#dfe8ea"; x.fillRect(0, 0, w, h);
  const tonos = ["#3f7fc2", "#5aa9d6", "#7ac143", "#ffffff", "#2f6aa8", "#9ccc65"];
  let i = 0;
  for (let fy = 0; fy < 6; fy++) for (let fx = 0; fx < 9; fx++) {
    const bx = fx * 114 + (fy % 2) * 30 - 20, by = fy * 86 + 6;
    x.fillStyle = tonos[(i++ * 7) % tonos.length];
    x.fillRect(bx, by, 106, 78);
    x.fillStyle = "rgba(255,255,255,.85)"; x.fillRect(bx + 10, by + 46, 60, 14);
    x.fillStyle = "rgba(0,0,0,.12)"; x.beginPath(); x.arc(bx + 76, by + 30, 18, 0, Math.PI * 2); x.fill();
  }
  x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(0, 0, w, h);
});

/* Aviso colgante de una zona */
export function avisoColgante(nombre, sub, cA, cB) {
  return lienzo(1024, 300, (x, w, h) => {
    x.fillStyle = "#ffffff"; x.beginPath(); x.roundRect(0, 0, w, h, 40); x.fill();
    const g = x.createLinearGradient(0, 30, 0, h - 30); g.addColorStop(0, cA); g.addColorStop(1, cB);
    x.fillStyle = g; x.beginPath(); x.roundRect(46, 36, 84, h - 72, 42); x.fill();
    x.strokeStyle = "#fff"; x.lineWidth = 11; x.beginPath(); x.arc(88, h - 84, 22, 0, Math.PI * 2); x.stroke();
    x.fillStyle = "#3A3A3C"; x.textBaseline = "middle";
    x.font = `700 96px ${FUENTE}`; x.fillText(nombre, 170, sub ? 118 : h / 2, w - 200);
    if (sub) { x.font = `600 50px ${FUENTE}`; x.fillStyle = "#6B6B70"; x.fillText(sub, 172, 214, w - 200); }
    x.fillStyle = g; x.fillRect(0, h - 14, w, 14);
  });
}
