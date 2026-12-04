"use strict";

const { catalogo } = require("./catalogo");

const CIUDADES_FIJAS = ["Medellín", "Bogotá", "Cali", "Pereira"];

/**
 * Genera un arreglo de exactamente `n` ventas válidas con la misma estructura del Día 1.
 * - Clientes al azar entre 1 y Math.max(1, Math.floor(n / 3))
 * - Productos y precios tomados de la lista fija del catálogo
 * - Ciudades tomadas de la lista fija de Café Origen
 * - Cantidades al azar entre 1 y 5
 * - Fechas dentro de septiembre de 2026 (2026-09-01 a 2026-09-30)
 *
 * Complejidad: O(n) tiempo, O(n) espacio.
 *
 * @param {number} n
 * @returns {Array<object>}
 */
function generarVentas(n) {
  if (!Number.isInteger(n) || n <= 0) {
    return [];
  }

  const maxClientes = Math.max(1, Math.floor(n / 3));
  const ventas = new Array(n);

  for (let i = 0; i < n; i++) {
    const item = catalogo[Math.floor(Math.random() * catalogo.length)];
    const ciudad = CIUDADES_FIJAS[Math.floor(Math.random() * CIUDADES_FIJAS.length)];
    const numCliente = Math.floor(Math.random() * maxClientes) + 1;
    const dia = Math.floor(Math.random() * 30) + 1;
    const cantidad = Math.floor(Math.random() * 5) + 1;

    ventas[i] = {
      id: i + 1,
      fecha: "2026-09-" + String(dia).padStart(2, "0"),
      cliente: "C" + String(numCliente).padStart(2, "0"),
      producto: item.producto,
      ciudad,
      cantidad,
      precio: item.precio
    };
  }

  return ventas;
}

/**
 * Genera un arreglo de `n` totales diarios de ventas en miles de COP (entre 200 y 800)
 * para medir rendimiento de ventana deslizante vs fuerza bruta.
 *
 * @param {number} n
 * @returns {Array<number>}
 */
function generarVentasDiarias(n) {
  if (!Number.isInteger(n) || n <= 0) {
    return [];
  }
  const dias = new Array(n);
  for (let i = 0; i < n; i++) {
    dias[i] = Math.floor(Math.random() * 601) + 200;
  }
  return dias;
}

module.exports = {
  generarVentas,
  generarVentasDiarias
};
