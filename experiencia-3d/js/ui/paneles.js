/* Paneles HTML sobre el 3D: ficha de línea, recepción, caja y tooltip.
   Los productos y precios vienen de la tienda (../js/data.js), la misma fuente de datos. */
import { ZONAS, RUTAS } from "../config/escena.js";

const datos = {
  productos: typeof PRODUCTOS !== "undefined" ? PRODUCTOS : [],
  lineas: typeof LINEAS !== "undefined" ? LINEAS : [],
  config: typeof CONFIG !== "undefined" ? CONFIG : { envioGratisDesde: 100000, escalas: [] }
};
const fmt = n => "$" + Math.round(n).toLocaleString("es-CO");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ilustracion = (p, hex) => (typeof Ilus !== "undefined" ? Ilus.render(p.ilus, hex) : "");

export function crearPaneles({ alCerrar }) {
  const panel = document.getElementById("panel");
  const cuerpo = document.getElementById("panelCuerpo");
  const tooltip = document.getElementById("tooltip");

  function abrir(html, tono) {
    cuerpo.innerHTML = html;
    panel.style.setProperty("--a", tono[0]);
    panel.style.setProperty("--b", tono[1]);
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add("abierto"));
    panel.querySelector(".panel__cerrar").focus({ preventScroll: true });
  }
  function cerrar() {
    panel.classList.remove("abierto");
    setTimeout(() => { if (!panel.classList.contains("abierto")) panel.hidden = true; }, 300);
    alCerrar?.();
  }
  panel.querySelector(".panel__cerrar").addEventListener("click", cerrar);
  panel.addEventListener("click", e => { if (e.target.closest("[data-cerrar]")) cerrar(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) cerrar(); });

  const escalas = () => `<ul class="escalas">
      <li><b>1 und</b><span>precio lista</span></li>
      <li><b>Docena</b><span>-2%</span></li>
      <li><b>100 und</b><span>-10%</span></li>
      <li><b>1.000+</b><span>-20%</span></li></ul>`;

  /* ---------- Ficha de una línea ---------- */
  function abrirZona(id) {
    const z = ZONAS.find(q => q.id === id);
    const linea = datos.lineas.find(l => l.id === z.linea) || { nombre: z.nombre, desc: "" };
    const prods = datos.productos.filter(p => p.linea === z.linea);
    const tarjetas = prods.map(p => `
      <article class="prod" data-prod="${esc(p.id)}">
        <div class="prod__img">${ilustracion(p, p.colores[0].hex)}</div>
        <div class="prod__info">
          <h3>${esc(p.nombre)}</h3>
          <p class="prod__precio">${fmt(p.precio)} <small>c/u</small></p>
          <div class="prod__colores">${p.colores.map((c, i) =>
            `<button type="button" class="burbuja" style="--c:${c.hex}" data-color="${i}" aria-label="${esc(c.nombre)}" aria-pressed="${i === 0}"></button>`).join("")}</div>
        </div>
      </article>`).join("");
    abrir(`
      <header class="panel__cab">
        <span class="capsula"></span>
        <div>
          ${z.marca ? `<img class="panel__marca" src="../assets/img/logo-${z.marca}.png" alt="${esc(z.marca)}">` : ""}
          <h2>${esc(linea.nombre)}</h2>
          <p>${esc(linea.desc)}</p>
        </div>
      </header>
      <p class="panel__titulo">Productos destacados</p>
      <div class="prods">${tarjetas || "<p>Pronto agregaremos productos a esta línea.</p>"}</div>
      <p class="panel__titulo">Entre más unidades, mejor precio</p>
      ${escalas()}
      <div class="panel__acciones">
        <a class="btn btn--primario" href="${RUTAS.linea(z.linea)}">Ver y comprar en la tienda</a>
        <button type="button" class="btn btn--texto" data-cerrar>Seguir recorriendo</button>
      </div>`, [z.color, z.color2]);

    cuerpo.querySelectorAll(".prod").forEach(card => {
      const p = prods.find(x => x.id === card.dataset.prod);
      card.addEventListener("click", e => {
        const b = e.target.closest("[data-color]");
        if (!b) return;
        card.querySelectorAll("[data-color]").forEach(x => x.setAttribute("aria-pressed", x === b));
        card.querySelector(".prod__img").innerHTML = ilustracion(p, p.colores[+b.dataset.color].hex);
      });
    });
  }

  /* ---------- Recepción ---------- */
  const SECCIONES = {
    contacto: () => `
      <p>Déjanos tus datos y un asesor te contacta. También puedes escribirnos por WhatsApp.</p>
      <form class="form" id="formRecepcion" novalidate>
        <label>Nombre<input name="nombre" required autocomplete="name"></label>
        <label>Celular o WhatsApp<input name="tel" type="tel" required autocomplete="tel"></label>
        <label>¿En qué te ayudamos?<textarea name="msg" rows="3" required></textarea></label>
        <button class="btn btn--primario" type="submit">Enviar mensaje</button>
      </form>
      <a class="btn btn--wa" target="_blank" rel="noopener" href="https://wa.me/${RUTAS.whatsapp}?text=${encodeURIComponent("Hola Carolo, vengo del recorrido 3D de la tienda.")}">Escribir por WhatsApp</a>
      <p class="nota">WhatsApp de ejemplo. Versión demo: el formulario no envía mensajes reales.</p>`,
    soporte: () => `
      <details open><summary>¿Hacen envíos a todo Colombia?</summary><p>Sí. Despachamos desde Medellín con varias transportadoras; el valor se calcula al pagar según tu ciudad.</p></details>
      <details><summary>¿Cuándo el envío es gratis?</summary><p>En compras desde ${fmt(datos.config.envioGratisDesde)}.</p></details>
      <details><summary>¿Cómo puedo pagar?</summary><p>PSE, tarjeta, Nequi o contraentrega (en la versión final, según la pasarela que elija Carolo).</p></details>
      <details><summary>¿Puedo cambiar un producto?</summary><p>Escríbenos con tu número de pedido y te ayudamos con el cambio.</p></details>
      <p class="nota">Respuestas de ejemplo para la demo.</p>`,
    nosotros: () => `
      <p><b>Carolo Distribuidora</b> es una empresa de Medellín con cinco líneas de negocio: juguetería, ropa, cocina y vajillas, linos y cacharrería, para clientes al detal y por mayor.</p>
      <div class="marcas"><img src="../assets/img/logo-carolo.png" alt="Carolo"><img src="../assets/img/logo-rositex.png" alt="Rositex"><img src="../assets/img/logo-lolo.png" alt="Lolo"></div>
      <p>En nuestro edificio, los pisos 1 y 2 son tienda; en el piso 3 está la administración y en el piso 4 la bodega desde donde despachamos.</p>
      <p class="nota">Texto de ejemplo: lo completamos con la historia real de la empresa.</p>`,
    mayor: () => `
      <p>Para tiendas, empresas y eventos tenemos precios por volumen. El descuento se aplica solo en la tienda; desde 1.000 unidades te atiende un asesor.</p>
      ${escalas()}
      <a class="btn btn--primario" href="${RUTAS.mayoristas}">Solicitar cotización mayorista</a>`
  };
  const NOMBRES = { contacto: "Contáctanos", soporte: "Soporte", nosotros: "Quiénes somos", mayor: "Por mayor" };

  function abrirRecepcion(sec = "contacto") {
    const z = ZONAS.find(q => q.id === "recepcion");
    abrir(`
      <header class="panel__cab">
        <span class="capsula capsula--cara"><i></i></span>
        <div><h2>¡Hola! Soy Caro</h2><p>Tu asesora en Carolo. ¿En qué te puedo ayudar?</p></div>
      </header>
      <div class="pestanas" role="tablist">${Object.keys(SECCIONES).map(k =>
        `<button role="tab" data-sec="${k}" aria-selected="${k === sec}">${NOMBRES[k]}</button>`).join("")}</div>
      <div class="seccion" id="secRecepcion">${SECCIONES[sec]()}</div>`, [z.color, z.color2]);
    const cont = cuerpo.querySelector("#secRecepcion");
    const enlazarForm = () => {
      const f = cuerpo.querySelector("#formRecepcion");
      if (!f) return;
      f.addEventListener("submit", e => {
        e.preventDefault();
        const vacios = [...f.elements].filter(el => el.required && !el.value.trim());
        f.querySelectorAll("label").forEach(l => l.classList.toggle("error", vacios.includes(l.querySelector("input,textarea"))));
        if (vacios.length) { vacios[0].focus(); return; }
        f.outerHTML = `<p class="exito">¡Gracias, ${esc(f.nombre.value.split(" ")[0])}! Te contactaremos pronto al ${esc(f.tel.value)}.</p>`;
      });
    };
    enlazarForm();
    cuerpo.querySelector(".pestanas").addEventListener("click", e => {
      const b = e.target.closest("[data-sec]");
      if (!b) return;
      cuerpo.querySelectorAll("[data-sec]").forEach(x => x.setAttribute("aria-selected", x === b));
      cont.innerHTML = SECCIONES[b.dataset.sec]();
      enlazarForm();
    });
  }

  /* ---------- Caja: resumen del carrito de la tienda ---------- */
  function abrirCaja() {
    const z = ZONAS.find(q => q.id === "caja");
    let carrito = [];
    try { carrito = JSON.parse(localStorage.getItem("carolo_carrito")) || []; } catch { /* sin almacenamiento */ }
    const porProd = {};
    carrito.forEach(it => (porProd[it.id] = (porProd[it.id] || 0) + it.qty));
    const esc_ = (datos.config.escalas || []).slice();
    const desc = q => (esc_.find(e => q >= e.min) || { desc: 0 }).desc;
    let unidades = 0, total = 0;
    carrito.forEach(it => {
      const p = datos.productos.find(x => x.id === it.id);
      if (!p) return;
      unidades += it.qty;
      total += Math.round(p.precio * (1 - desc(porProd[it.id]))) * it.qty;
    });
    const meta = datos.config.envioGratisDesde;
    const pct = Math.min(100, (total / meta) * 100);
    abrir(`
      <header class="panel__cab"><span class="capsula"></span>
        <div><h2>Caja</h2><p>Tu carrito es el mismo de la tienda en línea.</p></div></header>
      ${unidades ? `
        <p class="caja__total"><span>${unidades} ${unidades === 1 ? "producto" : "productos"}</span><b>${fmt(total)}</b></p>
        <div class="envio"><p>${total >= meta ? "¡Tienes <b>envío gratis</b>!" : `Te faltan <b>${fmt(meta - total)}</b> para envío gratis.`}</p>
          <div class="barra"><span style="width:${pct}%"></span></div></div>
        <div class="panel__acciones"><a class="btn btn--primario" href="${RUTAS.carrito}">Ir a pagar</a>
          <button type="button" class="btn btn--texto" data-cerrar>Seguir comprando</button></div>`
      : `<p>Tu carrito está vacío. Recorre la tienda y elige una línea para empezar.</p>
        <div class="envio"><p>Envío gratis en compras desde <b>${fmt(meta)}</b>.</p><div class="barra"><span style="width:0"></span></div></div>
        <div class="panel__acciones"><a class="btn btn--primario" href="${RUTAS.tienda}">Ver la tienda</a>
          <button type="button" class="btn btn--texto" data-cerrar>Seguir recorriendo</button></div>`}`, [z.color, z.color2]);
  }

  /* ---------- Compras por mayor ---------- */
  function abrirMayor() {
    const z = ZONAS.find(q => q.id === "mayor");
    abrir(`
      <header class="panel__cab"><span class="capsula"></span>
        <div><h2>Compras por mayor</h2><p>Para tiendas, empresas y eventos: el descuento sube con la cantidad.</p></div></header>
      ${escalas()}
      <p class="panel__titulo">¿Cómo funciona?</p>
      <ol class="pasos">
        <li>Desde la docena, el descuento se aplica solo en el carrito.</li>
        <li>Desde 1.000 unidades llenas una solicitud y un asesor te contacta.</li>
        <li>Despachamos desde nuestra bodega en Medellín a todo el país.</li>
      </ol>
      <div class="panel__acciones">
        <a class="btn btn--primario" href="${RUTAS.mayoristas}">Solicitar cotización mayorista</a>
        <button type="button" class="btn btn--texto" data-cerrar>Seguir recorriendo</button>
      </div>`, [z.color, z.color2]);
  }

  /* ---------- Tooltip ---------- */
  function mostrarTooltip(d, x, y) {
    if (!d) { tooltip.hidden = true; return; }
    const z = ZONAS.find(q => q.id === d.id) || {};
    const accion = { zona: "Clic para ver productos", recepcion: "Clic para hablar con Caro", caja: "Clic para ver tu carrito", escalera: "Clic para cambiar de piso", mayor: "Clic para ver precios por volumen" }[d.tipo];
    tooltip.innerHTML = `<b>${esc(z.nombre || "Escalera")}</b><span>${accion}</span>`;
    tooltip.style.transform = `translate(${x + 16}px, ${y + 14}px)`;
    tooltip.hidden = false;
  }

  return { abrirZona, abrirRecepcion, abrirCaja, abrirMayor, cerrar, mostrarTooltip, get abierto() { return !panel.hidden; } };
}
