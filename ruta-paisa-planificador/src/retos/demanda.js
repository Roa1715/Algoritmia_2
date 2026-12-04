'use strict';

const { ESTACIONES_POR_CODIGO } = require('../dominio/datosRed');

/**
 * Validaciones por minuto entre las 6:00 y las 6:19 (MiniReto 10).
 */
const POR_MINUTO = Object.freeze([
  120, 135, 150, 180, 210, 260, 310, 340, 330, 300,
  280, 250, 240, 260, 290, 320, 350, 360, 310, 270,
]);

/**
 * Formatea un índice de minuto a partir de las 6:00 en formato "6:mm".
 * @param {number} indiceMinuto Minuto desde las 6:00 (0 -> "6:00", 14 -> "6:14").
 * @returns {string}
 */
function formatearHora(indiceMinuto) {
  const horas = 6 + Math.floor(indiceMinuto / 60);
  const minutos = String(indiceMinuto % 60).padStart(2, '0');
  return `${horas}:${minutos}`;
}

/**
 * Encuentra la ventana de `k` minutos consecutivos con mayor número de validaciones
 * usando ventana deslizante de tamaño fijo en un solo recorrido.
 *
 * Complejidad temporal: O(n), recorre el arreglo una única vez.
 * Complejidad espacial: O(1).
 *
 * @param {number[]} porMinuto Arreglo de validaciones por minuto desde las 6:00.
 * @param {number} k Tamaño de la ventana en minutos.
 * @returns {{ inicio: string, fin: string, indiceInicio: number, total: number }|null}
 */
function horaPico(porMinuto, k) {
  if (!Array.isArray(porMinuto) || k <= 0 || k > porMinuto.length) {
    return null;
  }

  let sumaVentana = 0;
  let mejorSuma = -Infinity;
  let mejorIndice = 0;

  for (let i = 0; i < porMinuto.length; i += 1) {
    sumaVentana += porMinuto[i];

    if (i >= k) {
      sumaVentana -= porMinuto[i - k];
    }

    if (i >= k - 1 && sumaVentana > mejorSuma) {
      mejorSuma = sumaVentana;
      mejorIndice = i - k + 1;
    }
  }

  return {
    inicio: formatearHora(mejorIndice),
    fin: formatearHora(mejorIndice + k - 1),
    indiceInicio: mejorIndice,
    total: mejorSuma,
  };
}

/**
 * Genera `cantidad` validaciones sintéticas seleccionando estaciones al azar de la red.
 * @param {number} [cantidad=50000] Número de validaciones a generar.
 * @returns {Array<{ estacion: number }>}
 */
function generarValidaciones(cantidad = 50000) {
  const codigos = Object.keys(ESTACIONES_POR_CODIGO).map(Number);
  const registros = new Array(cantidad);

  for (let i = 0; i < cantidad; i += 1) {
    const idx = Math.floor(Math.random() * codigos.length);
    registros[i] = { estacion: codigos[idx] };
  }

  return registros;
}

/**
 * Obtiene las `k` estaciones más usadas mediante un Map de frecuencias y ordenamiento
 * de sus entradas.
 *
 * Complejidad temporal: O(n + m log m), donde n es la cantidad de validaciones y
 * m es la cantidad de estaciones distintas.
 * Complejidad espacial: O(m).
 *
 * @param {Array<{ estacion: number }>} validaciones Registro de validaciones.
 * @param {number} [k=3] Cantidad de estaciones a devolver.
 * @returns {Array<{ codigo: number, nombre: string, validaciones: number }>}
 */
function estacionesMasUsadas(validaciones, k = 3) {
  if (!Array.isArray(validaciones) || k <= 0) {
    return [];
  }

  /** @type {Map<number, number>} */
  const conteos = new Map();
  for (const reg of validaciones) {
    conteos.set(reg.estacion, (conteos.get(reg.estacion) || 0) + 1);
  }

  return Array.from(conteos.entries())
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, k)
    .map(([codigo, total]) => ({
      codigo,
      nombre: ESTACIONES_POR_CODIGO[codigo] || `Estación ${codigo}`,
      validaciones: total,
    }));
}

/**
 * Alternativa sin ordenamiento completo para obtener las `k` estaciones más usadas:
 * cuenta frecuencias con Map y mantiene un arreglo Top-K ordenado de longitud máxima k.
 *
 * Complejidad temporal: O(n + m * k). Para k pequeño y constante (ej. k = 3),
 * se reduce a O(n + m), evitando el O(m log m) de ordenar todas las estaciones
 * (y con un min-heap sería O(n + m log k) cuando k crece).
 * Complejidad espacial: O(m + k).
 *
 * @param {Array<{ estacion: number }>} validaciones Registro de validaciones.
 * @param {number} [k=3] Cantidad de estaciones a devolver.
 * @returns {Array<{ codigo: number, nombre: string, validaciones: number }>}
 */
function estacionesMasUsadasTopK(validaciones, k = 3) {
  if (!Array.isArray(validaciones) || k <= 0) {
    return [];
  }

  /** @type {Map<number, number>} */
  const conteos = new Map();
  for (const reg of validaciones) {
    conteos.set(reg.estacion, (conteos.get(reg.estacion) || 0) + 1);
  }

  /** @type {Array<{ codigo: number, validaciones: number }>} */
  const top = [];

  for (const [codigo, total] of conteos.entries()) {
    const candidato = { codigo, validaciones: total };

    let pos = top.length;
    while (
      pos > 0 &&
      (candidato.validaciones > top[pos - 1].validaciones ||
        (candidato.validaciones === top[pos - 1].validaciones &&
          candidato.codigo < top[pos - 1].codigo))
    ) {
      pos -= 1;
    }

    if (pos < k) {
      top.splice(pos, 0, candidato);
      if (top.length > k) {
        top.pop();
      }
    }
  }

  return top.map(({ codigo, validaciones: total }) => ({
    codigo,
    nombre: ESTACIONES_POR_CODIGO[codigo] || `Estación ${codigo}`,
    validaciones: total,
  }));
}

function ejecutarDemoDemanda() {
  console.log('=== SIMULACRO II: HORA PICO Y ESTACIONES MÁS USADAS (MiniReto 10) ===');
  const pico = horaPico(POR_MINUTO, 5);
  console.log(
    `Ventana de 5 minutos con mayor demanda: ${pico.inicio} a ${pico.fin} -> ${pico.total} validaciones`
  );

  const muestra = generarValidaciones(50000);
  const topOrden = estacionesMasUsadas(muestra, 3);
  const topSinOrden = estacionesMasUsadasTopK(muestra, 3);

  console.log('\nTop 3 estaciones sobre 50.000 validaciones (Map + sort):');
  topOrden.forEach((e, i) => {
    console.log(`  ${i + 1}. ${e.codigo} - ${e.nombre}: ${e.validaciones} validaciones`);
  });

  const coinciden = JSON.stringify(topOrden) === JSON.stringify(topSinOrden);
  console.log(`Alternativa Top-K sin ordenamiento completo coincide: ${coinciden ? 'SÍ' : 'NO'}`);
}

if (require.main === module) {
  ejecutarDemoDemanda();
}

module.exports = {
  POR_MINUTO,
  horaPico,
  generarValidaciones,
  estacionesMasUsadas,
  estacionesMasUsadasTopK,
  ejecutarDemoDemanda,
};
