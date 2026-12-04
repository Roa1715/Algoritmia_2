'use strict';

/**
 * Nodo interno para la implementación enlazada de la cola FIFO.
 */
class NodoCola {
  /**
   * @param {*} valor Elemento almacenado.
   */
  constructor(valor) {
    this.valor = valor;
    this.siguiente = null;
  }
}

/**
 * Cola FIFO (First-In, First-Out) basada en lista enlazada con punteros
 * a cabeza y cola para garantizar operaciones O(1) reales sin `Array.shift()`.
 */
class Cola {
  constructor() {
    this._inicio = null;
    this._fin = null;
    this._tamanio = 0;
  }

  /**
   * Inserta un elemento al final de la cola.
   * Complejidad: O(1).
   * @param {*} valor Elemento a encolar.
   */
  encolar(valor) {
    const nuevo = new NodoCola(valor);
    if (this._fin === null) {
      this._inicio = nuevo;
      this._fin = nuevo;
    } else {
      this._fin.siguiente = nuevo;
      this._fin = nuevo;
    }
    this._tamanio += 1;
  }

  /**
   * Extrae y devuelve el elemento del frente de la cola.
   * Complejidad: O(1).
   * @returns {*} Elemento extraído o `undefined` si la cola está vacía.
   */
  desencolar() {
    if (this._inicio === null) {
      return undefined;
    }
    const valor = this._inicio.valor;
    this._inicio = this._inicio.siguiente;
    if (this._inicio === null) {
      this._fin = null;
    }
    this._tamanio -= 1;
    return valor;
  }

  /**
   * Consulta el elemento del frente sin extraerlo.
   * Complejidad: O(1).
   * @returns {*} Elemento del frente o `undefined` si está vacía.
   */
  frente() {
    return this._inicio ? this._inicio.valor : undefined;
  }

  /**
   * Indica si la cola no tiene elementos.
   * Complejidad: O(1).
   * @returns {boolean}
   */
  estaVacia() {
    return this._tamanio === 0;
  }

  /**
   * Devuelve la cantidad actual de elementos en la cola.
   * Complejidad: O(1).
   * @returns {number}
   */
  tamanio() {
    return this._tamanio;
  }
}

module.exports = {
  Cola,
};
