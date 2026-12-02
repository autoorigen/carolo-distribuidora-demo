/* =========================================================
   EL PLANO EN DATOS
   ---------------------------------------------------------
   Todo el edificio y sus zonas se describen aquí. El código
   solo lo dibuja. Para mover un exhibidor, cambiar un color
   o agregar una zona, se edita este archivo.
   Unidades: metros. Ejes: x = ancho (izq−/der+),
   z = fondo (fachada en z = 0, el interior hacia z negativo),
   y = altura.
   SUPUESTO: medidas y distribución provisionales hasta tener
   la foto de la fachada y las medidas reales.
   ========================================================= */

export const MARCA = {
  verde: "#91C02B", azul: "#6299D2", coral: "#EA6C6A",
  cielo: "#4CC0E4", lila: "#C68ABC", turquesa: "#63C2CF",
  gris: "#3A3A3C"
};

export const EDIFICIO = {
  ancho: 20,        // x de −10 a 10
  fondo: 14,        // z de 0 (fachada) a −14
  altoPiso: 4,
  ojos: 1.65,       // altura de la cámara al caminar
  limites: { xMin: -9.2, xMax: 9.2, zMin: -13.2, zMax: -0.8 }
};

export const PISOS = [
  { n: 1, nombre: "Piso 1", tipo: "tienda",   y: 0,  desc: "Recepción, Juguetería y Cacharrería" },
  { n: 2, nombre: "Piso 2", tipo: "tienda",   y: 4,  desc: "Ropa, Cocina y Linos" },
  { n: 3, nombre: "Piso 3", tipo: "oficinas", y: 8,  desc: "Administración" },
  { n: 4, nombre: "Piso 4", tipo: "bodega",   y: 12, desc: "Bodega y despachos" }
];

/* Escalera: sube por el lado derecho, del frente hacia el fondo */
export const ESCALERA = {
  x: 8.4, ancho: 1.8,
  zInicio: -4, zFin: -11.5,             // tramo en planta
  hueco: { xMin: 7.3, xMax: 9.6, zMin: -11.6, zMax: -3.8 }, // hueco en la losa del piso 2
  abajo: { x: 6.6, z: -2.6 },           // punto para pararse antes de subir
  arriba: { x: 5.6, z: -8.2 },          // punto al llegar al piso 2
  descanso: { x: 6.6, z: -12.5 }        // rellano arriba, antes de entrar al piso
};

/* Zonas. `linea` = mismo id que usa la tienda (js/data.js).
   `vista` = dónde se para el visitante; `mira` = hacia dónde mira. */
export const ZONAS = [
  {
    id: "recepcion", tipo: "recepcion", piso: 1, nombre: "Recepción",
    sub: "Contacto, soporte y quiénes somos",
    x: -7.2, z: -4.2, w: 3.6, d: 3.2, color: MARCA.verde, color2: MARCA.cielo,
    vista: { x: -3, z: -4.6 }, mira: { x: -8.4, z: -4.2 }
  },
  {
    id: "jugueteria", tipo: "linea", linea: "jugueteria", piso: 1, nombre: "Juguetería", marca: "lolo",
    x: -4.2, z: -10.6, w: 6.4, d: 3.6, color: MARCA.coral, color2: MARCA.turquesa,
    vista: { x: -4.2, z: -5.6 }, mira: { x: -4.2, z: -11 }
  },
  {
    id: "cacharreria", tipo: "linea", linea: "cacharreria", piso: 1, nombre: "Cacharrería", marca: "lolo",
    x: 2.8, z: -10.6, w: 6, d: 3.6, color: MARCA.turquesa, color2: MARCA.coral,
    vista: { x: 2.8, z: -5.6 }, mira: { x: 2.8, z: -11 }
  },
  {
    id: "caja", tipo: "caja", piso: 1, nombre: "Caja", sub: "Tu carrito y pago",
    x: 4.4, z: -3.2, w: 2.6, d: 1.6, color: MARCA.azul, color2: MARCA.cielo,
    vista: { x: 1.6, z: -2.4 }, mira: { x: 4.6, z: -3.4 }
  },
  {
    id: "escalera", tipo: "escalera", piso: 1, nombre: "Escalera", sub: "Subir al piso 2",
    x: 8.4, z: -7.6, w: 1.8, d: 7.6, color: MARCA.gris, color2: MARCA.gris,
    vista: { x: 6.6, z: -2.6 }, mira: { x: 8.4, z: -8 }
  },
  {
    id: "ropa", tipo: "linea", linea: "ropa", piso: 2, nombre: "Ropa", marca: "carolo",
    x: -6.6, z: -7.4, w: 4.4, d: 7, color: MARCA.verde, color2: MARCA.cielo,
    vista: { x: -2.4, z: -7.4 }, mira: { x: -7.4, z: -7.4 }
  },
  {
    id: "cocina", tipo: "linea", linea: "cocina", piso: 2, nombre: "Cocina y vajillas", marca: "rositex",
    x: 0.6, z: -11, w: 6.4, d: 3.2, color: MARCA.azul, color2: MARCA.lila,
    vista: { x: 0.6, z: -6.4 }, mira: { x: 0.6, z: -11.2 }
  },
  {
    id: "linos", tipo: "linea", linea: "linos", piso: 2, nombre: "Linos y lencería", marca: "rositex",
    x: 3.4, z: -4.6, w: 4.4, d: 3.4, color: MARCA.lila, color2: MARCA.azul,
    vista: { x: 0.4, z: -2.2 }, mira: { x: 3.6, z: -4.8 }
  },
  {
    id: "escalera-bajar", tipo: "escalera", piso: 2, nombre: "Escalera", sub: "Bajar al piso 1",
    x: 8.4, z: -11.8, w: 1.8, d: 1.2, color: MARCA.gris, color2: MARCA.gris,
    vista: { x: 6.4, z: -12.4 }, mira: { x: 8.4, z: -6 }
  }
];

/* Recorrido de entrada: la cámara pasa por estos puntos con el scroll.
   `t` = 0 (calle, lejos) → 1 (dentro del piso 1). */
export const INTRO = {
  camara: [
    [0, 7.5, 34], [0, 5.2, 20], [0, 2.6, 9], [0, 1.65, 3], [0, 1.65, -2.2]
  ],
  mira: [
    [-5.5, 6.5, -7], [-2.5, 5, -7], [0, 2.4, -7], [0, 1.65, -8], [0, 1.6, -11]
  ],
  puertasAbren: [0.62, 0.8],      // tramo del scroll en el que se abren las puertas
  capitulos: [
    { desde: 0.0,  hasta: 0.22, eyebrow: "Distribuidora en Medellín", titulo: "Bienvenido a Carolo", texto: "Desliza para acercarte a la tienda." },
    { desde: 0.28, hasta: 0.52, eyebrow: "2 pisos de tienda", titulo: "5 líneas en un solo lugar", texto: "Juguetería, ropa, cocina, linos y cacharrería, al detal y por mayor." },
    { desde: 0.6,  hasta: 0.86, eyebrow: "Entrada", titulo: "Pasa adelante", texto: "Recorre la tienda con el mouse y elige lo que quieres comprar." }
  ]
};

/* Rutas a la tienda (relativas a experiencia-3d/) */
export const RUTAS = {
  tienda: "../index.html#tienda",
  linea: id => `../index.html?linea=${id}#tienda`,
  mayoristas: "../index.html#mayoristas",
  carrito: "../index.html?carrito=1",
  whatsapp: "573000000000" // TODO: número real
};
