'use strict';

const {
  RegistroClinico,
  cargarDatosIniciales,
  formatearCOP,
} = require('./src/dominio/RegistroClinico');
const Editor = require('./src/dominio/Editor');
const {
  catalogo,
  buscarCategoria,
  crearCatalogoConOftalmologia,
  contarServicios,
  listarCatalogo,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  sumarPrecios,
  precioPaquete,
  serviciosEnRango,
} = require('./src/dominio/catalogo');
const {
  simularMananaSabado,
  imprimirReporteSimulacion,
} = require('./src/simulacion');
const { imprimirReporteHistoriales } = require('./src/reporte');

function imprimirEncabezado(numero, titulo) {
  console.log('\n##############################################################################');
  console.log(`  SECCIÓN ${numero}: ${titulo}`);
  console.log('##############################################################################\n');
}

function ejecutarDemo() {
  console.log('==============================================================================');
  console.log('  MOTOR PATITAS v1.0 — DEMOSTRACIÓN INTEGRAL (Clínica Veterinaria Patitas)');
  console.log('==============================================================================');

  // ---------------------------------------------------------------------------
  // SECCIÓN 1: Catálogo de servicios con su jerarquía (recursión)
  // ---------------------------------------------------------------------------
  imprimirEncabezado(1, 'CATÁLOGO DE SERVICIOS Y JERARQUÍA RECURSIVA');

  listarCatalogo(catalogo);
  console.log(`\n  Total de servicios en catálogo original : ${contarServicios(catalogo)}`);
  console.log(`  Profundidad del catálogo original       : ${profundidad(catalogo)} niveles`);

  const catalogoExtendido = crearCatalogoConOftalmologia();
  console.log('\n  [Prueba de extensibilidad: agregando "Oftalmología" dentro de "Especializada"]');
  console.log(`  Total de servicios con Oftalmología     : ${contarServicios(catalogoExtendido)}`);
  console.log(`  Profundidad con Oftalmología            : ${profundidad(catalogoExtendido)} niveles`);

  // ---------------------------------------------------------------------------
  // SECCIÓN 2: Simulación de la mañana del sábado con urgencias (colas FIFO)
  // ---------------------------------------------------------------------------
  imprimirEncabezado(2, 'SIMULACIÓN DE LA MAÑANA DEL SÁBADO (URGENCIA PRIMERO)');

  const resultadoSabado = simularMananaSabado({ simularErrorRecepcion: true });
  imprimirReporteSimulacion(resultadoSabado);

  // ---------------------------------------------------------------------------
  // SECCIÓN 3: Corrección de errores con Deshacer y Rehacer (pilas LIFO)
  // ---------------------------------------------------------------------------
  imprimirEncabezado(3, 'CORRECCIÓN DE ERRORES CON DESHACER Y REHACER (DOS PILAS)');

  const registroErrores = new RegistroClinico();
  const editorDemo = new Editor(registroErrores);

  console.log('  [Caso A: Recepcionista registra atención en mascota equivocada]');
  const atencionKira = {
    fecha: 'Sábado 8:40',
    motivo: 'Herida en pata',
    veterinario: 'Dra. Ríos',
    costo: 110000,
  };
  editorDemo.agregar('Simón', atencionKira);
  console.log(`   1. Registro equivocado en Simón -> atenciones de Simón: ${registroErrores.obtenerHistorial('Simón').obtenerTamanio()}`);
  editorDemo.deshacer();
  console.log(`   2. Tras deshacer()             -> atenciones de Simón: ${registroErrores.obtenerHistorial('Simón').obtenerTamanio()}`);
  editorDemo.agregar('Kira', atencionKira);
  console.log(`   3. Registro correcto en Kira   -> atenciones de Kira : ${registroErrores.obtenerHistorial('Kira').obtenerTamanio()}`);

  console.log('\n  [Caso B: Secuencia de verificación de 8 pasos (MiniReto 4)]');
  const regSecuencia = new RegistroClinico();
  const editorSecuencia = new Editor(regSecuencia);
  const A = { fecha: '01/06', motivo: 'Atención A', veterinario: 'Dra. Ríos', costo: 50000 };
  const B = { fecha: '02/06', motivo: 'Atención B', veterinario: 'Dr. Gómez', costo: 70000 };
  const C = { fecha: '03/06', motivo: 'Atención C', veterinario: 'Dra. Ríos', costo: 90000 };

  const describir = (paso) => {
    const hist = regSecuencia.obtenerHistorial('Lola');
    const nombres = hist ? hist.aArreglo().map((x) => x.motivo.slice(-1)) : [];
    const pilas = editorSecuencia.estadoPilas();
    const fmt = (arr) =>
      arr.map((a) => `${a.tipo === 'agregar' ? '+' : '-'}${a.atencion.motivo.slice(-1)}`).join(', ');
    console.log(
      `   ${paso.padEnd(16, ' ')} | Historial: [${nombres.join(', ')}]`.padEnd(42, ' ') +
        ` | Deshacer: [${fmt(pilas.deshacer)}] | Rehacer: [${fmt(pilas.rehacer)}]`
    );
  };

  editorSecuencia.agregar('Lola', A);
  describir('1. agregar A');
  editorSecuencia.agregar('Lola', B);
  describir('2. agregar B');
  editorSecuencia.eliminar('Lola', (x) => x === A);
  describir('3. eliminar A');
  editorSecuencia.deshacer();
  describir('4. deshacer');
  editorSecuencia.deshacer();
  describir('5. deshacer');
  editorSecuencia.rehacer();
  describir('6. rehacer');
  editorSecuencia.agregar('Lola', C);
  describir('7. agregar C');
  const ultimoRehacer = editorSecuencia.rehacer();
  describir('8. rehacer');
  console.log(`   Resultado del paso 8 (pila rehacer vacía): ${ultimoRehacer} (sin cambios)`);

  // ---------------------------------------------------------------------------
  // SECCIÓN 4: Historiales clínicos finales (listas enlazadas + recursión)
  // ---------------------------------------------------------------------------
  imprimirEncabezado(4, 'HISTORIALES CLÍNICOS FINALES Y RECORRIDO INVERSO RECURSIVO');

  const registroInicial = cargarDatosIniciales();
  imprimirReporteHistoriales(
    registroInicial,
    'HISTORIALES DIGITALIZADOS BASE (Lola, Toby y Mía)'
  );

  console.log('  [Historial de Lola de la atención más reciente a la más antigua — imprimirAlReves()]');
  const historialLola = registroInicial.obtenerHistorial('Lola');
  historialLola.imprimirAlReves((atencion) => {
    console.log(
      `   <- [${atencion.fecha}] ${atencion.motivo} — ${atencion.veterinario} (${formatearCOP(atencion.costo)})`
    );
  });

  console.log('\n  [Resumen de las 7 mascotas atendidas en la jornada del sábado]');
  for (const mascota of resultadoSabado.registro.listarMascotas()) {
    const h = resultadoSabado.registro.obtenerHistorial(mascota);
    const total = resultadoSabado.registro.costoTotal(mascota);
    const vac = resultadoSabado.registro.ultimaVacunacion(mascota);
    console.log(
      `   - ${mascota.padEnd(6, ' ')}: ${h.obtenerTamanio()} atención(es) | Total: ${formatearCOP(total).padEnd(9, ' ')} | Última vacuna: ${vac ? vac.motivo : 'sin registro'}`
    );
  }

  // ---------------------------------------------------------------------------
  // SECCIÓN 5: Búsqueda de servicios, rutas, paquetes y rango de precios
  // ---------------------------------------------------------------------------
  imprimirEncabezado(5, 'BÚSQUEDA DE SERVICIOS, RUTAS, PAQUETES Y RANGO DE PRECIOS');

  const servicioGata = buscarServicio(catalogo, 'Gata');
  const rutaGata = rutaDeServicio(catalogo, 'Gata');
  const servicioPeluqueria = buscarServicio(catalogo, 'Peluquería');
  const rutaPeluqueria = rutaDeServicio(catalogo, 'Peluquería');

  console.log(
    `  Búsqueda "Gata"        : ${servicioGata ? `${servicioGata.nombre} (${formatearCOP(servicioGata.precio)})` : 'null'}`
  );
  console.log(
    `  Ruta de "Gata"         : ${rutaGata ? `${JSON.stringify(rutaGata)} (${rutaGata.join(' › ')})` : 'null'}`
  );
  console.log(`  Búsqueda "Peluquería"  : ${servicioPeluqueria}`);
  console.log(`  Ruta de "Peluquería"   : ${rutaPeluqueria}`);

  const cirugias = buscarCategoria(catalogo, 'Cirugías');
  const brutoCirugias = sumarPrecios(cirugias);
  const paqueteCirugias = precioPaquete(cirugias);
  console.log(
    `\n  Paquete "Cirugías"     : bruto ${formatearCOP(brutoCirugias)} -> con 10 % descuento: ${formatearCOP(paqueteCirugias)}`
  );

  const enRango = serviciosEnRango(catalogo, 80000, 150000);
  console.log(`\n  Servicios entre $80.000 y $150.000 (${enRango.length} encontrados):`);
  for (const s of enRango) {
    console.log(`   - ${s.nombre}: ${formatearCOP(s.precio)}`);
  }

  console.log('\n==============================================================================');
  console.log('  FIN DE LA DEMOSTRACIÓN — MOTOR PATITAS v1.0 OPERATIVO');
  console.log('==============================================================================');
}

if (require.main === module) {
  ejecutarDemo();
}

module.exports = { ejecutarDemo };
