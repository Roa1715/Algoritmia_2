"use strict";

/**
 * Normaliza texto eliminando espacios extremos y pasando a minúsculas.
 */
function normalizarTexto(texto) {
  return String(texto ?? "").trim().toLowerCase();
}

/**
 * Normaliza texto eliminando espacios extremos, minúsculas y diacríticos/tildes
 * para búsquedas por palabra clave insensibles a tildes.
 */
function normalizarSinTildes(texto) {
  return normalizarTexto(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Compara si un título comienza con un prefijo usando la misma colación
 * española insensible a mayúsculas y tildes que porTitulo (localeCompare base).
 */
function empiezaConPrefijo(titulo, prefijo) {
  const tituloLimpio = String(titulo ?? "").trim();
  const prefijoLimpio = String(prefijo ?? "").trim();
  if (prefijoLimpio.length === 0 || tituloLimpio.length < prefijoLimpio.length) {
    return false;
  }
  return (
    tituloLimpio
      .slice(0, prefijoLimpio.length)
      .localeCompare(prefijoLimpio, "es", { sensitivity: "base" }) === 0
  );
}

/* ==========================================================================
 *  BÚSQUEDAS LINEALES — O(n)
 *  Implementadas manualmente con ciclos `for` (sin find, filter, indexOf ni
 *  Array.prototype.includes).
 * ========================================================================== */

/**
 * Búsqueda lineal por título exacto (ignorando mayúsculas y espacios sobrantes).
 * Aplica retorno temprano: se detiene al encontrar la primera coincidencia.
 * Complejidad: Mejor O(1), Promedio O(n), Peor O(n).
 */
function buscarPorTitulo(libros, titulo) {
  const objetivo = normalizarTexto(titulo);
  let comparaciones = 0;

  if (!objetivo) {
    return { libro: null, comparaciones: 0 };
  }

  for (let i = 0; i < libros.length; i++) {
    comparaciones++;
    if (normalizarTexto(libros[i].titulo) === objetivo) {
      return { libro: libros[i], comparaciones };
    }
  }

  return { libro: null, comparaciones };
}

/**
 * Búsqueda lineal por autor exacto (ignorando mayúsculas y espacios sobrantes).
 * Siempre recorre todo el catálogo porque un autor puede tener múltiples obras
 * dispersas en un arreglo sin ordenar por autor.
 * Complejidad: Θ(n) en todos los casos.
 */
function buscarPorAutor(libros, autor) {
  const objetivo = normalizarTexto(autor);
  const encontrados = [];
  let comparaciones = 0;

  if (!objetivo) {
    return { libros: encontrados, comparaciones: 0 };
  }

  for (let i = 0; i < libros.length; i++) {
    comparaciones++;
    if (normalizarTexto(libros[i].autor) === objetivo) {
      encontrados.push(libros[i]);
    }
  }

  return { libros: encontrados, comparaciones };
}

/**
 * Búsqueda lineal por palabra clave contenida en el título (insensible a
 * mayúsculas y tildes). Usa String.prototype.includes únicamente sobre cadenas.
 * Complejidad: Θ(n) en todos los casos.
 */
function buscarPorPalabra(libros, palabra) {
  const objetivo = normalizarSinTildes(palabra);
  const encontrados = [];
  let comparaciones = 0;

  if (!objetivo) {
    return { libros: encontrados, comparaciones: 0 };
  }

  for (let i = 0; i < libros.length; i++) {
    comparaciones++;
    const tituloNormalizado = normalizarSinTildes(libros[i].titulo);
    if (tituloNormalizado.includes(objetivo)) {
      encontrados.push(libros[i]);
    }
  }

  return { libros: encontrados, comparaciones };
}

/* ==========================================================================
 *  BÚSQUEDAS BINARIAS — O(log n)
 *  Requieren que el arreglo de entrada esté previamente ordenado por la clave.
 * ========================================================================== */

/**
 * Búsqueda binaria iterativa por ISBN sobre un catálogo ordenado por ISBN.
 * Complejidad: Mejor O(1), Promedio y Peor O(log n).
 */
function buscarPorIsbn(librosOrdenados, isbn) {
  const objetivo = String(isbn ?? "").trim();
  let inicio = 0;
  let fin = librosOrdenados.length - 1;
  let comparaciones = 0;

  while (inicio <= fin) {
    const medio = Math.floor((inicio + fin) / 2);
    comparaciones++;
    const actual = librosOrdenados[medio].isbn;

    if (actual === objetivo) {
      return { libro: librosOrdenados[medio], comparaciones };
    }
    if (actual < objetivo) {
      inicio = medio + 1;
    } else {
      fin = medio - 1;
    }
  }

  return { libro: null, comparaciones };
}

/**
 * Búsqueda binaria recursiva por ISBN sobre un catálogo ordenado por ISBN.
 * Produce exactamente el mismo resultado y conteo de comparaciones que la
 * versión iterativa.
 * Complejidad temporal: O(log n) | Espacio en pila: O(log n).
 */
function buscarPorIsbnRecursivo(
  librosOrdenados,
  isbn,
  inicio = 0,
  fin = librosOrdenados.length - 1,
  comparaciones = 0
) {
  if (inicio > fin) {
    return { libro: null, comparaciones };
  }

  const objetivo = String(isbn ?? "").trim();
  const medio = Math.floor((inicio + fin) / 2);
  const nuevasComparaciones = comparaciones + 1;
  const actual = librosOrdenados[medio].isbn;

  if (actual === objetivo) {
    return { libro: librosOrdenados[medio], comparaciones: nuevasComparaciones };
  }
  if (actual < objetivo) {
    return buscarPorIsbnRecursivo(
      librosOrdenados,
      objetivo,
      medio + 1,
      fin,
      nuevasComparaciones
    );
  }
  return buscarPorIsbnRecursivo(
    librosOrdenados,
    objetivo,
    inicio,
    medio - 1,
    nuevasComparaciones
  );
}

/**
 * Búsqueda binaria de límite inferior (lower bound) para encontrar la PRIMERA
 * posición en la que aparece un ISBN cuando existen múltiples copias en sedes.
 * Devuelve el índice de la primera ocurrencia o -1 si el ISBN no existe.
 * Complejidad: O(log n).
 */
function primeraPosicionIsbn(librosOrdenados, isbn) {
  const objetivo = String(isbn ?? "").trim();
  let inicio = 0;
  let fin = librosOrdenados.length - 1;
  let primeraPosicion = -1;

  while (inicio <= fin) {
    const medio = Math.floor((inicio + fin) / 2);
    const actual = librosOrdenados[medio].isbn;

    if (actual === objetivo) {
      primeraPosicion = medio;
      fin = medio - 1; // Seguir buscando a la izquierda para asegurar la primera copia
    } else if (actual < objetivo) {
      inicio = medio + 1;
    } else {
      fin = medio - 1;
    }
  }

  return primeraPosicion;
}

/**
 * Localiza la primera copia de un ISBN con búsqueda binaria y recorre hacia la
 * derecha contando y recolectando todos los ejemplares registrados en la red.
 * Complejidad: O(log n + c), donde c es el número de copias del ISBN.
 */
function contarEjemplaresIsbn(librosOrdenados, isbn) {
  const objetivo = String(isbn ?? "").trim();
  let inicio = 0;
  let fin = librosOrdenados.length - 1;
  let primeraPosicion = -1;
  let comparaciones = 0;

  while (inicio <= fin) {
    const medio = Math.floor((inicio + fin) / 2);
    comparaciones++;
    const actual = librosOrdenados[medio].isbn;

    if (actual === objetivo) {
      primeraPosicion = medio;
      fin = medio - 1;
    } else if (actual < objetivo) {
      inicio = medio + 1;
    } else {
      fin = medio - 1;
    }
  }

  if (primeraPosicion === -1) {
    return {
      isbn: objetivo,
      primeraPosicion: -1,
      cantidad: 0,
      ejemplares: [],
      comparaciones,
    };
  }

  const ejemplares = [];
  for (let i = primeraPosicion; i < librosOrdenados.length; i++) {
    comparaciones++;
    if (librosOrdenados[i].isbn === objetivo) {
      ejemplares.push(librosOrdenados[i]);
    } else {
      break;
    }
  }

  return {
    isbn: objetivo,
    primeraPosicion,
    cantidad: ejemplares.length,
    ejemplares,
    comparaciones,
  };
}

/* ==========================================================================
 *  AUTOCOMPLETAR POR PREFIJO — O(log n + k)
 * ========================================================================== */

/**
 * Búsqueda binaria de límite inferior sobre un catálogo ordenado por título
 * (con localeCompare "es", sensitivity: "base").
 * Devuelve el índice del primer libro cuyo título es >= prefijo.
 * Complejidad: O(log n).
 */
function primeraPosicionPrefijo(librosOrdenadosPorTitulo, prefijo) {
  const prefijoLimpio = String(prefijo ?? "").trim();
  if (!prefijoLimpio) {
    return 0;
  }

  let inicio = 0;
  let fin = librosOrdenadosPorTitulo.length;

  while (inicio < fin) {
    const medio = Math.floor((inicio + fin) / 2);
    const tituloActual = librosOrdenadosPorTitulo[medio].titulo.trim();

    if (tituloActual.localeCompare(prefijoLimpio, "es", { sensitivity: "base" }) < 0) {
      inicio = medio + 1;
    } else {
      fin = medio;
    }
  }

  return inicio;
}

/**
 * Sugiere hasta `max` libros cuyo título comienza con `prefijo` sin recorrer
 * el catálogo completo.
 *
 * Casos borde documentados:
 * - Cadena vacía o solo espacios: devuelve 0 sugerencias inmediatamente.
 * - Prefijo sin coincidencias: la búsqueda binaria sitúa el punto de inserción
 *   y el primer chequeo falla en 1 comparación adicional.
 * - Prefijo con una única coincidencia: recoge 1 libro y corta en la siguiente.
 * - Prefijo frecuente: devuelve exactamente `max` sugerencias y corta.
 *
 * Complejidad: O(log n + k), donde k = min(coincidencias, max).
 */
function autocompletar(librosOrdenadosPorTitulo, prefijo, max = 5) {
  const prefijoLimpio = String(prefijo ?? "").trim();

  if (!prefijoLimpio || max <= 0 || librosOrdenadosPorTitulo.length === 0) {
    return {
      prefijo: prefijoLimpio,
      sugerencias: [],
      posicionInicial: -1,
      comparaciones: 0,
    };
  }

  // Búsqueda binaria de límite inferior contando comparaciones
  let inicio = 0;
  let fin = librosOrdenadosPorTitulo.length;
  let comparaciones = 0;

  while (inicio < fin) {
    const medio = Math.floor((inicio + fin) / 2);
    comparaciones++;
    const tituloActual = librosOrdenadosPorTitulo[medio].titulo.trim();

    if (tituloActual.localeCompare(prefijoLimpio, "es", { sensitivity: "base" }) < 0) {
      inicio = medio + 1;
    } else {
      fin = medio;
    }
  }

  const posicionInicial = inicio;
  const sugerencias = [];

  for (
    let i = posicionInicial;
    i < librosOrdenadosPorTitulo.length && sugerencias.length < max;
    i++
  ) {
    comparaciones++;
    if (empiezaConPrefijo(librosOrdenadosPorTitulo[i].titulo, prefijoLimpio)) {
      sugerencias.push(librosOrdenadosPorTitulo[i]);
    } else {
      break;
    }
  }

  return {
    prefijo: prefijoLimpio,
    sugerencias,
    posicionInicial,
    comparaciones,
  };
}

module.exports = {
  normalizarTexto,
  normalizarSinTildes,
  empiezaConPrefijo,
  buscarPorTitulo,
  buscarPorAutor,
  buscarPorPalabra,
  buscarPorIsbn,
  buscarPorIsbnRecursivo,
  primeraPosicionIsbn,
  contarEjemplaresIsbn,
  primeraPosicionPrefijo,
  autocompletar,
};
