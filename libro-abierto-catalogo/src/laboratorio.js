"use strict";

const { performance } = require("perf_hooks");
const { muestra, muestraEstabilidad } = require("./muestra");
const {
  generarCatalogo,
  generarOrdenadoPorAnio,
  generarInvertidoPorAnio,
  generarOrdenadoPorIsbn,
  casiOrdenado,
} = require("./generador");
const {
  buscarPorTitulo,
  buscarPorIsbn,
  buscarPorIsbnRecursivo,
} = require("./busqueda");
const {
  porAnio,
  porIsbn,
  porTitulo,
  porAutor,
  porAutorYTitulo,
  invertir,
  estaOrdenado,
  bubbleSortSinOptimizar,
  bubbleSort,
  selectionSort,
  insertionSort,
  mezclar,
  mergeSort,
  quickSort,
  quickSortPivoteAleatorio,
  quickSortMedianaDeTres,
  topPrestadosConMetricas,
  topPrestadosSeleccionConMetricas,
} = require("./ordenamiento");

function medirAlgoritmo(fn, datos, comparador) {
  const inicio = performance.now();
  const resultado = fn(datos, comparador);
  const tiempoMs = performance.now() - inicio;
  const verificado = estaOrdenado(resultado.ordenado, comparador) ? "OK" : "FALLA";
  return {
    comparaciones: resultado.comparaciones,
    intercambios: resultado.intercambios,
    tiempoMs: Number(tiempoMs.toFixed(2)),
    verificado,
  };
}

function medirSortNativo(datos, comparador) {
  const copia = [...datos];
  const inicio = performance.now();
  copia.sort(comparador);
  const tiempoMs = performance.now() - inicio;
  const verificado = estaOrdenado(copia, comparador) ? "OK" : "FALLA";
  return {
    tiempoMs: Number(tiempoMs.toFixed(2)),
    verificado,
  };
}

function imprimirSeccion(titulo) {
  console.log("\n=========================================================================");
  console.log(`  ${titulo}`);
  console.log("=========================================================================");
}

/* ==========================================================================
 *  SECCIÓN 1: BÚSQUEDA LINEAL VS. BINARIA (MiniRetos 2 y 3)
 * ========================================================================== */
function experimentoBusquedas() {
  imprimirSeccion("1. BÚSQUEDA LINEAL POR TÍTULO (MiniReto 2)");
  const tamaniosLineal = [100, 1000, 10000];
  const filasLineal = [];

  for (let t = 0; t < tamaniosLineal.length; t++) {
    const n = tamaniosLineal[t];
    const datos = generarCatalogo(n);
    // Garantizamos títulos únicos en las posiciones clave para medir exactamente cada caso
    datos[0].titulo = "Título Único Primero";
    datos[Math.floor(n / 2)].titulo = "Título Único Medio";
    datos[n - 1].titulo = "Título Único Último";

    const rPrimero = buscarPorTitulo(datos, "Título Único Primero");
    const rMedio = buscarPorTitulo(datos, "Título Único Medio");
    const rUltimo = buscarPorTitulo(datos, "Título Único Último");
    const rInex = buscarPorTitulo(datos, "Título Que No Existe");

    filasLineal.push({
      n,
      "Primero O(1)": rPrimero.comparaciones,
      "Medio ~n/2": rMedio.comparaciones,
      "Último O(n)": rUltimo.comparaciones,
      "Inexistente O(n)": rInex.comparaciones,
    });
  }
  console.table(filasLineal);

  imprimirSeccion("2. BÚSQUEDA LINEAL VS. BINARIA POR ISBN (MiniReto 3)");
  const tamaniosBinaria = [1000, 10000, 1000000];
  const filasBinaria = [];

  for (let t = 0; t < tamaniosBinaria.length; t++) {
    const n = tamaniosBinaria[t];
    const ordenados = generarOrdenadoPorIsbn(n);
    const isbnExistente = ordenados[n - 1].isbn; // Peor caso para lineal y extremo para binaria
    const isbnInexistente = "9789589999999";

    const binIter = buscarPorIsbn(ordenados, isbnExistente);
    const binRec = buscarPorIsbnRecursivo(ordenados, isbnExistente);
    const binInex = buscarPorIsbn(ordenados, isbnInexistente);
    const maxTeorico = Math.ceil(Math.log2(n));

    filasBinaria.push({
      n: n.toLocaleString("es-CO"),
      "Lineal (peor caso)": n.toLocaleString("es-CO"),
      "Binaria iterativa (último)": binIter.comparaciones,
      "Binaria recursiva (último)": binRec.comparaciones,
      "Binaria (inexistente)": binInex.comparaciones,
      "Máx teórico ⌈log₂(n)⌉": maxTeorico,
      "¿Iter == Rec?":
        binIter.libro &&
        binRec.libro &&
        binIter.libro.isbn === binRec.libro.isbn &&
        binIter.comparaciones === binRec.comparaciones
          ? "OK"
          : "FALLA",
    });
  }
  console.table(filasBinaria);

  // Contraejemplo: búsqueda binaria sobre muestra SIN ordenar
  const isbnEnMuestra = "9789584270344"; // El olvido que seremos (índice 2 en muestra sin ordenar)
  const enDesorden = buscarPorIsbn(muestra, isbnEnMuestra);
  const muestraOrdenada = mergeSort(muestra, porIsbn).ordenado;
  const enOrden = buscarPorIsbn(muestraOrdenada, isbnEnMuestra);

  console.log("Contraejemplo — Búsqueda binaria sobre datos SIN ordenar (muestra de 8 libros):");
  console.log(
    `   Buscando ISBN ${isbnEnMuestra} ("El olvido que seremos") SIN ordenar → ${
      enDesorden.libro ? enDesorden.libro.titulo : "null (NO ENCONTRADO — FALLA ESPERADA)"
    } (${enDesorden.comparaciones} comp.)`
  );
  console.log(
    `   Buscando ISBN ${isbnEnMuestra} CON datos ordenados por ISBN       → ${
      enOrden.libro ? enOrden.libro.titulo : "null"
    } (${enOrden.comparaciones} comp.)`
  );
}

/* ==========================================================================
 *  SECCIÓN 2: BUBBLE SORT ORIGINAL VS. OPTIMIZADO (MiniReto 5)
 * ========================================================================== */
function experimentoBubble() {
  imprimirSeccion("3. BUBBLE SORT SIN OPTIMIZAR VS. OPTIMIZADO (n = 1.000, MiniReto 5)");
  const n = 1000;
  const estados = [
    { nombre: "Aleatorio", datos: generarCatalogo(n) },
    { nombre: "Ya ordenado", datos: generarOrdenadoPorAnio(n) },
    { nombre: "Invertido", datos: generarInvertidoPorAnio(n) },
  ];

  const filas = [];
  for (let i = 0; i < estados.length; i++) {
    const { nombre, datos } = estados[i];
    const orig = medirAlgoritmo(bubbleSortSinOptimizar, datos, porAnio);
    const opt = medirAlgoritmo(bubbleSort, datos, porAnio);
    filas.push({
      Estado: nombre,
      "Original Comp.": orig.comparaciones,
      "Original Interc.": orig.intercambios,
      "Original (ms)": orig.tiempoMs,
      "Optimizado Comp.": opt.comparaciones,
      "Optimizado Interc.": opt.intercambios,
      "Optimizado (ms)": opt.tiempoMs,
      Verificación: orig.verificado === "OK" && opt.verificado === "OK" ? "OK" : "FALLA",
    });
  }
  console.table(filas);
}

/* ==========================================================================
 *  SECCIÓN 3: LABORATORIO POR TAMAÑO Y ESTADO (MiniRetos 6, 8 y 9)
 * ========================================================================== */
function experimentoBasicosYAvanzados() {
  imprimirSeccion(
    "4. LABORATORIO DE ORDENAMIENTO (n = 500, 1.000, 2.000, 4.000 × 4 estados)"
  );
  const tamanios = [500, 1000, 2000, 4000];
  const filasResumen = [];

  for (let t = 0; t < tamanios.length; t++) {
    const n = tamanios[t];
    const conjuntos = [
      { estado: "Aleatorio", datos: generarCatalogo(n) },
      { estado: "Ordenado", datos: generarOrdenadoPorAnio(n) },
      { estado: "Invertido", datos: generarInvertidoPorAnio(n) },
      { estado: "Casi ordenado", datos: casiOrdenado(n, 15) },
    ];

    for (let e = 0; e < conjuntos.length; e++) {
      const { estado, datos } = conjuntos[e];
      const rBubble = medirAlgoritmo(bubbleSort, datos, porAnio);
      const rSelect = medirAlgoritmo(selectionSort, datos, porAnio);
      const rInsert = medirAlgoritmo(insertionSort, datos, porAnio);
      const rMerge = medirAlgoritmo(mergeSort, datos, porAnio);
      const rQuick = medirAlgoritmo(quickSortPivoteAleatorio, datos, porAnio);
      const rNativo = medirSortNativo(datos, porAnio);

      const todosOk =
        rBubble.verificado === "OK" &&
        rSelect.verificado === "OK" &&
        rInsert.verificado === "OK" &&
        rMerge.verificado === "OK" &&
        rQuick.verificado === "OK" &&
        rNativo.verificado === "OK";

      filasResumen.push({
        n,
        Estado: estado,
        "Bubble (ms)": rBubble.tiempoMs,
        "Select (ms)": rSelect.tiempoMs,
        "Insert (ms)": rInsert.tiempoMs,
        "Merge (ms)": rMerge.tiempoMs,
        "QuickRand (ms)": rQuick.tiempoMs,
        "sort() ref (ms)": rNativo.tiempoMs,
        EstadoOrden: todosOk ? "OK" : "FALLA",
      });
    }
  }
  console.table(filasResumen);

  // Detalle de comparaciones e intercambios para n = 2.000 (MiniReto 6)
  imprimirSeccion("5. DETALLE COMPARACIONES E INTERCAMBIOS PARA n = 2.000 (MiniReto 6)");
  const nDetalle = 2000;
  const estadosDetalle = [
    { estado: "Aleatorio", datos: generarCatalogo(nDetalle) },
    { estado: "Ordenado", datos: generarOrdenadoPorAnio(nDetalle) },
    { estado: "Invertido", datos: generarInvertidoPorAnio(nDetalle) },
    { estado: "Casi ordenado (15)", datos: casiOrdenado(nDetalle, 15) },
  ];
  const filasDetalle = [];
  for (let i = 0; i < estadosDetalle.length; i++) {
    const { estado, datos } = estadosDetalle[i];
    const algoritmos = [
      ["Bubble (opt)", bubbleSort],
      ["Selection", selectionSort],
      ["Insertion", insertionSort],
      ["Merge", mergeSort],
      ["Quick (aleat.)", quickSortPivoteAleatorio],
    ];
    for (let a = 0; a < algoritmos.length; a++) {
      const [nombre, fn] = algoritmos[a];
      const m = medirAlgoritmo(fn, datos, porAnio);
      filasDetalle.push({
        Estado: estado,
        Algoritmo: nombre,
        Comparaciones: m.comparaciones,
        Intercambios: m.intercambios,
        "Tiempo (ms)": m.tiempoMs,
        Verificado: m.verificado,
      });
    }
  }
  console.table(filasDetalle);
}

/* ==========================================================================
 *  SECCIÓN 4: ESCALA GRANDE (1.000, 10.000 y 100.000 libros — MiniRetos 9, 10, 12)
 * ========================================================================== */
function experimentoGranEscala() {
  imprimirSeccion("6. ESCALA GRANDE: 5 ALGORITMOS (1.000, 10.000 y 100.000 libros por ISBN)");

  // Prueba unitaria de mezclar() por separado (MiniReto 9)
  const mezclaPrueba = mezclar(
    [1924, 1967, 1999],
    [1988, 2002, 2006],
    (a, b) => a - b
  );
  console.log(`Prueba aislada de mezclar(): [${mezclaPrueba.join(", ")}]\n`);

  const filasEscala = [];
  const tamanios = [1000, 10000, 100000];

  for (let t = 0; t < tamanios.length; t++) {
    const n = tamanios[t];
    const datos = generarCatalogo(n);
    const limiteNLogN = Math.round(n * Math.log2(n));

    if (n <= 10000) {
      const basicos = [
        ["Bubble Sort (opt)", bubbleSort],
        ["Selection Sort", selectionSort],
        ["Insertion Sort", insertionSort],
      ];
      for (let b = 0; b < basicos.length; b++) {
        const [nombre, fn] = basicos[b];
        const m = medirAlgoritmo(fn, datos, porIsbn);
        filasEscala.push({
          n: n.toLocaleString("es-CO"),
          Algoritmo: nombre,
          Comparaciones: m.comparaciones.toLocaleString("es-CO"),
          "n·log₂(n)": limiteNLogN.toLocaleString("es-CO"),
          "Tiempo (ms)": m.tiempoMs,
          Verificado: m.verificado,
        });
      }
    }

    const avanzados = [
      ["Merge Sort", mergeSort],
      ["Quick Sort (aleatorio)", quickSortPivoteAleatorio],
      ["Quick Sort (mediana 3)", quickSortMedianaDeTres],
    ];
    for (let a = 0; a < avanzados.length; a++) {
      const [nombre, fn] = avanzados[a];
      const m = medirAlgoritmo(fn, datos, porIsbn);
      filasEscala.push({
        n: n.toLocaleString("es-CO"),
        Algoritmo: nombre,
        Comparaciones: m.comparaciones.toLocaleString("es-CO"),
        "n·log₂(n)": limiteNLogN.toLocaleString("es-CO"),
        "Tiempo (ms)": m.tiempoMs,
        Verificado: m.verificado,
      });
    }

    const nat = medirSortNativo(datos, porIsbn);
    filasEscala.push({
      n: n.toLocaleString("es-CO"),
      Algoritmo: "Array.sort() (ref)",
      Comparaciones: "N/A",
      "n·log₂(n)": limiteNLogN.toLocaleString("es-CO"),
      "Tiempo (ms)": nat.tiempoMs,
      Verificado: nat.verificado,
    });
  }

  console.table(filasEscala);

  // Peor caso de Quick Sort con pivote fijo en 10.000 libros ya ordenados (MiniReto 10)
  imprimirSeccion("7. QUICK SORT: PEOR CASO CON PIVOTE FIJO VS. PIVOTE ALEATORIO (n = 10.000)");
  const nQuick = 10000;
  const aleatorios = generarCatalogo(nQuick);
  const ordenados = generarOrdenadoPorIsbn(nQuick);

  const filasQuick = [
    {
      Versión: "Quick Sort (último elem.)",
      Datos: "Aleatorios (10.000)",
      ...medirAlgoritmo(quickSort, aleatorios, porIsbn),
    },
    {
      Versión: "Quick Sort (último elem.)",
      Datos: "Ya ordenados (10.000) — PEOR CASO O(n²)",
      ...medirAlgoritmo(quickSort, ordenados, porIsbn),
    },
    {
      Versión: "Quick Sort (pivote aleatorio)",
      Datos: "Ya ordenados (10.000) — CORREGIDO O(n log n)",
      ...medirAlgoritmo(quickSortPivoteAleatorio, ordenados, porIsbn),
    },
    {
      Versión: "Quick Sort (mediana de tres)",
      Datos: "Ya ordenados (10.000) — CORREGIDO O(n log n)",
      ...medirAlgoritmo(quickSortMedianaDeTres, ordenados, porIsbn),
    },
  ];
  console.table(filasQuick);
}

/* ==========================================================================
 *  SECCIÓN 5: EXPERIMENTO DE ESTABILIDAD (MiniRetos 7, 9 y 10)
 * ========================================================================== */
function experimentoEstabilidad() {
  imprimirSeccion("8. EXPERIMENTO DE ESTABILIDAD EN DOS PASOS (Título → Autor)");

  // Resultado esperado de referencia (usando porAutorYTitulo)
  const esperado = mergeSort(muestraEstabilidad, porAutorYTitulo).ordenado.map(
    (l) => `${l.autor} | ${l.titulo}`
  );

  const algoritmos = [
    ["Bubble Sort", bubbleSort],
    ["Selection Sort", selectionSort],
    ["Insertion Sort", insertionSort],
    ["Merge Sort", mergeSort],
    ["Quick Sort (Lomuto)", quickSort],
  ];

  const filasEstabilidad = [];

  for (let i = 0; i < algoritmos.length; i++) {
    const [nombre, fn] = algoritmos[i];
    // Verificación con comparador compuesto porAutorYTitulo
    const directo = fn(muestraEstabilidad, porAutorYTitulo).ordenado.map(
      (l) => `${l.autor} | ${l.titulo}`
    );
    const directoOk = JSON.stringify(directo) === JSON.stringify(esperado);

    // Método del bibliotecario en 2 pasos: 1) por título, 2) solo por autor
    const paso1 = fn(muestraEstabilidad, porTitulo).ordenado;
    const paso2 = fn(paso1, porAutor).ordenado;
    const resultado2Pasos = paso2.map((l) => `${l.autor} | ${l.titulo}`);
    const estable = JSON.stringify(resultado2Pasos) === JSON.stringify(esperado);

    const ordenMario = paso2
      .filter((l) => l.autor === "Mario Mendoza")
      .map((l) => l.titulo)
      .join(" → ");

    filasEstabilidad.push({
      Algoritmo: nombre,
      "porAutorYTitulo": directoOk ? "OK" : "FALLA",
      "Orden Mario Mendoza (2 pasos)": ordenMario,
      "¿Estable?": estable ? "SÍ (ESTABLE)" : "NO (INESTABLE)",
    });
  }

  console.table(filasEstabilidad);

  // Verificación de invertir(porAnio)
  const muestraInvertida = mergeSort(muestra, invertir(porAnio)).ordenado;
  console.log(
    `Verificación invertir(porAnio): [${muestraInvertida.map((l) => l.anio).join(", ")}] → ${
      estaOrdenado(muestraInvertida, invertir(porAnio)) ? "OK" : "FALLA"
    }`
  );
}

/* ==========================================================================
 *  SECCIÓN 6: TOP-K — O(n log n) VS. O(k·n) (MiniReto 11)
 * ========================================================================== */
function experimentoTopK() {
  imprimirSeccion("9. RANKING TOP-K: MERGE SORT O(n log n) VS. SELECCIÓN PARCIAL O(k·n)");
  const n = 10000;
  const catalogo = generarCatalogo(n);
  const valoresK = [10, 5000];
  const filas = [];

  for (let i = 0; i < valoresK.length; i++) {
    const k = valoresK[i];

    const t0Merge = performance.now();
    const resMerge = topPrestadosConMetricas(catalogo, k);
    const msMerge = Number((performance.now() - t0Merge).toFixed(2));

    const t0Sel = performance.now();
    const resSel = topPrestadosSeleccionConMetricas(catalogo, k);
    const msSel = Number((performance.now() - t0Sel).toFixed(2));

    // Verificar que los valores de préstamos coinciden en todas las k posiciones
    let iguales = resMerge.libros.length === k && resSel.libros.length === k;
    for (let j = 0; j < k && iguales; j++) {
      if (resMerge.libros[j].prestamos !== resSel.libros[j].prestamos) {
        iguales = false;
      }
    }

    filas.push({
      "n / k": `${n.toLocaleString("es-CO")} / k=${k}`,
      "MergeSort Comp.": resMerge.comparaciones.toLocaleString("es-CO"),
      "MergeSort (ms)": msMerge,
      "Selección Comp.": resSel.comparaciones.toLocaleString("es-CO"),
      "Selección (ms)": msSel,
      "Más rápido": msSel < msMerge ? "Selección O(k·n)" : "Merge Sort O(n log n)",
      Coinciden: iguales ? "OK" : "FALLA",
    });
  }

  console.table(filas);
}

function ejecutarLaboratorio() {
  console.log("=========================================================================");
  console.log("  LIBRO ABIERTO v1.0 — LABORATORIO COMPLETO DE RENDIMIENTO");
  console.log("=========================================================================");

  experimentoBusquedas();
  experimentoBubble();
  experimentoBasicosYAvanzados();
  experimentoGranEscala();
  experimentoEstabilidad();
  experimentoTopK();

  console.log("\nLaboratorio finalizado correctamente. Todas las verificaciones completadas.");
}

if (require.main === module) {
  ejecutarLaboratorio();
}

module.exports = {
  ejecutarLaboratorio,
};
