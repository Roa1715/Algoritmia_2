'use strict';

/**
 * Datos de ejemplo del Simulacro de Entrevista I (MiniReto 9).
 */
const VALIDACIONES_EJEMPLO = Object.freeze([
  { tarjeta: 'T-101', estacion: 50, hora: '07:02', valor: 3000 },
  { tarjeta: 'T-205', estacion: 30, hora: '07:02', valor: 3000 },
  { tarjeta: 'T-101', estacion: 50, hora: '07:02', valor: 3000 },
  { tarjeta: 'T-330', estacion: 56, hora: '07:05', valor: 3000 },
  { tarjeta: 'T-205', estacion: 30, hora: '07:09', valor: 3000 },
  { tarjeta: 'T-412', estacion: 10, hora: '07:10', valor: 3000 },
  { tarjeta: 'T-330', estacion: 56, hora: '07:05', valor: 3000 },
  { tarjeta: 'T-101', estacion: 60, hora: '07:31', valor: 3000 },
]);

/**
 * Detecta validaciones duplicadas (misma tarjeta, misma estación y mismo minuto)
 * utilizando un Set con clave compuesta `tarjeta|estacion|hora`.
 *
 * Complejidad temporal: O(n), donde n es la cantidad de validaciones.
 * Complejidad espacial: O(n) en el peor caso (todas las validaciones distintas).
 *
 * @param {Array<{ tarjeta: string, estacion: number, hora: string, valor: number }>} validaciones
 * @returns {Array<{ tarjeta: string, estacion: number, hora: string, valor: number }>}
 */
function validacionesDuplicadas(validaciones) {
  if (!Array.isArray(validaciones)) {
    throw new TypeError('El parámetro validaciones debe ser un arreglo.');
  }

  const vistas = new Set();
  const duplicadas = [];

  for (const registro of validaciones) {
    const clave = `${registro.tarjeta}|${registro.estacion}|${registro.hora}`;
    if (vistas.has(clave)) {
      duplicadas.push(registro);
    } else {
      vistas.add(clave);
    }
  }

  return duplicadas;
}

/**
 * Calcula el monto total cobrado de más por validaciones duplicadas.
 * Complejidad temporal: O(n). Complejidad espacial: O(n).
 *
 * @param {Array<{ tarjeta: string, estacion: number, hora: string, valor: number }>} validaciones
 * @returns {number} Monto total a reembolsar/corregir.
 */
function montoACorregir(validaciones) {
  const duplicadas = validacionesDuplicadas(validaciones);
  let total = 0;
  for (const registro of duplicadas) {
    total += registro.valor;
  }
  return total;
}

/**
 * Formatea un monto en pesos colombianos (ej. 6000 -> "$6.000").
 * @param {number} valor
 * @returns {string}
 */
function formatearPesos(valor) {
  return `$${valor.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

function ejecutarDemoDuplicados() {
  console.log('=== SIMULACRO I: DETECCIÓN DE VALIDACIONES DUPLICADAS (MiniReto 9) ===');
  const duplicadas = validacionesDuplicadas(VALIDACIONES_EJEMPLO);
  const monto = montoACorregir(VALIDACIONES_EJEMPLO);

  console.log(`Total de registros analizados: ${VALIDACIONES_EJEMPLO.length}`);
  console.log(`Registros duplicados detectados: ${duplicadas.length}`);
  for (const d of duplicadas) {
    console.log(
      `  - Tarjeta ${d.tarjeta} | Estación ${d.estacion} | Hora ${d.hora} | Valor ${formatearPesos(d.valor)}`
    );
  }
  console.log(`Monto total a corregir: ${formatearPesos(monto)}`);
}

if (require.main === module) {
  ejecutarDemoDuplicados();
}

module.exports = {
  VALIDACIONES_EJEMPLO,
  validacionesDuplicadas,
  montoACorregir,
  formatearPesos,
  ejecutarDemoDuplicados,
};
