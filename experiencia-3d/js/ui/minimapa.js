/* Plano 2D clicable: muestra el piso, las zonas y dónde está el visitante */
import { ZONAS, PISOS, ESCALERA, EDIFICIO, ATRIO } from "../config/escena.js";

const S = 10; // px por metro
const X = x => (x + EDIFICIO.ancho / 2) * S;
const Y = z => (EDIFICIO.fondo + z) * S; // fachada (z=0) abajo

export function crearMinimapa({ contenedor, alElegirZona }) {
  let pisoVisto = 1, pisoActual = 1;
  contenedor.innerHTML = `
    <div class="mm__pisos" role="tablist" aria-label="Pisos">
      ${PISOS.map(p => `<button role="tab" data-piso="${p.n}" ${p.tipo !== "tienda" ? "disabled" : ""}
        title="${p.nombre}: ${p.desc}${p.tipo !== "tienda" ? " (no visitable)" : ""}">${p.n}</button>`).join("")}
    </div>
    <svg class="mm__svg" viewBox="-6 -6 ${EDIFICIO.ancho * S + 12} ${EDIFICIO.fondo * S + 22}" role="img" aria-label="Plano del piso"></svg>
    <p class="mm__leyenda"></p>`;
  const svg = contenedor.querySelector("svg");
  const leyenda = contenedor.querySelector(".mm__leyenda");

  function dibujar() {
    const zonas = ZONAS.filter(z => z.piso === pisoVisto);
    const piso = PISOS[pisoVisto - 1];
    svg.innerHTML = `
      <rect x="0" y="0" width="${EDIFICIO.ancho * S}" height="${EDIFICIO.fondo * S}" rx="4" class="mm__planta"/>
      ${pisoVisto === 2
        ? `<rect x="${X(ATRIO.xMin)}" y="${Y(ATRIO.zMin)}" width="${(ATRIO.xMax - ATRIO.xMin) * S}" height="${(ATRIO.zMax - ATRIO.zMin) * S}" class="mm__hueco"/>
           <text x="${X(0)}" y="${Y(-7)}" text-anchor="middle" class="mm__txt">Vacío</text>`
        : ""}
      <rect x="${X(ESCALERA.x - ESCALERA.ancho / 2)}" y="${Y(ESCALERA.zFin)}" width="${ESCALERA.ancho * S}" height="${(ESCALERA.zInicio - ESCALERA.zFin) * S}" class="mm__esc"/>
      ${Array.from({ length: 8 }, (_, i) => `<line x1="${X(ESCALERA.x - ESCALERA.ancho / 2)}" x2="${X(ESCALERA.x + ESCALERA.ancho / 2)}" y1="${Y(ESCALERA.zFin + i)}" y2="${Y(ESCALERA.zFin + i)}" class="mm__peldano"/>`).join("")}
      ${zonas.filter(z => z.tipo !== "escalera").map(z => `
        <g class="mm__zona" data-zona="${z.id}" tabindex="0" role="button" aria-label="Ir a ${z.nombre}">
          <rect x="${X(z.x - z.w / 2)}" y="${Y(z.z - z.d / 2)}" width="${z.w * S}" height="${z.d * S}" rx="4" fill="${z.color}"/>
          <text x="${X(z.x)}" y="${Y(z.z) + 3}" text-anchor="middle">${z.nombre.split(" ")[0]}</text>
        </g>`).join("")}
      ${pisoVisto === 1 ? `<rect x="${X(-1.6)}" y="${EDIFICIO.fondo * S - 2}" width="${3.2 * S}" height="4" class="mm__puerta"/>
        <text x="${X(0)}" y="${EDIFICIO.fondo * S + 14}" text-anchor="middle" class="mm__txt">Entrada</text>` : ""}
      <g class="mm__yo" ${pisoVisto === pisoActual ? "" : "hidden"}>
        <path d="M0 0 L-16 -26 A30 30 0 0 1 16 -26 Z" class="mm__cono"/>
        <circle r="5" class="mm__punto"/>
      </g>`;
    leyenda.textContent = `${piso.nombre}: ${piso.desc}`;
    contenedor.querySelectorAll("[data-piso]").forEach(b => b.setAttribute("aria-selected", +b.dataset.piso === pisoVisto));
  }

  contenedor.addEventListener("click", e => {
    const b = e.target.closest("[data-piso]");
    if (b && !b.disabled) { pisoVisto = +b.dataset.piso; dibujar(); return; }
    const z = e.target.closest("[data-zona]");
    if (z) alElegirZona(z.dataset.zona);
  });
  contenedor.addEventListener("keydown", e => {
    const z = e.target.closest("[data-zona]");
    if (z && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); alElegirZona(z.dataset.zona); }
  });

  dibujar();
  return {
    setPiso(n) { pisoActual = n; pisoVisto = n; dibujar(); },
    actualizar(st) {
      const yo = svg.querySelector(".mm__yo");
      if (!yo || pisoVisto !== st.piso) return;
      const grados = (-st.yaw * 180) / Math.PI;
      yo.setAttribute("transform", `translate(${X(st.pos.x)} ${Y(st.pos.z)}) rotate(${grados})`);
    }
  };
}
