'use strict';

/**
 * Nodo para representar un árbol general (jerarquía de la red Ruta Paisa).
 * Cada nodo almacena un valor y un arreglo de hijos sin límite de ramificación.
 */
class NodoArbol {
  /**
   * @param {string} valor Etiqueta o dato del nodo.
   */
  constructor(valor) {
    this.valor = valor;
    this.hijos = [];
  }

  /**
   * Agrega un nodo hijo al arreglo de hijos.
   * @param {NodoArbol} nodo Nodo hijo a insertar.
   * @returns {NodoArbol} El mismo nodo agregado para facilitar encadenamiento.
   */
  agregarHijo(nodo) {
    if (!(nodo instanceof NodoArbol)) {
      throw new TypeError('El hijo debe ser una instancia de NodoArbol.');
    }
    this.hijos.push(nodo);
    return nodo;
  }
}

/**
 * Recorre el árbol de forma recursiva e imprime cada nodo con sangría según su nivel.
 * @param {NodoArbol|null} nodo Nodo raíz o subárbol actual.
 * @param {number} [nivel=0] Profundidad actual (0 para la raíz).
 * @param {string[]} [salida=[]] Acumulador opcional con las líneas impresas.
 * @returns {string[]} Líneas generadas.
 */
function imprimirArbol(nodo, nivel = 0, salida = []) {
  if (!nodo) {
    return salida;
  }
  const prefijo = nivel === 0 ? '' : `${'  '.repeat(nivel)}└─ `;
  const linea = `${prefijo}${nodo.valor}`;
  console.log(linea);
  salida.push(linea);

  for (const hijo of nodo.hijos) {
    imprimirArbol(hijo, nivel + 1, salida);
  }
  return salida;
}

/**
 * Genera la representación textual indentada del árbol sin imprimir en consola.
 * @param {NodoArbol|null} nodo Nodo actual.
 * @param {number} [nivel=0] Nivel actual.
 * @returns {string[]} Arreglo de líneas con sangría.
 */
function formatearArbol(nodo, nivel = 0) {
  if (!nodo) {
    return [];
  }
  const prefijo = nivel === 0 ? '' : `${'  '.repeat(nivel)}└─ `;
  const lineas = [`${prefijo}${nodo.valor}`];
  for (const hijo of nodo.hijos) {
    lineas.push(...formatearArbol(hijo, nivel + 1));
  }
  return lineas;
}

/**
 * Cuenta de forma recursiva el total de nodos del árbol.
 * Complejidad: O(n), donde n es el número de nodos.
 * @param {NodoArbol|null} nodo Nodo raíz del subárbol.
 * @returns {number} Cantidad total de nodos.
 */
function contarNodos(nodo) {
  if (!nodo) {
    return 0;
  }
  let total = 1;
  for (const hijo of nodo.hijos) {
    total += contarNodos(hijo);
  }
  return total;
}

/**
 * Cuenta de forma recursiva los nodos hoja (nodos sin hijos).
 * Complejidad: O(n).
 * @param {NodoArbol|null} nodo Nodo raíz del subárbol.
 * @returns {number} Cantidad de hojas.
 */
function contarHojas(nodo) {
  if (!nodo) {
    return 0;
  }
  if (nodo.hijos.length === 0) {
    return 1;
  }
  let total = 0;
  for (const hijo of nodo.hijos) {
    total += contarHojas(hijo);
  }
  return total;
}

/**
 * Calcula recursivamente la altura del árbol en cantidad de niveles
 * (árbol vacío = 0, nodo hoja = 1).
 * Complejidad: O(n).
 * @param {NodoArbol|null} nodo Nodo raíz del subárbol.
 * @returns {number} Altura en niveles.
 */
function altura(nodo) {
  if (!nodo) {
    return 0;
  }
  if (nodo.hijos.length === 0) {
    return 1;
  }
  let maxHijo = 0;
  for (const hijo of nodo.hijos) {
    const h = altura(hijo);
    if (h > maxHijo) {
      maxHijo = h;
    }
  }
  return 1 + maxHijo;
}

module.exports = {
  NodoArbol,
  imprimirArbol,
  formatearArbol,
  contarNodos,
  contarHojas,
  altura,
};
