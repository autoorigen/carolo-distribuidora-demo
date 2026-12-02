/* =========================================================
   CAROLO DISTRIBUIDORA · Lógica de la tienda (demo)
   - Catálogo por líneas, filtros y búsqueda
   - Selector de color (cambia la imagen) y talla
   - Descuentos por volumen (1 / 12 / 100 / 1.000+)
   - Carrito con barra de envío gratis
   - Checkout en 3 pasos con gestor de envíos tipo Envia
   - Formulario de cotización mayorista (1.000+ und)
   ========================================================= */

(() => {
  "use strict";

  // ---------- Utilidades ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = n => "$" + Math.round(n).toLocaleString("es-CO");
  const porId = id => PRODUCTOS.find(p => p.id === id);
  const lineaDe = id => LINEAS.find(l => l.id === id);
  const MAX_DETAL = 999; // de 1.000 en adelante se cotiza
  const textoDias = d => !/^\d/.test(d) ? d : d === "1" ? "1 día hábil" : d + " días hábiles";

  const escalaPara = qty => CONFIG.escalas.find(e => qty >= e.min) || CONFIG.escalas[CONFIG.escalas.length - 1];
  const precioUnit = (p, qty) => Math.round(p.precio * (1 - escalaPara(qty).desc));

  const imagenProducto = (p, colorIdx) => {
    const c = p.colores[colorIdx] || p.colores[0];
    return c.img
      ? `<img src="${c.img}" alt="${p.nombre} color ${c.nombre}" loading="lazy">`
      : Ilus.render(p.ilus, c.hex);
  };

  const almacen = {
    leer(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } },
    guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } }
  };

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg, accion) {
    const t = $("#toast");
    t.innerHTML = `<span>${msg}</span>` + (accion ? `<button type="button">${accion.texto}</button>` : "");
    if (accion) t.querySelector("button").onclick = () => { accion.fn(); t.classList.remove("visible"); };
    t.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("visible"), 3800);
  }

  // =========================================================
  // CATÁLOGO
  // =========================================================
  const estadoCatalogo = { filtro: "todas", busqueda: "" };
  const estadoTarjetas = {}; // id -> { color, talla, qty }
  PRODUCTOS.forEach(p => (estadoTarjetas[p.id] = { color: 0, talla: p.tallas ? p.tallas[1] || p.tallas[0] : null, qty: 1 }));

  function renderLineas() {
    $("#gridLineas").innerHTML = LINEAS.map(l => {
      const n = PRODUCTOS.filter(p => p.linea === l.id).length;
      return `<button class="linea" data-linea="${l.id}" style="--a:${l.grad[0]};--b:${l.grad[1]}">
        <span class="linea__cap"></span>
        <h3>${l.nombre}</h3>
        <p>${l.desc}</p>
        <span class="linea__pie"><img src="assets/img/logo-${l.marca}.png" alt="${l.marca}"><span class="linea__ver">${n} productos →</span></span>
      </button>`;
    }).join("");
  }

  function renderFiltros() {
    const opciones = [{ id: "todas", nombre: "Todas" }, ...LINEAS];
    $("#filtros").innerHTML = opciones.map(o =>
      `<button class="filtro" role="tab" data-filtro="${o.id}" aria-selected="${o.id === estadoCatalogo.filtro}">${o.nombre}</button>`
    ).join("");
  }

  function chipsEscala(p, qty) {
    const activa = escalaPara(qty);
    return [...CONFIG.escalas].reverse().map(e => `
      <button type="button" class="chip ${e.cotizar ? "chip--cotizar" : ""}" data-escala="${e.min}" aria-pressed="${!e.cotizar && e === activa}">
        <b>${e.cotizar ? "1.000+" : e.etiqueta}</b><small>${e.cotizar ? "-20% cotizar" : e.desc ? "-" + e.desc * 100 + "%" : fmt(p.precio)}</small>
      </button>`).join("");
  }

  function tarjetaProducto(p) {
    const st = estadoTarjetas[p.id];
    const l = lineaDe(p.linea);
    const color = p.colores[st.color];
    return `<article class="producto" data-id="${p.id}" style="--a:${l.grad[0]};--b:${l.grad[1]}">
      <div class="producto__img" data-img>
        ${imagenProducto(p, st.color)}
        <span class="producto__linea">${l.nombre}</span>
        <span class="producto__dcto" data-dcto></span>
      </div>
      <div class="producto__cuerpo">
        <div>
          <h3>${p.nombre}</h3>
          <p class="producto__desc">${p.desc}</p>
        </div>
        <div>
          <span class="opcion__label">Color: <span data-color-nombre>${color.nombre}</span></span>
          <div class="burbujas" role="radiogroup" aria-label="Color">
            ${p.colores.map((c, i) => `<button type="button" class="burbuja" role="radio" aria-checked="${i === st.color}" aria-label="${c.nombre}" title="${c.nombre}" data-color="${i}" style="--c:${c.hex}"></button>`).join("")}
          </div>
        </div>
        ${p.tallas ? `<div>
          <span class="opcion__label">Talla</span>
          <div class="tallas" role="radiogroup" aria-label="Talla">
            ${p.tallas.map(t => `<button type="button" class="talla" role="radio" aria-checked="${t === st.talla}" data-talla="${t}">${t}</button>`).join("")}
          </div></div>` : ""}
        <div class="precio" data-precio></div>
        <div class="escalas-mini" data-chips></div>
        <p class="producto__subtotal" data-subtotal></p>
        <div class="producto__compra">
          <div class="cantidad">
            <button type="button" data-menos aria-label="Restar">−</button>
            <input type="number" min="1" max="${MAX_DETAL}" value="${st.qty}" data-qty aria-label="Cantidad">
            <button type="button" data-mas aria-label="Sumar">+</button>
          </div>
          <button type="button" class="btn btn--primario" data-agregar>Agregar</button>
        </div>
      </div>
    </article>`;
  }

  function actualizarPrecioTarjeta(card) {
    const p = porId(card.dataset.id);
    const st = estadoTarjetas[p.id];
    const esc = escalaPara(st.qty);
    const unit = precioUnit(p, st.qty);
    $("[data-precio]", card).innerHTML = esc.desc
      ? `<span class="precio__actual">${fmt(unit)}</span><span class="precio__antes">${fmt(p.precio)}</span><span class="precio__und">c/u</span>`
      : `<span class="precio__actual">${fmt(p.precio)}</span><span class="precio__und">c/u</span>`;
    $("[data-chips]", card).innerHTML = chipsEscala(p, st.qty);
    const dcto = $("[data-dcto]", card);
    dcto.textContent = esc.desc ? `-${esc.desc * 100}%` : "";
    dcto.classList.toggle("visible", !!esc.desc);
    const ahorro = (p.precio - unit) * st.qty;
    $("[data-subtotal]", card).innerHTML = st.qty > 1
      ? `${st.qty} und × ${fmt(unit)} = <b>${fmt(unit * st.qty)}</b>${ahorro ? ` · <span class="ahorro">ahorras ${fmt(ahorro)}</span>` : ""}`
      : `Lleva una docena y ahorra 2%`;
    $("[data-qty]", card).value = st.qty;
  }

  function renderProductos() {
    const q = estadoCatalogo.busqueda.trim().toLowerCase();
    const lista = PRODUCTOS.filter(p =>
      (estadoCatalogo.filtro === "todas" || p.linea === estadoCatalogo.filtro) &&
      (!q || (p.nombre + " " + p.desc + " " + lineaDe(p.linea).nombre).toLowerCase().includes(q))
    );
    $("#gridProductos").innerHTML = lista.map(tarjetaProducto).join("");
    $$("#gridProductos .producto").forEach(actualizarPrecioTarjeta);
    $("#sinResultados").hidden = lista.length > 0;
  }

  function setFiltro(id) {
    estadoCatalogo.filtro = id;
    $$(".filtro").forEach(b => b.setAttribute("aria-selected", b.dataset.filtro === id));
    renderProductos();
  }

  // Eventos del catálogo (delegados)
  function enlazarCatalogo() {
    $("#gridLineas").addEventListener("click", e => {
      const b = e.target.closest("[data-linea]");
      if (!b) return;
      estadoCatalogo.busqueda = ""; $("#buscar").value = "";
      setFiltro(b.dataset.linea);
      $("#tienda").scrollIntoView({ behavior: "smooth" });
    });
    $("#filtros").addEventListener("click", e => {
      const b = e.target.closest("[data-filtro]");
      if (b) setFiltro(b.dataset.filtro);
    });
    $("#buscar").addEventListener("input", e => {
      estadoCatalogo.busqueda = e.target.value;
      if (estadoCatalogo.filtro !== "todas") setFiltro("todas"); else renderProductos();
    });
    $("#buscar").addEventListener("keydown", e => { if (e.key === "Enter") $("#tienda").scrollIntoView({ behavior: "smooth" }); });

    const grid = $("#gridProductos");
    grid.addEventListener("click", e => {
      const card = e.target.closest(".producto");
      if (!card) return;
      const p = porId(card.dataset.id);
      const st = estadoTarjetas[p.id];

      const bColor = e.target.closest("[data-color]");
      if (bColor) {
        const i = +bColor.dataset.color;
        if (i === st.color) return;
        st.color = i;
        $$("[data-color]", card).forEach(b => b.setAttribute("aria-checked", +b.dataset.color === i));
        $("[data-color-nombre]", card).textContent = p.colores[i].nombre;
        const caja = $("[data-img]", card);
        caja.classList.add("cambiando");
        setTimeout(() => {
          const viejo = caja.querySelector("svg, img");
          viejo.outerHTML = imagenProducto(p, i);
          requestAnimationFrame(() => caja.classList.remove("cambiando"));
        }, 180);
        return;
      }
      const bTalla = e.target.closest("[data-talla]");
      if (bTalla) {
        st.talla = bTalla.dataset.talla;
        $$("[data-talla]", card).forEach(b => b.setAttribute("aria-checked", b === bTalla));
        return;
      }
      const chip = e.target.closest("[data-escala]");
      if (chip) {
        const min = +chip.dataset.escala;
        if (min >= 1000) { abrirCotizacion(p.id, st.color, 1000); return; }
        st.qty = min; actualizarPrecioTarjeta(card); return;
      }
      if (e.target.closest("[data-menos]")) { st.qty = Math.max(1, st.qty - 1); actualizarPrecioTarjeta(card); return; }
      if (e.target.closest("[data-mas]")) {
        if (st.qty >= MAX_DETAL) { ofrecerCotizacion(p, st); return; }
        st.qty += 1; actualizarPrecioTarjeta(card); return;
      }
      if (e.target.closest("[data-agregar]")) {
        agregarAlCarrito(p, st.color, st.talla, st.qty, card);
      }
    });
    grid.addEventListener("change", e => {
      if (!e.target.matches("[data-qty]")) return;
      const card = e.target.closest(".producto");
      const p = porId(card.dataset.id);
      const st = estadoTarjetas[p.id];
      let v = parseInt(e.target.value, 10);
      if (!v || v < 1) v = 1;
      if (v > MAX_DETAL) { st.qty = 100; actualizarPrecioTarjeta(card); abrirCotizacion(p.id, st.color, v); return; }
      st.qty = v; actualizarPrecioTarjeta(card);
    });
  }

  function ofrecerCotizacion(p, st) {
    toast("Desde 1.000 unidades el pedido es mayorista (-20%).", { texto: "Cotizar", fn: () => abrirCotizacion(p.id, st.color, 1000) });
  }

  // =========================================================
  // CARRITO
  // =========================================================
  let carrito = almacen.leer("carolo_carrito", []).filter(it => porId(it.id));
  let destinoGuardado = almacen.leer("carolo_destino", { departamento: "", ciudad: "" });

  const totalPorProducto = () => carrito.reduce((m, it) => (m[it.id] = (m[it.id] || 0) + it.qty, m), {});

  function calcularTotales() {
    const porProd = totalPorProducto();
    let subtotal = 0, lista = 0, peso = 0, unidades = 0;
    const lineas = carrito.map(it => {
      const p = porId(it.id);
      const qtyProd = porProd[it.id];
      const unit = precioUnit(p, qtyProd);
      const esc = escalaPara(qtyProd);
      subtotal += unit * it.qty; lista += p.precio * it.qty; peso += p.peso * it.qty; unidades += it.qty;
      return { ...it, p, unit, esc, total: unit * it.qty };
    });
    return { lineas, subtotal, lista, ahorro: lista - subtotal, peso, unidades, gratis: subtotal >= CONFIG.envioGratisDesde };
  }

  function agregarAlCarrito(p, colorIdx, talla, qty, card) {
    const yaHay = totalPorProducto()[p.id] || 0;
    if (yaHay + qty > MAX_DETAL) {
      toast(`Superas ${MAX_DETAL} unidades de este producto: es pedido mayorista.`, { texto: "Cotizar", fn: () => abrirCotizacion(p.id, colorIdx, yaHay + qty) });
      return;
    }
    const c = p.colores[colorIdx];
    const key = [p.id, c.nombre, talla || ""].join("|");
    const ex = carrito.find(it => it.key === key);
    if (ex) ex.qty += qty;
    else carrito.push({ key, id: p.id, color: colorIdx, talla, qty });
    guardarCarrito();
    renderCarrito();
    const btn = $("#abrirCarrito");
    btn.classList.remove("rebote"); void btn.offsetWidth; btn.classList.add("rebote");
    const esc = escalaPara(yaHay + qty);
    toast(`Agregado: ${qty} × ${p.nombre} (${c.nombre}${talla ? ", talla " + talla : ""})${esc.desc ? ` · -${esc.desc * 100}%` : ""}`, { texto: "Ver carrito", fn: abrirCarrito });
    if (card) { estadoTarjetas[p.id].qty = 1; actualizarPrecioTarjeta(card); }
  }

  function guardarCarrito() { almacen.guardar("carolo_carrito", carrito); }

  function renderBarraEnvio(t) {
    const falta = CONFIG.envioGratisDesde - t.subtotal;
    const pct = Math.min(100, (t.subtotal / CONFIG.envioGratisDesde) * 100);
    $("#rellenoEnvio").style.width = pct + "%";
    $("#barraEnvio").classList.toggle("logrado", t.gratis);
    $("#txtEnvioGratis").innerHTML = t.subtotal === 0
      ? `Por compras desde <b>${fmt(CONFIG.envioGratisDesde)}</b> el envío es <b>gratis</b>.`
      : t.gratis
        ? `🎉 <b>¡Tienes envío gratis!</b> Tu compra supera ${fmt(CONFIG.envioGratisDesde)}.`
        : `Te faltan <b>${fmt(falta)}</b> para tener <b>envío gratis</b>.`;
  }

  function renderCarrito() {
    const t = calcularTotales();
    $("#contadorCarrito").textContent = t.unidades;
    renderBarraEnvio(t);

    const cont = $("#itemsCarrito");
    if (!carrito.length) {
      cont.innerHTML = `<div class="carrito__vacio"><span class="linea__cap" style="--a:var(--verde);--b:var(--cielo)"></span><p>Tu carrito está vacío.</p><button class="btn btn--primario btn--peq" data-cerrar-carrito>Ir a la tienda</button></div>`;
      $("#pieCarrito").hidden = true;
      return;
    }
    $("#pieCarrito").hidden = false;
    cont.innerHTML = t.lineas.map(l => {
      const c = l.p.colores[l.color];
      return `<div class="item" data-key="${l.key}">
        <div class="item__img">${imagenProducto(l.p, l.color)}</div>
        <div>
          <div class="item__nombre">${l.p.nombre}</div>
          <div class="item__meta"><span class="item__punto" style="--c:${c.hex}"></span>${c.nombre}${l.talla ? " · Talla " + l.talla : ""}
            ${l.esc.desc ? `<span class="item__dcto">-${l.esc.desc * 100}%</span>` : ""}</div>
          <div class="cantidad">
            <button type="button" data-item-menos aria-label="Restar">−</button>
            <input type="number" min="1" max="${MAX_DETAL}" value="${l.qty}" data-item-qty aria-label="Cantidad">
            <button type="button" data-item-mas aria-label="Sumar">+</button>
          </div>
        </div>
        <div class="item__der">
          <span class="item__precio">${fmt(l.total)}</span>
          <small>${fmt(l.unit)} c/u</small>
          <button type="button" class="item__quitar" data-item-quitar>Quitar</button>
        </div>
      </div>`;
    }).join("");

    $("#carSubtotal").textContent = fmt(t.lista);
    $("#filaAhorro").hidden = !t.ahorro;
    $("#carAhorro").textContent = "−" + fmt(t.ahorro);
    $("#carEnvio").textContent = t.gratis ? "¡Gratis!" : "Se calcula en el checkout";
    $("#carTotal").textContent = fmt(t.subtotal);
    renderCalcEnvio();
  }

  function cambiarCantidadItem(key, nueva) {
    const it = carrito.find(i => i.key === key);
    if (!it) return;
    if (nueva < 1) { carrito = carrito.filter(i => i.key !== key); }
    else {
      const otros = (totalPorProducto()[it.id] || 0) - it.qty;
      if (otros + nueva > MAX_DETAL) {
        toast("Desde 1.000 unidades se gestiona como pedido mayorista.", { texto: "Cotizar", fn: () => abrirCotizacion(it.id, it.color, otros + nueva) });
        nueva = MAX_DETAL - otros;
      }
      it.qty = nueva;
    }
    guardarCarrito(); renderCarrito();
  }

  function abrirCarrito() {
    renderCarrito();
    $("#veloCarrito").hidden = false;
    const c = $("#carrito");
    c.classList.add("abierto"); c.setAttribute("aria-hidden", "false");
    setTimeout(() => $(".cerrar", c).focus(), 50);
  }
  function cerrarCarrito() {
    $("#veloCarrito").hidden = true;
    const c = $("#carrito");
    c.classList.remove("abierto"); c.setAttribute("aria-hidden", "true");
  }

  function enlazarCarrito() {
    $("#abrirCarrito").addEventListener("click", abrirCarrito);
    $("#veloCarrito").addEventListener("click", cerrarCarrito);
    document.addEventListener("click", e => { if (e.target.closest("[data-cerrar-carrito]")) cerrarCarrito(); });
    const cont = $("#itemsCarrito");
    cont.addEventListener("click", e => {
      const item = e.target.closest(".item"); if (!item) return;
      const it = carrito.find(i => i.key === item.dataset.key);
      if (e.target.closest("[data-item-menos]")) cambiarCantidadItem(it.key, it.qty - 1);
      else if (e.target.closest("[data-item-mas]")) cambiarCantidadItem(it.key, it.qty + 1);
      else if (e.target.closest("[data-item-quitar]")) cambiarCantidadItem(it.key, 0);
    });
    cont.addEventListener("change", e => {
      if (!e.target.matches("[data-item-qty]")) return;
      const key = e.target.closest(".item").dataset.key;
      cambiarCantidadItem(key, Math.max(1, parseInt(e.target.value, 10) || 1));
    });
    $("#irCheckout").addEventListener("click", () => { cerrarCarrito(); abrirCheckout(); });
  }

  // ---------- Selects de destino ----------
  function llenarDeptos(sel, valor) {
    sel.innerHTML = `<option value="">Departamento…</option>` +
      Object.keys(Envios.DESTINOS).map(d => `<option ${d === valor ? "selected" : ""}>${d}</option>`).join("");
  }
  function llenarCiudades(sel, depto, valor) {
    const ciudades = Object.keys(Envios.DESTINOS[depto] || {});
    sel.innerHTML = `<option value="">${depto ? "Ciudad…" : "Elige departamento"}</option>` +
      ciudades.map(c => `<option ${c === valor ? "selected" : ""}>${c}</option>`).join("");
    sel.disabled = !depto;
  }

  function renderCalcEnvio() {
    const { departamento, ciudad } = destinoGuardado;
    const res = $("#calcResultado");
    if (!departamento || !ciudad) { res.innerHTML = "Elige tu ciudad para ver tarifas de las transportadoras."; return; }
    const t = calcularTotales();
    const ops = Envios.cotizar({ departamento, ciudad, pesoKg: t.peso, valorDeclarado: t.subtotal });
    if (!ops.length) { res.textContent = ""; return; }
    const min = ops[0];
    res.innerHTML = t.gratis
      ? `Envío a <b>${ciudad}</b>: <b style="color:var(--verde)">gratis</b> con ${min.nombre} (${textoDias(min.dias)}).`
      : `Envío a <b>${ciudad}</b> desde <b>${fmt(min.precio)}</b> con ${min.nombre} (${textoDias(min.dias)}). ${ops.length} transportadoras disponibles.`;
  }

  function enlazarCalcEnvio() {
    const d = $("#calcDepto"), c = $("#calcCiudad");
    llenarDeptos(d, destinoGuardado.departamento);
    llenarCiudades(c, destinoGuardado.departamento, destinoGuardado.ciudad);
    d.addEventListener("change", () => {
      destinoGuardado = { departamento: d.value, ciudad: "" };
      llenarCiudades(c, d.value, ""); almacen.guardar("carolo_destino", destinoGuardado); renderCalcEnvio();
    });
    c.addEventListener("change", () => {
      destinoGuardado.ciudad = c.value; almacen.guardar("carolo_destino", destinoGuardado); renderCalcEnvio();
    });
  }

  // =========================================================
  // MODALES (genérico)
  // =========================================================
  let ultimoFoco = null;
  function abrirModal(id) {
    ultimoFoco = document.activeElement;
    $("#toast").classList.remove("visible");
    const m = $("#" + id);
    m.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => { const f = m.querySelector("input, select, button:not(.cerrar)"); f && f.focus(); }, 60);
  }
  function cerrarModal(m) {
    m.hidden = true;
    if (!$$(".modal").some(x => !x.hidden)) document.body.style.overflow = "";
    ultimoFoco && ultimoFoco.focus && ultimoFoco.focus();
  }
  function enlazarModales() {
    $$(".modal").forEach(m => {
      m.addEventListener("click", e => {
        if (e.target === m || e.target.closest("[data-cerrar-modal]")) cerrarModal(m);
      });
    });
    document.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      const abierto = $$(".modal").reverse().find(m => !m.hidden);
      if (abierto) cerrarModal(abierto); else cerrarCarrito();
    });
  }

  // ---------- Validación ----------
  function validar(contenedor) {
    let ok = true, primero = null;
    $$(".campo", contenedor).forEach(campo => {
      const input = campo.querySelector("input, select, textarea");
      if (!input) return;
      campo.classList.remove("error");
      campo.querySelector(".msg-error")?.remove();
      let msg = "";
      const v = input.value.trim();
      if (input.required && !v) msg = "Campo obligatorio";
      else if (input.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "Correo no válido";
      else if (input.type === "tel" && v && v.replace(/\D/g, "").length < 7) msg = "Teléfono no válido";
      else if (input.type === "number" && input.min && +v < +input.min) msg = `Mínimo ${(+input.min).toLocaleString("es-CO")}`;
      if (msg) {
        ok = false; primero = primero || input;
        campo.classList.add("error");
        campo.insertAdjacentHTML("beforeend", `<span class="msg-error">${msg}</span>`);
      }
    });
    primero && primero.focus();
    return ok;
  }

  // =========================================================
  // CHECKOUT
  // =========================================================
  let envioElegido = null;

  function abrirCheckout() {
    if (!carrito.length) { toast("Agrega productos al carrito para continuar."); return; }
    irPaso(1);
    llenarDeptos($("#ckDepto"), destinoGuardado.departamento);
    llenarCiudades($("#ckCiudad"), destinoGuardado.departamento, destinoGuardado.ciudad);
    envioElegido = null;
    renderResumen();
    abrirModal("modalCheckout");
  }

  function irPaso(n) {
    $$("#formCheckout .paso").forEach(f => (f.hidden = +f.dataset.paso !== n));
    $$("#pasosCheckout li").forEach((li, i) => {
      li.classList.toggle("activo", i + 1 === n);
      li.classList.toggle("hecho", i + 1 < n);
    });
    $("#modalCheckout .modal__caja").scrollTop = 0;
  }

  function costoEnvio(op, ops, gratis) {
    if (!op) return null;
    if (!gratis) return op.precio;
    return Math.max(0, op.precio - ops[0].precio); // gratis la más económica; las demás pagan la diferencia
  }

  function renderResumen() {
    const t = calcularTotales();
    $("#resumenItems").innerHTML = t.lineas.map(l => {
      const c = l.p.colores[l.color];
      return `<div class="resumen__item"><div class="item__img">${imagenProducto(l.p, l.color)}</div>
        <div><b>${l.p.nombre}</b><small>${l.qty} × ${fmt(l.unit)} · ${c.nombre}${l.talla ? " · " + l.talla : ""}</small></div>
        <b>${fmt(l.total)}</b></div>`;
    }).join("");
    $("#resSubtotal").textContent = fmt(t.lista);
    $("#resAhorro").textContent = t.ahorro ? "−" + fmt(t.ahorro) : fmt(0);
    let envio = null;
    if (envioElegido) envio = costoEnvio(envioElegido.op, envioElegido.ops, t.gratis);
    $("#resEnvio").innerHTML = envio === null ? (t.gratis ? "Gratis*" : "Por elegir") : envio === 0 ? `<span style="color:var(--verde)">Gratis</span>` : fmt(envio);
    $("#resTotal").textContent = fmt(t.subtotal + (envio || 0));
    return { ...t, envio: envio || 0 };
  }

  function renderOpcionesEnvio() {
    const depto = $("#ckDepto").value, ciudad = $("#ckCiudad").value;
    const t = calcularTotales();
    const ops = Envios.cotizar({ departamento: depto, ciudad, pesoKg: t.peso, valorDeclarado: t.subtotal });
    const kg = Math.max(1, Math.ceil(t.peso));
    $("#enviaRuta").innerHTML = `Origen <b>${CONFIG.ciudadOrigen}</b> → Destino <b>${ciudad}, ${depto}</b> · Peso aprox. <b>${kg} kg</b> · ${t.unidades} und`;
    $("#enviaOpciones").innerHTML = ops.map((op, i) => {
      const costo = costoEnvio(op, ops, t.gratis);
      const precioTxt = costo === 0
        ? `<s>${fmt(op.precio)}</s><span class="gratis">Gratis</span>`
        : t.gratis ? `<s>${fmt(op.precio)}</s>${fmt(costo)}` : fmt(op.precio);
      const iniciales = op.nombre.replace(/[^A-Za-z0-9]/g, "").slice(0, 3).toUpperCase();
      return `<label class="transp">
        <input type="radio" name="transportadora" value="${op.id}" ${i === 0 ? "checked" : ""}>
        <span class="transp__logo" style="--c:${op.color}">${iniciales}</span>
        <span class="transp__info"><b>${op.nombre}${i === 0 ? '<span class="etiqueta">Más económica</span>' : ""}</b>
          <small>${op.servicio} · Entrega ${textoDias(op.dias)}</small></span>
        <span class="transp__precio">${precioTxt}</span>
      </label>`;
    }).join("");
    $("#enviaNota").innerHTML = t.gratis
      ? `✅ Tu compra supera ${fmt(CONFIG.envioGratisDesde)}: el envío con la transportadora más económica es <b>gratis</b>. Si prefieres otra, solo pagas la diferencia.`
      : `Agrega <b>${fmt(CONFIG.envioGratisDesde - t.subtotal)}</b> más a tu compra y el envío es gratis.`;
    envioElegido = { op: ops[0], ops };
    renderResumen();
  }

  function enlazarCheckout() {
    const form = $("#formCheckout");
    $("#ckDepto").addEventListener("change", e => llenarCiudades($("#ckCiudad"), e.target.value, ""));

    form.addEventListener("click", e => {
      const sig = e.target.closest("[data-siguiente]");
      const ant = e.target.closest("[data-anterior]");
      if (ant) { irPaso(+ant.dataset.anterior); return; }
      if (!sig) return;
      const actual = sig.closest(".paso");
      if (!validar(actual)) return;
      const n = +sig.dataset.siguiente;
      if (n === 2) {
        destinoGuardado = { departamento: $("#ckDepto").value, ciudad: $("#ckCiudad").value };
        almacen.guardar("carolo_destino", destinoGuardado);
        renderOpcionesEnvio();
      }
      irPaso(n);
    });
    $("#enviaOpciones").addEventListener("change", e => {
      if (!envioElegido) return;
      envioElegido.op = envioElegido.ops.find(o => o.id === e.target.value);
      renderResumen();
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!$("#ckTerminos").checked) { toast("Debes aceptar los términos para continuar."); return; }
      confirmarPedido();
    });
  }

  function confirmarPedido() {
    const t = renderResumen();
    const pedido = {
      numero: "CAR-" + String(Date.now()).slice(-6),
      fecha: new Date().toLocaleString("es-CO"),
      cliente: { nombre: $("#ckNombre").value, doc: $("#ckDoc").value, email: $("#ckEmail").value, tel: $("#ckTel").value },
      destino: `${$("#ckDir").value}, ${$("#ckCiudad").value} (${$("#ckDepto").value})`,
      transportadora: envioElegido.op.nombre,
      dias: envioElegido.op.dias,
      guia: Envios.generarGuia(envioElegido.op.id),
      pago: form_valor("pago"),
      items: t.lineas.map(l => ({ sku: l.p.sku, nombre: l.p.nombre, color: l.p.colores[l.color].nombre, talla: l.talla, qty: l.qty, unit: l.unit })),
      subtotal: t.subtotal, ahorro: t.ahorro, envio: t.envio, total: t.subtotal + t.envio
    };
    const historial = almacen.leer("carolo_pedidos", []);
    historial.push(pedido); almacen.guardar("carolo_pedidos", historial);
    console.info("[Demo] Pedido creado:", pedido);

    const nombre = pedido.cliente.nombre.split(" ")[0];
    const wa = encodeURIComponent(`Hola Carolo, hice el pedido ${pedido.numero} por ${fmt(pedido.total)}. Guía ${pedido.guia}.`);
    $("#confirmacion").innerHTML = `
      <div class="confirmacion__ok">✓</div>
      <h2 id="tituloConf">¡Gracias, ${nombre}!</h2>
      <p>Recibimos tu pedido <b>${pedido.numero}</b>. Te enviamos el detalle a <b>${pedido.cliente.email}</b>.</p>
      <ol class="seguimiento">
        <li class="ok">Pedido recibido</li><li class="ok">Guía generada</li><li>Recogido</li><li>En tránsito</li><li>Entregado</li>
      </ol>
      <dl>
        <div><dt>Transportadora</dt><dd>${pedido.transportadora}</dd></div>
        <div><dt>Guía (Envia)</dt><dd>${pedido.guia}</dd></div>
        <div><dt>Entrega estimada</dt><dd>${textoDias(pedido.dias)}</dd></div>
        <div><dt>Método de pago</dt><dd>${pedido.pago}</dd></div>
        <div><dt>Envío</dt><dd>${pedido.envio ? fmt(pedido.envio) : "Gratis"}</dd></div>
        <div><dt>Total</dt><dd>${fmt(pedido.total)}</dd></div>
      </dl>
      <p style="font-size:.8rem;color:var(--texto-suave)">Versión demo: no se realizó ningún cobro ni se generó una guía real.</p>
      <a class="btn btn--primario" target="_blank" rel="noopener" href="https://wa.me/${CONFIG.whatsapp}?text=${wa}">Confirmar por WhatsApp</a>`;

    carrito = []; guardarCarrito(); renderCarrito();
    $("#formCheckout").reset();
    cerrarModal($("#modalCheckout"));
    abrirModal("modalConfirmacion");
  }
  const form_valor = name => ($(`#formCheckout input[name="${name}"]:checked`) || {}).value || "";

  // =========================================================
  // COTIZACIÓN MAYORISTA
  // =========================================================
  const cot = { id: PRODUCTOS[0].id, color: 0 };

  function abrirCotizacion(id, colorIdx = 0, qty = 1000) {
    cot.id = id || PRODUCTOS[0].id; cot.color = colorIdx || 0;
    const sel = $("#cotProd");
    sel.innerHTML = LINEAS.map(l => `<optgroup label="${l.nombre}">` +
      PRODUCTOS.filter(p => p.linea === l.id).map(p => `<option value="${p.id}" ${p.id === cot.id ? "selected" : ""}>${p.nombre}</option>`).join("") +
      `</optgroup>`).join("");
    $("#cotCant").value = Math.max(1000, qty);
    $("#formCotizacion").hidden = false;
    $(".cotizacion__exito")?.remove();
    renderCotProducto();
    abrirModal("modalCotizacion");
  }

  function renderCotProducto() {
    const p = porId(cot.id);
    const qty = Math.max(1000, parseInt($("#cotCant").value, 10) || 1000);
    const filas = [...CONFIG.escalas].reverse().map(e => {
      const u = Math.round(p.precio * (1 - e.desc));
      return `<tr class="${e.cotizar ? "resaltada" : ""}"><td>${e.cotizar ? "1.000+ und" : e.min === 1 ? "1 – 11 und" : e.min === 12 ? "12 – 99 und" : "100 – 999 und"}</td>
        <td>${e.desc ? "-" + e.desc * 100 + "%" : "—"}</td><td>${fmt(u)}</td></tr>`;
    }).join("");
    const unitMay = precioUnit(p, 1000);
    const c = p.colores[cot.color] || p.colores[0];
    $("#cotProducto").innerHTML = `
      <div class="item__img">${imagenProducto(p, cot.color)}</div>
      <b>${p.nombre}</b><br><small style="color:var(--texto-suave)">Ref. ${p.sku} · Color ${c.nombre}</small>
      <table class="tabla-precios"><thead><tr><th>Cantidad</th><th>Dcto.</th><th>Precio c/u</th></tr></thead><tbody>${filas}</tbody></table>
      <div class="cot-total"><span>${qty.toLocaleString("es-CO")} und × ${fmt(unitMay)}</span><b>${fmt(unitMay * qty)}</b></div>
      <p class="cot-nota">Valor estimado antes de IVA y flete. Ahorro frente a precio unidad: <b>${fmt((p.precio - unitMay) * qty)}</b>. El asesor confirma el valor final.</p>`;
  }

  function enlazarCotizacion() {
    $("#cotProd").addEventListener("change", e => { cot.id = e.target.value; cot.color = 0; renderCotProducto(); });
    $("#cotCant").addEventListener("input", renderCotProducto);
    document.addEventListener("click", e => { if (e.target.closest("[data-cotizar-general]")) abrirCotizacion(PRODUCTOS[0].id, 0, 1000); });
    $("#formCotizacion").addEventListener("submit", e => {
      e.preventDefault();
      if (!validar(e.target)) return;
      const p = porId(cot.id);
      const qty = parseInt($("#cotCant").value, 10);
      const sol = {
        numero: "COT-" + String(Date.now()).slice(-6), producto: p.nombre, sku: p.sku, color: p.colores[cot.color].nombre, cantidad: qty,
        precioUnitEstimado: precioUnit(p, qty), totalEstimado: precioUnit(p, qty) * qty,
        empresa: $("#cotEmpresa").value, nit: $("#cotNit").value, contacto: $("#cotNombre").value,
        tel: $("#cotTel").value, email: $("#cotEmail").value, ciudad: $("#cotCiudad").value, detalle: $("#cotMsg").value
      };
      const lista = almacen.leer("carolo_cotizaciones", []); lista.push(sol); almacen.guardar("carolo_cotizaciones", lista);
      console.info("[Demo] Solicitud de cotización:", sol);
      const wa = encodeURIComponent(`Hola Carolo, soy ${sol.contacto} de ${sol.empresa}. Solicité la cotización ${sol.numero}: ${qty.toLocaleString("es-CO")} und de ${p.nombre} (${sol.color}).`);
      e.target.hidden = true;
      e.target.insertAdjacentHTML("afterend", `<div class="cotizacion__exito tarjeta">
        <div class="confirmacion__ok">✓</div>
        <h3>Solicitud ${sol.numero} enviada</h3>
        <p>Gracias, ${sol.contacto.split(" ")[0]}. Un asesor de Carolo te contactará en menos de 24 horas hábiles al ${sol.tel} o a ${sol.email}.</p>
        <a class="btn btn--primario" target="_blank" rel="noopener" href="https://wa.me/${CONFIG.whatsapp}?text=${wa}">Adelantar por WhatsApp</a>
      </div>`);
      e.target.reset();
    });
  }

  // =========================================================
  // OTROS
  // =========================================================
  function enlazarGenerales() {
    $("#anio").textContent = new Date().getFullYear();
    $("#btnWhatsapp").href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("Hola Carolo, quiero información de sus productos.")}`;
    const nav = $("#nav"), bm = $("#btnMenu");
    bm.addEventListener("click", () => { const a = nav.classList.toggle("abierto"); bm.setAttribute("aria-expanded", a); });
    nav.addEventListener("click", e => { if (e.target.closest("a")) { nav.classList.remove("abierto"); bm.setAttribute("aria-expanded", false); } });
    $("#formContacto").addEventListener("submit", e => {
      e.preventDefault();
      if (!validar(e.target)) return;
      toast("¡Mensaje enviado! Te contactaremos pronto.");
      e.target.reset();
    });
  }

  // ---------- Inicio ----------
  renderLineas();
  renderFiltros();
  renderProductos();
  enlazarCatalogo();
  enlazarCarrito();
  enlazarCalcEnvio();
  enlazarModales();
  enlazarCheckout();
  enlazarCotizacion();
  enlazarGenerales();
  renderCarrito();

  // Enlaces desde el recorrido 3D: ?linea=ropa filtra la tienda; ?carrito=1 abre el carrito
  const params = new URLSearchParams(location.search);
  const lineaParam = params.get("linea");
  if (lineaParam && LINEAS.some(l => l.id === lineaParam)) {
    setFiltro(lineaParam);
    setTimeout(() => $("#tienda").scrollIntoView(), 50);
  }
  if (params.get("carrito") === "1") abrirCarrito();
})();
