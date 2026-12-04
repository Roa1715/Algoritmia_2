'use strict';

const Pila = require('../estructuras/Pila');

/**
 * Envuelve un RegistroClinico ofreciendo acciones reversibles (deshacer / rehacer)
 * mediante el patrón clásico de dos pilas LIFO.
 *
 * Regla fundamental: toda acción nueva (agregar o eliminar efectiva) vacía la pila de rehacer.
 */
class Editor {
  /**
   * @param {import('./RegistroClinico').RegistroClinico} registroClinico
   */
  constructor(registroClinico) {
    this.registro = registroClinico;
    this.pilaDeshacer = new Pila();
    this.pilaRehacer = new Pila();
  }

  /**
   * Agrega una atención al historial de la mascota, la registra en la pila de deshacer
   * y vacía la pila de rehacer.
   * @param {string} mascota
   * @param {object} atencion
   * @returns {object} La atención agregada.
   */
  agregar(mascota, atencion) {
    this.registro.registrarAtencion(mascota, atencion);
    this.pilaDeshacer.apilar({
      tipo: 'agregar',
      mascota,
      atencion,
    });
    this.pilaRehacer.vaciar();
    return atencion;
  }

  /**
   * Elimina la primera atención que cumpla `condicion`, guarda suficiente contexto
   * (incluyendo el dato predecesor para restaurarla en su posición exacta al deshacer)
   * y vacía la pila de rehacer.
   * @param {string} mascota
   * @param {function(object): boolean} condicion
   * @returns {object|null} La atención eliminada, o `null` si no hubo coincidencia.
   */
  eliminar(mascota, condicion) {
    const historial = this.registro.obtenerHistorial(mascota);
    if (!historial || historial.estaVacia()) {
      return null;
    }

    let anteriorDato = null;
    let previo = null;
    let encontrado = false;

    historial.recorrer((dato) => {
      if (!encontrado) {
        if (condicion(dato)) {
          anteriorDato = previo;
          encontrado = true;
        } else {
          previo = dato;
        }
      }
    });

    if (!encontrado) {
      return null;
    }

    const eliminada = this.registro.eliminarAtencion(mascota, condicion);
    if (eliminada === null) {
      return null;
    }

    this.pilaDeshacer.apilar({
      tipo: 'eliminar',
      mascota,
      atencion: eliminada,
      anteriorDato,
    });
    this.pilaRehacer.vaciar();
    return eliminada;
  }

  /**
   * Revierte la última acción registrada y la mueve a la pila de rehacer.
   * Si la pila de deshacer está vacía, no hace nada y devuelve `null`.
   * @returns {object|null} La acción revertida, o `null`.
   */
  deshacer() {
    if (this.pilaDeshacer.estaVacia()) {
      return null;
    }

    const accion = this.pilaDeshacer.desapilar();

    if (accion.tipo === 'agregar') {
      this.registro.eliminarAtencion(accion.mascota, (a) => a === accion.atencion);
    } else if (accion.tipo === 'eliminar') {
      const historial = this.registro.obtenerHistorial(accion.mascota);
      if (!historial) {
        this.registro.registrarAtencion(accion.mascota, accion.atencion);
      } else if (accion.anteriorDato === null) {
        historial.agregarAlInicio(accion.atencion);
      } else {
        const insertado = historial.insertarDespuesDe(
          (a) => a === accion.anteriorDato,
          accion.atencion
        );
        if (!insertado) {
          historial.agregarAlFinal(accion.atencion);
        }
      }
    }

    this.pilaRehacer.apilar(accion);
    return accion;
  }

  /**
   * Vuelve a aplicar la última acción deshecha y la devuelve a la pila de deshacer.
   * Si la pila de rehacer está vacía, no hace nada y devuelve `null`.
   * @returns {object|null} La acción reaplicada, o `null`.
   */
  rehacer() {
    if (this.pilaRehacer.estaVacia()) {
      return null;
    }

    const accion = this.pilaRehacer.desapilar();

    if (accion.tipo === 'agregar') {
      this.registro.registrarAtencion(accion.mascota, accion.atencion);
    } else if (accion.tipo === 'eliminar') {
      this.registro.eliminarAtencion(accion.mascota, (a) => a === accion.atencion);
    }

    this.pilaDeshacer.apilar(accion);
    return accion;
  }

  /**
   * Devuelve una instantánea no destructiva de ambas pilas (fondo -> tope) para trazas y pruebas.
   * @returns {{ deshacer: Array<object>, rehacer: Array<object> }}
   */
  estadoPilas() {
    return {
      deshacer: this.pilaDeshacer.aArreglo(),
      rehacer: this.pilaRehacer.aArreglo(),
    };
  }
}

module.exports = Editor;
