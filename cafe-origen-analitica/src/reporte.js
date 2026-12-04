"use strict";

const { performance } = require("perf_hooks");
const { ventas: ventasReales, ventasDiarias } = require("./datos");
const { catalogo } = require("./catalogo");
const { generarVentas } = require("./generador");
const {
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasDelDia,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  totalCiudadUnaPasada,
  clientesRecurrentesSet,
  comprasPorCliente,
  productoEstrellaPorCiudad,
  comboRegalo,
  primerClienteUnico,
  mejorSemana,
  parMasCercano
} = require("./analitica");

function formatoCOP(valor) {
  return "$" + valor.toLocaleString("es-CO", { maximumFractionDigits: 2 });
}

function imprimirEncabezado(titulo) {
  const linea = "=".repeat(68);
  console.log("\n" + linea);
  console.log("  " + titulo);
  console.log(linea);
}

function imprimirSeccion(numero, titulo) {
  console.log("\n" + numero + ". " + titulo);
  console.log("-".repeat(68));
}

// Lectura de argumento opcional: node src/reporte.js [n]
const argCantidad = process.argv[2];
let dataset = ventasReales;
let modoOrigen = "Muestra real del Día 1 (12 registros en src/datos.js)";

if (argCantidad !== undefined) {
  const n = Number(argCantidad);
  if (!Number.isInteger(n) || n <= 0) {
    console.error("Uso: node src/reporte.js [cantidad_positiva_de_ventas]");
    console.error("Ejemplo: node src/reporte.js 100000");
    process.exit(1);
  }
  dataset = generarVentas(n);
  modoOrigen = "Historial sintético generado (" + n.toLocaleString("es-CO") + " registros)";
}

const inicioTotal = performance.now();

imprimirEncabezado("CAFÉ ORIGEN — MOTOR DE ANALÍTICA v1.0 (OPTIMIZADO)");
console.log("  Fuente de datos : " + modoOrigen);
console.log("  Registros totales: " + dataset.length.toLocaleString("es-CO"));

// 1. Resumen general
imprimirSeccion(1, "RESUMEN GENERAL DE VENTAS");
const total = totalVendido(dataset);
const unidades = unidadesVendidas(dataset);
const mayor = ventaMayor(dataset);
const promedio = ticketPromedio(dataset);
const validas = dataset.reduce((acc, v) => acc + (v.cantidad > 0 ? 1 : 0), 0);

console.log("  Total vendido          : " + formatoCOP(total));
console.log("  Unidades vendidas      : " + unidades.toLocaleString("es-CO"));
console.log("  Ventas válidas (qty>0) : " + validas.toLocaleString("es-CO") + " de " + dataset.length.toLocaleString("es-CO"));
console.log("  Ticket promedio        : " + formatoCOP(promedio));
if (mayor) {
  console.log(
    "  Venta mayor            : ID #" +
      mayor.id +
      " | " +
      mayor.producto +
      " (" +
      mayor.ciudad +
      ") — " +
      formatoCOP(valorVenta(mayor))
  );
} else {
  console.log("  Venta mayor            : Sin registros");
}

// 2. Ventas por ciudad
imprimirSeccion(2, "VENTAS POR CIUDAD (NORMALIZADAS, SIN DUPLICADOS)");
const porCiudad = totalPorCiudad(dataset);
const filasCiudad = Object.entries(porCiudad)
  .sort((a, b) => b[1] - a[1])
  .map(([ciudad, valor]) => ({
    Ciudad: ciudad,
    "Total Vendido": formatoCOP(valor),
    "Verificación (1 pasada)": formatoCOP(totalCiudadUnaPasada(dataset, ciudad))
  }));
console.table(filasCiudad);

// 3. Unidades por producto
imprimirSeccion(3, "UNIDADES VENDIDAS POR PRODUCTO");
const porProducto = unidadesPorProducto(dataset);
const filasUnidades = Object.entries(porProducto)
  .sort((a, b) => b[1] - a[1])
  .map(([producto, cant]) => ({
    Producto: producto,
    Unidades: cant.toLocaleString("es-CO")
  }));
console.table(filasUnidades);

// 4. Top 3 productos por valor generado
imprimirSeccion(4, "TOP 3 PRODUCTOS POR VALOR GENERADO");
const top3 = topProductosPorValor(dataset, 3);
const filasTop3 = top3.map((item, idx) => ({
  Posición: idx + 1,
  Producto: item.producto,
  "Valor Generado": formatoCOP(item.total)
}));
console.table(filasTop3);

// 5. Resumen por fecha: un día con ventas y un día sin ventas
imprimirSeccion(5, "ANÁLISIS POR FECHA (DÍA CON VENTAS vs DÍA SIN VENTAS)");
const fechaConVentas = "2026-09-01";
const fechaSinVentas = "2026-10-15";
const diaCon = ventasDelDia(dataset, fechaConVentas);
const diaSin = ventasDelDia(dataset, fechaSinVentas);

console.log("  Día con ventas (" + fechaConVentas + "):");
console.log("    Registros      : " + diaCon.length.toLocaleString("es-CO"));
console.log("    Total vendido  : " + formatoCOP(totalVendido(diaCon)));
console.log("    Ticket promedio: " + formatoCOP(ticketPromedio(diaCon)));

console.log("  Día sin ventas (" + fechaSinVentas + "):");
if (diaSin.length === 0) {
  console.log("    Sin ventas registradas para esta fecha.");
}
console.log("    Registros      : " + diaSin.length);
console.log("    Total vendido  : " + formatoCOP(totalVendido(diaSin)));
console.log("    Ticket promedio: " + formatoCOP(ticketPromedio(diaSin)) + " (sin NaN)");

// 6. Clientes recurrentes (O(n) con Set y Map)
imprimirSeccion(6, "CLIENTES RECURRENTES (MOTOR LINEAL O(n))");
const recurrentes = clientesRecurrentesSet(dataset);
const conteoClientes = comprasPorCliente(dataset);
console.log("  Clientes únicos totales : " + conteoClientes.size.toLocaleString("es-CO"));
console.log("  Clientes recurrentes (>1): " + recurrentes.length.toLocaleString("es-CO"));
if (recurrentes.length <= 20) {
  const detalle = [...recurrentes]
    .sort()
    .map((c) => c + " (" + conteoClientes.get(c) + " compras)")
    .join(", ");
  console.log("  Detalle                 : " + (detalle || "Ninguno"));
} else {
  const muestraRec = [...recurrentes]
    .slice(0, 10)
    .map((c) => c + " (" + conteoClientes.get(c) + ")")
    .join(", ");
  console.log("  Muestra (primeros 10)   : " + muestraRec + ", ...");
}

// 7. Producto estrella por ciudad (Map anidado O(n))
imprimirSeccion(7, "PRODUCTO ESTRELLA POR CIUDAD (MAP ANIDADO O(n))");
const estrellas = productoEstrellaPorCiudad(dataset);
const filasEstrella = Object.entries(estrellas).map(([ciudad, info]) => ({
  Ciudad: ciudad,
  "Producto Estrella": info.producto,
  "Apariciones (ventas válidas)": info.apariciones.toLocaleString("es-CO")
}));
console.table(filasEstrella);
console.log("  * Regla de desempate: en igualdad de apariciones se conserva el primero registrado en esa ciudad.");

// 8. Combo de regalo sugerido ($87.000 — Map de complementos O(n))
imprimirSeccion(8, "COMBO DE REGALO SUGERIDO — TARJETA DE $87.000 (O(n))");
const valorTarjeta = 87000;
const combo = comboRegalo(catalogo, valorTarjeta);
if (combo) {
  console.log(
    "  Sugerencia exacta: " +
      combo[0].producto +
      " (" +
      formatoCOP(combo[0].precio) +
      ") + " +
      combo[1].producto +
      " (" +
      formatoCOP(combo[1].precio) +
      ") = " +
      formatoCOP(combo[0].precio + combo[1].precio)
  );
} else {
  console.log("  No existe una combinación de dos productos para " + formatoCOP(valorTarjeta));
}

// 9. Cliente para cupón de regreso (primerClienteUnico — 2 pasadas + Map O(n))
imprimirSeccion(9, "CLIENTE SELECCIONADO PARA CUPÓN DE REGRESO (O(n))");
const clienteCupon = primerClienteUnico(dataset);
if (clienteCupon) {
  console.log("  Primer cliente con una sola compra en el historial: " + clienteCupon);
} else {
  console.log("  Todos los clientes del historial tienen más de una compra.");
}

// 10. Mejor semana de ventas de septiembre (ventana deslizante O(n))
imprimirSeccion(10, "MEJOR SEMANA DE SEPTIEMBRE — VENTANA DESLIZANTE O(n)");
const racha = mejorSemana(ventasDiarias, 7);
if (racha) {
  console.log(
    "  Mejor racha de 7 días : del día " +
      racha.diaInicio +
      " al día " +
      racha.diaFin +
      " de septiembre"
  );
  console.log(
    "  Total acumulado       : " +
      racha.total.toLocaleString("es-CO") +
      " miles COP (" +
      formatoCOP(racha.total * 1000) +
      ")"
  );
}

// 11. Par más cercano al presupuesto corporativo ($100.000 — dos punteros O(n log n))
imprimirSeccion(11, "COMBO CORPORATIVO POR PRESUPUESTO — $100.000 (DOS PUNTEROS O(n log n))");
const presupuestoCorp = 100000;
const parCercano = parMasCercano(catalogo, presupuestoCorp);
if (parCercano) {
  const [p1, p2] = parCercano.productos;
  console.log(
    "  Mejor pareja <= " +
      formatoCOP(presupuestoCorp) +
      ": " +
      p1.producto +
      " (" +
      formatoCOP(p1.precio) +
      ") + " +
      p2.producto +
      " (" +
      formatoCOP(p2.precio) +
      ") = " +
      formatoCOP(parCercano.suma)
  );
  console.log("  Saldo remanente      : " + formatoCOP(presupuestoCorp - parCercano.suma));
} else {
  console.log("  No existe una pareja de productos dentro del presupuesto.");
}

const duracionMs = performance.now() - inicioTotal;
imprimirEncabezado(
  "REPORTE COMPLETADO EN " + duracionMs.toFixed(2) + " ms (CERO FUNCIONES O(n²))"
);
