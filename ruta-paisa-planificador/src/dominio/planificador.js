'use strict';

const { construirIndice } = require('./indice');
const { construirRed } = require('./red');
const {
  construirPlanMantenimientoOriginal,
  construirPlanMantenimientoCorregido,
} = require('./datosRed');

/**
 * Crea una instancia lista para usar del planificador Ruta Paisa
 * integrando el índice BST y el grafo no dirigido de la red.
 */
class PlanificadorRutaPaisa {
  constructor() {
    this.indice = construirIndice();
    this.red = construirRed();
  }

  /**
   * Traduce un código a su nombre usando el índice BST.
   * @param {number} codigo
   * @returns {string|null}
   */
  nombreEstacion(codigo) {
    const { estacion } = this.indice.buscar(codigo);
    return estacion;
  }

  /**
   * Calcula un viaje óptimo en número de paradas con validación de códigos,
   * cierres temporales y detección automática de transbordos.
   *
   * @param {number} origenCodigo Código de estación de origen.
   * @param {number} destinoCodigo Código de estación de destino.
   * @param {Set<number>|number[]} [cerradas=[]] Estaciones cerradas.
   * @returns {object} Resultado estructurado del viaje.
   */
  planificarViaje(origenCodigo, destinoCodigo, cerradas = []) {
    const cerradasSet = cerradas instanceof Set ? new Set(cerradas) : new Set(cerradas);

    const busqOrigen = this.indice.buscar(origenCodigo);
    if (busqOrigen.estacion === null) {
      return {
        ok: false,
        motivo: 'ORIGEN_INEXISTENTE',
        mensaje: `Error: la estación de origen con código ${origenCodigo} no existe en la red.`,
      };
    }

    const busqDestino = this.indice.buscar(destinoCodigo);
    if (busqDestino.estacion === null) {
      return {
        ok: false,
        motivo: 'DESTINO_INEXISTENTE',
        mensaje: `Error: la estación de destino con código ${destinoCodigo} no existe en la red.`,
      };
    }

    const cerradasInvalidas = [];
    for (const cod of cerradasSet) {
      if (this.indice.buscar(cod).estacion === null) {
        cerradasInvalidas.push(cod);
      }
    }
    if (cerradasInvalidas.length > 0) {
      return {
        ok: false,
        motivo: 'CERRADA_INEXISTENTE',
        mensaje: `Error: las siguientes estaciones cerradas no existen en la red: ${cerradasInvalidas.join(', ')}.`,
      };
    }

    if (cerradasSet.has(origenCodigo)) {
      return {
        ok: false,
        motivo: 'ORIGEN_CERRADO',
        mensaje: `Viaje imposible: la estación de origen ${busqOrigen.estacion} (${origenCodigo}) está cerrada.`,
      };
    }

    if (cerradasSet.has(destinoCodigo)) {
      return {
        ok: false,
        motivo: 'DESTINO_CERRADO',
        mensaje: `Viaje imposible: la estación de destino ${busqDestino.estacion} (${destinoCodigo}) está cerrada.`,
      };
    }

    const ruta = this.red.rutaMasCorta(origenCodigo, destinoCodigo, cerradasSet);
    if (ruta === null) {
      const listaCerradas = Array.from(cerradasSet)
        .map((c) => `${this.nombreEstacion(c)} (${c})`)
        .join(', ');
      return {
        ok: false,
        motivo: 'INALCANZABLE',
        mensaje: `Viaje imposible: ${busqDestino.estacion} (${destinoCodigo}) es inalcanzable desde ${busqOrigen.estacion} (${origenCodigo}) con el cierre de: ${listaCerradas}.`,
      };
    }

    const tramosDetallados = ruta.tramos.map((t) => ({
      desdeCodigo: t.desde,
      desdeNombre: this.nombreEstacion(t.desde),
      hastaCodigo: t.hasta,
      hastaNombre: this.nombreEstacion(t.hasta),
      linea: t.linea,
    }));

    const transbordos = [];
    for (let i = 1; i < tramosDetallados.length; i += 1) {
      const anterior = tramosDetallados[i - 1];
      const actual = tramosDetallados[i];
      if (actual.linea !== anterior.linea) {
        transbordos.push({
          estacionCodigo: actual.desdeCodigo,
          estacionNombre: actual.desdeNombre,
          deLinea: anterior.linea,
          aLinea: actual.linea,
        });
      }
    }

    return {
      ok: true,
      origen: { codigo: origenCodigo, nombre: busqOrigen.estacion },
      destino: { codigo: destinoCodigo, nombre: busqDestino.estacion },
      cerradas: Array.from(cerradasSet).map((c) => ({
        codigo: c,
        nombre: this.nombreEstacion(c),
      })),
      paradas: ruta.paradas,
      camino: ruta.camino.map((c) => ({ codigo: c, nombre: this.nombreEstacion(c) })),
      tramos: tramosDetallados,
      transbordos,
    };
  }

  /**
   * Lista todas las estaciones ordenadas por código mediante recorrido inorden del BST.
   * @returns {Array<{ codigo: number, estacion: string }>}
   */
  listarEstaciones() {
    return this.indice.inorden();
  }

  /**
   * Consulta estaciones dentro del rango inclusivo [desde, hasta] usando poda en el BST.
   * @param {number} desde
   * @param {number} hasta
   * @returns {Array<{ codigo: number, estacion: string }>}
   */
  consultarRango(desde, hasta) {
    return this.indice.rango(desde, hasta);
  }

  /**
   * Analiza las estaciones críticas de la red mediante DFS y componentes conectados.
   * @returns {Array<{ codigo: number, nombre: string, componentes: Array<Array<{ codigo: number, nombre: string }>> }>}
   */
  analizarEstacionesCriticas() {
    return this.red.estacionesCriticas().map(({ codigo, componentes }) => ({
      codigo,
      nombre: this.nombreEstacion(codigo),
      componentes: componentes.map((comp) =>
        comp.map((c) => ({ codigo: c, nombre: this.nombreEstacion(c) }))
      ),
    }));
  }

  /**
   * Valida el plan de mantenimiento original (detecta ciclos con DFS de 3 estados)
   * y genera el orden de ejecución del plan corregido mediante ordenamiento topológico.
   * @returns {object} Diagnóstico completo de ambos planes.
   */
  analizarMantenimiento() {
    const planOriginal = construirPlanMantenimientoOriginal();
    const diagOriginal = planOriginal.tieneCiclo();

    const planCorregido = construirPlanMantenimientoCorregido();
    const diagCorregido = planCorregido.tieneCiclo();
    const ordenIds = planCorregido.ordenDeEjecucion() || [];

    return {
      original: {
        hayCiclo: diagOriginal.hayCiclo,
        ciclo: diagOriginal.ciclo,
        orden: planOriginal.ordenDeEjecucion(),
      },
      corregido: {
        hayCiclo: diagCorregido.hayCiclo,
        ciclo: diagCorregido.ciclo,
        orden: ordenIds.map((id) => ({
          id,
          descripcion: planCorregido.descripcion(id),
        })),
      },
    };
  }
}

/**
 * Formatea en texto amigable para el pasajero el resultado de un viaje.
 * @param {object} resultado
 * @returns {string}
 */
function formatearViaje(resultado) {
  if (!resultado.ok) {
    return resultado.mensaje;
  }

  const lineas = [];
  lineas.push(
    `Ruta: ${resultado.origen.nombre} (${resultado.origen.codigo}) -> ${resultado.destino.nombre} (${resultado.destino.codigo})`
  );
  if (resultado.cerradas.length > 0) {
    lineas.push(
      `Estaciones cerradas: ${resultado.cerradas.map((c) => `${c.nombre} (${c.codigo})`).join(', ')}`
    );
  }
  lineas.push(`Total de paradas: ${resultado.paradas}`);

  if (resultado.paradas === 0) {
    lineas.push('Ya te encuentras en la estación de destino.');
    return lineas.join('\n');
  }

  lineas.push('Recorrido paso a paso:');
  resultado.tramos.forEach((tramo, idx) => {
    if (idx > 0 && tramo.linea !== resultado.tramos[idx - 1].linea) {
      lineas.push(
        `  [TRANSBORDO] En ${tramo.desdeNombre} (${tramo.desdeCodigo}): cambiar de Línea ${resultado.tramos[idx - 1].linea} a Línea ${tramo.linea}`
      );
    }
    lineas.push(
      `  ${idx + 1}. [Línea ${tramo.linea}] ${tramo.desdeNombre} (${tramo.desdeCodigo}) -> ${tramo.hastaNombre} (${tramo.hastaCodigo})`
    );
  });

  if (resultado.transbordos.length === 0) {
    lineas.push('Transbordos: Ninguno (ruta directa).');
  } else {
    const resumen = resultado.transbordos
      .map((t) => `${t.estacionNombre} (${t.deLinea} -> ${t.aLinea})`)
      .join(' | ');
    lineas.push(`Transbordos (${resultado.transbordos.length}): ${resumen}`);
  }

  return lineas.join('\n');
}

/**
 * Analiza la opción `--cerradas` desde los argumentos de consola.
 * Acepta tanto `--cerradas 56` como `--cerradas 56,50` o `--cerradas 56 50`.
 * @param {string[]} args
 * @returns {number[]}
 */
function parsearCerradas(args) {
  const idx = args.indexOf('--cerradas');
  if (idx === -1) {
    return [];
  }
  const codigos = [];
  for (let i = idx + 1; i < args.length; i += 1) {
    if (args[i].startsWith('--')) {
      break;
    }
    for (const parte of args[i].split(',')) {
      const limpio = parte.trim();
      if (limpio !== '') {
        const num = Number(limpio);
        if (Number.isNaN(num)) {
          throw new Error(`Código inválido en --cerradas: "${limpio}".`);
        }
        codigos.push(num);
      }
    }
  }
  return codigos;
}

/**
 * Muestra la ayuda de uso de la CLI.
 */
function mostrarAyuda() {
  console.log('Uso de Ruta Paisa Planificador (v1.0):');
  console.log('  node src/planificador.js <origen> <destino> [--cerradas <cod1,cod2>]');
  console.log('  node src/planificador.js --listar');
  console.log('  node src/planificador.js --rango <desde> <hasta>');
  console.log('  node src/planificador.js --criticas');
  console.log('  node src/planificador.js --mantenimiento');
  console.log('  node src/planificador.js --ayuda');
}

/**
 * Formatea el reporte completo de validación del plan de mantenimiento.
 * @param {object} diagnostico Resultado de `planificador.analizarMantenimiento()`.
 * @returns {string}
 */
function formatearMantenimiento(diagnostico) {
  const lineas = [];
  lineas.push('=== VALIDACIÓN DEL PLAN DE MANTENIMIENTO ===');
  if (diagnostico.original.hayCiclo) {
    lineas.push(
      `Plan original: INVÁLIDO — Ciclo detectado: ${diagnostico.original.ciclo.join(' -> ')}`
    );
    lineas.push(
      '  Causa: T5 (Instalar sensores) dependía de T4 (Probar señalización), mientras T4 dependía de T3 y T3 de T5.'
    );
  } else {
    lineas.push('Plan original: VÁLIDO (sin ciclos).');
  }

  lineas.push('');
  lineas.push(
    'Corrección aplicada: T5 (Instalar sensores nuevos) pasa a requerir T2 (Cambiar rieles) en lugar de T4.'
  );
  if (!diagnostico.corregido.hayCiclo) {
    lineas.push('Plan corregido: VÁLIDO (sin ciclos). Orden de ejecución sugerido:');
    diagnostico.corregido.orden.forEach((tarea, idx) => {
      lineas.push(`  ${idx + 1}. ${tarea.id} - ${tarea.descripcion}`);
    });
  } else {
    lineas.push(
      `Plan corregido: INVÁLIDO — Ciclo detectado: ${diagnostico.corregido.ciclo.join(' -> ')}`
    );
  }
  return lineas.join('\n');
}

/**
 * Punto de entrada CLI del planificador.
 * @param {string[]} [argv=process.argv.slice(2)]
 */
function ejecutarCLI(argv = process.argv.slice(2)) {
  const planificador = new PlanificadorRutaPaisa();

  if (argv.includes('--ayuda') || argv.includes('-h')) {
    mostrarAyuda();
    return;
  }

  if (argv.length === 0) {
    console.log('======================================================');
    console.log('   RUTA PAISA — PLANIFICADOR DE VIAJES (v1.0)');
    console.log('======================================================\n');
    console.log('1) Consulta de ruta con transbordos: Niquía (10) -> San Javier (59)');
    console.log(formatearViaje(planificador.planificarViaje(10, 59)));
    console.log('\n2) Consulta con cierre: Santo Domingo (29) -> Poblado (70) sin Estadio (56)');
    console.log(formatearViaje(planificador.planificarViaje(29, 70, [56])));
    console.log('\n3) Listado ordenado de estaciones (BST inorden):');
    const todas = planificador.listarEstaciones();
    console.log(`  ${todas.map((e) => `${e.codigo} ${e.estacion}`).join(' · ')}`);
    console.log('\n4) Consulta por rango — Zona Norte [10, 30]:');
    for (const est of planificador.consultarRango(10, 30)) {
      console.log(`  ${est.codigo} - ${est.estacion}`);
    }
    console.log('\n5) Estaciones críticas (DFS componentes):');
    const criticas = planificador.analizarEstacionesCriticas();
    console.log(
      `  Total: ${criticas.length} (${criticas.map((c) => `${c.codigo} ${c.nombre}`).join(', ')})`
    );
    console.log('\n6) Plan de mantenimiento (GrafoDirigido + orden topológico):');
    console.log(formatearMantenimiento(planificador.analizarMantenimiento()));
    console.log('\n------------------------------------------------------');
    mostrarAyuda();
    return;
  }

  if (argv[0] === '--listar') {
    console.log('=== LISTADO ORDENADO DE ESTACIONES (BST inorden) ===');
    for (const est of planificador.listarEstaciones()) {
      console.log(`  ${est.codigo} - ${est.estacion}`);
    }
    return;
  }

  if (argv[0] === '--rango') {
    const desde = Number(argv[1]);
    const hasta = Number(argv[2]);
    if (argv.length < 3 || Number.isNaN(desde) || Number.isNaN(hasta)) {
      console.log('Error: debes indicar dos códigos numéricos. Ejemplo: node src/planificador.js --rango 10 30');
      return;
    }
    const lista = planificador.consultarRango(desde, hasta);
    console.log(`=== ESTACIONES EN EL RANGO [${desde}, ${hasta}] ===`);
    if (lista.length === 0) {
      console.log('  No se encontraron estaciones en ese rango.');
      return;
    }
    for (const est of lista) {
      console.log(`  ${est.codigo} - ${est.estacion}`);
    }
    return;
  }

  if (argv[0] === '--criticas') {
    const criticas = planificador.analizarEstacionesCriticas();
    console.log(`=== ANÁLISIS DE ESTACIONES CRÍTICAS (${criticas.length}) ===`);
    for (const item of criticas) {
      const detalle = item.componentes
        .map((c, idx) => `Comp.${idx + 1}(${c.length}): [${c.map((e) => e.nombre).join(', ')}]`)
        .join(' | ');
      console.log(`  ${item.codigo} - ${item.nombre}: ${detalle}`);
    }
    return;
  }

  if (argv[0] === '--mantenimiento') {
    console.log(formatearMantenimiento(planificador.analizarMantenimiento()));
    return;
  }

  const origen = Number(argv[0]);
  const destino = Number(argv[1]);
  if (argv.length < 2 || Number.isNaN(origen) || Number.isNaN(destino)) {
    console.log('Error: argumentos inválidos.');
    mostrarAyuda();
    return;
  }

  try {
    const cerradas = parsearCerradas(argv.slice(2));
    const resultado = planificador.planificarViaje(origen, destino, cerradas);
    console.log(formatearViaje(resultado));
  } catch (err) {
    console.log(`Error: ${err.message}`);
  }
}

if (require.main === module) {
  ejecutarCLI();
}

module.exports = {
  PlanificadorRutaPaisa,
  formatearViaje,
  formatearMantenimiento,
  parsearCerradas,
  ejecutarCLI,
};
