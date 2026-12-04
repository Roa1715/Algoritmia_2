'use strict';

const Cola = require('../src/estructuras/Cola');

let fallas = 0;

function verificar(nombre, condicion, detalle = '') {
  if (condicion) {
    console.log(`[OK]    ${nombre}`);
  } else {
    fallas += 1;
    console.error(`[FALLA] ${nombre}${detalle ? ` -> ${detalle}` : ''}`);
  }
}

console.log('=== PRUEBAS DE COLA FIFO Y BENCHMARK 100.000 TURNOS (MiniReto 3/5) ===\n');

const cola = new Cola();

// 1. Cola vacía
verificar('Cola nueva está vacía', cola.estaVacia() && cola.tamanio() === 0);
verificar('desencolar() en cola vacía devuelve null', cola.desencolar() === null);
verificar('verFrente() en cola vacía devuelve null', cola.verFrente() === null);
verificar(
  'frente y final permanecen en null tras desencolar vacía',
  cola.frente === null && cola.final === null
);

// 2. Cinco turnos con mascota, tutor, horaLlegada y motivo
const turnos = [
  { mascota: 'Lola', tutor: 'Camila', horaLlegada: '08:00', motivo: 'Vacunación anual' },
  { mascota: 'Toby', tutor: 'Andrés', horaLlegada: '08:05', motivo: 'Consulta por cojera' },
  { mascota: 'Mía', tutor: 'Valentina', horaLlegada: '08:12', motivo: 'Control posquirúrgico' },
  { mascota: 'Max', tutor: 'Mateo', horaLlegada: '08:20', motivo: 'Revisión de piel' },
  { mascota: 'Luna', tutor: 'Sofía', horaLlegada: '08:25', motivo: 'Desparasitación' },
];

for (const turno of turnos) {
  cola.encolar(turno);
}

verificar('Tamaño tras encolar 5 turnos es 5', cola.tamanio() === 5);
verificar('verFrente() muestra a Lola sin retirarla', cola.verFrente().mascota === 'Lola' && cola.tamanio() === 5);

const ordenSalida = [];
while (!cola.estaVacia()) {
  const atendido = cola.desencolar();
  ordenSalida.push(atendido.mascota);
}

const esperado = ['Lola', 'Toby', 'Mía', 'Max', 'Luna'];
verificar(
  'Los 5 turnos salen exactamente en orden FIFO',
  ordenSalida.length === esperado.length &&
    ordenSalida.every((m, idx) => m === esperado[idx])
);
verificar(
  'Al vaciar la cola, frente y final vuelven a ser null y tamanio === 0',
  cola.frente === null && cola.final === null && cola.estaVacia() && cola.tamanio() === 0
);
verificar('desencolar() nuevamente tras vaciar devuelve null', cola.desencolar() === null);

// 3. Benchmark comparativo: 100.000 turnos Cola (O(1)) vs Arreglo con push/shift (O(n))
const N = 100000;
console.log(`\n--- Benchmark: encolar y desencolar ${N.toLocaleString('es-CO')} turnos ---`);

const inicioCola = process.hrtime.bigint();
console.time('Cola (nodos O(1))');
const colaBench = new Cola();
for (let i = 0; i < N; i += 1) {
  colaBench.encolar(i);
}
for (let i = 0; i < N; i += 1) {
  colaBench.desencolar();
}
console.timeEnd('Cola (nodos O(1))');
const msCola = Number(process.hrtime.bigint() - inicioCola) / 1e6;

const inicioArr = process.hrtime.bigint();
console.time('Arreglo (push + shift O(n))');
const arrBench = [];
for (let i = 0; i < N; i += 1) {
  arrBench.push(i);
}
for (let i = 0; i < N; i += 1) {
  arrBench.shift();
}
console.timeEnd('Arreglo (push + shift O(n))');
const msArr = Number(process.hrtime.bigint() - inicioArr) / 1e6;

verificar('Cola de benchmark termina vacía', colaBench.estaVacia());
verificar('Arreglo de benchmark termina vacío', arrBench.length === 0);

console.log(
  `\nResumen benchmark -> Cola: ${msCola.toFixed(2)} ms | Arreglo shift(): ${msArr.toFixed(2)} ms | Factor: ${(msArr / Math.max(msCola, 0.01)).toFixed(1)}x más rápida\n`
);

if (fallas > 0) {
  process.exitCode = 1;
}
