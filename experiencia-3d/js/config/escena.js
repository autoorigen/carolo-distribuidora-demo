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

/* Atrio: vacío de doble altura en el centro (se ve el piso 2 a los lados) */
export const ATRIO = { xMin: -4, xMax: 4, zMin: -12, zMax: 0 };

/* Escalera central: sube de frente hacia el fondo y llega al balcón del fondo */
export const ESCALERA = {
  x: 0, ancho: 3.2,
  zInicio: -4, zFin: -12,
  abajo: { x: 0, z: -2.6 },      // al pie de la escalera
  arriba: { x: -2.4, z: -13.9 }  // al llegar al piso 2 (a un lado de la escalera)
};

/* Lo que no se puede caminar en cada piso */
export const OBSTACULOS = {
  1: [{ xMin: -1.9, xMax: 1.9, zMin: -12.2, zMax: -3.8, nombre: "escalera" }],
  2: [{ xMin: ATRIO.xMin - 0.4, xMax: ATRIO.xMax + 0.4, zMin: ATRIO.zMin - 0.4, zMax: 0.5, nombre: "atrio" }]
};

/* Zonas. `linea` = id de la tienda (js/data.js). `vista`: dónde se para
   el visitante; `mira`: hacia dónde mira; `pasillos`: dirección de las góndolas. */
export const ZONAS = [
  // ---------- Piso 1 ----------
  {
    id: "recepcion", tipo: "recepcion", piso: 1, nombre: "Recepción", sub: "Contacto, soporte y quiénes somos",
    x: -8.4, z: -2.8, w: 4, d: 3, color: MARCA.verde, color2: MARCA.cielo,
    vista: { x: -4.2, z: -3.2 }, mira: { x: -9.4, z: -2.8 }
  },
  {
    id: "jugueteria", tipo: "linea", linea: "jugueteria", piso: 1, nombre: "Juguetería", marca: "lolo",
    x: -7.6, z: -9.2, w: 6, d: 7.6, color: MARCA.coral, color2: MARCA.turquesa, pasillos: "z",
    vista: { x: -3.1, z: -6.4 }, mira: { x: -7.6, z: -9.6 }
  },
  {
    id: "cacharreria", tipo: "linea", linea: "cacharreria", piso: 1, nombre: "Cacharrería", marca: "lolo",
    x: 7.6, z: -9.2, w: 6, d: 7.6, color: MARCA.turquesa, color2: MARCA.coral, pasillos: "z",
    vista: { x: 3.1, z: -6.4 }, mira: { x: 7.6, z: -9.6 }
  },
  {
    id: "cocina", tipo: "linea", linea: "cocina", piso: 1, nombre: "Cocina y vajillas", marca: "rositex",
    x: 0, z: -15.6, w: 13, d: 3.6, color: MARCA.azul, color2: MARCA.lila, pasillos: "x",
    vista: { x: -4.6, z: -12.6 }, mira: { x: 0.5, z: -15.8 }
  },
  {
    id: "caja", tipo: "caja", piso: 1, nombre: "Caja", sub: "Tu carrito y pago",
    x: 8.4, z: -2.8, w: 3.6, d: 2.4, color: MARCA.azul, color2: MARCA.cielo,
    vista: { x: 4.4, z: -3 }, mira: { x: 8.6, z: -2.8 }
  },
  {
    id: "escalera", tipo: "escalera", piso: 1, nombre: "Escalera", sub: "Subir al piso 2",
    x: 0, z: -8, w: 3.2, d: 8, color: MARCA.gris, color2: MARCA.gris,
    vista: { x: 0, z: -2.6 }, mira: { x: 0, z: -9 }
  },
  // ---------- Piso 2 (balcones alrededor del atrio) ----------
  {
    id: "ropa", tipo: "linea", linea: "ropa", piso: 2, nombre: "Ropa", marca: "carolo",
    x: -7.6, z: -7.2, w: 6, d: 10, color: MARCA.verde, color2: MARCA.cielo, pasillos: "z",
    vista: { x: -4.9, z: -3.2 }, mira: { x: -8, z: -8 }
  },
  {
    id: "linos", tipo: "linea", linea: "linos", piso: 2, nombre: "Linos y lencería", marca: "rositex",
    x: 7.6, z: -7.2, w: 6, d: 10, color: MARCA.lila, color2: MARCA.azul, pasillos: "z",
    vista: { x: 4.9, z: -3.2 }, mira: { x: 8, z: -8 }
  },
  {
    id: "mayor", tipo: "mayor", piso: 2, nombre: "Compras por mayor", sub: "Hasta -20% por volumen",
    x: 0, z: -15.6, w: 12, d: 3.6, color: MARCA.coral, color2: MARCA.lila,
    vista: { x: -3.4, z: -13.2 }, mira: { x: 1.2, z: -16 }
  },
  {
    id: "escalera-bajar", tipo: "escalera", piso: 2, nombre: "Escalera", sub: "Bajar al piso 1",
    x: 0, z: -12.6, w: 3.2, d: 1.2, color: MARCA.gris, color2: MARCA.gris,
    vista: { x: 0, z: -13.4 }, mira: { x: 0, z: -6 }
  }
];

/* Recorrido de entrada: empieza en diagonal (se ve el costado con el mural)
   y gira hasta quedar de frente a la puerta. t = 0 → 1 */
export const INTRO = {
  camara: [
    [-30, 13, 30], [-17, 8.5, 22], [-6, 4.5, 14], [0, 2.4, 7], [0, 1.65, 2.2], [0, 1.65, -2]
  ],
  mira: [
    [-2, 7.5, -8], [-1, 6.5, -8], [0, 4, -8], [0, 2.6, -8], [0, 2.4, -10], [0, 3.1, -12]
  ],
  puertasAbren: [0.7, 0.86],
  capitulos: [
    { desde: 0.0,  hasta: 0.22, eyebrow: "Calle 45 # 54-45 · Medellín", titulo: "Bienvenido a Carolo", texto: "Desliza para llegar a la tienda." },
    { desde: 0.3,  hasta: 0.56, eyebrow: "Rositex · Carolo · Lolo", titulo: "5 líneas en un solo lugar", texto: "Juguetería, ropa, cocina, linos y cacharrería, al detal y por mayor." },
    { desde: 0.66, hasta: 0.9,  eyebrow: "Entrada", titulo: "Pasa adelante", texto: "Recorre los pasillos con el mouse y elige lo que quieres comprar." }
  ]
};

export const RUTAS = {
  tienda: "../index.html#tienda",
  linea: id => `../index.html?linea=${id}#tienda`,
  mayoristas: "../index.html#mayoristas",
  carrito: "../index.html?carrito=1",
  whatsapp: "573000000000" // TODO: número real
};
