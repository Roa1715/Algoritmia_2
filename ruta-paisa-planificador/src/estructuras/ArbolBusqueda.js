'use strict';

/**
 * Nodo de un árbol binario de búsqueda (BST) indexado por código de estación.
 */
class NodoBinario {
  /**
   * @param {number} codigo Código numérico único de la estación.
   * @param {string} estacion Nombre o datos de la estación.
   */
  constructor(codigo, estacion) {
    this.codigo = codigo;
    this.estacion = estacion;
    this.izquierdo = null;
    this.derecho = null;
  }
}

/**
 * Árbol binario de búsqueda para indexar y consultar las estaciones de Ruta Paisa.
 *
 * Política ante códigos duplicados:
 * Si se inserta un código que ya existe en el árbol, se actualiza el valor de
 * `estacion` en el nodo existente sin crear duplicados ni alterar la topología.
 * El método `insertar` retorna `true` cuando crea un nodo nuevo y `false` cuando
 * actualiza uno existente.
 */
class ArbolBusqueda {
  constructor() {
    this.raiz = null;
  }

  /**
   * Inserta una estación en el árbol manteniendo la propiedad BST:
   * subárbol izquierdo < nodo.codigo < subárbol derecho.
   * Complejidad: O(h), donde h es la altura del árbol (O(log n) balanceado, O(n) degenerado).
   *
   * @param {number} codigo Código numérico de la estación.
   * @param {string} estacion Nombre de la estación.
   * @returns {boolean} true si se insertó un nodo nuevo, false si se actualizó uno existente.
   */
  insertar(codigo, estacion) {
    if (typeof codigo !== 'number' || Number.isNaN(codigo)) {
      throw new TypeError('El código de estación debe ser un número válido.');
    }

    const nuevo = new NodoBinario(codigo, estacion);
    if (this.raiz === null) {
      this.raiz = nuevo;
      return true;
    }

    let actual = this.raiz;
    while (actual !== null) {
      if (codigo === actual.codigo) {
        // Política de duplicados: actualizar el dato sin duplicar la clave.
        actual.estacion = estacion;
        return false;
      }
      if (codigo < actual.codigo) {
        if (actual.izquierdo === null) {
          actual.izquierdo = nuevo;
          return true;
        }
        actual = actual.izquierdo;
      } else {
        if (actual.derecho === null) {
          actual.derecho = nuevo;
          return true;
        }
        actual = actual.derecho;
      }
    }
    return false;
  }

  /**
   * Busca una estación por su código y cuenta las comparaciones de clave realizadas.
   * Complejidad: O(h).
   *
   * @param {number} codigo Código a buscar.
   * @returns {{ estacion: string|null, comparaciones: number }} Resultado de la búsqueda.
   */
  buscar(codigo) {
    let actual = this.raiz;
    let comparaciones = 0;

    while (actual !== null) {
      comparaciones += 1;
      if (codigo === actual.codigo) {
        return { estacion: actual.estacion, comparaciones };
      }
      if (codigo < actual.codigo) {
        actual = actual.izquierdo;
      } else {
        actual = actual.derecho;
      }
    }

    return { estacion: null, comparaciones };
  }

  /**
   * Recorrido inorden (Izquierdo -> Raíz -> Derecho).
   * Produce las estaciones ordenadas ascendentemente por código.
   * Complejidad: O(n).
   *
   * @param {(nodo: NodoBinario) => void} [callback] Función opcional invocada en cada nodo.
   * @returns {Array<{ codigo: number, estacion: string }>} Estaciones visitadas en inorden.
   */
  inorden(callback) {
    const resultado = [];
    const recorrer = (nodo) => {
      if (nodo === null) {
        return;
      }
      recorrer(nodo.izquierdo);
      if (typeof callback === 'function') {
        callback(nodo);
      }
      resultado.push({ codigo: nodo.codigo, estacion: nodo.estacion });
      recorrer(nodo.derecho);
    };
    recorrer(this.raiz);
    return resultado;
  }

  /**
   * Recorrido preorden (Raíz -> Izquierdo -> Derecho).
   * Permite exportar el índice y reconstruir un BST con exactamente la misma forma.
   * Complejidad: O(n).
   *
   * @param {(nodo: NodoBinario) => void} [callback] Función opcional invocada en cada nodo.
   * @returns {Array<{ codigo: number, estacion: string }>} Estaciones visitadas en preorden.
   */
  preorden(callback) {
    const resultado = [];
    const recorrer = (nodo) => {
      if (nodo === null) {
        return;
      }
      if (typeof callback === 'function') {
        callback(nodo);
      }
      resultado.push({ codigo: nodo.codigo, estacion: nodo.estacion });
      recorrer(nodo.izquierdo);
      recorrer(nodo.derecho);
    };
    recorrer(this.raiz);
    return resultado;
  }

  /**
   * Recorrido postorden (Izquierdo -> Derecho -> Raíz).
   * Procesa los hijos antes que el padre, ideal para liberar el árbol o agregar conteos.
   * Complejidad: O(n).
   *
   * @param {(nodo: NodoBinario) => void} [callback] Función opcional invocada en cada nodo.
   * @returns {Array<{ codigo: number, estacion: string }>} Estaciones visitadas en postorden.
   */
  postorden(callback) {
    const resultado = [];
    const recorrer = (nodo) => {
      if (nodo === null) {
        return;
      }
      recorrer(nodo.izquierdo);
      recorrer(nodo.derecho);
      if (typeof callback === 'function') {
        callback(nodo);
      }
      resultado.push({ codigo: nodo.codigo, estacion: nodo.estacion });
    };
    recorrer(this.raiz);
    return resultado;
  }

  /**
   * Calcula recursivamente la altura del árbol en número de niveles
   * (árbol vacío = 0, nodo hoja = 1).
   * Complejidad: O(n).
   *
   * @returns {number} Altura del árbol.
   */
  altura() {
    const calcular = (nodo) => {
      if (nodo === null) {
        return 0;
      }
      return 1 + Math.max(calcular(nodo.izquierdo), calcular(nodo.derecho));
    };
    return calcular(this.raiz);
  }

  /**
   * Cuenta recursivamente los nodos hoja (sin hijo izquierdo ni derecho).
   * Complejidad: O(n).
   *
   * @returns {number} Cantidad de nodos hoja.
   */
  contarHojas() {
    const contar = (nodo) => {
      if (nodo === null) {
        return 0;
      }
      if (nodo.izquierdo === null && nodo.derecho === null) {
        return 1;
      }
      return contar(nodo.izquierdo) + contar(nodo.derecho);
    };
    return contar(this.raiz);
  }

  /**
   * Encuentra la estación con el código mínimo descendiendo solo por la rama izquierda.
   * No recorre el árbol completo.
   * Complejidad: O(h).
   *
   * @returns {{ codigo: number, estacion: string }|null} Estación mínima o null si está vacío.
   */
  minimo() {
    if (this.raiz === null) {
      return null;
    }
    let actual = this.raiz;
    while (actual.izquierdo !== null) {
      actual = actual.izquierdo;
    }
    return { codigo: actual.codigo, estacion: actual.estacion };
  }

  /**
   * Encuentra la estación con el código máximo descendiendo solo por la rama derecha.
   * No recorre el árbol completo.
   * Complejidad: O(h).
   *
   * @returns {{ codigo: number, estacion: string }|null} Estación máxima o null si está vacío.
   */
  maximo() {
    if (this.raiz === null) {
      return null;
    }
    let actual = this.raiz;
    while (actual.derecho !== null) {
      actual = actual.derecho;
    }
    return { codigo: actual.codigo, estacion: actual.estacion };
  }

  /**
   * Devuelve en orden ascendente las estaciones cuyo código pertenece a [desde, hasta].
   * Poda las ramas que no pueden contener resultados válidos.
   * Complejidad: O(h + k), donde k es la cantidad de resultados dentro del rango.
   *
   * @param {number} desde Límite inferior inclusivo.
   * @param {number} hasta Límite superior inclusivo.
   * @returns {Array<{ codigo: number, estacion: string }>} Estaciones en el rango ordenadas.
   */
  rango(desde, hasta) {
    const resultado = [];
    if (desde > hasta) {
      return resultado;
    }

    const buscarEnRango = (nodo) => {
      if (nodo === null) {
        return;
      }
      // Solo explorar subárbol izquierdo si puede contener códigos >= desde.
      if (nodo.codigo > desde) {
        buscarEnRango(nodo.izquierdo);
      }
      if (nodo.codigo >= desde && nodo.codigo <= hasta) {
        resultado.push({ codigo: nodo.codigo, estacion: nodo.estacion });
      }
      // Solo explorar subárbol derecho si puede contener códigos <= hasta.
      if (nodo.codigo < hasta) {
        buscarEnRango(nodo.derecho);
      }
    };

    buscarEnRango(this.raiz);
    return resultado;
  }
}

module.exports = {
  NodoBinario,
  ArbolBusqueda,
};
