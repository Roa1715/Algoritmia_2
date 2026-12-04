'use strict';

const ListaEnlazada = require('../src/estructuras/ListaEnlazada');
const { cargarDatosIniciales } = require('../src/dominio/RegistroClinico');

let fallas = 0;

function verificar(nombre, condicion, detalle = '') {
  if (condicion) {
    console.log(`[OK]    ${nombre}`);
  } else {
    fallas += 1;
    console.error(`[FALLA] ${nombre}${detalle ? ` -> ${detalle}` : ''}`);
  }
}

function arreglosIguales(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

console.log('=== PRUEBAS DE LISTA ENLAZADA (MiniRetos 2, 3 y 11) ===\n');

// ---------------------------------------------------------------------------
// A. Los 6 casos de inserción (MiniReto 2)
// ---------------------------------------------------------------------------
console.log('--- A. Seis casos de inserción en O(1) ---');

// Caso 1: agregarAlFinal en lista vacía
const lFin = new ListaEnlazada();
lFin.agregarAlFinal('A');
verificar(
  'Caso 1: agregarAlFinal en lista vacía (cabeza === cola, tamanio 1)',
  lFin.cabeza !== null &&
    lFin.cabeza === lFin.cola &&
    lFin.cabeza.dato === 'A' &&
    lFin.cola.siguiente === null &&
    lFin.obtenerTamanio() === 1 &&
    arreglosIguales(lFin.aArreglo(), ['A'])
);

// Caso 2: agregarAlFinal en lista con un nodo
lFin.agregarAlFinal('B');
verificar(
  'Caso 2: agregarAlFinal en lista de 1 nodo',
  lFin.cabeza.dato === 'A' &&
    lFin.cola.dato === 'B' &&
    lFin.cabeza.siguiente === lFin.cola &&
    lFin.cola.siguiente === null &&
    lFin.obtenerTamanio() === 2 &&
    arreglosIguales(lFin.aArreglo(), ['A', 'B'])
);

// Caso 3: agregarAlFinal en lista con varios nodos
lFin.agregarAlFinal('C');
verificar(
  'Caso 3: agregarAlFinal en lista de varios nodos',
  lFin.cabeza.dato === 'A' &&
    lFin.cola.dato === 'C' &&
    lFin.cola.siguiente === null &&
    lFin.obtenerTamanio() === 3 &&
    arreglosIguales(lFin.aArreglo(), ['A', 'B', 'C'])
);

// Caso 4: agregarAlInicio en lista vacía
const lIni = new ListaEnlazada();
lIni.agregarAlInicio('C');
verificar(
  'Caso 4: agregarAlInicio en lista vacía (cabeza === cola, tamanio 1)',
  lIni.cabeza !== null &&
    lIni.cabeza === lIni.cola &&
    lIni.cabeza.dato === 'C' &&
    lIni.cola.siguiente === null &&
    lIni.obtenerTamanio() === 1 &&
    arreglosIguales(lIni.aArreglo(), ['C'])
);

// Caso 5: agregarAlInicio en lista con un nodo
lIni.agregarAlInicio('B');
verificar(
  'Caso 5: agregarAlInicio en lista de 1 nodo',
  lIni.cabeza.dato === 'B' &&
    lIni.cola.dato === 'C' &&
    lIni.cabeza.siguiente === lIni.cola &&
    lIni.cola.siguiente === null &&
    lIni.obtenerTamanio() === 2 &&
    arreglosIguales(lIni.aArreglo(), ['B', 'C'])
);

// Caso 6: agregarAlInicio en lista con varios nodos
lIni.agregarAlInicio('A');
verificar(
  'Caso 6: agregarAlInicio en lista de varios nodos',
  lIni.cabeza.dato === 'A' &&
    lIni.cola.dato === 'C' &&
    lIni.cola.siguiente === null &&
    lIni.obtenerTamanio() === 3 &&
    arreglosIguales(lIni.aArreglo(), ['A', 'B', 'C'])
);

// ---------------------------------------------------------------------------
// B. Casos borde de búsqueda, inserción intermedia y eliminación (MiniReto 3/5)
// ---------------------------------------------------------------------------
console.log('\n--- B. Casos borde de búsqueda, inserción y eliminación ---');

// 1. Eliminar en lista vacía
const lVacia = new ListaEnlazada();
const resVacia = lVacia.eliminar(() => true);
verificar(
  'Borde 1: eliminar en lista vacía devuelve null y mantiene estado válido',
  resVacia === null &&
    lVacia.cabeza === null &&
    lVacia.cola === null &&
    lVacia.obtenerTamanio() === 0
);

// 2. Eliminar único nodo
const lUnico = new ListaEnlazada();
lUnico.agregarAlFinal('Unico');
const resUnico = lUnico.eliminar((x) => x === 'Unico');
verificar(
  'Borde 2: eliminar el único nodo deja cabeza y cola en null y tamanio 0',
  resUnico === 'Unico' &&
    lUnico.cabeza === null &&
    lUnico.cola === null &&
    lUnico.estaVacia() &&
    lUnico.obtenerTamanio() === 0
);

// 3. Eliminar cabeza
const lCab = new ListaEnlazada();
lCab.agregarAlFinal('A');
lCab.agregarAlFinal('B');
lCab.agregarAlFinal('C');
const resCab = lCab.eliminar((x) => x === 'A');
verificar(
  'Borde 3: eliminar la cabeza actualiza cabeza y mantiene cola',
  resCab === 'A' &&
    lCab.cabeza.dato === 'B' &&
    lCab.cola.dato === 'C' &&
    lCab.obtenerTamanio() === 2 &&
    arreglosIguales(lCab.aArreglo(), ['B', 'C'])
);

// 4. Eliminar cola
const lCola = new ListaEnlazada();
lCola.agregarAlFinal('A');
lCola.agregarAlFinal('B');
lCola.agregarAlFinal('C');
const resCola = lCola.eliminar((x) => x === 'C');
verificar(
  'Borde 4: eliminar la cola actualiza cola y deja nueva cola.siguiente === null',
  resCola === 'C' &&
    lCola.cabeza.dato === 'A' &&
    lCola.cola.dato === 'B' &&
    lCola.cola.siguiente === null &&
    lCola.obtenerTamanio() === 2 &&
    arreglosIguales(lCola.aArreglo(), ['A', 'B'])
);

// 5. Eliminar nodo intermedio
const lMedio = new ListaEnlazada();
lMedio.agregarAlFinal('A');
lMedio.agregarAlFinal('B');
lMedio.agregarAlFinal('C');
const resMedio = lMedio.eliminar((x) => x === 'B');
verificar(
  'Caso intermedio: eliminar nodo medio conserva cabeza y cola enlazadas',
  resMedio === 'B' &&
    lMedio.cabeza.dato === 'A' &&
    lMedio.cola.dato === 'C' &&
    lMedio.cabeza.siguiente === lMedio.cola &&
    lMedio.obtenerTamanio() === 2 &&
    arreglosIguales(lMedio.aArreglo(), ['A', 'C'])
);

// 6. Eliminar elemento inexistente
const resInex = lMedio.eliminar((x) => x === 'Z');
verificar(
  'Borde 5: eliminar elemento inexistente devuelve null y no modifica la lista',
  resInex === null &&
    lMedio.obtenerTamanio() === 2 &&
    arreglosIguales(lMedio.aArreglo(), ['A', 'C'])
);

// 7. Insertar después de la cola
const lIns = new ListaEnlazada();
lIns.agregarAlFinal('A');
lIns.agregarAlFinal('B');
const okInsCola = lIns.insertarDespuesDe((x) => x === 'B', 'C');
verificar(
  'Borde 6: insertarDespuesDe la cola actualiza cola y deja cola.siguiente === null',
  okInsCola === true &&
    lIns.cola.dato === 'C' &&
    lIns.cola.siguiente === null &&
    lIns.obtenerTamanio() === 3 &&
    arreglosIguales(lIns.aArreglo(), ['A', 'B', 'C'])
);

const okInsMedio = lIns.insertarDespuesDe((x) => x === 'A', 'A2');
verificar(
  'Inserción intermedia: insertarDespuesDe en medio mantiene cola intacta',
  okInsMedio === true &&
    lIns.cola.dato === 'C' &&
    lIns.obtenerTamanio() === 4 &&
    arreglosIguales(lIns.aArreglo(), ['A', 'A2', 'B', 'C'])
);

// ---------------------------------------------------------------------------
// C. Métodos recursivos y equivalencia con iterativos (MiniReto 11)
// ---------------------------------------------------------------------------
console.log('\n--- C. Métodos recursivos vs iterativos y desbordamiento de pila ---');

const registro = cargarDatosIniciales();
for (const mascota of ['Lola', 'Toby', 'Mía']) {
  const h = registro.obtenerHistorial(mascota);
  verificar(
    `tamanioRecursivo(${mascota}) === obtenerTamanio()`,
    h.tamanioRecursivo() === h.obtenerTamanio()
  );
  verificar(
    `costoTotalRecursivo(${mascota}) === costoTotal()`,
    h.costoTotalRecursivo() === registro.costoTotal(mascota)
  );
  const vacIter = h.buscar((a) => a.motivo.toLowerCase().includes('vacun'));
  const vacRec = h.buscarRecursivo((a) => a.motivo.toLowerCase().includes('vacun'));
  verificar(`buscarRecursivo(${mascota}) === buscar()`, vacIter === vacRec);
}

// imprimirAlReves sobre Lola
const hLola = registro.obtenerHistorial('Lola');
const ordenInverso = [];
hLola.imprimirAlReves((a) => ordenInverso.push(a.fecha));
verificar(
  'imprimirAlReves(Lola) entrega fechas en orden más reciente -> más antigua',
  arreglosIguales(ordenInverso, ['20/05', '15/03', '02/02'])
);

// Demostración segura del desbordamiento de pila con 100.000 nodos
const listaGrande = new ListaEnlazada();
for (let i = 0; i < 100000; i += 1) {
  listaGrande.agregarAlFinal({ fecha: '01/01', motivo: `Visita ${i}`, veterinario: 'Bot', costo: 1000 });
}

let ocurrioDesbordamiento = false;
let mensajeError = '';
try {
  listaGrande.tamanioRecursivo();
} catch (err) {
  ocurrioDesbordamiento = err instanceof RangeError;
  mensajeError = `${err.name}: ${err.message}`;
}

verificar(
  `Lista de 100.000 nodos: obtenerTamanio() iterativo/O(1) funciona (${listaGrande.obtenerTamanio()})`,
  listaGrande.obtenerTamanio() === 100000
);
verificar(
  `Lista de 100.000 nodos: tamanioRecursivo() dispara RangeError controlado (${mensajeError})`,
  ocurrioDesbordamiento
);

console.log('');
if (fallas > 0) {
  process.exitCode = 1;
}
