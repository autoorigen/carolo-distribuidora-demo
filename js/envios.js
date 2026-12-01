/* =========================================================
   Gestor de envíos (simulación tipo plugin "Envia" de WooCommerce)
   ---------------------------------------------------------
   En la versión real, el plugin de Envia.com consulta su API con
   origen, destino, peso y dimensiones y devuelve las tarifas de
   cada transportadora. Aquí simulamos esa respuesta con tablas
   para poder diseñar la experiencia del checkout.
   ========================================================= */

const Envios = (() => {
  const DESTINOS = {
    "Antioquia":       { "Medellín": "local", "Bello": "local", "Envigado": "local", "Itagüí": "local", "Sabaneta": "local", "La Estrella": "local", "Rionegro": "regional", "Apartadó": "regional", "Santa Fe de Antioquia": "regional" },
    "Cundinamarca":    { "Bogotá D.C.": "nacional", "Soacha": "nacional", "Chía": "nacional" },
    "Valle del Cauca": { "Cali": "nacional", "Palmira": "nacional", "Buenaventura": "especial" },
    "Atlántico":       { "Barranquilla": "nacional", "Soledad": "nacional" },
    "Bolívar":         { "Cartagena": "nacional" },
    "Santander":       { "Bucaramanga": "nacional" },
    "Risaralda":       { "Pereira": "nacional" },
    "Caldas":          { "Manizales": "nacional" },
    "Quindío":         { "Armenia": "nacional" },
    "Córdoba":         { "Montería": "nacional" },
    "Meta":            { "Villavicencio": "nacional" },
    "Nariño":          { "Pasto": "nacional" },
    "Chocó":           { "Quibdó": "especial" },
    "Amazonas":        { "Leticia": "especial" },
    "San Andrés":      { "San Andrés": "especial" }
  };

  // Tarifas simuladas: base (primer kg) y kg adicional por zona, días hábiles
  const TRANSPORTADORAS = [
    { id: "servientrega", nombre: "Servientrega", servicio: "Mercancía premier", color: "#1E8F3C",
      base: { local: 9800, regional: 12900, nacional: 15400, especial: 32000 }, kg: { local: 900, regional: 1500, nacional: 2300, especial: 5200 },
      dias: { local: "1", regional: "1-2", nacional: "2-3", especial: "5-8" } },
    { id: "coordinadora", nombre: "Coordinadora", servicio: "Estándar", color: "#0B4EA2",
      base: { local: 9200, regional: 12500, nacional: 14800, especial: 34500 }, kg: { local: 1000, regional: 1600, nacional: 2100, especial: 5600 },
      dias: { local: "1", regional: "1-2", nacional: "2-4", especial: "6-9" } },
    { id: "interrapidisimo", nombre: "Interrapidísimo", servicio: "Paquete", color: "#E2231A",
      base: { local: 8900, regional: 11800, nacional: 14200, especial: 29900 }, kg: { local: 1100, regional: 1700, nacional: 2400, especial: 4900 },
      dias: { local: "1-2", regional: "2-3", nacional: "3-4", especial: "5-7" } },
    { id: "tcc", nombre: "TCC", servicio: "Paquetería", color: "#F28C00",
      base: { local: 10500, regional: 13400, nacional: 15900, especial: 36000 }, kg: { local: 800, regional: 1300, nacional: 1900, especial: 5000 },
      dias: { local: "1", regional: "1-2", nacional: "2-3", especial: "6-8" } },
    { id: "99minutos", nombre: "99 Minutos", servicio: "Mismo día", color: "#6E2DD8", soloLocal: true,
      base: { local: 12900 }, kg: { local: 700 }, dias: { local: "Hoy" } }
  ];

  const redondear = v => Math.ceil(v / 100) * 100;

  function cotizar({ departamento, ciudad, pesoKg, valorDeclarado }) {
    const zona = (DESTINOS[departamento] || {})[ciudad];
    if (!zona) return [];
    const kg = Math.max(1, Math.ceil(pesoKg));
    const seguro = Math.round(valorDeclarado * 0.005); // 0,5% de manejo sobre valor declarado
    return TRANSPORTADORAS
      .filter(t => !t.soloLocal || zona === "local")
      .map(t => ({
        id: t.id, nombre: t.nombre, servicio: t.servicio, color: t.color, zona,
        dias: t.dias[zona],
        precio: redondear(t.base[zona] + (kg - 1) * t.kg[zona] + seguro)
      }))
      .sort((a, b) => a.precio - b.precio);
  }

  function generarGuia(transportadoraId) {
    const pref = { servientrega: "SV", coordinadora: "CO", interrapidisimo: "IR", tcc: "TC", "99minutos": "99" }[transportadoraId] || "EN";
    return pref + Date.now().toString().slice(-9);
  }

  return { DESTINOS, cotizar, generarGuia };
})();
