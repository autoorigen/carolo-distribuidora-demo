# Carolo Distribuidora · Página web (versión demo)

Demo estática en HTML, CSS y JavaScript puro, sin dependencias. Abre `index.html` en el navegador.

## Recorrido 3D (nuevo)
En `experiencia-3d/` está el prototipo v0.1 de la tienda virtual en 3D (Three.js). Ver su `README.md`. Desde la tienda se entra con el botón **Recorrido 3D** del menú.

## Estructura

```
demo-web/
├── index.html              Estructura de la página, carrito, checkout y modales
├── css/styles.css          Estilos con la identidad del manual de marca
├── js/data.js              ← EDITAR AQUÍ: líneas, productos, precios, colores, descuentos
├── js/ilustraciones.js     Ilustraciones SVG que cambian según el color elegido
├── js/envios.js            Simulación del gestor de envíos (tipo plugin Envia)
├── js/app.js               Lógica de tienda, carrito, checkout y cotización
└── assets/img/             Logos Carolo, Rositex y Lolo (color y blanco) + favicon
```

## Identidad de marca aplicada
- Colores oficiales: `#91C02B` `#6299D2` `#EA6C6A` `#4CC0E4` `#C68ABC` `#63C2CF`.
- Símbolo de cápsula con degradado: Carolo (verde → cielo), Rositex (azul → lila), Lolo (coral → turquesa).
- Tipografía: **Biko**. Se usa si está instalada en el equipo; si no, **Quicksand** (Google Fonts) como alternativa redondeada.
- Logos extraídos del manual (página final), en versión color y blanca.

## Funciones de la demo
- **5 líneas de negocio** con 2 productos cada una (10 productos).
- **Burbujas de color** que cambian la imagen del producto; **tallas** en ropa.
- **Descuentos por volumen**: 1 und precio lista · docena −2% · 100 und −10% · 1.000+ und −20%.
  El descuento se calcula por producto sumando todos sus colores y tallas en el carrito.
- **1.000+ unidades** abre un **formulario de cotización mayorista** con tabla de precios y valor estimado.
- **Carrito lateral** con barra de progreso hacia el **envío gratis desde $100.000** y calculadora de envío.
- **Checkout en 3 pasos**: datos → envío (transportadoras tipo Envia) → pago → confirmación con guía y seguimiento.
- Pedidos y cotizaciones de prueba se guardan en `localStorage` del navegador (claves `carolo_pedidos`, `carolo_cotizaciones`).

## Supuestos de la demo (por confirmar)
- La **quinta línea** se tomó como **Cacharrería** (aparece en la submarca Lolo).
- Asignación de submarcas: Lolo → Juguetería y Cacharrería; Rositex → Cocina y Linos; Carolo → Ropa.
- Precios, pesos, tarifas de envío, WhatsApp y correo son de ejemplo.

## Cómo cambiar productos
En `js/data.js`, cada producto tiene `precio`, `peso` (kg, para el envío) y `colores`.
Para usar una foto real en un color, agregue `img`:
```js
{ nombre: "Coral", hex: "#EA6C6A", img: "assets/img/productos/balon-coral.jpg" }
```

## Paso a producción (WordPress + WooCommerce)
- Productos → productos variables de WooCommerce (atributos Color y Talla con muestras de color).
- Descuentos por volumen → plugin de precios por cantidad (p. ej. "Tiered Pricing" o "Discount Rules").
- Envío gratis desde $100.000 → método "Envío gratuito" con importe mínimo + barra de progreso.
- Transportadoras → plugin oficial **Envia.com** para WooCommerce (cotiza y genera guías reales).
- Cotización mayorista → formulario (WPForms / Contact Form 7) conectado al correo y WhatsApp de ventas.
- Pagos → Wompi / ePayco / Mercado Pago (PSE, tarjetas, Nequi) y contraentrega.
