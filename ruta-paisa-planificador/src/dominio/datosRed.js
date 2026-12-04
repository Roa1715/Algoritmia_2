'use strict';

const { NodoArbol } = require('../estructuras/NodoArbol');
const { GrafoDirigido } = require('../estructuras/Grafo');

/**
 * Catálogo oficial de las 20 estaciones únicas de la red Ruta Paisa.
 */
const ESTACIONES_POR_CODIGO = Object.freeze({
  10: 'Niquía',
  20: 'Bello',
  25: 'Acevedo',
  27: 'Andalucía',
  29: 'Santo Domingo',
  30: 'Caribe',
  35: 'Universidad',
  40: 'Hospital',
  45: 'Parque Berrío',
  50: 'San Antonio',
  52: 'Cisneros',
  54: 'Suramericana',
  56: 'Estadio',
  58: 'Floresta',
  59: 'San Javier',
  60: 'Exposiciones',
  65: 'Industriales',
  70: 'Poblado',
  80: 'Itagüí',
  90: 'La Estrella',
});

/**
 * Líneas de la jerarquía inicial (MiniReto 1: A, B y K).
 */
const LINEAS_JERARQUIA = Object.freeze({
  A: [10, 20, 30, 35, 40, 45, 50, 60, 65, 70, 80, 90],
  B: [50, 52, 54, 56, 58, 59],
  K: [30, 25, 27, 29],
});

/**
 * Líneas completas de la red operativa (incluye la línea T de tranvía).
 */
const LINEAS_RED = Object.freeze({
  A: [10, 20, 30, 35, 40, 45, 50, 60, 65, 70, 80, 90],
  B: [50, 52, 54, 56, 58, 59],
  K: [30, 25, 27, 29],
  T: [40, 56, 65],
});

/**
 * Orden oficial de inserción en el árbol binario de búsqueda (MiniReto 2).
 */
const ORDEN_INSERCION_BST = Object.freeze([
  50, 30, 70, 20, 40, 60, 80, 10, 25, 35,
  45, 52, 56, 65, 90, 27, 29, 54, 58, 59,
]);

/**
 * Devuelve la lista de objetos { codigo, nombre } en el orden de inserción del BST.
 * @returns {Array<{codigo: number, nombre: string}>}
 */
function obtenerEstacionesOrdenBST() {
  return ORDEN_INSERCION_BST.map((codigo) => ({
    codigo,
    nombre: ESTACIONES_POR_CODIGO[codigo],
  }));
}

/**
 * Devuelve la lista de estaciones ordenadas ascendentemente por código.
 * @returns {Array<{codigo: number, nombre: string}>}
 */
function obtenerEstacionesOrdenadas() {
  return Object.keys(ESTACIONES_POR_CODIGO)
    .map(Number)
    .sort((a, b) => a - b)
    .map((codigo) => ({
      codigo,
      nombre: ESTACIONES_POR_CODIGO[codigo],
    }));
}

/**
 * Construye el árbol general de la jerarquía de Ruta Paisa (MiniReto 1):
 * - Raíz: "Red Ruta Paisa"
 * - 3 líneas: A, B y K
 * - 22 apariciones de estaciones (San Antonio y Caribe repetidas en dos líneas)
 * - 3 servicios: "Bicicletas públicas" y "Ascensor" en San Antonio (Línea A);
 *   "Parqueadero" en Poblado (Línea A).
 * Total: 29 nodos, 23 hojas, altura 4 niveles (3 niveles de sangría).
 * @returns {NodoArbol} Raíz del árbol general.
 */
function construirArbolJerarquia() {
  const raiz = new NodoArbol('Red Ruta Paisa');

  for (const [nombreLinea, codigos] of Object.entries(LINEAS_JERARQUIA)) {
    const nodoLinea = raiz.agregarHijo(new NodoArbol(`Línea ${nombreLinea}`));

    for (const codigo of codigos) {
      const nombre = ESTACIONES_POR_CODIGO[codigo];
      const nodoEstacion = nodoLinea.agregarHijo(
        new NodoArbol(`${nombre} (${codigo})`)
      );

      if (nombreLinea === 'A' && codigo === 50) {
        nodoEstacion.agregarHijo(new NodoArbol('Bicicletas públicas'));
        nodoEstacion.agregarHijo(new NodoArbol('Ascensor'));
      }
      if (nombreLinea === 'A' && codigo === 70) {
        nodoEstacion.agregarHijo(new NodoArbol('Parqueadero'));
      }
    }
  }

  return raiz;
}

/**
 * Tareas del plan de mantenimiento mensual de Ruta Paisa (MiniReto 11).
 */
const TAREAS_MANTENIMIENTO = Object.freeze([
  { id: 'T1', descripcion: 'Cerrar el tramo Caribe–Universidad' },
  { id: 'T2', descripcion: 'Cambiar rieles del tramo' },
  { id: 'T3', descripcion: 'Actualizar el software de señalización' },
  { id: 'T4', descripcion: 'Probar la señalización' },
  { id: 'T5', descripcion: 'Instalar sensores nuevos' },
  { id: 'T6', descripcion: 'Reabrir el tramo' },
]);

/**
 * Dependencias del plan original [requisito, tarea] (contiene ciclo T3 -> T4 -> T5 -> T3).
 */
const DEPENDENCIAS_MANTENIMIENTO_ORIGINAL = Object.freeze([
  ['T1', 'T2'], // T2 requiere T1
  ['T5', 'T3'], // T3 requiere T5
  ['T2', 'T4'], // T4 requiere T2
  ['T3', 'T4'], // T4 requiere T3
  ['T4', 'T5'], // T5 requiere T4 (causa el ciclo)
  ['T4', 'T6'], // T6 requiere T4
]);

/**
 * Dependencias del plan corregido [requisito, tarea]:
 * Los sensores nuevos (T5) se instalan tras cambiar los rieles (T2) y ANTES de
 * actualizar el software (T3) y probar la señalización (T4), eliminando el ciclo.
 */
const DEPENDENCIAS_MANTENIMIENTO_CORREGIDO = Object.freeze([
  ['T1', 'T2'], // T2 requiere T1
  ['T2', 'T5'], // T5 requiere T2 (corrección física y operativa)
  ['T5', 'T3'], // T3 requiere T5
  ['T2', 'T4'], // T4 requiere T2
  ['T3', 'T4'], // T4 requiere T3
  ['T4', 'T6'], // T6 requiere T4
]);

/**
 * Construye un GrafoDirigido de mantenimiento a partir de una lista de dependencias.
 * @param {ReadonlyArray<readonly [string, string]>} dependencias
 * @returns {GrafoDirigido}
 */
function construirGrafoMantenimiento(dependencias) {
  const grafo = new GrafoDirigido();
  for (const { id, descripcion } of TAREAS_MANTENIMIENTO) {
    grafo.agregarTarea(id, descripcion);
  }
  for (const [requisito, tarea] of dependencias) {
    grafo.agregarDependencia(requisito, tarea);
  }
  return grafo;
}

function construirPlanMantenimientoOriginal() {
  return construirGrafoMantenimiento(DEPENDENCIAS_MANTENIMIENTO_ORIGINAL);
}

function construirPlanMantenimientoCorregido() {
  return construirGrafoMantenimiento(DEPENDENCIAS_MANTENIMIENTO_CORREGIDO);
}

module.exports = {
  ESTACIONES_POR_CODIGO,
  LINEAS_JERARQUIA,
  LINEAS_RED,
  ORDEN_INSERCION_BST,
  TAREAS_MANTENIMIENTO,
  DEPENDENCIAS_MANTENIMIENTO_ORIGINAL,
  DEPENDENCIAS_MANTENIMIENTO_CORREGIDO,
  obtenerEstacionesOrdenBST,
  obtenerEstacionesOrdenadas,
  construirArbolJerarquia,
  construirPlanMantenimientoOriginal,
  construirPlanMantenimientoCorregido,
};
