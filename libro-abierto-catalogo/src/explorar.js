"use strict";

const { muestra } = require("./muestra");
const { generarCatalogo } = require("./generador");

const TAMANIO_CATALOGO = 10000;

console.log("==============================================================");
console.log("  LIBRO ABIERTO — EXPLORACIÓN DEL CATÁLOGO (MiniReto 1)");
console.log("==============================================================\n");

console.log(`1. Muestra de referencia (${muestra.length} obras colombianas):`);
console.table(muestra);

console.log(`\n2. Generando catálogo de ${TAMANIO_CATALOGO.toLocaleString("es-CO")} libros...`);
const catalogo = generarCatalogo(TAMANIO_CATALOGO);

// Verificación de unicidad y formato de 13 caracteres usando Set
const conjuntoIsbns = new Set();
let todosDe13Caracteres = true;
let anioMasAntiguo = Infinity;
let anioMasReciente = -Infinity;
let totalPrestamos = 0;

for (let i = 0; i < catalogo.length; i++) {
  const libro = catalogo[i];
  conjuntoIsbns.add(libro.isbn);

  if (typeof libro.isbn !== "string" || libro.isbn.length !== 13) {
    todosDe13Caracteres = false;
  }
  if (libro.anio < anioMasAntiguo) {
    anioMasAntiguo = libro.anio;
  }
  if (libro.anio > anioMasReciente) {
    anioMasReciente = libro.anio;
  }
  totalPrestamos += libro.prestamos;
}

const sinDuplicados = conjuntoIsbns.size === catalogo.length;

console.log("\n3. Verificación de integridad del generador:");
console.log(`   - Total de libros generados : ${catalogo.length.toLocaleString("es-CO")}`);
console.log(`   - ISBN únicos (Set.size)    : ${conjuntoIsbns.size.toLocaleString("es-CO")}`);
console.log(`   - Unicidad verificada       : ${sinDuplicados ? "OK (0 duplicados)" : "FALLA"}`);
console.log(`   - Todos texto de 13 dígitos : ${todosDe13Caracteres ? "OK" : "FALLA"}`);

console.log("\n4. Primeros 5 libros generados:");
console.table(catalogo.slice(0, 5));

console.log("\n5. Resumen estadístico del catálogo:");
console.log(`   - Año más antiguo  : ${anioMasAntiguo}`);
console.log(`   - Año más reciente : ${anioMasReciente}`);
console.log(`   - Total préstamos  : ${totalPrestamos.toLocaleString("es-CO")}`);
console.log(
  `   - Promedio/libro   : ${(totalPrestamos / catalogo.length).toFixed(2)} préstamos`
);
