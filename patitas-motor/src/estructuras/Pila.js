'use strict';

const Nodo = require('./Nodo');

/**
 * Pila LIFO (Last-In, First-Out) implementada con nodos enlazados.
 * Decisión de diseño: reutilizar `Nodo` mantiene coherencia arquitectónica con
 * `ListaEnlazada` y `Cola`, y garantiza complejidad O(1) en el peor caso (sin
 * realojamientos amortizados de arreglos dinámicos).
 */
class Pila {
  constructor() {
    this.tope = null;
    this._tamanio = 0;
  }

  /**
   * Inserta un elemento en el tope de la pila en O(1).
   * @param {*} dato
   */
  apilar(dato) {
    const nuevo = new Nodo(dato);
    nuevo.siguiente = this.tope;
    this.tope = nuevo;
    this._tamanio += 1;
  }

  /**
   * Retira y devuelve el elemento del tope en O(1).
   * Si la pila está vacía, devuelve `null` sin lanzar errores.
   * @returns {*}
   */
  desapilar() {
    if (this.estaVacia()) {
      return null;
    }

    const nodoTope = this.tope;
    this.tope = nodoTope.siguiente;
    nodoTope.siguiente = null;
    this._tamanio -= 1;
    return nodoTope.dato;
  }

  /**
   * Devuelve el elemento del tope sin retirarlo, o `null` si está vacía. O(1).
   * @returns {*}
   */
  verTope() {
    return this.tope !== null ? this.tope.dato : null;
  }

  /**
   * Indica si la pila está vacía. O(1).
   * @returns {boolean}
   */
  estaVacia() {
    return this._tamanio === 0;
  }

  /**
   * Devuelve la cantidad de elementos apilados. O(1).
   * @returns {number}
   */
  tamanio() {
    return this._tamanio;
  }

  /**
   * Vacía por completo la pila en O(1).
   */
  vaciar() {
    this.tope = null;
    this._tamanio = 0;
  }

  /**
   * Devuelve una vista en arreglo (del fondo al tope) sin modificar la pila.
   * Útil para trazas en consola y pruebas unitarias. O(n).
   * @returns {Array<*>}
   */
  aArreglo() {
    const desdeTope = [];
    let actual = this.tope;
    while (actual !== null) {
      desdeTope.push(actual.dato);
      actual = actual.siguiente;
    }
    return desdeTope.reverse();
  }
}

module.exports = Pila;
