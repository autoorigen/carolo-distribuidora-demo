/* =========================================================
   CAROLO DISTRIBUIDORA · Datos de la versión demo
   ---------------------------------------------------------
   Aquí se editan líneas de negocio, productos, precios,
   colores y reglas comerciales. Los precios están en COP.
   Para usar fotos reales: en cada color agregue la propiedad
   `img: "assets/img/productos/archivo.jpg"` y la tienda la
   mostrará en lugar de la ilustración.
   ========================================================= */

const CONFIG = {
  moneda: "COP",
  envioGratisDesde: 100000,          // compras >= a este valor: envío gratis
  whatsapp: "573000000000",          // TODO: número real de la empresa
  email: "ventas@carolo.com.co",     // TODO: correo real
  ciudadOrigen: "Medellín",
  // Escala de descuentos por volumen (de mayor a menor)
  escalas: [
    { min: 1000, desc: 0.20, etiqueta: "1.000+ und", nota: "Cotización mayorista", cotizar: true },
    { min: 100,  desc: 0.10, etiqueta: "100 und",    nota: "-10%" },
    { min: 12,   desc: 0.02, etiqueta: "Docena",     nota: "-2%" },
    { min: 1,    desc: 0,    etiqueta: "1 und",      nota: "Precio unidad" }
  ]
};

/* Colores oficiales del manual de marca */
const MARCA = {
  verde:   "#91C02B",
  azul:    "#6299D2",
  coral:   "#EA6C6A",
  cielo:   "#4CC0E4",
  lila:    "#C68ABC",
  turquesa:"#63C2CF"
};

/* Las 5 líneas de negocio. `marca` indica la submarca del manual
   (carolo / rositex / lolo) y `grad` el par de colores del símbolo. */
const LINEAS = [
  {
    id: "jugueteria", nombre: "Juguetería", marca: "lolo",
    desc: "Juguetes para todas las edades, al detal y por mayor.",
    grad: [MARCA.coral, MARCA.turquesa]
  },
  {
    id: "ropa", nombre: "Ropa", marca: "carolo",
    desc: "Prendas básicas y de temporada con excelente relación precio-calidad.",
    grad: [MARCA.verde, MARCA.cielo]
  },
  {
    id: "cocina", nombre: "Cocina y vajillas", marca: "rositex",
    desc: "Vajillas, platos, cocas, pocillos y utensilios para el hogar.",
    grad: [MARCA.azul, MARCA.lila]
  },
  {
    id: "linos", nombre: "Linos y lencería", marca: "rositex",
    desc: "Cobijas, tendidos y sábanas para descansar mejor.",
    grad: [MARCA.lila, MARCA.azul]
  },
  {
    id: "cacharreria", nombre: "Cacharrería", marca: "lolo",
    desc: "Artículos prácticos para el día a día: termos, canastas y más.",
    grad: [MARCA.turquesa, MARCA.coral]
  }
];

/* Productos demo (1–2 por línea). `ilus` = ilustración a usar
   mientras no haya fotos; `peso` en kg para cotizar el envío. */
const PRODUCTOS = [
  // ---- Juguetería
  {
    id: "balon-futbol", linea: "jugueteria", nombre: "Balón de fútbol N.º 5",
    desc: "Balón cosido, tamaño oficial, ideal para cancha sintética y parque.",
    precio: 25000, peso: 0.45, ilus: "balon", sku: "LOL-BAL-05",
    colores: [
      { nombre: "Coral",    hex: "#EA6C6A" },
      { nombre: "Azul",     hex: "#6299D2" },
      { nombre: "Verde",    hex: "#91C02B" }
    ]
  },
  {
    id: "camion-juguete", linea: "jugueteria", nombre: "Camión volqueta de juguete",
    desc: "Volco móvil y llantas de goma. Plástico resistente, +3 años.",
    precio: 35000, peso: 0.8, ilus: "camion", sku: "LOL-CAM-01",
    colores: [
      { nombre: "Amarillo", hex: "#F4C542" },
      { nombre: "Coral",    hex: "#EA6C6A" },
      { nombre: "Turquesa", hex: "#63C2CF" }
    ]
  },
  // ---- Ropa
  {
    id: "camiseta-basica", linea: "ropa", nombre: "Camiseta básica algodón",
    desc: "Cuello redondo, 100% algodón peinado. Tallas S a XL.",
    precio: 20000, peso: 0.2, ilus: "camiseta", sku: "CAR-CAM-01",
    tallas: ["S", "M", "L", "XL"],
    colores: [
      { nombre: "Blanco",   hex: "#F5F5F2" },
      { nombre: "Cielo",    hex: "#4CC0E4" },
      { nombre: "Verde",    hex: "#91C02B" },
      { nombre: "Negro",    hex: "#2E2E30" }
    ]
  },
  {
    id: "gorra", linea: "ropa", nombre: "Gorra deportiva",
    desc: "Visera curva y cierre ajustable. Talla única.",
    precio: 15000, peso: 0.12, ilus: "gorra", sku: "CAR-GOR-01",
    colores: [
      { nombre: "Azul",     hex: "#6299D2" },
      { nombre: "Coral",    hex: "#EA6C6A" },
      { nombre: "Negro",    hex: "#2E2E30" }
    ]
  },
  // ---- Cocina y vajillas
  {
    id: "vajilla-16", linea: "cocina", nombre: "Vajilla 16 piezas",
    desc: "4 platos pandos, 4 platos hondos, 4 cocas y 4 pocillos en cerámica.",
    precio: 89000, peso: 5.5, ilus: "vajilla", sku: "ROS-VAJ-16",
    colores: [
      { nombre: "Lila",     hex: "#C68ABC" },
      { nombre: "Azul",     hex: "#6299D2" },
      { nombre: "Turquesa", hex: "#63C2CF" }
    ]
  },
  {
    id: "set-cocas", linea: "cocina", nombre: "Set x4 cocas de cerámica",
    desc: "Cocas de 500 ml, aptas para microondas y lavavajillas.",
    precio: 28000, peso: 1.6, ilus: "cocas", sku: "ROS-COC-04",
    colores: [
      { nombre: "Coral",    hex: "#EA6C6A" },
      { nombre: "Verde",    hex: "#91C02B" },
      { nombre: "Cielo",    hex: "#4CC0E4" }
    ]
  },
  // ---- Linos
  {
    id: "cobija-doble", linea: "linos", nombre: "Cobija doble ultrasuave",
    desc: "Cobija tipo flannel 180 × 220 cm, suave y liviana.",
    precio: 65000, peso: 1.4, ilus: "cobija", sku: "ROS-COB-02",
    colores: [
      { nombre: "Lila",     hex: "#C68ABC" },
      { nombre: "Azul",     hex: "#6299D2" },
      { nombre: "Turquesa", hex: "#63C2CF" }
    ]
  },
  {
    id: "sabanas-doble", linea: "linos", nombre: "Juego de sábanas doble",
    desc: "Sábana, sobresábana y 2 fundas. Microfibra 1800 hilos.",
    precio: 55000, peso: 1.1, ilus: "sabanas", sku: "ROS-SAB-02",
    colores: [
      { nombre: "Cielo",    hex: "#4CC0E4" },
      { nombre: "Lila",     hex: "#C68ABC" },
      { nombre: "Verde",    hex: "#91C02B" }
    ]
  },
  // ---- Cacharrería
  {
    id: "termo-1l", linea: "cacharreria", nombre: "Termo 1 litro",
    desc: "Conserva frío o caliente por 12 horas. Tapa con vaso.",
    precio: 18000, peso: 0.5, ilus: "termo", sku: "LOL-TER-01",
    colores: [
      { nombre: "Turquesa", hex: "#63C2CF" },
      { nombre: "Coral",    hex: "#EA6C6A" },
      { nombre: "Verde",    hex: "#91C02B" }
    ]
  },
  {
    id: "canasta-org", linea: "cacharreria", nombre: "Canasta organizadora",
    desc: "Canasta plástica calada con manijas, 30 × 22 cm.",
    precio: 12000, peso: 0.35, ilus: "canasta", sku: "LOL-CAN-01",
    colores: [
      { nombre: "Azul",     hex: "#6299D2" },
      { nombre: "Lila",     hex: "#C68ABC" },
      { nombre: "Cielo",    hex: "#4CC0E4" }
    ]
  }
];
