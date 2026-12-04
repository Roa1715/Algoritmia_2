"use strict";

const { ventas, ventasDiarias } = require("./datos");
const { catalogo } = require("./catalogo");
const { generarVentas, generarVentasDiarias } = require("./generador");
const {
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
  ventasDelDia,
  primeraVenta,
  totalVendidoM,
  unidadesVendidasM,
  ventasPorCiudadM,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  clientesRecurrentes,
  clientesRecurrentesSet,
  clientesRecurrentesMap,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  comboRegaloBruto,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano
} = require("./analitica");

let totalPruebas = 0;
let pruebasOk = 0;

function verificar(nombre, condicion, detalle) {
  totalPruebas += 1;
  const estado = condicion ? "OK" : "DIFERENTE";
  if (condicion) {
    pruebasOk += 1;
  }
  const sufijo = detalle ? " — " + detalle : "";
  console.log("[" + estado + "] " + nombre + sufijo);
}

function arreglosIgualesOrdenados(a, b) {
  const ordenA = [...a].sort();
  const ordenB = [...b].sort();
  if (ordenA.length !== ordenB.length) {
    return false;
  }
  for (let i = 0; i < ordenA.length; i++) {
    if (ordenA[i] !== ordenB[i]) {
      return false;
    }
  }
  return true;
}

console.log("=== VERIFICACIÓN DEL MOTOR DE ANALÍTICA CAFÉ ORIGEN v1.0 ===\n");

// 1. Comparación ciclo vs métodos de arreglo (MiniReto 3)
console.log("--- 1. Equivalencia Ciclo vs Métodos de Arreglo ---");
verificar(
  "totalVendido vs totalVendidoM",
  totalVendido(ventas) === totalVendidoM(ventas) && totalVendido(ventas) === 985000,
  "valor = " + totalVendido(ventas)
);
verificar(
  "unidadesVendidas vs unidadesVendidasM",
  unidadesVendidas(ventas) === unidadesVendidasM(ventas) && unidadesVendidas(ventas) === 21,
  "valor = " + unidadesVendidas(ventas)
);
verificar(
  "ventasPorCiudad vs ventasPorCiudadM ('Medellín')",
  ventasPorCiudad(ventas, "Medellín") === ventasPorCiudadM(ventas, "Medellín") &&
    ventasPorCiudad(ventas, "Medellín") === 356000,
  "valor = " + ventasPorCiudad(ventas, "Medellín")
);
verificar(
  "ventasPorCiudad normaliza ' medellín '",
  ventasPorCiudad(ventas, " medellín ") === 356000 &&
    ventasPorCiudadM(ventas, " medellín ") === 356000
);
verificar(
  "ventasPorCiudad vs ventasPorCiudadM ('Bogotá ')",
  ventasPorCiudad(ventas, "Bogotá ") === ventasPorCiudadM(ventas, "Bogotá ") &&
    ventasPorCiudad(ventas, "Bogotá ") === 276000
);

// 2. Indicadores, agrupaciones, rankings e inmutabilidad (MiniRetos 2 y 3)
console.log("\n--- 2. Indicadores, Agrupaciones y Rankings ---");
const idsOriginales = ventas.map((v) => v.id).join(",");
const mayor = ventaMayor(ventas);
verificar(
  "ventaMayor devuelve id 10 ($168.000)",
  mayor !== null && mayor.id === 10 && valorVenta(mayor) === 168000
);
verificar(
  "ticketPromedio divide por 11 ventas válidas (89545.45...)",
  Math.abs(ticketPromedio(ventas) - 985000 / 11) < 1e-9
);
const ciudades = totalPorCiudad(ventas);
verificar(
  "totalPorCiudad devuelve exactamente 4 ciudades sin duplicados",
  Object.keys(ciudades).length === 4 &&
    ciudades["Medellín"] === 356000 &&
    ciudades["Bogotá"] === 276000 &&
    ciudades["Cali"] === 185000 &&
    ciudades["Pereira"] === 168000
);
const unidProd = unidadesPorProducto(ventas);
verificar(
  "unidadesPorProducto suma correctamente (Huila 500 g = 7)",
  unidProd["Origen Huila 500 g"] === 7 && unidProd["Origen Nariño 250 g"] === 6
);
const top3 = topProductosPorValor(ventas, 3);
verificar(
  "topProductosPorValor(ventas, 3) ordenado de mayor a menor",
  top3.length === 3 &&
    top3[0].producto === "Origen Huila 500 g" &&
    top3[0].total === 294000 &&
    top3[1].producto === "Origen Sierra 500 g" &&
    top3[1].total === 225000 &&
    top3[2].producto === "Prensa francesa" &&
    top3[2].total === 190000
);
verificar(
  "ventas conserva su orden original tras ordenar y agrupar",
  ventas.map((v) => v.id).join(",") === idsOriginales
);

// 3. Casos borde y regresión de bugs reportados por la gerente (MiniRetos 2 y 4)
console.log("\n--- 3. Casos Borde y Depuración ---");
const unaVenta = [ventas[0]];
const soloCero = [ventas[7]]; // id 8: cantidad 0
verificar(
  "Arreglo vacío [] no produce errores ni NaN",
  totalVendido([]) === 0 &&
    unidadesVendidas([]) === 0 &&
    ventaMayor([]) === null &&
    ticketPromedio([]) === 0 &&
    !Number.isNaN(ticketPromedio([])) &&
    ventasPorCiudad([], "Medellín") === 0 &&
    primeraVenta([]) === null &&
    Object.keys(totalPorCiudad([])).length === 0 &&
    topProductosPorValor([], 3).length === 0
);
verificar(
  "Arreglo de 1 elemento funciona correctamente",
  totalVendido(unaVenta) === 84000 &&
    unidadesVendidas(unaVenta) === 2 &&
    ventaMayor(unaVenta).id === 1 &&
    ticketPromedio(unaVenta) === 84000
);
verificar(
  "Arreglo con única venta de cantidad 0 devuelve ticketPromedio = 0 (nunca NaN)",
  ticketPromedio(soloCero) === 0 && !Number.isNaN(ticketPromedio(soloCero))
);
const ventasConBogotaEspacio = [
  ...ventas,
  { id: 99, fecha: "2026-09-07", cliente: "C09", producto: "Taza de cerámica", ciudad: "Bogotá ", cantidad: 1, precio: 35000 }
];
const ciudadesPruebaBogota = totalPorCiudad(ventasConBogotaEspacio);
verificar(
  "Bug 1 corregido: 'Bogotá' y 'Bogotá ' se consolidan en un único grupo",
  Object.keys(ciudadesPruebaBogota).length === 4 && ciudadesPruebaBogota["Bogotá"] === 311000
);
const sinVentasDia = ventasDelDia(ventas, "2026-09-15");
verificar(
  "Bug 2 corregido: día sin ventas devuelve [] y ticketPromedio = 0",
  sinVentasDia.length === 0 && ticketPromedio(sinVentasDia) === 0
);
verificar(
  "ventasDelDia encuentra 2 ventas en 2026-09-01",
  ventasDelDia(ventas, "2026-09-01").length === 2
);

// 4. Clientes recurrentes: cuadrática vs Set vs Map (MiniRetos 6 y 9)
console.log("\n--- 4. Clientes Recurrentes (Original vs Set vs Map) ---");
const recOrig12 = clientesRecurrentes(ventas);
const recSet12 = clientesRecurrentesSet(ventas);
const recMap12 = clientesRecurrentesMap(ventas);
verificar(
  "Día 1: tres versiones coinciden con ['C01', 'C02', 'C03']",
  arreglosIgualesOrdenados(recOrig12, ["C01", "C02", "C03"]) &&
    arreglosIgualesOrdenados(recOrig12, recSet12) &&
    arreglosIgualesOrdenados(recOrig12, recMap12),
  "resultado = [" + [...recSet12].sort().join(", ") + "]"
);
const ventas5k = generarVentas(5000);
const recOrig5k = clientesRecurrentes(ventas5k);
const recSet5k = clientesRecurrentesSet(ventas5k);
const recMap5k = clientesRecurrentesMap(ventas5k);
verificar(
  "5.000 ventas generadas: Original, Set y Map devuelven los mismos clientes",
  arreglosIgualesOrdenados(recOrig5k, recSet5k) &&
    arreglosIgualesOrdenados(recOrig5k, recMap5k),
  "recurrentes = " + recSet5k.length
);

// 5. Cadena de métodos vs una pasada (MiniReto 7)
console.log("\n--- 5. Cadena de Métodos vs Una Pasada ---");
const ventas10k = generarVentas(10000);
verificar(
  "Día 1: totalCiudadCadena === totalCiudadUnaPasada ('Medellín')",
  totalCiudadCadena(ventas, "Medellín") === totalCiudadUnaPasada(ventas, "Medellín") &&
    totalCiudadUnaPasada(ventas, "Medellín") === 356000
);
verificar(
  "10.000 ventas: totalCiudadCadena === totalCiudadUnaPasada ('Bogotá')",
  totalCiudadCadena(ventas10k, "Bogotá") === totalCiudadUnaPasada(ventas10k, "Bogotá"),
  "total = " + totalCiudadUnaPasada(ventas10k, "Bogotá")
);

// 6. Combos de regalo, producto estrella y primer cliente único (MiniReto 10)
console.log("\n--- 6. Combos de Regalo y Frecuencias ---");
const combo87Bruto = comboRegaloBruto(catalogo, 87000);
const combo87Opt = comboRegalo(catalogo, 87000);
verificar(
  "comboRegalo(87000) encuentra Origen Huila 500 g + Origen Sierra 500 g",
  combo87Opt !== null &&
    combo87Bruto !== null &&
    combo87Opt[0].precio + combo87Opt[1].precio === 87000 &&
    combo87Opt[0].producto === "Origen Huila 500 g" &&
    combo87Opt[1].producto === "Origen Sierra 500 g"
);
const combo61 = comboRegalo(catalogo, 61000);
verificar(
  "comboRegalo(61000) encuentra Origen Nariño 250 g + Taza de cerámica",
  combo61 !== null && combo61[0].precio + combo61[1].precio === 61000
);
verificar(
  "comboRegalo(50000) devuelve null (sin solución)",
  comboRegalo(catalogo, 50000) === null && comboRegaloBruto(catalogo, 50000) === null
);
const estrellas = productoEstrellaPorCiudad(ventas);
verificar(
  "productoEstrellaPorCiudad devuelve las 4 ciudades con sus productos estrella",
  Object.keys(estrellas).length === 4 &&
    estrellas["Medellín"].producto === "Origen Huila 500 g" &&
    estrellas["Bogotá"].producto === "Origen Nariño 250 g" &&
    estrellas["Cali"].producto === "Prensa francesa" &&
    estrellas["Pereira"].producto === "Origen Huila 500 g"
);
verificar(
  "primerClienteUnico devuelve 'C04' en Día 1 y null en []",
  primerClienteUnico(ventas) === "C04" && primerClienteUnico([]) === null
);

// 7. Ventana deslizante y dos punteros (MiniReto 11)
console.log("\n--- 7. Ventana Deslizante y Dos Punteros ---");
const semBruta = mejorSemanaBruta(ventasDiarias, 7);
const semOpt = mejorSemana(ventasDiarias, 7);
verificar(
  "mejorSemana septiembre coincide con fuerza bruta (días 24-30, total 3670)",
  semOpt !== null &&
    semBruta !== null &&
    semOpt.diaInicio === semBruta.diaInicio &&
    semOpt.total === semBruta.total &&
    semOpt.diaInicio === 24 &&
    semOpt.total === 3670
);
const dias10k = generarVentasDiarias(10000);
const sem10kBruta = mejorSemanaBruta(dias10k, 7);
const sem10kOpt = mejorSemana(dias10k, 7);
verificar(
  "mejorSemana coincide con fuerza bruta en 10.000 días generados",
  sem10kOpt.diaInicio === sem10kBruta.diaInicio && sem10kOpt.total === sem10kBruta.total
);
verificar(
  "mejorSemana con k > dias.length devuelve null",
  mejorSemana(ventasDiarias, 40) === null && mejorSemana([], 7) === null
);

const catalogoOrdenOriginal = catalogo.map((c) => c.producto).join(",");
const par100 = parMasCercano(catalogo, 100000);
const par140 = parMasCercano(catalogo, 140000);
const par40 = parMasCercano(catalogo, 40000);
verificar(
  "parMasCercano(catalogo, 100000) devuelve suma 97.000 (Filtros + Huila 1 kg)",
  par100 !== null &&
    par100.suma === 97000 &&
    par100.productos[0].producto === "Filtros de papel x100" &&
    par100.productos[1].producto === "Origen Huila 1 kg"
);
verificar(
  "parMasCercano(catalogo, 140000) devuelve suma exacta 140.000 (Sierra 500 g + Prensa)",
  par140 !== null && par140.suma === 140000
);
verificar(
  "parMasCercano(catalogo, 40000) devuelve null (presupuesto insuficiente)",
  par40 === null
);
verificar(
  "catalogo conserva su orden original tras parMasCercano",
  catalogo.map((c) => c.producto).join(",") === catalogoOrdenOriginal
);

console.log("\n=== RESUMEN: " + pruebasOk + " / " + totalPruebas + " pruebas en OK ===");
if (pruebasOk !== totalPruebas) {
  process.exitCode = 1;
}
