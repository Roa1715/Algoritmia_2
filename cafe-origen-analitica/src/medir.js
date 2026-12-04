"use strict";

const { performance } = require("perf_hooks");
const { catalogo } = require("./catalogo");
const { generarVentas, generarVentasDiarias } = require("./generador");
const {
  primeraVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  totalVendidoContado,
  ventaMayorContada,
  totalPorCiudadContado,
  clientesRecurrentes,
  clientesRecurrentesSet,
  clientesRecurrentesMap,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano
} = require("./analitica");

function medirMs(fn) {
  const inicio = performance.now();
  fn();
  return performance.now() - inicio;
}

console.log("=== MEDICIÓN DE OPERACIONES Y RENDIMIENTO — CAFÉ ORIGEN ===\n");

// ----------------------------------------------------------------------------
// 1. MiniReto 5: Conteo de operaciones para n = 100, 1.000, 10.000, 100.000
// ----------------------------------------------------------------------------
console.log("--- 1. Conteo de Operaciones (O(1) vs O(n)) ---");
const tamanosOps = [100, 1000, 10000, 100000];
const tablaOps = [];

for (const n of tamanosOps) {
  const muestra = generarVentas(n);

  const cPrimera = { operaciones: 0 };
  primeraVenta(muestra, cPrimera);

  const cTotal = { operaciones: 0 };
  totalVendidoContado(muestra, cTotal);

  const cMayor = { operaciones: 0 };
  ventaMayorContada(muestra, cMayor);

  const cCiudad = { operaciones: 0 };
  totalPorCiudadContado(muestra, cCiudad);

  tablaOps.push({
    n,
    "primeraVenta O(1)": cPrimera.operaciones,
    "totalVendido O(n)": cTotal.operaciones,
    "ventaMayor O(n)": cMayor.operaciones,
    "totalPorCiudad O(n)": cCiudad.operaciones
  });
}

console.table(tablaOps);

// ----------------------------------------------------------------------------
// 2. MiniReto 6: Diagnóstico de clientesRecurrentes O(n^2) duplicando n
// ----------------------------------------------------------------------------
console.log("\n--- 2. Crecimiento Cuadrático: clientesRecurrentes (Original) ---");
const tamanosCuadratico = [1000, 2000, 4000, 8000, 16000];
const tablaCuadratico = [];
let tiempoAnterior = null;
let tiempo16k = 0;

for (const n of tamanosCuadratico) {
  const muestra = generarVentas(n);
  const etiqueta = "clientesRecurrentes n=" + n;
  console.time(etiqueta);
  const ms = medirMs(() => clientesRecurrentes(muestra));
  console.timeEnd(etiqueta);

  const comparacionesPares = (n * (n - 1)) / 2;
  const factor = tiempoAnterior ? Number((ms / tiempoAnterior).toFixed(2)) : "-";
  tiempoAnterior = ms;
  if (n === 16000) {
    tiempo16k = ms;
  }

  tablaCuadratico.push({
    n,
    "comparaciones n(n-1)/2": comparacionesPares,
    "tiempo (ms)": Number(ms.toFixed(2)),
    "factor vs n/2": factor
  });
}

console.table(tablaCuadratico);

const est100kSeg = (tiempo16k * Math.pow(100000 / 16000, 2)) / 1000;
const est1MSeg = (tiempo16k * Math.pow(1000000 / 16000, 2)) / 1000;
console.log(
  "Estimación cuadrática (desde n=16.000): 100.000 ventas ≈ " +
    est100kSeg.toFixed(1) +
    " s | 1.000.000 ventas ≈ " +
    (est1MSeg / 60).toFixed(1) +
    " min"
);

// ----------------------------------------------------------------------------
// 3. MiniReto 7: totalCiudadCadena vs totalCiudadUnaPasada
// ----------------------------------------------------------------------------
console.log("\n--- 3. Cadena de Métodos (O(4n), O(n) esp.) vs Una Pasada (O(n), O(1) esp.) ---");
const tablaCiudad = [];
for (const n of [10000, 100000]) {
  const muestra = generarVentas(n);
  const msCadena = medirMs(() => totalCiudadCadena(muestra, "Medellín"));
  const msUnaPasada = medirMs(() => totalCiudadUnaPasada(muestra, "Medellín"));
  tablaCiudad.push({
    n,
    "totalCiudadCadena (ms)": Number(msCadena.toFixed(2)),
    "totalCiudadUnaPasada (ms)": Number(msUnaPasada.toFixed(2)),
    "mejora (x)": msUnaPasada > 0 ? Number((msCadena / msUnaPasada).toFixed(2)) : "-"
  });
}
console.table(tablaCiudad);

// ----------------------------------------------------------------------------
// 4. MiniReto 9: Comparativa clientesRecurrentes Original vs Set vs Map
// ----------------------------------------------------------------------------
console.log("\n--- 4. Optimización Clientes Recurrentes: Original vs Set vs Map ---");
const tablaRecurrentes = [];
for (const n of [1000, 10000, 100000]) {
  const muestra = generarVentas(n);
  const msOriginal =
    n <= 10000 ? Number(medirMs(() => clientesRecurrentes(muestra)).toFixed(2)) : "omitido (≈" + est100kSeg.toFixed(1) + " s)";
  const msSet = Number(medirMs(() => clientesRecurrentesSet(muestra)).toFixed(2));
  const msMap = Number(medirMs(() => clientesRecurrentesMap(muestra)).toFixed(2));

  tablaRecurrentes.push({
    n,
    "Original O(n^2) (ms)": msOriginal,
    "Set O(n) (ms)": msSet,
    "Map O(n) (ms)": msMap
  });
}
console.table(tablaRecurrentes);

// ----------------------------------------------------------------------------
// 5. MiniReto 11: Ventana deslizante vs fuerza bruta (100.000 días)
// ----------------------------------------------------------------------------
console.log("\n--- 5. Mejor Semana: Fuerza Bruta O(n*k) vs Ventana Deslizante O(n) (100.000 días) ---");
const dias100k = generarVentasDiarias(100000);
const tablaVentana = [];
for (const k of [7, 30, 90]) {
  const msBruta = medirMs(() => mejorSemanaBruta(dias100k, k));
  const msOpt = medirMs(() => mejorSemana(dias100k, k));
  tablaVentana.push({
    dias: 100000,
    ventana_k: k,
    "Fuerza Bruta (ms)": Number(msBruta.toFixed(2)),
    "Ventana Deslizante (ms)": Number(msOpt.toFixed(2)),
    "mejora (x)": msOpt > 0 ? Number((msBruta / msOpt).toFixed(2)) : "-"
  });
}
console.table(tablaVentana);

// ----------------------------------------------------------------------------
// 6. MiniReto 12: Comparativa integral v0.1 vs v1.0
// ----------------------------------------------------------------------------
console.log("\n--- 6. Comparativa Integral de Reporte: v0.1 vs v1.0 ---");
function ejecutarPipelineV01(muestra) {
  totalVendido(muestra);
  unidadesVendidas(muestra);
  ventaMayor(muestra);
  ticketPromedio(muestra);
  totalPorCiudad(muestra);
  unidadesPorProducto(muestra);
  topProductosPorValor(muestra, 3);
  totalCiudadCadena(muestra, "Medellín");
  clientesRecurrentes(muestra);
}

function ejecutarPipelineV10(muestra, dias) {
  totalVendido(muestra);
  unidadesVendidas(muestra);
  ventaMayor(muestra);
  ticketPromedio(muestra);
  totalPorCiudad(muestra);
  unidadesPorProducto(muestra);
  topProductosPorValor(muestra, 3);
  totalCiudadUnaPasada(muestra, "Medellín");
  clientesRecurrentesSet(muestra);
  productoEstrellaPorCiudad(muestra);
  primerClienteUnico(muestra);
  comboRegalo(catalogo, 87000);
  mejorSemana(dias, 7);
  parMasCercano(catalogo, 100000);
}

const muestra10k = generarVentas(10000);
const muestra100k = generarVentas(100000);
const msV01_10k = medirMs(() => ejecutarPipelineV01(muestra10k));
const msV10_10k = medirMs(() => ejecutarPipelineV10(muestra10k, dias100k));
const msV10_100k = medirMs(() => ejecutarPipelineV10(muestra100k, dias100k));

console.table([
  {
    volumen: "10.000 ventas",
    "v0.1 (ms)": Number(msV01_10k.toFixed(2)),
    "v1.0 (ms)": Number(msV10_10k.toFixed(2)),
    "mejora (x)": msV10_10k > 0 ? Number((msV01_10k / msV10_10k).toFixed(1)) : "-"
  },
  {
    volumen: "100.000 ventas",
    "v0.1 (ms)": "proyectado ≈" + Math.round(msV01_10k * 100) + " ms",
    "v1.0 (ms)": Number(msV10_100k.toFixed(2)),
    "mejora (x)": msV10_100k > 0 ? Number(((msV01_10k * 100) / msV10_100k).toFixed(0)) : "-"
  }
]);
