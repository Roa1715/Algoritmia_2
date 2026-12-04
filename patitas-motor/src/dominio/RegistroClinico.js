'use strict';

const ListaEnlazada = require('../estructuras/ListaEnlazada');

/**
 * Formatea un valor numérico en pesos colombianos con separador de miles por punto.
 * Ejemplo: 275000 -> "$275.000".
 * @param {number} valor
 * @returns {string}
 */
function formatearCOP(valor) {
  const entero = Math.round(Number(valor) || 0);
  const signo = entero < 0 ? '-' : '';
  const absoluto = Math.abs(entero).toString();
  const conPuntos = absoluto.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${signo}$${conPuntos}`;
}

/**
 * Datos digitalizados iniciales de la clínica Patitas (MiniReto 6).
 */
const DATOS_INICIALES = [
  {
    mascota: 'Lola',
    especie: 'gata',
    atenciones: [
      { fecha: '02/02', motivo: 'Vacunación anual', veterinario: 'Dra. Ríos', costo: 85000 },
      { fecha: '15/03', motivo: 'Control de peso', veterinario: 'Dr. Gómez', costo: 40000 },
      { fecha: '20/05', motivo: 'Limpieza dental', veterinario: 'Dra. Ríos', costo: 150000 },
    ],
  },
  {
    mascota: 'Toby',
    especie: 'perro',
    atenciones: [
      { fecha: '10/01', motivo: 'Consulta por cojera', veterinario: 'Dr. Gómez', costo: 60000 },
      { fecha: '12/01', motivo: 'Radiografía de pata', veterinario: 'Dr. Gómez', costo: 120000 },
      { fecha: '05/04', motivo: 'Vacunación anual', veterinario: 'Dra. Ríos', costo: 85000 },
    ],
  },
  {
    mascota: 'Mía',
    especie: 'gata',
    atenciones: [
      { fecha: '18/02', motivo: 'Esterilización', veterinario: 'Dra. Ríos', costo: 280000 },
      { fecha: '25/02', motivo: 'Control posquirúrgico', veterinario: 'Dra. Ríos', costo: 0 },
    ],
  },
];

/**
 * Administra los historiales clínicos de todas las mascotas de Patitas.
 * Utiliza un Map donde cada clave es el nombre de la mascota y el valor es una ListaEnlazada.
 */
class RegistroClinico {
  constructor() {
    this.historiales = new Map();
  }

  /**
   * Registra una atención al final del historial de la mascota en O(1).
   * Si la mascota no existe aún en el registro, crea su ListaEnlazada.
   * @param {string} mascota
   * @param {{ fecha: string, motivo: string, veterinario: string, costo: number }} atencion
   */
  registrarAtencion(mascota, atencion) {
    if (!this.historiales.has(mascota)) {
      this.historiales.set(mascota, new ListaEnlazada());
    }
    this.historiales.get(mascota).agregarAlFinal(atencion);
  }

  /**
   * Devuelve la ListaEnlazada de atenciones de una mascota, o `null` si no existe.
   * @param {string} mascota
   * @returns {ListaEnlazada|null}
   */
  obtenerHistorial(mascota) {
    return this.historiales.get(mascota) || null;
  }

  /**
   * Devuelve un arreglo con los nombres de todas las mascotas registradas.
   * @returns {string[]}
   */
  listarMascotas() {
    return Array.from(this.historiales.keys());
  }

  /**
   * Elimina la primera atención que cumpla `condicion` del historial de `mascota`.
   * @param {string} mascota
   * @param {function(*): boolean} condicion
   * @returns {*|null} La atención eliminada, o `null` si no existe la mascota o no hay coincidencia.
   */
  eliminarAtencion(mascota, condicion) {
    const historial = this.obtenerHistorial(mascota);
    if (!historial) {
      return null;
    }
    return historial.eliminar(condicion);
  }

  /**
   * Calcula el costo total acumulado del historial de una mascota (iterativo: O(n) tiempo, O(1) espacio).
   * @param {string} mascota
   * @returns {number}
   */
  costoTotal(mascota) {
    const historial = this.obtenerHistorial(mascota);
    if (!historial) {
      return 0;
    }
    let total = 0;
    historial.recorrer((atencion) => {
      if (atencion && typeof atencion.costo === 'number') {
        total += atencion.costo;
      }
    });
    return total;
  }

  /**
   * Obtiene la última vacunación registrada de la mascota usando `buscar` (sin índices).
   * Si hay varias atenciones de vacunación, retorna la más reciente cronológicamente.
   * @param {string} mascota
   * @returns {*|null}
   */
  ultimaVacunacion(mascota) {
    const historial = this.obtenerHistorial(mascota);
    if (!historial) {
      return null;
    }

    const esVacunacion = (atencion) =>
      Boolean(
        atencion &&
          typeof atencion.motivo === 'string' &&
          atencion.motivo.toLowerCase().includes('vacun')
      );

    const primera = historial.buscar(esVacunacion);
    if (!primera) {
      return null;
    }

    let ultima = primera;
    historial.recorrer((atencion) => {
      if (esVacunacion(atencion)) {
        ultima = atencion;
      }
    });
    return ultima;
  }
}

/**
 * Crea un RegistroClinico precargado con las 8 atenciones iniciales (Lola, Toby y Mía).
 * @returns {RegistroClinico}
 */
function cargarDatosIniciales() {
  const registro = new RegistroClinico();
  for (const paciente of DATOS_INICIALES) {
    for (const atencion of paciente.atenciones) {
      // Clon superficial para que cada instancia sea independiente entre pruebas
      registro.registrarAtencion(paciente.mascota, { ...atencion });
    }
  }
  return registro;
}

module.exports = {
  RegistroClinico,
  cargarDatosIniciales,
  DATOS_INICIALES,
  formatearCOP,
};
