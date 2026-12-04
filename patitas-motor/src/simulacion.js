'use strict';

const Recepcion = require('./dominio/Recepcion');
const { RegistroClinico, formatearCOP } = require('./dominio/RegistroClinico');
const Editor = require('./dominio/Editor');
const { imprimirReporteHistoriales } = require('./reporte');

const DURACION_ATENCION = 20;

/**
 * Llegadas reales de la mañana del sábado en Patitas (MiniRetos 7 y 8).
 * Un solo consultorio, 20 minutos por atención, urgencias primero (FIFO dentro de cada cola).
 */
const LLEGADAS_SABADO = [
  { hora: '8:00', mascota: 'Toby', tipo: 'General', motivo: 'Control de vacunas', veterinario: 'Dra. Ríos', costo: 85000 },
  { hora: '8:05', mascota: 'Max', tipo: 'General', motivo: 'Revisión de piel', veterinario: 'Dr. Gómez', costo: 60000 },
  { hora: '8:10', mascota: 'Luna', tipo: 'Urgencia', motivo: 'Intoxicación', veterinario: 'Dra. Ríos', costo: 140000 },
  { hora: '8:20', mascota: 'Simón', tipo: 'General', motivo: 'Corte de uñas', veterinario: 'Dr. Gómez', costo: 30000 },
  { hora: '8:25', mascota: 'Kira', tipo: 'Urgencia', motivo: 'Herida en pata', veterinario: 'Dra. Ríos', costo: 110000 },
  { hora: '8:40', mascota: 'Nala', tipo: 'General', motivo: 'Desparasitación', veterinario: 'Dr. Gómez', costo: 45000 },
  { hora: '9:00', mascota: 'Rocky', tipo: 'Urgencia', motivo: 'Dificultad para respirar', veterinario: 'Dra. Ríos', costo: 150000 },
];

/**
 * Convierte una hora en formato "H:MM" o "HH:MM" a minutos desde medianoche.
 * @param {string} horaTexto
 * @returns {number}
 */
function horaAMinutos(horaTexto) {
  const [horas, minutos] = horaTexto.split(':').map(Number);
  return horas * 60 + minutos;
}

/**
 * Convierte minutos desde medianoche a formato "H:MM".
 * @param {number} totalMinutos
 * @returns {string}
 */
function minutosAHora(totalMinutos) {
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;
  return `${horas}:${String(minutos).padStart(2, '0')}`;
}

/**
 * Ejecuta la simulación por eventos de la mañana del sábado integrando:
 * - Recepcion (2 colas FIFO con prioridad de urgencias)
 * - RegistroClinico (Map de ListaEnlazada por mascota)
 * - Editor (2 pilas LIFO para deshacer/rehacer correcciones)
 *
 * @param {object} [opciones]
 * @param {Array<object>} [opciones.llegadas=LLEGADAS_SABADO]
 * @param {number} [opciones.duracion=DURACION_ATENCION]
 * @param {boolean} [opciones.simularErrorRecepcion=true]
 * @param {RegistroClinico} [opciones.registro]
 * @returns {object} Resultado estructurado de la simulación.
 */
function simularMananaSabado(opciones = {}) {
  const llegadas = (opciones.llegadas || LLEGADAS_SABADO)
    .map((l) => ({ ...l, llegadaMin: horaAMinutos(l.hora) }))
    .sort((a, b) => a.llegadaMin - b.llegadaMin);

  const duracion = opciones.duracion || DURACION_ATENCION;
  const simularErrorRecepcion =
    opciones.simularErrorRecepcion !== undefined ? opciones.simularErrorRecepcion : true;

  const recepcion = new Recepcion();
  const registro = opciones.registro || new RegistroClinico();
  const editor = new Editor(registro);

  const atencionesRealizadas = [];
  const eventosError = [];

  if (llegadas.length === 0) {
    return {
      atencionesRealizadas,
      promedioUrgencias: 0,
      promedioGenerales: 0,
      promedioTotal: 0,
      llamadaSalaVacia: recepcion.llamarSiguiente(),
      eventosError,
      recepcion,
      registro,
      editor,
    };
  }

  let indiceLlegada = 0;
  let tiempoActual = llegadas[0].llegadaMin;

  while (indiceLlegada < llegadas.length || recepcion.hayEnEspera()) {
    // Encolar todas las mascotas que ya llegaron hasta `tiempoActual`
    while (
      indiceLlegada < llegadas.length &&
      llegadas[indiceLlegada].llegadaMin <= tiempoActual
    ) {
      recepcion.registrarLlegada(llegadas[indiceLlegada]);
      indiceLlegada += 1;
    }

    // Si nadie ha llegado todavía, avanzar el reloj hasta la siguiente llegada
    if (!recepcion.hayEnEspera()) {
      tiempoActual = llegadas[indiceLlegada].llegadaMin;
      continue;
    }

    const turno = recepcion.llamarSiguiente();
    const espera = tiempoActual - turno.llegadaMin;
    const horaInicio = minutosAHora(tiempoActual);
    const horaFin = minutosAHora(tiempoActual + duracion);

    const nuevaAtencion = {
      fecha: `Sábado ${horaInicio}`,
      motivo: turno.motivo,
      veterinario: turno.veterinario || 'Equipo de turno',
      costo: typeof turno.costo === 'number' ? turno.costo : 0,
    };

    // Simulación del error de la recepcionista (MiniReto 8):
    // Al terminar de atender a Kira, la recepcionista la registra por equivocación en Simón,
    // detecta el error, usa `editor.deshacer()` y registra la atención en la mascota correcta.
    if (simularErrorRecepcion && turno.mascota === 'Kira') {
      editor.agregar('Simón', nuevaAtencion);
      eventosError.push(
        `Error detectado: se registró "${nuevaAtencion.motivo}" de Kira en el historial equivocado (Simón).`
      );
      const accionRevertida = editor.deshacer();
      eventosError.push(
        `Corrección con deshacer(): se revirtió "${accionRevertida.tipo}" sobre ${accionRevertida.mascota}.`
      );
      editor.agregar('Kira', nuevaAtencion);
      eventosError.push(
        `Registro corregido: "${nuevaAtencion.motivo}" guardado correctamente en el historial de Kira.`
      );
    } else {
      editor.agregar(turno.mascota, nuevaAtencion);
    }

    atencionesRealizadas.push({
      orden: atencionesRealizadas.length + 1,
      mascota: turno.mascota,
      tipo: turno.tipo,
      motivo: turno.motivo,
      horaLlegada: turno.hora,
      horaInicio,
      horaFin,
      espera,
    });

    tiempoActual += duracion;
  }

  // Validación de seguridad: intentar llamar al siguiente cuando la sala ya quedó vacía
  const llamadaSalaVacia = recepcion.llamarSiguiente();

  const urgencias = atencionesRealizadas.filter((a) => a.tipo.toLowerCase() === 'urgencia');
  const generales = atencionesRealizadas.filter((a) => a.tipo.toLowerCase() !== 'urgencia');

  const sumaUrgencias = urgencias.reduce((acc, a) => acc + a.espera, 0);
  const sumaGenerales = generales.reduce((acc, a) => acc + a.espera, 0);

  const promedioUrgencias = urgencias.length > 0 ? sumaUrgencias / urgencias.length : 0;
  const promedioGenerales = generales.length > 0 ? sumaGenerales / generales.length : 0;
  const promedioTotal =
    atencionesRealizadas.length > 0
      ? (sumaUrgencias + sumaGenerales) / atencionesRealizadas.length
      : 0;

  return {
    atencionesRealizadas,
    promedioUrgencias,
    promedioGenerales,
    promedioTotal,
    llamadaSalaVacia,
    eventosError,
    recepcion,
    registro,
    editor,
  };
}

/**
 * Imprime el reporte de la simulación de la mañana del sábado.
 * @param {ReturnType<typeof simularMananaSabado>} resultado
 */
function imprimirReporteSimulacion(resultado) {
  console.log('==============================================================================');
  console.log('  SIMULACIÓN DE LA MAÑANA DEL SÁBADO — RECEPCIÓN PATITAS (20 min/atención)');
  console.log('==============================================================================');
  console.log(
    '  # | Mascota | Tipo     | Llegada | Inicio | Fin   | Espera | Motivo'
  );
  console.log(
    '----+---------+----------+---------+--------+-------+--------+------------------------'
  );

  for (const item of resultado.atencionesRealizadas) {
    const colOrden = String(item.orden).padStart(2, ' ');
    const colMascota = item.mascota.padEnd(7, ' ');
    const colTipo = item.tipo.padEnd(8, ' ');
    const colLlegada = item.horaLlegada.padEnd(7, ' ');
    const colInicio = item.horaInicio.padEnd(6, ' ');
    const colFin = item.horaFin.padEnd(5, ' ');
    const colEspera = `${String(item.espera).padStart(2, ' ')} min`;
    console.log(
      ` ${colOrden} | ${colMascota} | ${colTipo} | ${colLlegada} | ${colInicio} | ${colFin} | ${colEspera} | ${item.motivo}`
    );
  }

  console.log('------------------------------------------------------------------------------');
  console.log(
    `  Espera promedio Urgencias: ${resultado.promedioUrgencias.toFixed(2)} min`
  );
  console.log(
    `  Espera promedio Generales: ${resultado.promedioGenerales.toFixed(2)} min`
  );
  console.log(
    `  Espera promedio Global   : ${resultado.promedioTotal.toFixed(2)} min`
  );

  if (resultado.eventosError.length > 0) {
    console.log('\n  [Corrección de error en recepción durante la jornada]');
    for (const linea of resultado.eventosError) {
      console.log(`   - ${linea}`);
    }
  }

  console.log('\n  [Validación de seguridad con sala vacía]');
  if (resultado.llamadaSalaVacia === null) {
    console.log(
      '   - No hay pacientes en espera en este momento (llamarSiguiente() devolvió null sin fallar).'
    );
  }
  console.log('');
}

if (require.main === module) {
  const resultado = simularMananaSabado({ simularErrorRecepcion: true });
  imprimirReporteSimulacion(resultado);
  imprimirReporteHistoriales(
    resultado.registro,
    'HISTORIALES ACTUALIZADOS AL CIERRE DE LA MAÑANA DEL SÁBADO'
  );
}

module.exports = {
  DURACION_ATENCION,
  LLEGADAS_SABADO,
  horaAMinutos,
  minutosAHora,
  simularMananaSabado,
  imprimirReporteSimulacion,
};
