"use strict";

const { ventas } = require("./datos");

console.log("=== EXPLORACIÓN INICIAL DE DATOS — CAFÉ ORIGEN ===\n");
console.log("Cantidad de registros:", ventas.length);

console.log("\nPrimer registro (índice 0):");
console.log(ventas[0]);

console.log("\nÚltimo registro (índice " + (ventas.length - 1) + "):");
console.log(ventas[ventas.length - 1]);

console.log("\nPropiedad 'producto' del registro en posición 4:");
console.log(ventas[4].producto);

console.log("\nTabla completa de ventas:");
console.table(ventas);
