/* =========================================================
   EL PLANO EN DATOS (v0.2)
   ---------------------------------------------------------
   Basado en el tablero de Juan Manuel y las fotos de la fachada
   (Calle 45 # 54-45, Medellín). El código solo dibuja esto.
   Unidades: metros. x = ancho (izq−/der+), z = fondo
   (fachada en z = 0, el interior hacia z negativo), y = altura.
   Medidas aproximadas: se ajustan cuando haya planos reales.
   ========================================================= */

export const MARCA = {
  verde: "#91C02B", azul: "#6299D2", coral: "#EA6C6A",
  cielo: "#4CC0E4", lila: "#C68ABC", turquesa: "#63C2CF",
  gris: "#3A3A3C", grafito: "#2B2E33"
};

export const EDIFICIO = {
  ancho: 22,                 // x de −11 a 11
  fondo: 18,                 // z de 0 a −18
  niveles: [0, 4.5, 8.5, 12, 15.5], // piso 1 (doble altura en el atrio), 2, 3, 4, cubierta
  ojos: 1.65,
  limites: { xMin: -10.3, xMax: 10.3, zMin: -17.3, zMax: -0.8 }
};

export const PISOS = [
  { n: 1, nombre: "Piso 1", tipo: "tienda",   y: 0,   desc: "Recepción, Juguetería, Cacharrería y Cocina" },
  { n: 2, nombre: "Piso 2", tipo: "tienda",   y: 4.5, desc: "Ropa, Linos y Compras por mayor" },
  { n: 3, nombre: "Piso 3", tipo: "oficinas", y: 8.5, desc: "Administración" },
  { n: 4, nombre: "Piso 4", tipo: "bodega",   y: 12,  desc: "Bodega y despachos" }
];

/* Atrio: vacío de doble altura en el centro (más angosto en v0.3) */
export const ATRIO = { xMin: -3, xMax: 3, zMin: -11, zMax: 0 };

/* Escalera central, más pequeña: sube de frente y llega al balcón del fondo */
export const ESCALERA = {
  x: 0, ancho: 2,
  zInicio: -4.6, zFin: -11,
  abajo: { x: 0, z: -3.2 },
  arriba: { x: -2.2, z: -12.4 }
};

/* Lo que la cámara no atraviesa al deslizarse en cada piso */
export const OBSTACULOS = {
  1: [{ xMin: -1.3, xMax: 1.3, zMin: -11.2, zMax: -4.4, nombre: "escalera" }],
  2: [{ xMin: ATRIO.xMin - 0.3, xMax: ATRIO.xMax + 0.3, zMin: ATRIO.zMin - 0.3, zMax: 0.5, nombre: "atrio" }]
};

/* Zonas. `linea` = id de la tienda (js/data.js). `vista`: dónde queda la cámara;
   `mira`: hacia dónde mira; `pasillos`: dirección de las góndolas. */
export const ZONAS = [
  // ---------- Piso 1 ----------
  {
    id: "recepcion", tipo: "recepcion", piso: 1, nombre: "Recepción", sub: "Contacto, soporte y quiénes somos",
    x: -8.6, z: -2.6, w: 4, d: 2.8, color: MARCA.verde, color2: MARCA.cielo,
    vista: { x: -4.3, z: -3.1 }, mira: { x: -9.6, z: -2.6 }
  },
  {
    id: "jugueteria", tipo: "linea", linea: "jugueteria", piso: 1, nombre: "Juguetería", marca: "lolo",
    x: -7.2, z: -8.8, w: 6.8, d: 7.2, color: MARCA.coral, color2: MARCA.turquesa, pasillos: "z",
    vista: { x: -2.5, z: -5.4 }, mira: { x: -7.4, z: -9.4 }
  },
  {
    id: "cacharreria", tipo: "linea", linea: "cacharreria", piso: 1, nombre: "Cacharrería", marca: "lolo",
    x: 7.2, z: -8.8, w: 6.8, d: 7.2, color: MARCA.turquesa, color2: MARCA.coral, pasillos: "z",
    vista: { x: 2.5, z: -5.4 }, mira: { x: 7.4, z: -9.4 }
  },
  {
    id: "cocina", tipo: "linea", linea: "cocina", piso: 1, nombre: "Cocina y vajillas", marca: "rositex",
    x: 0, z: -15.4, w: 14, d: 3.6, color: MARCA.azul, color2: MARCA.lila, pasillos: "x",
    vista: { x: -4.2, z: -12.2 }, mira: { x: 0.6, z: -15.6 }
  },
  {
    id: "caja", tipo: "caja", piso: 1, nombre: "Caja", sub: "Tu carrito y pago",
    x: 8.6, z: -2.6, w: 3.6, d: 2.4, color: MARCA.azul, color2: MARCA.cielo,
    vista: { x: 4.6, z: -3 }, mira: { x: 8.8, z: -2.6 }
  },
  // ---------- Piso 2 (balcones alrededor del atrio) ----------
  {
    id: "ropa", tipo: "linea", linea: "ropa", piso: 2, nombre: "Ropa", marca: "carolo",
    x: -7.2, z: -6.6, w: 6.8, d: 9.6, color: MARCA.verde, color2: MARCA.cielo, pasillos: "z",
    vista: { x: -3.6, z: -1.6 }, mira: { x: -7.6, z: -7.4 }
  },
  {
    id: "linos", tipo: "linea", linea: "linos", piso: 2, nombre: "Linos y lencería", marca: "rositex",
    x: 7.2, z: -6.6, w: 6.8, d: 9.6, color: MARCA.lila, color2: MARCA.azul, pasillos: "z",
    vista: { x: 3.6, z: -1.6 }, mira: { x: 7.6, z: -7.4 }
  },
  {
    id: "mayor", tipo: "mayor", piso: 2, nombre: "Compras por mayor", sub: "Hasta -20% por volumen",
    x: 0, z: -14.8, w: 13, d: 3.8, color: MARCA.coral, color2: MARCA.lila,
    vista: { x: -4.4, z: -12 }, mira: { x: 1, z: -15.2 }
  }
];

/* Orden del recorrido al deslizar (rueda, gesto o flechas) */
export const RECORRIDO = ["general", "recepcion", "jugueteria", "cacharreria", "cocina", "ropa", "linos", "mayor", "caja"];

/* Vista general: el edificio "desplegado" con los dos pisos a la vez */
export const VISTA_GENERAL = {
  mira: [0, 6.2, -9],       // centro de la vista (de frente, a media altura)
  distancia: 36,            // se aleja sola en pantallas angostas
  elevacion: 0.2,           // ángulo vertical (radianes): casi frontal
  separacion: 4.5           // cuánto se eleva el piso 2 para ver el piso 1
};

/* Recorrido de entrada: empieza en diagonal (se ve el costado con el mural)
   y gira hasta quedar de frente a la puerta. t = 0 → 1 */
export const INTRO = {
  camara: [
    [-30, 13, 30], [-17, 8.5, 22], [-6, 4.5, 14], [0, 2.4, 7], [0, 1.65, 2.2], [0, 1.65, -1.8]
  ],
  mira: [
    [-2, 7.5, -8], [-1, 6.5, -8], [0, 4, -8], [0, 2.6, -8], [0, 2.4, -10], [0, 3.1, -12]
  ],
  puertasAbren: [0.7, 0.86],
  capitulos: [
    { desde: 0.0,  hasta: 0.22, eyebrow: "Calle 45 # 54-45 · Medellín", titulo: "Bienvenido a Carolo", texto: "Desliza para llegar a la tienda." },
    { desde: 0.3,  hasta: 0.56, eyebrow: "Rositex · Carolo · Lolo", titulo: "5 líneas en un solo lugar", texto: "Juguetería, ropa, cocina, linos y cacharrería, al detal y por mayor." },
    { desde: 0.66, hasta: 0.9,  eyebrow: "Entrada", titulo: "Pasa adelante", texto: "Elige una categoría y te llevamos hasta ella." }
  ]
};

export const RUTAS = {
  tienda: "../index.html#tienda",
  linea: id => `../index.html?linea=${id}#tienda`,
  mayoristas: "../index.html#mayoristas",
  carrito: "../index.html?carrito=1",
  whatsapp: "573000000000" // TODO: número real
};
