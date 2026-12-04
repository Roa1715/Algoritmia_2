'use strict';

const Nodo = require('./Nodo');

/**
 * Cola FIFO (First-In, First-Out) implementada reutilizando la clase Nodo.
 * Todas sus operaciones son estrictamente O(1) sin ciclos ni desplazamientos de arreglo.
 */
class Cola {
  constructor() {
    this.frente = null;
    this.final = null;
    this._tamanio = 0;
  }

  /**
   * Agrega un elemento al final de la cola en O(1).
   * @param {*} dato
   */
  encolar(dato) {
    const nuevo = new Nodo(dato);
    if (this.estaVacia()) {
      this.frente = nuevo;
      this.final = nuevo;
    } else {
      this.final.siguiente = nuevo;
      this.final = nuevo;
    }
    this._tamanio += 1;
  }

  /**
   * Retira y devuelve el elemento del frente de la cola en O(1).
   * Si la cola está vacía, devuelve `null`.
   * Si al desencolar queda vacía, deja tanto `frente` como `final` en `null`.
   * @returns {*}
   */
  desencolar() {
    if (this.estaVacia()) {
      return null;
    }

    const nodoSalida = this.frente;
    this.frente = this.frente.siguiente;

    if (this.frente === null) {
      this.final = null;
    }

    nodoSalida.siguiente = null;
    this._tamanio -= 1;
    return nodoSalida.dato;
  }

  /**
   * Consulta el elemento del frente sin retirarlo. O(1).
   * @returns {*}
   */
  verFrente() {
    return this.frente !== null ? this.frente.dato : null;
  }

  /**
   * Indica si la cola está vacía. O(1).
   * @returns {boolean}
   */
  estaVacia() {
    return this._tamanio === 0;
  }

  /**
   * Devuelve la cantidad de elementos en espera. O(1).
   * @returns {number}
   */
  tamanio() {
    return this._tamanio;
  }
}

module.exports = Cola;
