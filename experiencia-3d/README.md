# Carolo · Recorrido 3D (prototipo v0.2)

Tienda virtual en 3D: el visitante llega en diagonal frente a la fachada de la Calle 45 # 54-45, desliza para entrar y recorre con el mouse los dos pisos de tienda.

**v0.2:** fachada según las fotos (grafito, vidrio de doble altura, franja LED, letras rositex · carolo · lolo, pendón de Rositex, vitrina con banner de ondas, canastos de balones en el andén), mural en el costado y aviso en volumen en la cubierta (idea del tablero), escalera central verde-turquesa, atrio de doble altura con balcones en el piso 2, pasillos con góndolas bajas y avisos colgantes, y zona de compras por mayor. Hecho con **HTML, CSS, JavaScript y Three.js**, sin otras dependencias.

## Cómo abrirlo
Los navegadores bloquean los módulos de JavaScript abiertos como archivo (`file://`), así que se necesita un servidor:
- **VS Code:** extensión *Live Server* → clic derecho en `index.html` (la tienda) → *Open with Live Server* → entrar a `/experiencia-3d/`.
- **Terminal:** desde la carpeta de la tienda, `python3 -m http.server 8000` y abrir `http://localhost:8000/experiencia-3d/`.
- **GitHub Pages:** funciona directo en `…/experiencia-3d/`.

## Controles
| Acción | Mouse | Celular |
| --- | --- | --- |
| Entrar a la tienda | Rueda hacia abajo | Deslizar |
| Mirar alrededor | Arrastrar | Arrastrar |
| Caminar | Clic en el piso | Tocar el piso |
| Ver una línea | Clic en el exhibidor | Tocar el exhibidor |
| Avanzar / retroceder | Rueda | — |
| Cambiar de piso | Clic en la escalera o en el minimapa | Igual |

## Estructura
```
experiencia-3d/
├── index.html              Lienzo 3D + capas HTML
├── css/experiencia.css     Interfaz con la marca
├── js/
│   ├── main.js             Arranque: escena, luces, carga, ciclo
│   ├── config/escena.js    ← EL PLANO EN DATOS: pisos, zonas, escalera, recorrido de entrada
│   ├── mundo/
│   │   ├── utilidades.js   Materiales, cápsula de marca, etiquetas
│   │   ├── texturas.js     Franja LED, banner de ondas, pendón, mural, adoquines, avisos
│   │   ├── edificio.js     Calle 45, fachada, atrio, balcones, puertas, escalera central
│   │   ├── tienda.js       Góndolas por línea, avisos colgantes, caja y compras por mayor
│   │   └── recepcion.js    Mostrador y personaje "Caro"
│   ├── navegacion/
│   │   ├── intro.js        Curva de cámara de la entrada
│   │   └── controles.js    Mouse: mirar, caminar, ir a zonas, escalera
│   └── ui/
│       ├── paneles.js      Fichas de línea, recepción, caja, tooltip
│       └── minimapa.js     Plano 2D clicable
└── vendor/                 Three.js r170 y RoomEnvironment (licencia MIT)
```

## Cómo se conecta con la tienda
- Productos, precios y colores salen de `../js/data.js`, el mismo archivo de la tienda: un cambio de precio se ve en los dos lados.
- *Ver y comprar en la tienda* abre `../index.html?linea=<id>#tienda`, con la tienda ya filtrada por esa línea.
- La **caja** lee el carrito guardado por la tienda y *Ir a pagar* abre `../index.html?carrito=1`.

## Supuestos (por confirmar)
- Medidas del edificio (22 × 18 m; piso 1 de 4,5 m) y distribución de zonas: aproximadas a partir del tablero y las fotos.
- El piso 2 tiene tres franjas en el tablero: Ropa, Linos y una zona de **Compras por mayor** (la sexta franja no es una línea de producto).
- Recepción adelante a la izquierda, como en el dibujo en perspectiva.
- Textos de soporte, quiénes somos y WhatsApp: de ejemplo.

## Siguientes pasos
Ver el documento *Arquitectura visual 3D — Carolo Distribuidora*: fase 2 (GSAP + Lenis, versión para celular), fase 3 (modelo real en Blender → GLB), fase 4 (personaje animado) y fase 5 (WooCommerce).
