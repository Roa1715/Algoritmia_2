'use strict';

const { Cola } = require('./Cola');

/**
 * Grafo no dirigido representado mediante lista de adyacencia con Map.
 * Cada arista almacena el código del vecino y la etiqueta de la línea ({ destino, linea }).
 */
class Grafo {
  constructor() {
    /** @type {Map<number, Array<{ destino: number, linea: string }>>} */
    this.adyacencia = new Map();
  }

  /**
   * Registra una estación (vértice) en el grafo si aún no existe.
   * Complejidad: O(1) promedio.
   * @param {number} codigo Código de la estación.
   */
  agregarEstacion(codigo) {
    if (!this.adyacencia.has(codigo)) {
      this.adyacencia.set(codigo, []);
    }
  }

  /**
   * Crea una conexión bidireccional entre las estaciones `a` y `b` sin duplicar vecinos.
   * Complejidad: O(grado(a) + grado(b)).
   *
   * @param {number} a Código de la primera estación.
   * @param {number} b Código de la segunda estación.
   * @param {string} [linea=''] Etiqueta de la línea de la conexión (A, B, K, T).
   */
  conectar(a, b, linea = '') {
    if (a === b) {
      return;
    }
    this.agregarEstacion(a);
    this.agregarEstacion(b);

    const vecinosA = this.adyacencia.get(a);
    if (!vecinosA.some((v) => v.destino === b)) {
      vecinosA.push({ destino: b, linea });
    }

    const vecinosB = this.adyacencia.get(b);
    if (!vecinosB.some((v) => v.destino === a)) {
      vecinosB.push({ destino: a, linea });
    }
  }

  /**
   * Devuelve la lista de vecinos de una estación (copia defensiva).
   * Complejidad: O(grado(codigo)).
   * @param {number} codigo Código de la estación.
   * @returns {Array<{ destino: number, linea: string }>}
   */
  vecinos(codigo) {
    if (!this.adyacencia.has(codigo)) {
      return [];
    }
    return this.adyacencia.get(codigo).map((v) => ({ ...v }));
  }

  /**
   * Devuelve el grado (número de conexiones directas) de una estación.
   * Complejidad: O(1).
   * @param {number} codigo Código de la estación.
   * @returns {number}
   */
  grado(codigo) {
    const lista = this.adyacencia.get(codigo);
    return lista ? lista.length : 0;
  }

  /**
   * Número total de vértices (V) en la red.
   * @returns {number}
   */
  totalEstaciones() {
    return this.adyacencia.size;
  }

  /**
   * Número total de aristas no dirigidas (E) en la red.
   * @returns {number}
   */
  totalAristas() {
    let sumaGrados = 0;
    for (const lista of this.adyacencia.values()) {
      sumaGrados += lista.length;
    }
    return sumaGrados / 2;
  }

  /**
   * Identifica las estaciones de transbordo (grado estrictamente mayor que 2).
   * Complejidad: O(V log V) por el ordenamiento final de los códigos.
   * @returns {number[]} Códigos de estaciones de transbordo ordenados.
   */
  estacionesTransbordo() {
    const resultado = [];
    for (const [codigo, lista] of this.adyacencia.entries()) {
      if (lista.length > 2) {
        resultado.push(codigo);
      }
    }
    return resultado.sort((a, b) => a - b);
  }

  /**
   * Recorrido en profundidad (DFS) recursivo a partir de `inicio`,
   * evitando transitar por las estaciones contenidas en `cerradas`.
   * Complejidad: O(V + E).
   *
   * @param {number} inicio Código de la estación inicial.
   * @param {Set<number>} [cerradas=new Set()] Conjunto de estaciones cerradas.
   * @returns {number[]} Estaciones alcanzables en orden de visita DFS.
   */
  dfs(inicio, cerradas = new Set()) {
    const cerradasSet = cerradas instanceof Set ? cerradas : new Set(cerradas);
    if (!this.adyacencia.has(inicio) || cerradasSet.has(inicio)) {
      return [];
    }

    const visitados = new Set();
    const orden = [];

    const explorar = (actual) => {
      visitados.add(actual);
      orden.push(actual);

      for (const { destino } of this.adyacencia.get(actual)) {
        if (!cerradasSet.has(destino) && !visitados.has(destino)) {
          explorar(destino);
        }
      }
    };

    explorar(inicio);
    return orden;
  }

  /**
   * Recorrido en profundidad (DFS) iterativo usando una pila explícita.
   * Al apilar los vecinos en orden inverso replica incluso el orden del DFS recursivo.
   * Complejidad: O(V + E).
   *
   * @param {number} inicio Código de la estación inicial.
   * @param {Set<number>} [cerradas=new Set()] Conjunto de estaciones cerradas.
   * @returns {number[]} Estaciones alcanzables.
   */
  dfsIterativo(inicio, cerradas = new Set()) {
    const cerradasSet = cerradas instanceof Set ? cerradas : new Set(cerradas);
    if (!this.adyacencia.has(inicio) || cerradasSet.has(inicio)) {
      return [];
    }

    const visitados = new Set();
    const orden = [];
    const pila = [inicio];

    while (pila.length > 0) {
      const actual = pila.pop();
      if (visitados.has(actual) || cerradasSet.has(actual)) {
        continue;
      }

      visitados.add(actual);
      orden.push(actual);

      const vecinos = this.adyacencia.get(actual);
      for (let i = vecinos.length - 1; i >= 0; i -= 1) {
        const { destino } = vecinos[i];
        if (!cerradasSet.has(destino) && !visitados.has(destino)) {
          pila.push(destino);
        }
      }
    }

    return orden;
  }

  /**
   * Encuentra todos los componentes conectados de la red omitiendo las estaciones cerradas.
   * Complejidad: O(V + E).
   *
   * @param {Set<number>} [cerradas=new Set()] Estaciones temporalmente fuera de servicio.
   * @returns {number[][]} Lista de componentes conectados (cada uno con códigos ordenados).
   */
  componentes(cerradas = new Set()) {
    const cerradasSet = cerradas instanceof Set ? cerradas : new Set(cerradas);
    const visitadosGlobal = new Set();
    const grupos = [];

    const codigosOrdenados = Array.from(this.adyacencia.keys()).sort((a, b) => a - b);

    for (const codigo of codigosOrdenados) {
      if (cerradasSet.has(codigo) || visitadosGlobal.has(codigo)) {
        continue;
      }
      const alcanzables = this.dfs(codigo, cerradasSet);
      for (const est of alcanzables) {
        visitadosGlobal.add(est);
      }
      grupos.push(alcanzables.sort((a, b) => a - b));
    }

    return grupos;
  }

  /**
   * Evalúa cada estación cerrándola individualmente y retorna aquellas cuyo cierre
   * fragmenta la red en dos o más componentes conectados (vértices de corte / articulación).
   * Complejidad: O(V * (V + E)).
   *
   * @returns {Array<{ codigo: number, componentes: number[][] }>}
   */
  estacionesCriticas() {
    const criticas = [];
    const codigosOrdenados = Array.from(this.adyacencia.keys()).sort((a, b) => a - b);

    for (const codigo of codigosOrdenados) {
      const comps = this.componentes(new Set([codigo]));
      if (comps.length >= 2) {
        criticas.push({ codigo, componentes: comps });
      }
    }

    return criticas;
  }

  /**
   * Calcula la ruta con menor número de paradas entre `origen` y `destino`
   * utilizando Búsqueda en Anchura (BFS) con Cola O(1), Set de visitados y Map de padres.
   * Complejidad: O(V + E).
   *
   * Casos borde manejados:
   * - Estación de origen o destino inexistente -> retorna `null`.
   * - Origen o destino cerrado -> retorna `null`.
   * - Origen igual al destino -> retorna `{ camino: [origen], tramos: [], paradas: 0 }`.
   * - Destino inalcanzable -> retorna `null`.
   *
   * @param {number} origen Código de la estación de salida.
   * @param {number} destino Código de la estación de llegada.
   * @param {Set<number>} [cerradas=new Set()] Estaciones temporalmente cerradas.
   * @returns {{ camino: number[], tramos: Array<{ desde: number, hasta: number, linea: string }>, paradas: number }|null}
   */
  rutaMasCorta(origen, destino, cerradas = new Set()) {
    const cerradasSet = cerradas instanceof Set ? cerradas : new Set(cerradas);

    if (!this.adyacencia.has(origen) || !this.adyacencia.has(destino)) {
      return null;
    }
    if (cerradasSet.has(origen) || cerradasSet.has(destino)) {
      return null;
    }
    if (origen === destino) {
      return { camino: [origen], tramos: [], paradas: 0 };
    }

    const cola = new Cola();
    const visitados = new Set([origen]);
    /** @type {Map<number, { padre: number|null, linea: string|null }>} */
    const padres = new Map();
    padres.set(origen, { padre: null, linea: null });
    cola.encolar(origen);

    while (!cola.estaVacia()) {
      const actual = cola.desencolar();

      if (actual === destino) {
        const camino = [];
        const tramos = [];
        let cursor = destino;

        while (cursor !== null) {
          camino.push(cursor);
          const info = padres.get(cursor);
          if (info.padre !== null) {
            tramos.push({
              desde: info.padre,
              hasta: cursor,
              linea: info.linea,
            });
          }
          cursor = info.padre;
        }

        camino.reverse();
        tramos.reverse();
        return {
          camino,
          tramos,
          paradas: tramos.length,
        };
      }

      for (const { destino: vecino, linea } of this.adyacencia.get(actual)) {
        if (!cerradasSet.has(vecino) && !visitados.has(vecino)) {
          visitados.add(vecino);
          padres.set(vecino, { padre: actual, linea });
          cola.encolar(vecino);
        }
      }
    }

    return null;
  }
}

/**
 * Rota un ciclo cerrado [a, b, c, a] para iniciarlo en el identificador
 * lexicográficamente menor, garantizando una representación canónica estable.
 * @param {string[]} cicloArreglo Ciclo cerrado (primer y último elemento iguales).
 * @returns {string[]}
 */
function normalizarCiclo(cicloArreglo) {
  if (cicloArreglo.length <= 2) {
    return cicloArreglo;
  }
  const nodos = cicloArreglo.slice(0, -1);
  let idxMin = 0;
  for (let i = 1; i < nodos.length; i += 1) {
    if (String(nodos[i]) < String(nodos[idxMin])) {
      idxMin = i;
    }
  }
  const rotado = [...nodos.slice(idxMin), ...nodos.slice(0, idxMin)];
  rotado.push(rotado[0]);
  return rotado;
}

/**
 * Grafo dirigido para modelar dependencias entre tareas de mantenimiento (MiniReto 11).
 * Una arista dirigida `requisito -> tarea` indica que `requisito` debe finalizar antes que `tarea`.
 */
class GrafoDirigido {
  constructor() {
    /** @type {Map<string, string[]>} */
    this.adyacencia = new Map();
    /** @type {Map<string, string>} */
    this.descripciones = new Map();
  }

  /**
   * Registra una tarea en el grafo dirigido.
   * Complejidad: O(1) promedio.
   * @param {string} id Identificador de la tarea (ej. "T1").
   * @param {string} [descripcion=''] Descripción legible de la tarea.
   */
  agregarTarea(id, descripcion = '') {
    if (!this.adyacencia.has(id)) {
      this.adyacencia.set(id, []);
    }
    if (descripcion !== '' || !this.descripciones.has(id)) {
      this.descripciones.set(id, descripcion);
    }
  }

  /**
   * Agrega una dependencia dirigida `requisito -> tarea` sin duplicar aristas.
   * Complejidad: O(grado_salida(requisito)).
   * @param {string} requisito Tarea que debe completarse primero.
   * @param {string} tarea Tarea que depende del requisito.
   */
  agregarDependencia(requisito, tarea) {
    this.agregarTarea(requisito);
    this.agregarTarea(tarea);

    const vecinos = this.adyacencia.get(requisito);
    if (!vecinos.includes(tarea)) {
      vecinos.push(tarea);
    }
  }

  /**
   * Obtiene la descripción registrada para una tarea.
   * @param {string} id
   * @returns {string}
   */
  descripcion(id) {
    return this.descripciones.get(id) || '';
  }

  /**
   * Devuelve las tareas que dependen directamente de `id`.
   * @param {string} id
   * @returns {string[]}
   */
  vecinos(id) {
    return this.adyacencia.has(id) ? [...this.adyacencia.get(id)] : [];
  }

  /**
   * Detecta ciclos en el grafo dirigido usando DFS con 3 estados:
   * 0 = sin visitar, 1 = en proceso (en la pila de recursión), 2 = terminada.
   * Si se encuentra una arista hacia una tarea "en proceso", existe un ciclo
   * y se reconstruye la secuencia exacta de tareas involucradas.
   * Complejidad: O(V + E).
   *
   * @returns {{ hayCiclo: boolean, ciclo: string[] }}
   */
  tieneCiclo() {
    /** @type {Map<string, number>} */
    const estado = new Map();
    /** @type {Map<string, string|null>} */
    const padre = new Map();

    for (const id of this.adyacencia.keys()) {
      estado.set(id, 0);
    }

    let cicloEncontrado = null;

    const dfs = (actual) => {
      estado.set(actual, 1); // en proceso

      for (const siguiente of this.adyacencia.get(actual)) {
        const estSig = estado.get(siguiente);
        if (estSig === 1) {
          // Arista de retroceso: reconstruir el ciclo desde `actual` hasta `siguiente`.
          const camino = [siguiente];
          let cursor = actual;
          while (cursor !== siguiente && cursor !== null && cursor !== undefined) {
            camino.push(cursor);
            cursor = padre.get(cursor);
          }
          camino.push(siguiente);
          camino.reverse();
          cicloEncontrado = normalizarCiclo(camino);
          return true;
        }
        if (estSig === 0) {
          padre.set(siguiente, actual);
          if (dfs(siguiente)) {
            return true;
          }
        }
      }

      estado.set(actual, 2); // terminada
      return false;
    };

    for (const id of this.adyacencia.keys()) {
      if (estado.get(id) === 0) {
        padre.set(id, null);
        if (dfs(id)) {
          return { hayCiclo: true, ciclo: cicloEncontrado };
        }
      }
    }

    return { hayCiclo: false, ciclo: [] };
  }

  /**
   * Calcula un orden válido de ejecución (ordenamiento topológico) a partir del
   * orden de finalización de DFS cuando el grafo es acíclico (DAG).
   * Si existe un ciclo, devuelve `null`.
   * Complejidad: O(V + E).
   *
   * @returns {string[]|null} Lista ordenada de IDs de tareas o `null` si hay ciclo.
   */
  ordenDeEjecucion() {
    if (this.tieneCiclo().hayCiclo) {
      return null;
    }

    const visitados = new Set();
    const ordenFinalizacion = [];

    const dfs = (actual) => {
      visitados.add(actual);
      for (const siguiente of this.adyacencia.get(actual)) {
        if (!visitados.has(siguiente)) {
          dfs(siguiente);
        }
      }
      ordenFinalizacion.push(actual);
    };

    for (const id of this.adyacencia.keys()) {
      if (!visitados.has(id)) {
        dfs(id);
      }
    }

    return ordenFinalizacion.reverse();
  }
}

module.exports = {
  Grafo,
  GrafoDirigido,
};
