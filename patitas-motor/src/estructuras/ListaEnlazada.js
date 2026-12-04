'use strict';

const Nodo = require('./Nodo');

/**
 * Lista simplemente enlazada con referencias a cabeza, cola y tamaño.
 * En el motor Patitas representa el historial clínico cronológico de una mascota.
 */
class ListaEnlazada {
  constructor() {
    this.cabeza = null;
    this.cola = null;
    this.tamanio = 0;
  }

  /**
   * Agrega un dato al final de la lista en tiempo constante O(1).
   * No recorre la lista gracias a la referencia `this.cola`.
   * @param {*} dato
   */
  agregarAlFinal(dato) {
    const nuevo = new Nodo(dato);
    if (this.estaVacia()) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      this.cola.siguiente = nuevo;
      this.cola = nuevo;
    }
    this.tamanio += 1;
  }

  /**
   * Agrega un dato al inicio de la lista en tiempo constante O(1).
   * Útil para digitalizar atenciones antiguas al principio del historial.
   * @param {*} dato
   */
  agregarAlInicio(dato) {
    const nuevo = new Nodo(dato);
    if (this.estaVacia()) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      nuevo.siguiente = this.cabeza;
      this.cabeza = nuevo;
    }
    this.tamanio += 1;
  }

  /**
   * Recorre la lista de cabeza a cola ejecutando `callback(dato, indice)`.
   * Complejidad: O(n) tiempo, O(1) espacio.
   * @param {function(*, number): void} callback
   */
  recorrer(callback) {
    let actual = this.cabeza;
    let indice = 0;
    while (actual !== null) {
      callback(actual.dato, indice);
      actual = actual.siguiente;
      indice += 1;
    }
  }

  /**
   * Devuelve todos los datos de la lista en un arreglo (orden cabeza -> cola).
   * Complejidad: O(n) tiempo, O(n) espacio.
   * @returns {Array<*>}
   */
  aArreglo() {
    const resultado = [];
    this.recorrer((dato) => {
      resultado.push(dato);
    });
    return resultado;
  }

  /**
   * Indica si la lista no contiene elementos. O(1).
   * @returns {boolean}
   */
  estaVacia() {
    return this.tamanio === 0;
  }

  /**
   * Devuelve la cantidad actual de nodos en O(1).
   * @returns {number}
   */
  obtenerTamanio() {
    return this.tamanio;
  }

  /**
   * Busca y devuelve el primer dato que cumpla `condicion(dato)`, o `null` si no existe.
   * Complejidad: O(n) tiempo, O(1) espacio.
   * @param {function(*): boolean} condicion
   * @returns {*}
   */
  buscar(condicion) {
    let actual = this.cabeza;
    while (actual !== null) {
      if (condicion(actual.dato)) {
        return actual.dato;
      }
      actual = actual.siguiente;
    }
    return null;
  }

  /**
   * Inserta un nuevo nodo inmediatamente después del primer nodo que cumpla `condicion`.
   * Si dicho nodo es la cola, actualiza `this.cola`.
   * Complejidad: O(n) tiempo, O(1) espacio.
   * @param {function(*): boolean} condicion
   * @param {*} dato
   * @returns {boolean} true si se insertó, false si no se encontró el nodo de referencia.
   */
  insertarDespuesDe(condicion, dato) {
    let actual = this.cabeza;
    while (actual !== null) {
      if (condicion(actual.dato)) {
        const nuevo = new Nodo(dato);
        nuevo.siguiente = actual.siguiente;
        actual.siguiente = nuevo;
        if (actual === this.cola) {
          this.cola = nuevo;
        }
        this.tamanio += 1;
        return true;
      }
      actual = actual.siguiente;
    }
    return false;
  }

  /**
   * Elimina el primer nodo que cumpla `condicion` y devuelve su dato, o `null` si no existe.
   * Maneja todos los casos borde: lista vacía, único nodo, cabeza, nodo intermedio, cola e inexistente.
   * Complejidad: O(n) tiempo (O(1) solo si se elimina la cabeza), O(1) espacio.
   * @param {function(*): boolean} condicion
   * @returns {*}
   */
  eliminar(condicion) {
    if (this.estaVacia()) {
      return null;
    }

    let anterior = null;
    let actual = this.cabeza;

    while (actual !== null) {
      if (condicion(actual.dato)) {
        const datoEliminado = actual.dato;

        if (anterior === null) {
          // Caso 1: eliminar la cabeza (incluye lista de un único nodo)
          this.cabeza = actual.siguiente;
          if (this.cabeza === null) {
            this.cola = null;
          }
        } else {
          // Caso 2 y 3: eliminar nodo intermedio o la cola
          anterior.siguiente = actual.siguiente;
          if (actual === this.cola) {
            this.cola = anterior;
          }
        }

        actual.siguiente = null;
        this.tamanio -= 1;
        return datoEliminado;
      }

      anterior = actual;
      actual = actual.siguiente;
    }

    return null;
  }

  // =========================================================================
  // Operaciones recursivas (MiniReto 11)
  // Cada método delega en un auxiliar sobre nodos con caso base `nodo === null`.
  // Complejidad temporal: O(n). Complejidad espacial (pila de llamadas): O(n).
  // =========================================================================

  /**
   * Cuenta recursivamente la cantidad de nodos de la lista.
   * @returns {number}
   */
  tamanioRecursivo() {
    return this._tamanioDesde(this.cabeza);
  }

  _tamanioDesde(nodo) {
    if (nodo === null) {
      return 0;
    }
    return 1 + this._tamanioDesde(nodo.siguiente);
  }

  /**
   * Suma recursivamente la propiedad `costo` de cada atención almacenada.
   * @returns {number}
   */
  costoTotalRecursivo() {
    return this._costoTotalDesde(this.cabeza);
  }

  _costoTotalDesde(nodo) {
    if (nodo === null) {
      return 0;
    }
    const costoActual =
      nodo.dato && typeof nodo.dato.costo === 'number' ? nodo.dato.costo : 0;
    return costoActual + this._costoTotalDesde(nodo.siguiente);
  }

  /**
   * Busca recursivamente el primer dato que cumpla `condicion(dato)` o devuelve `null`.
   * @param {function(*): boolean} condicion
   * @returns {*}
   */
  buscarRecursivo(condicion) {
    return this._buscarDesde(this.cabeza, condicion);
  }

  _buscarDesde(nodo, condicion) {
    if (nodo === null) {
      return null;
    }
    if (condicion(nodo.dato)) {
      return nodo.dato;
    }
    return this._buscarDesde(nodo.siguiente, condicion);
  }

  /**
   * Recorre e imprime los datos desde el más reciente (cola) al más antiguo (cabeza)
   * SIN usar arreglos ni pilas explícitas: aprovecha el desenrollado de la pila de llamadas.
   * @param {function(*): void} [impresora=console.log]
   */
  imprimirAlReves(impresora = (dato) => console.log(dato)) {
    this._imprimirAlRevesDesde(this.cabeza, impresora);
  }

  _imprimirAlRevesDesde(nodo, impresora) {
    if (nodo === null) {
      return;
    }
    this._imprimirAlRevesDesde(nodo.siguiente, impresora);
    impresora(nodo.dato);
  }
}

module.exports = ListaEnlazada;
