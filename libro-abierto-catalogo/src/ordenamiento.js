"use strict";

/* ==========================================================================
 *  COMPARADORES CONFIGURABLES
 *  Convención: negativo si a < b, positivo si a > b, 0 si son equivalentes.
 * ========================================================================== */

function porAnio(a, b) {
  return a.anio - b.anio;
}

function porIsbn(a, b) {
  if (a.isbn < b.isbn) return -1;
  if (a.isbn > b.isbn) return 1;
  return 0;
}

function porTitulo(a, b) {
  return a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" });
}

function porAutor(a, b) {
  return a.autor.localeCompare(b.autor, "es", { sensitivity: "base" });
}

function porAutorYTitulo(a, b) {
  const resultadoAutor = porAutor(a, b);
  if (resultadoAutor !== 0) {
    return resultadoAutor;
  }
  return porTitulo(a, b);
}

function porPrestamosDesc(a, b) {
  return b.prestamos - a.prestamos;
}

/**
 * Función de orden superior: recibe cualquier comparador y devuelve el
 * comparador inverso sin necesidad de reescribir la lógica.
 */
function invertir(comparar) {
  return function comparadorInvertido(a, b) {
    return -comparar(a, b);
  };
}

/* ==========================================================================
 *  VERIFICACIÓN DE ORDEN
 * ========================================================================== */

/**
 * Verifica en O(n) que un arreglo cumple el orden definido por `comparar`.
 */
function estaOrdenado(arreglo, comparar) {
  for (let i = 0; i < arreglo.length - 1; i++) {
    if (comparar(arreglo[i], arreglo[i + 1]) > 0) {
      return false;
    }
  }
  return true;
}

/* ==========================================================================
 *  ALGORITMOS DE ORDENAMIENTO BÁSICOS — O(n²)
 *  Ninguno modifica el arreglo original ni usa Array.prototype.sort.
 * ========================================================================== */

/**
 * Bubble Sort original (sin optimización de salida temprana).
 * Siempre realiza n*(n-1)/2 comparaciones, sin importar si los datos ya
 * vienen ordenados.
 * Estable: SÍ | Espacio auxiliar: O(1) (sobre la copia).
 */
function bubbleSortSinOptimizar(arreglo, comparar) {
  const copia = [...arreglo];
  const n = copia.length;
  let comparaciones = 0;
  let intercambios = 0;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      comparaciones++;
      if (comparar(copia[j], copia[j + 1]) > 0) {
        [copia[j], copia[j + 1]] = [copia[j + 1], copia[j]];
        intercambios++;
      }
    }
  }

  return { ordenado: copia, comparaciones, intercambios };
}

/**
 * Bubble Sort optimizado con bandera de salida temprana.
 * Si una pasada completa no realiza ningún intercambio, termina de inmediato.
 * Mejor caso (ya ordenado): O(n) con exactamente n - 1 comparaciones.
 * Promedio y peor caso: O(n²).
 * Estable: SÍ | Espacio auxiliar: O(1) (sobre la copia).
 */
function bubbleSort(arreglo, comparar) {
  const copia = [...arreglo];
  const n = copia.length;
  let comparaciones = 0;
  let intercambios = 0;

  for (let i = 0; i < n - 1; i++) {
    let huboIntercambio = false;
    for (let j = 0; j < n - 1 - i; j++) {
      comparaciones++;
      if (comparar(copia[j], copia[j + 1]) > 0) {
        [copia[j], copia[j + 1]] = [copia[j + 1], copia[j]];
        intercambios++;
        huboIntercambio = true;
      }
    }
    if (!huboIntercambio) {
      break;
    }
  }

  return { ordenado: copia, comparaciones, intercambios };
}

/**
 * Selection Sort (búsqueda del mínimo restante).
 * Siempre realiza exactamente n*(n-1)/2 comparaciones sin importar el estado
 * inicial, pero realiza como máximo n - 1 intercambios (el menor número de
 * escrituras entre los algoritmos básicos).
 * Mejor, promedio y peor caso: O(n²).
 * Estable: NO (intercambios a distancia alteran el orden relativo de claves iguales).
 */
function selectionSort(arreglo, comparar) {
  const copia = [...arreglo];
  const n = copia.length;
  let comparaciones = 0;
  let intercambios = 0;

  for (let i = 0; i < n - 1; i++) {
    let indiceMinimo = i;
    for (let j = i + 1; j < n; j++) {
      comparaciones++;
      if (comparar(copia[j], copia[indiceMinimo]) < 0) {
        indiceMinimo = j;
      }
    }
    if (indiceMinimo !== i) {
      [copia[i], copia[indiceMinimo]] = [copia[indiceMinimo], copia[i]];
      intercambios++;
    }
  }

  return { ordenado: copia, comparaciones, intercambios };
}

/**
 * Insertion Sort (inserción directa con desplazamiento).
 * Altamente adaptativo: en arreglos ordenados o casi ordenados se acerca a O(n).
 * Mejor caso: O(n) | Promedio y peor caso: O(n²).
 * Estable: SÍ (solo desplaza cuando el elemento izquierdo es estrictamente mayor).
 */
function insertionSort(arreglo, comparar) {
  const copia = [...arreglo];
  const n = copia.length;
  let comparaciones = 0;
  let intercambios = 0;

  for (let i = 1; i < n; i++) {
    const actual = copia[i];
    let j = i - 1;

    while (j >= 0) {
      comparaciones++;
      if (comparar(copia[j], actual) > 0) {
        copia[j + 1] = copia[j];
        intercambios++; // Desplazamiento hacia la derecha
        j--;
      } else {
        break;
      }
    }
    copia[j + 1] = actual;
  }

  return { ordenado: copia, comparaciones, intercambios };
}

/* ==========================================================================
 *  ALGORITMOS DE ORDENAMIENTO AVANZADOS — DIVIDE Y VENCERÁS O(n log n)
 * ========================================================================== */

/**
 * Combina dos arreglos ya ordenados en un nuevo arreglo ordenado.
 * Usar `<=` garantiza que ante elementos equivalentes siempre se tome primero
 * el de la mitad izquierda, preservando la estabilidad de Merge Sort.
 */
function mezclar(
  izquierda,
  derecha,
  comparar,
  contador = { comparaciones: 0, intercambios: 0 }
) {
  const resultado = new Array(izquierda.length + derecha.length);
  let i = 0;
  let j = 0;
  let k = 0;

  while (i < izquierda.length && j < derecha.length) {
    contador.comparaciones++;
    if (comparar(izquierda[i], derecha[j]) <= 0) {
      resultado[k++] = izquierda[i++];
    } else {
      resultado[k++] = derecha[j++];
    }
  }

  while (i < izquierda.length) {
    resultado[k++] = izquierda[i++];
  }

  while (j < derecha.length) {
    resultado[k++] = derecha[j++];
  }

  return resultado;
}

function mergeSortRecursivo(arreglo, comparar, contador) {
  if (arreglo.length <= 1) {
    return arreglo;
  }

  const medio = Math.floor(arreglo.length / 2);
  const izquierda = mergeSortRecursivo(arreglo.slice(0, medio), comparar, contador);
  const derecha = mergeSortRecursivo(arreglo.slice(medio), comparar, contador);

  return mezclar(izquierda, derecha, comparar, contador);
}

/**
 * Merge Sort recursivo (Divide y Vencerás).
 * Mejor, promedio y peor caso garantizados: O(n log n).
 * Memoria adicional: O(n) | Estable: SÍ.
 */
function mergeSort(arreglo, comparar) {
  const contador = { comparaciones: 0, intercambios: 0 };
  const copia = [...arreglo];
  const ordenado = mergeSortRecursivo(copia, comparar, contador);

  return {
    ordenado,
    comparaciones: contador.comparaciones,
    intercambios: contador.intercambios,
  };
}

/**
 * Partición en el lugar (esquema de Lomuto) tomando el último elemento como pivote.
 * Coloca el pivote en su posición definitiva y devuelve dicho índice.
 */
function particion(
  arreglo,
  inicio,
  fin,
  comparar,
  contador = { comparaciones: 0, intercambios: 0 }
) {
  const pivote = arreglo[fin];
  let i = inicio - 1;

  for (let j = inicio; j < fin; j++) {
    contador.comparaciones++;
    if (comparar(arreglo[j], pivote) <= 0) {
      i++;
      if (i !== j) {
        [arreglo[i], arreglo[j]] = [arreglo[j], arreglo[i]];
        contador.intercambios++;
      }
    }
  }

  const posicionPivote = i + 1;
  if (posicionPivote !== fin) {
    [arreglo[posicionPivote], arreglo[fin]] = [arreglo[fin], arreglo[posicionPivote]];
    contador.intercambios++;
  }

  return posicionPivote;
}

/**
 * Núcleo recursivo de Quick Sort con eliminación de recursión de cola
 * (se llama recursivamente sobre la partición más pequeña y se itera sobre la
 * mayor). Esto evita desbordamientos de pila incluso en el peor caso O(n²) con
 * 10.000 elementos ya ordenados, conservando exactamente la misma partición
 * y conteo de comparaciones.
 */
function quickSortInterno(arreglo, inicio, fin, comparar, contador, seleccionarPivote) {
  while (inicio < fin) {
    if (seleccionarPivote) {
      seleccionarPivote(arreglo, inicio, fin, comparar, contador);
    }

    const idxPivote = particion(arreglo, inicio, fin, comparar, contador);

    if (idxPivote - inicio < fin - idxPivote) {
      quickSortInterno(arreglo, inicio, idxPivote - 1, comparar, contador, seleccionarPivote);
      inicio = idxPivote + 1;
    } else {
      quickSortInterno(arreglo, idxPivote + 1, fin, comparar, contador, seleccionarPivote);
      fin = idxPivote - 1;
    }
  }
}

/**
 * Quick Sort clásico con pivote fijo en el último elemento.
 * Promedio: O(n log n) | Peor caso (datos ordenados o invertidos): O(n²).
 * Memoria adicional: O(log n) en pila | Estable: NO.
 */
function quickSort(arreglo, comparar) {
  const copia = [...arreglo];
  const contador = { comparaciones: 0, intercambios: 0 };

  if (copia.length > 1) {
    quickSortInterno(copia, 0, copia.length - 1, comparar, contador, null);
  }

  return {
    ordenado: copia,
    comparaciones: contador.comparaciones,
    intercambios: contador.intercambios,
  };
}

/**
 * Quick Sort con elección aleatoria del pivote.
 * Evita la degradación cuadrática sistemática sobre arreglos ordenados o
 * invertidos, logrando O(n log n) esperado en cualquier distribución.
 * Memoria adicional: O(log n) en pila | Estable: NO.
 */
function quickSortPivoteAleatorio(arreglo, comparar) {
  const copia = [...arreglo];
  const contador = { comparaciones: 0, intercambios: 0 };

  const elegirAleatorio = (arr, inicio, fin, _cmp, cnt) => {
    const idxAleatorio = inicio + Math.floor(Math.random() * (fin - inicio + 1));
    if (idxAleatorio !== fin) {
      [arr[idxAleatorio], arr[fin]] = [arr[fin], arr[idxAleatorio]];
      cnt.intercambios++;
    }
  };

  if (copia.length > 1) {
    quickSortInterno(copia, 0, copia.length - 1, comparar, contador, elegirAleatorio);
  }

  return {
    ordenado: copia,
    comparaciones: contador.comparaciones,
    intercambios: contador.intercambios,
  };
}

/**
 * Quick Sort con elección de pivote por mediana de tres (inicio, medio, fin).
 * Determinista y resistente a datos ordenados o invertidos.
 */
function quickSortMedianaDeTres(arreglo, comparar) {
  const copia = [...arreglo];
  const contador = { comparaciones: 0, intercambios: 0 };

  const elegirMediana = (arr, inicio, fin, cmp, cnt) => {
    const medio = Math.floor((inicio + fin) / 2);
    cnt.comparaciones++;
    if (cmp(arr[medio], arr[inicio]) < 0) {
      [arr[inicio], arr[medio]] = [arr[medio], arr[inicio]];
      cnt.intercambios++;
    }
    cnt.comparaciones++;
    if (cmp(arr[fin], arr[inicio]) < 0) {
      [arr[inicio], arr[fin]] = [arr[fin], arr[inicio]];
      cnt.intercambios++;
    }
    cnt.comparaciones++;
    if (cmp(arr[medio], arr[fin]) < 0) {
      // Colocar la mediana en la posición `fin` para la partición Lomuto
      [arr[medio], arr[fin]] = [arr[fin], arr[medio]];
      cnt.intercambios++;
    }
  };

  if (copia.length > 1) {
    quickSortInterno(copia, 0, copia.length - 1, comparar, contador, elegirMediana);
  }

  return {
    ordenado: copia,
    comparaciones: contador.comparaciones,
    intercambios: contador.intercambios,
  };
}

/* ==========================================================================
 *  RANKING TOP-K — LOS LIBROS MÁS PRESTADOS (MiniReto 11)
 * ========================================================================== */

/**
 * Obtiene los k libros más prestados ordenando una copia con Merge Sort
 * por préstamos descendentes y tomando los primeros k.
 * Complejidad: O(n log n) temporal, O(n) espacial.
 */
function topPrestadosConMetricas(libros, k = 10) {
  if (k <= 0 || libros.length === 0) {
    return { libros: [], comparaciones: 0, intercambios: 0 };
  }
  const { ordenado, comparaciones, intercambios } = mergeSort(libros, porPrestamosDesc);
  const limite = Math.min(k, ordenado.length);
  return {
    libros: ordenado.slice(0, limite),
    comparaciones,
    intercambios,
  };
}

function topPrestados(libros, k = 10) {
  return topPrestadosConMetricas(libros, k).libros;
}

/**
 * Alternativa de selección parcial: realiza exactamente k pasadas buscando el
 * libro con mayor cantidad de préstamos entre los restantes.
 * Complejidad: O(k · n) temporal, O(1) espacio auxiliar sobre la copia.
 * Conviene cuando k << log₂(n) (ej. k = 10 sobre 10.000 libros);
 * pierde frente a Merge Sort cuando k es grande (ej. k = 5.000).
 */
function topPrestadosSeleccionConMetricas(libros, k = 10) {
  if (k <= 0 || libros.length === 0) {
    return { libros: [], comparaciones: 0, intercambios: 0 };
  }

  const copia = [...libros];
  const n = copia.length;
  const limite = Math.min(k, n);
  let comparaciones = 0;
  let intercambios = 0;

  for (let i = 0; i < limite; i++) {
    let indiceMaximo = i;
    for (let j = i + 1; j < n; j++) {
      comparaciones++;
      if (copia[j].prestamos > copia[indiceMaximo].prestamos) {
        indiceMaximo = j;
      }
    }
    if (indiceMaximo !== i) {
      [copia[i], copia[indiceMaximo]] = [copia[indiceMaximo], copia[i]];
      intercambios++;
    }
  }

  return {
    libros: copia.slice(0, limite),
    comparaciones,
    intercambios,
  };
}

function topPrestadosSeleccion(libros, k = 10) {
  return topPrestadosSeleccionConMetricas(libros, k).libros;
}

module.exports = {
  // Comparadores
  porAnio,
  porIsbn,
  porTitulo,
  porAutor,
  porAutorYTitulo,
  porPrestamosDesc,
  invertir,
  // Verificación
  estaOrdenado,
  // Ordenamiento básico
  bubbleSortSinOptimizar,
  bubbleSort,
  selectionSort,
  insertionSort,
  // Ordenamiento avanzado
  mezclar,
  mergeSort,
  particion,
  quickSort,
  quickSortPivoteAleatorio,
  quickSortMedianaDeTres,
  // Top-K
  topPrestados,
  topPrestadosConMetricas,
  topPrestadosSeleccion,
  topPrestadosSeleccionConMetricas,
};
