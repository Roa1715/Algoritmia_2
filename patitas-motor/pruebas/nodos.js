'use strict';

const Nodo = require('../src/estructuras/Nodo');
const { formatearCOP } = require('../src/dominio/RegistroClinico');

let fallas = 0;

function verificar(nombre, condicion, detalle = '') {
  if (condicion) {
    console.log(`[OK]    ${nombre}`);
  } else {
    fallas += 1;
    console.error(`[FALLA] ${nombre}${detalle ? ` -> ${detalle}` : ''}`);
  }
}

console.log('=== PRUEBAS DE NODOS ENLAZADOS MANUALMENTE (MiniReto 1) ===\n');

// 1. Crear los tres nodos de Lola (gata de 4 años)
const nodo1 = new Nodo({
  fecha: '02/02',
  motivo: 'Vacunación anual',
  veterinario: 'Dra. Ríos',
  costo: 85000,
});

const nodo2 = new Nodo({
  fecha: '15/03',
  motivo: 'Control de peso',
  veterinario: 'Dr. Gómez',
  costo: 40000,
});

const nodo3 = new Nodo({
  fecha: '20/05',
  motivo: 'Limpieza dental',
  veterinario: 'Dra. Ríos',
  costo: 150000,
});

// 2. Enlazar manualmente en orden cronológico
const cabeza = nodo1;
nodo1.siguiente = nodo2;
nodo2.siguiente = nodo3;

// 3. Recorrer la cadena con while (sin índices ni arreglos)
console.log('Historial de Lola (recorrido manual de nodos):');
let actual = cabeza;
let cantidadRecorrida = 0;
while (actual !== null) {
  cantidadRecorrida += 1;
  console.log(
    `  ${cantidadRecorrida}. [${actual.dato.fecha}] ${actual.dato.motivo} — ${actual.dato.veterinario} (${formatearCOP(actual.dato.costo)})`
  );
  actual = actual.siguiente;
}

// 4. Segundo recorrido para calcular el costo total (sin índices ni arreglos)
let costoTotal = 0;
actual = cabeza;
while (actual !== null) {
  costoTotal += actual.dato.costo;
  actual = actual.siguiente;
}
console.log(`\nCosto total del historial de Lola: ${formatearCOP(costoTotal)}\n`);

verificar('Se recorren exactamente 3 nodos en orden', cantidadRecorrida === 3);
verificar('El costo total de Lola es $275.000', costoTotal === 275000);
verificar('El último nodo apunta a null', nodo3.siguiente === null);

// 5. Experimento del enlace roto (asignar null al siguiente del primer nodo)
console.log('\nExperimento: rompiendo el enlace cabeza.siguiente = null...');
cabeza.siguiente = null;

let nodosTrasRuptura = 0;
let costoTrasRuptura = 0;
actual = cabeza;
while (actual !== null) {
  nodosTrasRuptura += 1;
  costoTrasRuptura += actual.dato.costo;
  actual = actual.siguiente;
}

console.log(
  `  Nodos alcanzables tras romper el enlace: ${nodosTrasRuptura} (costo visible: ${formatearCOP(costoTrasRuptura)})`
);
console.log('  Los nodos 2 y 3 quedaron inalcanzables desde cabeza.\n');

verificar('Al romper cabeza.siguiente solo queda 1 nodo alcanzable', nodosTrasRuptura === 1);
verificar('El costo visible tras la ruptura baja a $85.000', costoTrasRuptura === 85000);

if (fallas > 0) {
  process.exitCode = 1;
}
