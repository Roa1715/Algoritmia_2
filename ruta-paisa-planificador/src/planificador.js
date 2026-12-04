'use strict';

/**
 * Punto de entrada raíz de compatibilidad para el planificador Ruta Paisa.
 * Permite ejecutar tanto `node src/planificador.js ...` como `node src/dominio/planificador.js ...`.
 */
const planificador = require('./dominio/planificador');

if (require.main === module) {
  planificador.ejecutarCLI();
}

module.exports = planificador;
