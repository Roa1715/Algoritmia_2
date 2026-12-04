'use strict';

const { ArbolBusqueda } = require('../estructuras/ArbolBusqueda');
const {
  obtenerEstacionesOrdenBST,
  obtenerEstacionesOrdenadas,
  construirArbolJerarquia,
} = require('./datosRed');
const {
  imprimirArbol,
  contarNodos,
  contarHojas,
  altura: alturaGeneral,
} = require('../estructuras/NodoArbol');

/**
 * Construye el índice oficial de Ruta Paisa insertando las 20 estaciones
 * en el orden balanceado especificado (raíz: 50 San Antonio).
 * @returns {ArbolBusqueda}
 */
function construirIndice() {
  const indice = new ArbolBusqueda();
  for (const { codigo, nombre } of obtenerEstacionesOrdenBST()) {
    indice.insertar(codigo, nombre);
  }
  return indice;
}

/**
 * Construye el índice degenerado insertando las 20 estaciones en orden ascendente
 * de código (10 -> 90), generando una lista enlazada derecha de altura 20.
 * @returns {ArbolBusqueda}
 */
function construirIndiceDegenerado() {
  const indice = new ArbolBusqueda();
  for (const { codigo, nombre } of obtenerEstacionesOrdenadas()) {
    indice.insertar(codigo, nombre);
  }
  return indice;
}

/**
 * Ejecuta el reporte completo del índice (MiniRetos 1 a 4 / v0.1).
 */
function ejecutarDemoIndice() {
  console.log('=== JERARQUÍA GENERAL DE LA RED (MiniReto 1) ===');
  const jerarquia = construirArbolJerarquia();
  imprimirArbol(jerarquia);
  console.log(
    `Total nodos: ${contarNodos(jerarquia)} | Hojas: ${contarHojas(jerarquia)} | Altura: ${alturaGeneral(jerarquia)} niveles\n`
  );

  console.log('=== ÍNDICE DE ESTACIONES — BST BALANCEADO (MiniRetos 2, 3 y 4) ===');
  const indice = construirIndice();
  const minTeorico = Math.floor(Math.log2(20)) + 1;
  console.log(
    `Altura real: ${indice.altura()} niveles (mínimo teórico para 20 nodos: ${minTeorico}) | Hojas: ${indice.contarHojas()}`
  );

  const codigosPrueba = [50, 59, 10, 45, 33];
  console.log('\nBúsquedas de muestra:');
  for (const cod of codigosPrueba) {
    const res = indice.buscar(cod);
    if (res.estacion !== null) {
      console.log(`  buscar(${cod}) -> ${res.estacion} (${res.comparaciones} comparaciones)`);
    } else {
      console.log(`  buscar(${cod}) -> No encontrada (${res.comparaciones} comparaciones)`);
    }
  }

  const min = indice.minimo();
  const max = indice.maximo();
  console.log(`\nMínimo: ${min.codigo} - ${min.estacion}`);
  console.log(`Máximo: ${max.codigo} - ${max.estacion}`);

  console.log('\nZona Norte — Rango [10, 30]:');
  for (const est of indice.rango(10, 30)) {
    console.log(`  ${est.codigo} - ${est.estacion}`);
  }

  console.log('\nListado completo (inorden):');
  const lista = [];
  indice.inorden((n) => lista.push(`${n.codigo} (${n.estacion})`));
  console.log(`  ${lista.join(' · ')}`);

  // Verificación de exportación con preorden
  const exportado = [];
  indice.preorden((n) => exportado.push({ codigo: n.codigo, estacion: n.estacion }));
  const clon = new ArbolBusqueda();
  for (const item of exportado) {
    clon.insertar(item.codigo, item.estacion);
  }
  const igualPreorden =
    JSON.stringify(indice.preorden()) === JSON.stringify(clon.preorden());
  let totalPostorden = 0;
  indice.postorden(() => {
    totalPostorden += 1;
  });
  console.log(
    `\nReconstrucción desde preorden idéntica: ${igualPreorden ? 'SÍ' : 'NO'} | Conteo en postorden: ${totalPostorden}`
  );

  console.log('\n=== COMPARATIVA CON ÁRBOL DEGENERADO (orden ascendente 10..90) ===');
  const degenerado = construirIndiceDegenerado();
  const b59 = degenerado.buscar(59);
  const b90 = degenerado.buscar(90);
  console.log(`Altura árbol degenerado: ${degenerado.altura()} niveles`);
  console.log(
    `  buscar(59 San Javier): ${b59.comparaciones} comparaciones (vs ${indice.buscar(59).comparaciones} en el índice balanceado)`
  );
  console.log(
    `  buscar(90 La Estrella): ${b90.comparaciones} comparaciones (vs ${indice.buscar(90).comparaciones} en el índice balanceado)`
  );
}

if (require.main === module) {
  ejecutarDemoIndice();
}

module.exports = {
  construirIndice,
  construirIndiceDegenerado,
  ejecutarDemoIndice,
};
