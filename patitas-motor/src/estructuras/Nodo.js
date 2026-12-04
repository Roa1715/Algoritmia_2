'use strict';

/**
 * Representa un eslabón (nodo) de una estructura enlazada (ListaEnlazada, Cola o Pila).
 * Cada nodo encapsula un dato (por ejemplo, una atención clínica o un turno)
 * y una referencia al siguiente nodo de la cadena.
 */
class Nodo {
  /**
   * @param {*} dato - Información almacenada en el nodo.
   */
  constructor(dato) {
    this.dato = dato;
    this.siguiente = null;
  }
}

module.exports = Nodo;
