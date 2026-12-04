'use strict';

const assert = require('assert');
const {
  NodoArbol,
  formatearArbol,
  contarNodos,
  contarHojas,
  altura: alturaGeneral,
} = require('../src/estructuras/NodoArbol');
const { ArbolBusqueda } = require('../src/estructuras/ArbolBusqueda');
const { Cola } = require('../src/estructuras/Cola');
const { Grafo, GrafoDirigido } = require('../src/estructuras/Grafo');
const {
  construirArbolJerarquia,
  construirPlanMantenimientoOriginal,
  construirPlanMantenimientoCorregido,
  DEPENDENCIAS_MANTENIMIENTO_CORREGIDO,
} = require('../src/dominio/datosRed');
const {
  construirIndice,
  construirIndiceDegenerado,
} = require('../src/dominio/indice');
const { construirRed } = require('../src/dominio/red');
const { PlanificadorRutaPaisa } = require('../src/dominio/planificador');
const {
  VALIDACIONES_EJEMPLO,
  validacionesDuplicadas,
  montoACorregir,
} = require('../src/retos/duplicados');
const {
  POR_MINUTO,
  horaPico,
  generarValidaciones,
  estacionesMasUsadas,
  estacionesMasUsadasTopK,
} = require('../src/retos/demanda');

let totalPruebas = 0;
let totalAprobadas = 0;
let totalFallidas = 0;

/**
 * Ejecuta una prueba unitaria o de integración e imprime "OK" o "FALLA".
 * @param {string} nombre Descripción de la prueba.
 * @param {() => void} fn Cuerpo de la prueba con aserciones.
 */
function probar(nombre, fn) {
  totalPruebas += 1;
  try {
    fn();
    totalAprobadas += 1;
    console.log(`[OK]    ${nombre}`);
  } catch (error) {
    totalFallidas += 1;
    console.error(`[FALLA] ${nombre}`);
    console.error(`        Detalle: ${error.message}`);
  }
}

console.log('==========================================================');
console.log('   SUITE DE PRUEBAS AUTOMATIZADAS — RUTA PAISA v1.0');
console.log('==========================================================\n');

// ---------------------------------------------------------------------------
// 1. Árbol general (MiniReto 1)
// ---------------------------------------------------------------------------
probar('Árbol general (normal): 29 nodos, 23 hojas, altura 4 y 3 niveles de sangría', () => {
  const raiz = construirArbolJerarquia();
  assert.strictEqual(contarNodos(raiz), 29);
  assert.strictEqual(contarHojas(raiz), 23);
  assert.strictEqual(alturaGeneral(raiz), 4);
  const lineas = formatearArbol(raiz);
  assert.strictEqual(lineas.length, 29);
  assert.strictEqual(lineas[0], 'Red Ruta Paisa');
  assert.ok(lineas.some((l) => l === '  └─ Línea A'));
  assert.ok(lineas.some((l) => l === '    └─ San Antonio (50)'));
  assert.ok(lineas.some((l) => l === '      └─ Bicicletas públicas'));
});

probar('Árbol general (borde): árbol vacío, hoja única y validación de tipo en agregarHijo', () => {
  assert.strictEqual(contarNodos(null), 0);
  assert.strictEqual(contarHojas(null), 0);
  assert.strictEqual(alturaGeneral(null), 0);
  const solo = new NodoArbol('Único');
  assert.strictEqual(contarNodos(solo), 1);
  assert.strictEqual(contarHojas(solo), 1);
  assert.strictEqual(alturaGeneral(solo), 1);
  assert.throws(() => solo.agregarHijo('no-es-nodo'), TypeError);
});

// ---------------------------------------------------------------------------
// 2. Árbol binario de búsqueda y recorridos (MiniRetos 2, 3 y 4)
// ---------------------------------------------------------------------------
probar('BST (normal): buscar(50) en 1 comparación y buscar(59) en 7 comparaciones', () => {
  const indice = construirIndice();
  const r50 = indice.buscar(50);
  const r59 = indice.buscar(59);
  const r10 = indice.buscar(10);
  assert.deepStrictEqual(r50, { estacion: 'San Antonio', comparaciones: 1 });
  assert.deepStrictEqual(r59, { estacion: 'San Javier', comparaciones: 7 });
  assert.deepStrictEqual(r10, { estacion: 'Niquía', comparaciones: 4 });
});

probar('BST (borde): código inexistente 33, política de duplicados y árbol vacío', () => {
  const indice = construirIndice();
  const r33 = indice.buscar(33);
  assert.strictEqual(r33.estacion, null);
  assert.strictEqual(r33.comparaciones, 4);

  // Política de duplicados: actualiza el nombre sin duplicar el nodo.
  const insertado = indice.insertar(50, 'San Antonio Central');
  assert.strictEqual(insertado, false);
  assert.strictEqual(indice.buscar(50).estacion, 'San Antonio Central');
  assert.strictEqual(indice.inorden().length, 20);

  const vacio = new ArbolBusqueda();
  assert.deepStrictEqual(vacio.buscar(50), { estacion: null, comparaciones: 0 });
  assert.strictEqual(vacio.minimo(), null);
  assert.strictEqual(vacio.maximo(), null);
  assert.strictEqual(vacio.altura(), 0);
  assert.strictEqual(vacio.contarHojas(), 0);
  assert.deepStrictEqual(vacio.rango(10, 30), []);
});

probar('BST recorridos y métricas: inorden, reconstrucción preorden, postorden, altura 7 y 8 hojas', () => {
  const indice = construirIndice();
  const inorden = indice.inorden().map((n) => n.codigo);
  assert.deepStrictEqual(inorden, [
    10, 20, 25, 27, 29, 30, 35, 40, 45, 50,
    52, 54, 56, 58, 59, 60, 65, 70, 80, 90,
  ]);

  // Exportar con preorden y reconstruir árbol idéntico
  const pre = indice.preorden();
  const clon = new ArbolBusqueda();
  for (const item of pre) {
    clon.insertar(item.codigo, item.estacion);
  }
  assert.deepStrictEqual(clon.preorden(), pre);
  assert.deepStrictEqual(clon.inorden(), indice.inorden());
  assert.deepStrictEqual(clon.postorden(), indice.postorden());

  // Conteo con postorden
  let conteoPost = 0;
  indice.postorden(() => {
    conteoPost += 1;
  });
  assert.strictEqual(conteoPost, 20);
  assert.strictEqual(indice.altura(), 7);
  assert.strictEqual(indice.contarHojas(), 8);
});

probar('BST consultas: minimo (Niquía), maximo (La Estrella), rango [10, 30] y rango invertido', () => {
  const indice = construirIndice();
  assert.deepStrictEqual(indice.minimo(), { codigo: 10, estacion: 'Niquía' });
  assert.deepStrictEqual(indice.maximo(), { codigo: 90, estacion: 'La Estrella' });

  const zonaNorte = indice.rango(10, 30).map((e) => e.estacion);
  assert.deepStrictEqual(zonaNorte, [
    'Niquía',
    'Bello',
    'Acevedo',
    'Andalucía',
    'Santo Domingo',
    'Caribe',
  ]);
  assert.deepStrictEqual(indice.rango(30, 10), []);
});

probar('BST degenerado: orden ascendente produce altura 20 y búsqueda O(n)', () => {
  const deg = construirIndiceDegenerado();
  assert.strictEqual(deg.altura(), 20);
  assert.strictEqual(deg.contarHojas(), 1);
  assert.deepStrictEqual(deg.buscar(59), { estacion: 'San Javier', comparaciones: 15 });
  assert.deepStrictEqual(deg.buscar(90), { estacion: 'La Estrella', comparaciones: 20 });
});

// ---------------------------------------------------------------------------
// 3. Cola O(1) (MiniReto 7)
// ---------------------------------------------------------------------------
probar('Cola FIFO (normal y borde): encolar, desencolar en orden y cola vacía', () => {
  const cola = new Cola();
  assert.strictEqual(cola.estaVacia(), true);
  assert.strictEqual(cola.desencolar(), undefined);
  assert.strictEqual(cola.frente(), undefined);

  cola.encolar(10);
  cola.encolar(20);
  cola.encolar(30);
  assert.strictEqual(cola.tamanio(), 3);
  assert.strictEqual(cola.frente(), 10);
  assert.strictEqual(cola.desencolar(), 10);
  assert.strictEqual(cola.desencolar(), 20);
  assert.strictEqual(cola.desencolar(), 30);
  assert.strictEqual(cola.estaVacia(), true);
  assert.strictEqual(cola.desencolar(), undefined);
});

// ---------------------------------------------------------------------------
// 4. Grafo no dirigido, DFS, cierres y BFS (MiniRetos 5, 6 y 7)
// ---------------------------------------------------------------------------
probar('Grafo no dirigido (normal y borde): 20 estaciones, 21 aristas, transbordos y no duplicación', () => {
  const red = construirRed();
  assert.strictEqual(red.totalEstaciones(), 20);
  assert.strictEqual(red.totalAristas(), 21);
  assert.deepStrictEqual(red.estacionesTransbordo(), [30, 40, 50, 56, 65]);

  // Intentar duplicar arista existente y auto-bucle no debe alterar contadores
  red.conectar(10, 20, 'A');
  red.conectar(10, 10, 'A');
  assert.strictEqual(red.totalAristas(), 21);
  assert.strictEqual(red.grado(999), 0);
  assert.deepStrictEqual(red.vecinos(999), []);
});

probar('DFS recursivo e iterativo: 20 estaciones alcanzables e igualdad de conjuntos', () => {
  const red = construirRed();
  const rec = red.dfs(29);
  const iter = red.dfsIterativo(29);
  assert.strictEqual(rec.length, 20);
  assert.strictEqual(iter.length, 20);
  assert.deepStrictEqual(
    [...rec].sort((a, b) => a - b),
    [...iter].sort((a, b) => a - b)
  );
  // Caso borde: iniciar desde estación cerrada o inexistente
  assert.deepStrictEqual(red.dfs(56, new Set([56])), []);
  assert.deepStrictEqual(red.dfsIterativo(999), []);
});

probar('Componentes y estaciones críticas: cierre de Estadio aísla Floresta y San Javier', () => {
  const red = construirRed();
  const compsSinEstadio = red.componentes(new Set([56]));
  assert.strictEqual(compsSinEstadio.length, 2);
  const aislado = compsSinEstadio.find((c) => c.length === 2);
  assert.deepStrictEqual(aislado, [58, 59]);

  const criticas = red.estacionesCriticas();
  assert.deepStrictEqual(
    criticas.map((c) => c.codigo),
    [20, 25, 27, 30, 35, 40, 56, 58, 65, 70, 80]
  );
  const caribe = criticas.find((c) => c.codigo === 30);
  assert.strictEqual(caribe.componentes.length, 3);
});

probar('BFS rutaMasCorta (normal): Niquía->San Javier (7), Santo Domingo->Poblado (8 y 10 sin Estadio)', () => {
  const red = construirRed();

  const r1 = red.rutaMasCorta(10, 59);
  assert.ok(r1);
  assert.strictEqual(r1.paradas, 7);
  assert.deepStrictEqual(r1.camino, [10, 20, 30, 35, 40, 56, 58, 59]);
  assert.ok(r1.tramos.some((t) => t.desde === 40 && t.hasta === 56 && t.linea === 'T'));

  const r2 = red.rutaMasCorta(29, 70);
  assert.ok(r2);
  assert.strictEqual(r2.paradas, 8);
  assert.deepStrictEqual(r2.camino, [29, 27, 25, 30, 35, 40, 56, 65, 70]);

  const r2SinEstadio = red.rutaMasCorta(29, 70, new Set([56]));
  assert.ok(r2SinEstadio);
  assert.strictEqual(r2SinEstadio.paradas, 10);
  assert.deepStrictEqual(r2SinEstadio.camino, [29, 27, 25, 30, 35, 40, 45, 50, 60, 65, 70]);

  const r3 = red.rutaMasCorta(90, 58);
  assert.ok(r3);
  assert.strictEqual(r3.paradas, 5);
});

probar('BFS rutaMasCorta (borde): origen=destino, estación inexistente y destino inalcanzable', () => {
  const red = construirRed();
  assert.deepStrictEqual(red.rutaMasCorta(50, 50), { camino: [50], tramos: [], paradas: 0 });
  assert.strictEqual(red.rutaMasCorta(10, 999), null);
  assert.strictEqual(red.rutaMasCorta(10, 59, new Set([56])), null);
  assert.strictEqual(red.rutaMasCorta(56, 50, new Set([56])), null);
});

// ---------------------------------------------------------------------------
// 5. Planificador integrado (MiniRetos 8 y 12)
// ---------------------------------------------------------------------------
probar('Planificador integrado (normal y borde): transbordos, cierres y validación de códigos', () => {
  const planificador = new PlanificadorRutaPaisa();

  const viaje = planificador.planificarViaje(10, 59);
  assert.strictEqual(viaje.ok, true);
  assert.strictEqual(viaje.paradas, 7);
  assert.strictEqual(viaje.transbordos.length, 2);
  assert.strictEqual(viaje.transbordos[0].estacionCodigo, 40);
  assert.strictEqual(viaje.transbordos[0].deLinea, 'A');
  assert.strictEqual(viaje.transbordos[0].aLinea, 'T');
  assert.strictEqual(viaje.transbordos[1].estacionCodigo, 56);
  assert.strictEqual(viaje.transbordos[1].deLinea, 'T');
  assert.strictEqual(viaje.transbordos[1].aLinea, 'B');

  const imposible = planificador.planificarViaje(10, 59, [56]);
  assert.strictEqual(imposible.ok, false);
  assert.strictEqual(imposible.motivo, 'INALCANZABLE');

  const inexistente = planificador.planificarViaje(10, 33);
  assert.strictEqual(inexistente.ok, false);
  assert.strictEqual(inexistente.motivo, 'DESTINO_INEXISTENTE');

  assert.strictEqual(planificador.listarEstaciones().length, 20);
  assert.strictEqual(planificador.consultarRango(10, 30).length, 6);
  assert.strictEqual(planificador.analizarEstacionesCriticas().length, 11);
});

// ---------------------------------------------------------------------------
// 6. Grafo dirigido y mantenimiento (MiniReto 11)
// ---------------------------------------------------------------------------
probar('GrafoDirigido (normal): detecta ciclo T3->T4->T5->T3 y ordena plan corregido', () => {
  const orig = construirPlanMantenimientoOriginal();
  const diagOrig = orig.tieneCiclo();
  assert.strictEqual(diagOrig.hayCiclo, true);
  assert.deepStrictEqual(diagOrig.ciclo, ['T3', 'T4', 'T5', 'T3']);
  assert.strictEqual(orig.ordenDeEjecucion(), null);

  const corr = construirPlanMantenimientoCorregido();
  assert.strictEqual(corr.tieneCiclo().hayCiclo, false);
  const orden = corr.ordenDeEjecucion();
  assert.ok(Array.isArray(orden));
  assert.strictEqual(orden.length, 6);

  // Verificar que todas las dependencias se respetan
  const posicion = new Map(orden.map((id, i) => [id, i]));
  for (const [req, tarea] of DEPENDENCIAS_MANTENIMIENTO_CORREGIDO) {
    assert.ok(
      posicion.get(req) < posicion.get(tarea),
      `Dependencia violada: ${req} debe ir antes de ${tarea}`
    );
  }
});

probar('GrafoDirigido (borde): grafo vacío y auto-dependencia cíclica', () => {
  const vacio = new GrafoDirigido();
  assert.deepStrictEqual(vacio.tieneCiclo(), { hayCiclo: false, ciclo: [] });
  assert.deepStrictEqual(vacio.ordenDeEjecucion(), []);

  const auto = new GrafoDirigido();
  auto.agregarDependencia('A', 'A');
  const diag = auto.tieneCiclo();
  assert.strictEqual(diag.hayCiclo, true);
  assert.deepStrictEqual(diag.ciclo, ['A', 'A']);
  assert.strictEqual(auto.ordenDeEjecucion(), null);
});

// ---------------------------------------------------------------------------
// 7. Simulacro I: validaciones duplicadas (MiniReto 9)
// ---------------------------------------------------------------------------
probar('Duplicados (normal y borde): detecta 2 duplicados ($6.000), ignora T-205 y maneja vacío', () => {
  const dups = validacionesDuplicadas(VALIDACIONES_EJEMPLO);
  assert.strictEqual(dups.length, 2);
  assert.strictEqual(montoACorregir(VALIDACIONES_EJEMPLO), 6000);
  assert.ok(!dups.some((d) => d.tarjeta === 'T-205'));

  assert.deepStrictEqual(validacionesDuplicadas([]), []);
  assert.strictEqual(montoACorregir([]), 0);
});

// ---------------------------------------------------------------------------
// 8. Simulacro II: hora pico y estaciones más usadas (MiniReto 10)
// ---------------------------------------------------------------------------
probar('Demanda horaPico (normal y borde): 6:14 con 1.630 validaciones y k inválido', () => {
  const pico = horaPico(POR_MINUTO, 5);
  assert.ok(pico);
  assert.strictEqual(pico.inicio, '6:14');
  assert.strictEqual(pico.fin, '6:18');
  assert.strictEqual(pico.total, 1630);

  assert.strictEqual(horaPico(POR_MINUTO, 0), null);
  assert.strictEqual(horaPico(POR_MINUTO, 25), null);
  assert.strictEqual(horaPico([], 5), null);
});

probar('Demanda estacionesMasUsadas (normal y borde): 50.000 registros y coincidencia con Top-K sin sort', () => {
  const muestra = generarValidaciones(50000);
  assert.strictEqual(muestra.length, 50000);

  const topSort = estacionesMasUsadas(muestra, 3);
  const topSinSort = estacionesMasUsadasTopK(muestra, 3);
  assert.strictEqual(topSort.length, 3);
  assert.deepStrictEqual(topSort, topSinSort);
  assert.ok(topSort[0].validaciones >= topSort[1].validaciones);
  assert.ok(topSort[1].validaciones >= topSort[2].validaciones);

  // Caso borde: arreglo vacío y k = 0
  assert.deepStrictEqual(estacionesMasUsadas([], 3), []);
  assert.deepStrictEqual(estacionesMasUsadasTopK([], 3), []);
  assert.deepStrictEqual(estacionesMasUsadas(muestra, 0), []);
});

// ---------------------------------------------------------------------------
// Resumen final
// ---------------------------------------------------------------------------
console.log('\n==========================================================');
console.log(
  `RESUMEN: ${totalAprobadas}/${totalPruebas} pruebas aprobaron | Fallidas: ${totalFallidas}`
);
console.log('==========================================================');

if (totalFallidas > 0) {
  process.exit(1);
}
