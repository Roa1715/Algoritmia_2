"use strict";

const { performance } = require("perf_hooks");
const { muestra, muestraEstabilidad } = require("./muestra");
const { generarCatalogo } = require("./generador");
const {
  buscarPorTitulo,
  buscarPorAutor,
  buscarPorPalabra,
  buscarPorIsbn,
  buscarPorIsbnRecursivo,
  primeraPosicionIsbn,
  contarEjemplaresIsbn,
  autocompletar,
} = require("./busqueda");
const {
  porAnio,
  porIsbn,
  porTitulo,
  porAutorYTitulo,
  invertir,
  estaOrdenado,
  insertionSort,
  mergeSort,
  topPrestados,
} = require("./ordenamiento");

const TOTAL_CATALOGO = 10000;
const SEDES_MUESTRA = [
  "Biblioteca Itagüí",
  "Biblioteca Envigado",
  "Biblioteca Bello",
  "Biblioteca Sabaneta",
  "Biblioteca Medellín Centro",
];

function construirCatalogoUnificado() {
  const isbnsMuestra = muestra.map((libro) => libro.isbn);
  // Reservamos 8 espacios para la muestra oficial y 3 copias adicionales en sedes
  const sinteticos = generarCatalogo(TOTAL_CATALOGO - muestra.length - 3, {
    excluirIsbns: isbnsMuestra,
  });

  const librosMuestra = muestra.map((libro, idx) => ({
    ...libro,
    sede: SEDES_MUESTRA[idx % SEDES_MUESTRA.length],
  }));

  // 3 ejemplares adicionales de "Cien años de soledad" en otras sedes (4 copias en total)
  const copiasEnSedes = [1, 2, 3].map((i) => ({
    ...muestra[0],
    sede: SEDES_MUESTRA[i],
  }));

  return [...librosMuestra, ...sinteticos, ...copiasEnSedes];
}

function ejecutarDemostracion() {
  console.log("=========================================================================");
  console.log("  CATÁLOGO LIBRO ABIERTO v1.0 — RED DE BIBLIOTECAS DEL VALLE DE ABURRÁ");
  console.log("  Motor 100% propio (cero dependencias externas, cero Array.sort nativo)");
  console.log("=========================================================================\n");

  // 1. Carga y preparación de índices con Merge Sort propio
  const catalogo = construirCatalogoUnificado();

  const t0Isbn = performance.now();
  const resOrdenIsbn = mergeSort(catalogo, porIsbn);
  const tIsbnMs = (performance.now() - t0Isbn).toFixed(2);
  const catalogoPorIsbn = resOrdenIsbn.ordenado;

  const t0Titulo = performance.now();
  const resOrdenTitulo = mergeSort(catalogo, porTitulo);
  const tTituloMs = (performance.now() - t0Titulo).toFixed(2);
  const catalogoPorTitulo = resOrdenTitulo.ordenado;

  console.log("1. PREPARACIÓN DE ÍNDICES CON MERGE SORT PROPIO — O(n log n)");
  console.log(`   - Libros cargados en catálogo : ${catalogo.length.toLocaleString("es-CO")}`);
  console.log(
    `   - Índice por ISBN   : ${resOrdenIsbn.comparaciones.toLocaleString("es-CO")} comparaciones | ${tIsbnMs} ms | Ordenado: ${estaOrdenado(catalogoPorIsbn, porIsbn) ? "OK" : "FALLA"}`
  );
  console.log(
    `   - Índice por título : ${resOrdenTitulo.comparaciones.toLocaleString("es-CO")} comparaciones | ${tTituloMs} ms | Ordenado: ${estaOrdenado(catalogoPorTitulo, porTitulo) ? "OK" : "FALLA"}`
  );

  // 2. Reporte integrado de consultas (lineales y binarias)
  console.log("\n2. REPORTE DE CONSULTAS DEL BUSCADOR");

  const qTitulo = buscarPorTitulo(catalogo, "  delirio  ");
  const qTituloInex = buscarPorTitulo(catalogo, "Tratado inexistente de 2099");
  const qAutor = buscarPorAutor(catalogo, "Gabriel García Márquez");
  const qPalabra = buscarPorPalabra(catalogo, "soledad");

  const isbnObjetivo = "9789587434477"; // Satanás
  const qIsbnIter = buscarPorIsbn(catalogoPorIsbn, isbnObjetivo);
  const qIsbnRec = buscarPorIsbnRecursivo(catalogoPorIsbn, isbnObjetivo);
  const qIsbnInex = buscarPorIsbn(catalogoPorIsbn, "9789589999999");

  const isbnDuplicado = "9789584295125"; // Cien años de soledad (4 ejemplares)
  const primeraPos = primeraPosicionIsbn(catalogoPorIsbn, isbnDuplicado);
  const qEjemplares = contarEjemplaresIsbn(catalogoPorIsbn, isbnDuplicado);

  const reporteConsultas = [
    {
      Consulta: 'Título exacto: "  delirio  "',
      Algoritmo: "Búsqueda lineal (retorno temprano)",
      Complejidad: "O(n)",
      Resultado: qTitulo.libro
        ? `${qTitulo.libro.titulo} (${qTitulo.libro.autor})`
        : "No encontrado",
      Comparaciones: qTitulo.comparaciones,
    },
    {
      Consulta: 'Título inexistente: "Tratado inexistente..."',
      Algoritmo: "Búsqueda lineal (peor caso)",
      Complejidad: "O(n)",
      Resultado: qTituloInex.libro ? qTituloInex.libro.titulo : "null (no existe)",
      Comparaciones: qTituloInex.comparaciones,
    },
    {
      Consulta: 'Autor: "Gabriel García Márquez"',
      Algoritmo: "Búsqueda lineal completa",
      Complejidad: "Θ(n)",
      Resultado: `${qAutor.libros.length} registro(s) encontrado(s)`,
      Comparaciones: qAutor.comparaciones,
    },
    {
      Consulta: 'Palabra en título: "soledad"',
      Algoritmo: "Búsqueda lineal completa",
      Complejidad: "Θ(n)",
      Resultado: `${qPalabra.libros.length} libro(s) coincidente(s)`,
      Comparaciones: qPalabra.comparaciones,
    },
    {
      Consulta: `ISBN existente: ${isbnObjetivo}`,
      Algoritmo: "Búsqueda binaria iterativa",
      Complejidad: "O(log n)",
      Resultado: qIsbnIter.libro ? qIsbnIter.libro.titulo : "null",
      Comparaciones: qIsbnIter.comparaciones,
    },
    {
      Consulta: `ISBN existente: ${isbnObjetivo}`,
      Algoritmo: "Búsqueda binaria recursiva",
      Complejidad: "O(log n)",
      Resultado: qIsbnRec.libro ? qIsbnRec.libro.titulo : "null",
      Comparaciones: qIsbnRec.comparaciones,
    },
    {
      Consulta: "ISBN inexistente: 9789589999999",
      Algoritmo: "Búsqueda binaria iterativa",
      Complejidad: "O(log n)",
      Resultado: qIsbnInex.libro ? qIsbnInex.libro.titulo : "null (no existe)",
      Comparaciones: qIsbnInex.comparaciones,
    },
    {
      Consulta: `Ejemplares en sedes: ${isbnDuplicado}`,
      Algoritmo: "Binaria límite inferior + conteo",
      Complejidad: "O(log n + c)",
      Resultado: `${qEjemplares.cantidad} copias desde pos ${primeraPos}`,
      Comparaciones: qEjemplares.comparaciones,
    },
  ];

  console.table(reporteConsultas);
  console.log(
    `   Verificación iterativa vs. recursiva: ${
      qIsbnIter.libro &&
      qIsbnRec.libro &&
      qIsbnIter.libro.isbn === qIsbnRec.libro.isbn &&
      qIsbnIter.comparaciones === qIsbnRec.comparaciones
        ? "COINCIDEN EXACTAMENTE"
        : "DIFERENCIA"
    }`
  );
  console.log(
    `   Sedes con "${qEjemplares.ejemplares[0].titulo}": ${qEjemplares.ejemplares
      .map((e) => e.sede)
      .join(", ")}`
  );

  // 3. Ranking "Lo que más lee el Valle" — Top 10 más prestados
  console.log('\n3. CAMPAÑA "LO QUE MÁS LEE EL VALLE" — TOP 10 LIBROS MÁS PRESTADOS');
  const top10 = topPrestados(catalogo, 10);
  console.table(
    top10.map((libro, i) => ({
      Puesto: i + 1,
      Título: libro.titulo,
      Autor: libro.autor,
      Año: libro.anio,
      Préstamos: libro.prestamos,
      ISBN: libro.isbn,
    }))
  );

  // 4. Autocompletar del buscador — O(log n + k) (4 casos: frecuente, único, sin resultados, vacío)
  console.log("\n4. AUTOCOMPLETAR DEL BUSCADOR — O(log n + k)");
  const pruebasAutocompletar = [
    { caso: "Prefijo frecuente", prefijo: "la ca", max: 5 },
    { caso: "Prefijo con un solo resultado", prefijo: "el olvido", max: 5 },
    { caso: "Prefijo sin resultados", prefijo: "zzz", max: 5 },
    { caso: "Cadena vacía (caso borde)", prefijo: "", max: 5 },
  ];

  for (let i = 0; i < pruebasAutocompletar.length; i++) {
    const prueba = pruebasAutocompletar[i];
    const res = autocompletar(catalogoPorTitulo, prueba.prefijo, prueba.max);
    console.log(
      `\n   [${prueba.caso}] Prefijo: "${prueba.prefijo}" → ${res.sugerencias.length} sugerencia(s) | ${res.comparaciones} comparaciones (pos inicial: ${res.posicionInicial})`
    );
    if (res.sugerencias.length > 0) {
      for (let j = 0; j < res.sugerencias.length; j++) {
        const s = res.sugerencias[j];
        console.log(`      ${j + 1}. ${s.titulo} — ${s.autor} (${s.anio})`);
      }
    } else {
      console.log("      (Sin sugerencias)");
    }
  }

  // 5. Exhibición "Un siglo de literatura colombiana" (lista pequeña → Insertion Sort)
  console.log('\n5. EXHIBICIÓN "UN SIGLO DE LITERATURA COLOMBIANA" (Insertion Sort por año)');
  const exhibicionAsc = insertionSort(muestra, porAnio);
  console.table(
    exhibicionAsc.ordenado.map((libro) => ({
      Año: libro.anio,
      Título: libro.titulo,
      Autor: libro.autor,
      Préstamos: libro.prestamos,
    }))
  );
  console.log(
    `   Comparaciones: ${exhibicionAsc.comparaciones} | Desplazamientos: ${exhibicionAsc.intercambios} | Ordenado: ${estaOrdenado(exhibicionAsc.ordenado, porAnio) ? "OK" : "FALLA"}`
  );

  const exhibicionDesc = insertionSort(muestra, invertir(porAnio));
  console.log(
    `   Más reciente primero con invertir(porAnio): ${exhibicionDesc.ordenado[0].titulo} (${exhibicionDesc.ordenado[0].anio}) → ${exhibicionDesc.ordenado[exhibicionDesc.ordenado.length - 1].titulo} (${exhibicionDesc.ordenado[exhibicionDesc.ordenado.length - 1].anio})`
  );

  // 6. Inventario por autor y título (comparador compuesto)
  console.log("\n6. INVENTARIO POR AUTOR Y TÍTULO (muestraEstabilidad con porAutorYTitulo)");
  const inventario = mergeSort(muestraEstabilidad, porAutorYTitulo);
  console.table(
    inventario.ordenado.map((libro) => ({
      Autor: libro.autor,
      Título: libro.titulo,
      Año: libro.anio,
    }))
  );

  console.log("Demostración completa de Libro Abierto v1.0 finalizada sin errores.");
}

if (require.main === module) {
  ejecutarDemostracion();
}

module.exports = {
  construirCatalogoUnificado,
  ejecutarDemostracion,
};
