'use strict';

const Cola = require('../estructuras/Cola');

/**
 * Gestiona la sala de espera de Patitas con política de dos colas FIFO con prioridad:
 * - Todas las urgencias se atienden antes que cualquier consulta general.
 * - Dentro de urgencias y dentro de generales se respeta estrictamente el orden de llegada.
 */
class Recepcion {
  constructor() {
    this.urgencias = new Cola();
    this.generales = new Cola();
  }

  /**
   * Registra la llegada de un turno en la cola correspondiente en O(1).
   * Acepta `turno.tipo === 'Urgencia'` (sin importar mayúsculas) o `turno.urgencia === true`.
   * @param {object} turno
   */
  registrarLlegada(turno) {
    const esUrgencia =
      Boolean(turno && turno.urgencia === true) ||
      Boolean(
        turno &&
          typeof turno.tipo === 'string' &&
          turno.tipo.trim().toLowerCase() === 'urgencia'
      );

    if (esUrgencia) {
      this.urgencias.encolar(turno);
    } else {
      this.generales.encolar(turno);
    }
  }

  /**
   * Llama y retira al siguiente paciente según prioridad (urgencias primero, luego generales). O(1).
   * Si la sala de espera está vacía, devuelve `null` sin lanzar errores.
   * @returns {object|null}
   */
  llamarSiguiente() {
    if (!this.urgencias.estaVacia()) {
      return this.urgencias.desencolar();
    }
    if (!this.generales.estaVacia()) {
      return this.generales.desencolar();
    }
    return null;
  }

  /**
   * Consulta quién sería el próximo paciente en ser llamado sin sacarlo de la fila. O(1).
   * @returns {object|null}
   */
  verSiguiente() {
    if (!this.urgencias.estaVacia()) {
      return this.urgencias.verFrente();
    }
    if (!this.generales.estaVacia()) {
      return this.generales.verFrente();
    }
    return null;
  }

  /**
   * Indica si queda al menos una mascota esperando en cualquiera de las dos colas. O(1).
   * @returns {boolean}
   */
  hayEnEspera() {
    return !this.urgencias.estaVacia() || !this.generales.estaVacia();
  }

  /**
   * Devuelve un resumen instantáneo del estado de la sala de espera. O(1).
   * @returns {{ urgencias: number, generales: number, total: number, siguiente: object|null }}
   */
  resumenEspera() {
    const cantidadUrgencias = this.urgencias.tamanio();
    const cantidadGenerales = this.generales.tamanio();
    return {
      urgencias: cantidadUrgencias,
      generales: cantidadGenerales,
      total: cantidadUrgencias + cantidadGenerales,
      siguiente: this.verSiguiente(),
    };
  }
}

module.exports = Recepcion;
