'use strict';

const {
  cargarDatosIniciales,
  formatearCOP,
} = require('./dominio/RegistroClinico');

/**
 * Imprime el reporte completo de historiales clínicos del registro dado:
 * atenciones cronológicas, total de atenciones, costo acumulado y última vacunación (vía `buscar`).
 * @param {import('./dominio/RegistroClinico').RegistroClinico} registro
 * @param {string} [titulo='REPORTE DE HISTORIALES CLÍNICOS — PATITAS']
 */
function imprimirReporteHistoriales(
  registro,
  titulo = 'REPORTE DE HISTORIALES CLÍNICOS — PATITAS'
) {
  console.log('==============================================================');
  console.log(`  ${titulo}`);
  console.log('==============================================================');

  const mascotas = registro.listarMascotas();
  if (mascotas.length === 0) {
    console.log('  No hay mascotas registradas en el sistema.');
    return;
  }

  for (const mascota of mascotas) {
    const historial = registro.obtenerHistorial(mascota);
    const total = registro.costoTotal(mascota);
    const ultimaVacuna = registro.ultimaVacunacion(mascota);

    console.log(`\nMascota: ${mascota} (${historial.obtenerTamanio()} atenciones)`);
    console.log('--------------------------------------------------------------');
    historial.recorrer((atencion, indice) => {
      console.log(
        `  ${indice + 1}. [${atencion.fecha}] ${atencion.motivo} — ${atencion.veterinario} (${formatearCOP(atencion.costo)})`
      );
    });
    console.log(`  Costo total acumulado: ${formatearCOP(total)}`);
    if (ultimaVacuna) {
      console.log(
        `  Última vacunación: ${ultimaVacuna.fecha} — ${ultimaVacuna.motivo} (${ultimaVacuna.veterinario})`
      );
    } else {
      console.log('  Última vacunación: sin registro');
    }
  }
  console.log('');
}

if (require.main === module) {
  const registro = cargarDatosIniciales();
  imprimirReporteHistoriales(registro, 'REPORTE DE HISTORIALES CLÍNICOS — PATITAS v0.1');
}

module.exports = {
  imprimirReporteHistoriales,
};
