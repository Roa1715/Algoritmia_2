"use strict";

// ============================================================================
// UTILIDADES DE NORMALIZACIÓN (SIN map / filter / reduce)
// ============================================================================

/**
 * Normaliza el nombre de una ciudad eliminando espacios sobrantes y
 * estandarizando mayúscula inicial en cada palabra (p. ej. " medellín " -> "Medellín").
 * Complejidad: O(1) respecto al número de ventas (depende solo de la longitud del texto).
 *
 * @param {string} ciudad
 * @returns {string}
 */
function normalizarCiudad(ciudad) {
  if (typeof ciudad !== "string") {
    return "";
  }
  const limpia = ciudad.trim().toLowerCase();
  if (limpia.length === 0) {
    return "";
  }
  const palabras = limpia.split(/\s+/);
  let resultado = "";
  for (let i = 0; i < palabras.length; i++) {
    const palabra = palabras[i];
    const capitalizada = palabra.charAt(0).toUpperCase() + palabra.slice(1);
    resultado += (i > 0 ? " " : "") + capitalizada;
  }
  return resultado;
}

// ============================================================================
// MINI-RETO 2 y 4: INDICADORES BÁSICOS CON CICLOS MANUALES (for...of)
// (Sin map, filter ni reduce)
// ============================================================================

/**
 * Calcula el valor monetario de un registro de venta (cantidad * precio).
 * Complejidad: O(1) tiempo, O(1) espacio.
 *
 * @param {{ cantidad: number, precio: number }} venta
 * @returns {number}
 */
function valorVenta(venta) {
  if (!venta) {
    return 0;
  }
  return venta.cantidad * venta.precio;
}

/**
 * Suma el valor monetario total de todas las ventas usando un ciclo for...of.
 * Con arreglo vacío devuelve 0.
 * Complejidad: O(n) tiempo, O(1) espacio.
 *
 * @param {Array<object>} ventas
 * @returns {number}
 */
function totalVendido(ventas) {
  let total = 0;
  for (const venta of ventas) {
    total += valorVenta(venta);
  }
  return total;
}

/**
 * Suma el total de unidades vendidas usando un ciclo for...of.
 * Con arreglo vacío devuelve 0.
 * Complejidad: O(n) tiempo, O(1) espacio.
 *
 * @param {Array<object>} ventas
 * @returns {number}
 */
function unidadesVendidas(ventas) {
  let unidades = 0;
  for (const venta of ventas) {
    unidades += venta.cantidad;
  }
  return unidades;
}

/**
 * Devuelve el registro completo de la venta con mayor valor monetario.
 * Con arreglo vacío devuelve null.
 * Complejidad: O(n) tiempo, O(1) espacio.
 *
 * @param {Array<object>} ventas
 * @returns {object|null}
 */
function ventaMayor(ventas) {
  if (ventas.length === 0) {
    return null;
  }
  let mayor = ventas[0];
  let mayorValor = valorVenta(mayor);
  for (const venta of ventas) {
    const actualValor = valorVenta(venta);
    if (actualValor > mayorValor) {
      mayor = venta;
      mayorValor = actualValor;
    }
  }
  return mayor;
}

/**
 * Calcula el ticket promedio: total vendido dividido entre la cantidad de ventas
 * válidas (cantidad > 0). Devuelve 0 si no hay ventas válidas (nunca NaN).
 * Complejidad: O(n) tiempo, O(1) espacio.
 *
 * @param {Array<object>} ventas
 * @returns {number}
 */
function ticketPromedio(ventas) {
  let total = 0;
  let ventasValidas = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
      ventasValidas += 1;
    }
  }
  if (ventasValidas === 0) {
    return 0;
  }
  return total / ventasValidas;
}

/**
 * Devuelve el total vendido en una ciudad específica usando for...of.
 * La comparación ignora mayúsculas/minúsculas y espacios sobrantes.
 * Con arreglo vacío o ciudad inexistente devuelve 0.
 * Complejidad: O(n) tiempo, O(1) espacio.
 *
 * @param {Array<object>} ventas
 * @param {string} ciudad
 * @returns {number}
 */
function ventasPorCiudad(ventas, ciudad) {
  const objetivo = normalizarCiudad(ciudad);
  let total = 0;
  for (const venta of ventas) {
    if (normalizarCiudad(venta.ciudad) === objetivo) {
      total += valorVenta(venta);
    }
  }
  return total;
}

/**
 * Filtra y devuelve las ventas correspondientes a una fecha exacta (YYYY-MM-DD).
 * Con arreglo vacío o fecha sin ventas devuelve [].
 * Complejidad: O(n) tiempo, O(k) espacio (k = ventas de ese día, peor caso O(n)).
 *
 * @param {Array<object>} ventas
 * @param {string} fecha
 * @returns {Array<object>}
 */
function ventasDelDia(ventas, fecha) {
  const objetivo = typeof fecha === "string" ? fecha.trim() : "";
  const resultado = [];
  for (const venta of ventas) {
    if (typeof venta.fecha === "string" && venta.fecha.trim() === objetivo) {
      resultado.push(venta);
    }
  }
  return resultado;
}

/**
 * Devuelve la primera venta del historial en tiempo constante O(1).
 * Acepta un objeto contador opcional para las mediciones del MiniReto 5.
 * Complejidad: O(1) tiempo, O(1) espacio.
 *
 * @param {Array<object>} ventas
 * @param {{ operaciones: number }} [contador]
 * @returns {object|null}
 */
function primeraVenta(ventas, contador) {
  if (contador) {
    contador.operaciones += 1;
  }
  if (ventas.length === 0) {
    return null;
  }
  return ventas[0];
}

// ============================================================================
// MINI-RETO 3: VERSIONES CON MÉTODOS DE ARREGLO, AGRUPACIONES Y RANKINGS
// ============================================================================

/**
 * Versión con métodos de arreglo (map + reduce) de totalVendido.
 * Complejidad: O(n) tiempo, O(n) espacio (arreglo intermedio de map).
 *
 * @param {Array<object>} ventas
 * @returns {number}
 */
function totalVendidoM(ventas) {
  return ventas
    .map((venta) => valorVenta(venta))
    .reduce((acumulador, valor) => acumulador + valor, 0);
}

/**
 * Versión con métodos de arreglo (map + reduce) de unidadesVendidas.
 * Complejidad: O(n) tiempo, O(n) espacio (arreglo intermedio de map).
 *
 * @param {Array<object>} ventas
 * @returns {number}
 */
function unidadesVendidasM(ventas) {
  return ventas
    .map((venta) => venta.cantidad)
    .reduce((acumulador, cantidad) => acumulador + cantidad, 0);
}

/**
 * Versión con métodos de arreglo (filter + map + reduce) de ventasPorCiudad.
 * Complejidad: O(n) tiempo, O(n) espacio (arreglos intermedios).
 *
 * @param {Array<object>} ventas
 * @param {string} ciudad
 * @returns {number}
 */
function ventasPorCiudadM(ventas, ciudad) {
  const objetivo = normalizarCiudad(ciudad);
  return ventas
    .filter((venta) => normalizarCiudad(venta.ciudad) === objetivo)
    .map((venta) => valorVenta(venta))
    .reduce((acumulador, valor) => acumulador + valor, 0);
}

/**
 * Agrupa las ventas por ciudad normalizada y suma el total vendido en cada una.
 * Garantiza ausencia de duplicados por mayúsculas o espacios ("Medellín", "medellín", "Bogotá ").
 * Complejidad: O(n) tiempo, O(c) espacio (c = ciudades distintas, constante ~4 en Café Origen).
 *
 * @param {Array<object>} ventas
 * @returns {Record<string, number>}
 */
function totalPorCiudad(ventas) {
  return ventas.reduce((acumulado, venta) => {
    const ciudad = normalizarCiudad(venta.ciudad);
    acumulado[ciudad] = (acumulado[ciudad] || 0) + valorVenta(venta);
    return acumulado;
  }, {});
}

/**
 * Agrupa por producto y acumula la cantidad total de unidades vendidas.
 * Complejidad: O(n) tiempo, O(p) espacio (p = productos distintos).
 *
 * @param {Array<object>} ventas
 * @returns {Record<string, number>}
 */
function unidadesPorProducto(ventas) {
  return ventas.reduce((acumulado, venta) => {
    const producto = venta.producto.trim();
    acumulado[producto] = (acumulado[producto] || 0) + venta.cantidad;
    return acumulado;
  }, {});
}

/**
 * Devuelve los k productos que más dinero generaron, ordenados de mayor a menor.
 * No muta el arreglo original de ventas.
 * Complejidad: O(n + p log p) tiempo, O(p) espacio (p = productos distintos).
 *
 * @param {Array<object>} ventas
 * @param {number} k
 * @returns {Array<{ producto: string, total: number }>}
 */
function topProductosPorValor(ventas, k) {
  if (ventas.length === 0 || k <= 0) {
    return [];
  }
  const totalesPorProducto = ventas.reduce((acumulado, venta) => {
    const producto = venta.producto.trim();
    acumulado[producto] = (acumulado[producto] || 0) + valorVenta(venta);
    return acumulado;
  }, {});

  const lista = Object.entries(totalesPorProducto).map(([producto, total]) => ({
    producto,
    total
  }));

  return [...lista]
    .sort((a, b) => b.total - a.total)
    .slice(0, k);
}

// ============================================================================
// MINI-RETO 5: VERSIONES INSTRUMENTADAS CON CONTADOR DE OPERACIONES
// ============================================================================

/**
 * Versión instrumentada de totalVendido.
 * Suma 1 operación por cada elemento visitado.
 *
 * @param {Array<object>} ventas
 * @param {{ operaciones: number }} contador
 * @returns {number}
 */
function totalVendidoContado(ventas, contador) {
  let total = 0;
  for (const venta of ventas) {
    contador.operaciones += 1;
    total += valorVenta(venta);
  }
  return total;
}

/**
 * Versión instrumentada de ventaMayor.
 * Suma 1 operación al visitar cada elemento y 1 operación en cada comparación.
 *
 * @param {Array<object>} ventas
 * @param {{ operaciones: number }} contador
 * @returns {object|null}
 */
function ventaMayorContada(ventas, contador) {
  if (ventas.length === 0) {
    return null;
  }
  let mayor = ventas[0];
  let mayorValor = valorVenta(mayor);
  for (const venta of ventas) {
    contador.operaciones += 1; // visita del elemento
    const actualValor = valorVenta(venta);
    contador.operaciones += 1; // comparación con el máximo actual
    if (actualValor > mayorValor) {
      mayor = venta;
      mayorValor = actualValor;
    }
  }
  return mayor;
}

/**
 * Versión instrumentada de totalPorCiudad.
 * Suma 1 operación al visitar cada venta y 1 operación al actualizar el acumulador de ciudad.
 *
 * @param {Array<object>} ventas
 * @param {{ operaciones: number }} contador
 * @returns {Record<string, number>}
 */
function totalPorCiudadContado(ventas, contador) {
  const acumulado = {};
  for (const venta of ventas) {
    contador.operaciones += 1; // visita del elemento
    const ciudad = normalizarCiudad(venta.ciudad);
    contador.operaciones += 1; // consulta / acumulación en diccionario
    acumulado[ciudad] = (acumulado[ciudad] || 0) + valorVenta(venta);
  }
  return acumulado;
}

// ============================================================================
// MINI-RETO 6 y 9: CLIENTES RECURRENTES (CUADRÁTICA ORIGINAL vs SET / MAP O(n))
// ============================================================================

/**
 * Versión original del compañero (conservada solo para diagnóstico y benchmarks).
 * Complejidad: O(n^2) en comparaciones de pares, y hasta O(n^3) en peor caso
 * por el recorrido lineal interno de recurrentes.includes().
 * Espacio: O(n) en el peor caso para el arreglo recurrentes.
 *
 * @param {Array<object>} ventas
 * @returns {Array<string>}
 */
function clientesRecurrentes(ventas) {
  const recurrentes = [];
  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      if (
        ventas[i].cliente === ventas[j].cliente &&
        !recurrentes.includes(ventas[i].cliente)
      ) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }
  return recurrentes;
}

/**
 * Versión optimizada en tiempo lineal usando dos Sets: vistos y recurrentes.
 * Complejidad: O(n) tiempo promedio, O(n) espacio.
 *
 * @param {Array<object>} ventas
 * @returns {Array<string>}
 */
function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();
  for (const venta of ventas) {
    const cliente = venta.cliente;
    if (vistos.has(cliente)) {
      recurrentes.add(cliente);
    } else {
      vistos.add(cliente);
    }
  }
  return Array.from(recurrentes);
}

/**
 * Cuenta cuántas compras realizó cada cliente usando un Map.
 * Complejidad: O(n) tiempo promedio, O(n) espacio.
 *
 * @param {Array<object>} ventas
 * @returns {Map<string, number>}
 */
function comprasPorCliente(ventas) {
  const conteo = new Map();
  for (const venta of ventas) {
    const cliente = venta.cliente;
    conteo.set(cliente, (conteo.get(cliente) || 0) + 1);
  }
  return conteo;
}

/**
 * Obtiene los clientes recurrentes (más de una compra) a partir de comprasPorCliente (Map).
 * Complejidad: O(n) tiempo promedio, O(n) espacio.
 *
 * @param {Array<object>} ventas
 * @returns {Array<string>}
 */
function clientesRecurrentesMap(ventas) {
  const conteo = comprasPorCliente(ventas);
  const recurrentes = [];
  for (const [cliente, compras] of conteo.entries()) {
    if (compras > 1) {
      recurrentes.push(cliente);
    }
  }
  return recurrentes;
}

// ============================================================================
// MINI-RETO 7: CADENA DE MÉTODOS vs RECORRIDO ÚNICO (TIEMPO Y MEMORIA)
// ============================================================================

/**
 * Calcula el total vendido en una ciudad encadenando 4 métodos:
 * map (normalizar) -> filter (coincidir) -> map (valor) -> reduce (sumar).
 * Realiza 4 recorridos y crea 3 arreglos intermedios.
 * Complejidad: O(4n) = O(n) tiempo, O(n) espacio.
 *
 * @param {Array<object>} ventas
 * @param {string} ciudad
 * @returns {number}
 */
function totalCiudadCadena(ventas, ciudad) {
  const objetivo = normalizarCiudad(ciudad);
  return ventas
    .map((venta) => ({
      ...venta,
      ciudadNormalizada: normalizarCiudad(venta.ciudad)
    }))
    .filter((venta) => venta.ciudadNormalizada === objetivo)
    .map((venta) => valorVenta(venta))
    .reduce((acumulador, valor) => acumulador + valor, 0);
}

/**
 * Calcula el total vendido en una ciudad en una sola pasada con for...of,
 * sin crear arreglos intermedios.
 * Realiza 1 recorrido y 0 arreglos nuevos.
 * Complejidad: O(n) tiempo, O(1) espacio.
 *
 * @param {Array<object>} ventas
 * @param {string} ciudad
 * @returns {number}
 */
function totalCiudadUnaPasada(ventas, ciudad) {
  const objetivo = normalizarCiudad(ciudad);
  let total = 0;
  for (const venta of ventas) {
    if (normalizarCiudad(venta.ciudad) === objetivo) {
      total += valorVenta(venta);
    }
  }
  return total;
}

// ============================================================================
// MINI-RETO 10: COMBOS DE REGALO (COMPLEMENTOS) Y FRECUENCIAS CON MAP
// ============================================================================

/**
 * Versión por fuerza bruta para encontrar dos productos distintos del catálogo
 * cuyos precios sumen exactamente `valor`.
 * Complejidad: O(n^2) tiempo, O(1) espacio.
 *
 * @param {Array<{ producto: string, precio: number }>} catalogo
 * @param {number} valor
 * @returns {Array<{ producto: string, precio: number }>|null}
 */
function comboRegaloBruto(catalogo, valor) {
  for (let i = 0; i < catalogo.length; i++) {
    for (let j = i + 1; j < catalogo.length; j++) {
      if (catalogo[i].precio + catalogo[j].precio === valor) {
        return [catalogo[i], catalogo[j]];
      }
    }
  }
  return null;
}

/**
 * Versión optimizada en una sola pasada con Map de precios ya vistos.
 * Para cada producto busca si ya apareció su complemento (valor - precio).
 * Garantiza dos productos distintos porque consulta el Map antes de insertar.
 * Complejidad: O(n) tiempo promedio, O(n) espacio.
 *
 * @param {Array<{ producto: string, precio: number }>} catalogo
 * @param {number} valor
 * @returns {Array<{ producto: string, precio: number }>|null}
 */
function comboRegalo(catalogo, valor) {
  const vistos = new Map();
  for (const item of catalogo) {
    const complemento = valor - item.precio;
    if (vistos.has(complemento)) {
      return [vistos.get(complemento), item];
    }
    vistos.set(item.precio, item);
  }
  return null;
}

/**
 * Identifica el producto estrella (el que más veces aparece en ventas válidas, cantidad > 0)
 * de cada ciudad normalizada usando un Map anidado por ciudad.
 * Regla de desempate: comparación estricta (>) que conserva el primer producto
 * que alcanzó la frecuencia máxima en el orden de aparición de esa ciudad.
 * Complejidad: O(n) tiempo promedio, O(c * p) espacio (acotado por O(n)).
 *
 * @param {Array<object>} ventas
 * @returns {Record<string, { producto: string, apariciones: number }>}
 */
function productoEstrellaPorCiudad(ventas) {
  const frecuenciasPorCiudad = new Map();

  for (const venta of ventas) {
    if (venta.cantidad <= 0) {
      continue;
    }
    const ciudad = normalizarCiudad(venta.ciudad);
    const producto = venta.producto.trim();

    if (!frecuenciasPorCiudad.has(ciudad)) {
      frecuenciasPorCiudad.set(ciudad, new Map());
    }
    const conteoProductos = frecuenciasPorCiudad.get(ciudad);
    conteoProductos.set(producto, (conteoProductos.get(producto) || 0) + 1);
  }

  const resultado = {};
  for (const [ciudad, conteoProductos] of frecuenciasPorCiudad.entries()) {
    let estrella = "";
    let maxApariciones = 0;
    for (const [producto, apariciones] of conteoProductos.entries()) {
      if (apariciones > maxApariciones) {
        maxApariciones = apariciones;
        estrella = producto;
      }
    }
    resultado[ciudad] = { producto: estrella, apariciones: maxApariciones };
  }

  return resultado;
}

/**
 * Devuelve el primer cliente (en el orden cronológico del arreglo) que aparece
 * exactamente una sola vez en todo el historial de ventas.
 * Usa dos pasadas y un Map de frecuencias.
 * Complejidad: O(n) tiempo promedio, O(n) espacio.
 *
 * @param {Array<object>} ventas
 * @returns {string|null}
 */
function primerClienteUnico(ventas) {
  if (ventas.length === 0) {
    return null;
  }
  const frecuencias = new Map();
  for (const venta of ventas) {
    const cliente = venta.cliente;
    frecuencias.set(cliente, (frecuencias.get(cliente) || 0) + 1);
  }
  for (const venta of ventas) {
    if (frecuencias.get(venta.cliente) === 1) {
      return venta.cliente;
    }
  }
  return null;
}

// ============================================================================
// MINI-RETO 11: VENTANA DESLIZANTE (MEJOR SEMANA) Y DOS PUNTEROS (PRESUPUESTO)
// ============================================================================

/**
 * Versión por fuerza bruta para hallar los k días consecutivos con mayor suma total.
 * Recalcula cada ventana desde cero.
 * Devuelve { diaInicio, diaFin, total } en numeración humana (día 1 = índice 0), o null si k es inválido.
 * Complejidad: O(n * k) tiempo, O(1) espacio.
 *
 * @param {Array<number>} dias
 * @param {number} [k=7]
 * @returns {{ diaInicio: number, diaFin: number, total: number }|null}
 */
function mejorSemanaBruta(dias, k = 7) {
  if (!Array.isArray(dias) || k <= 0 || k > dias.length) {
    return null;
  }
  let mejorTotal = -Infinity;
  let mejorIndice = 0;

  for (let i = 0; i <= dias.length - k; i++) {
    let sumaVentana = 0;
    for (let j = i; j < i + k; j++) {
      sumaVentana += dias[j];
    }
    if (sumaVentana > mejorTotal) {
      mejorTotal = sumaVentana;
      mejorIndice = i;
    }
  }

  return {
    diaInicio: mejorIndice + 1,
    diaFin: mejorIndice + k,
    total: mejorTotal
  };
}

/**
 * Versión optimizada con ventana deslizante de tamaño fijo k.
 * Calcula la primera ventana y luego suma el día que entra y resta el que sale.
 * Devuelve { diaInicio, diaFin, total } (día 1 = índice 0), o null si k es inválido.
 * Complejidad: O(n) tiempo, O(1) espacio.
 *
 * @param {Array<number>} dias
 * @param {number} [k=7]
 * @returns {{ diaInicio: number, diaFin: number, total: number }|null}
 */
function mejorSemana(dias, k = 7) {
  if (!Array.isArray(dias) || k <= 0 || k > dias.length) {
    return null;
  }
  let sumaActual = 0;
  for (let i = 0; i < k; i++) {
    sumaActual += dias[i];
  }

  let mejorTotal = sumaActual;
  let mejorIndice = 0;

  for (let i = k; i < dias.length; i++) {
    sumaActual = sumaActual + dias[i] - dias[i - k];
    if (sumaActual > mejorTotal) {
      mejorTotal = sumaActual;
      mejorIndice = i - k + 1;
    }
  }

  return {
    diaInicio: mejorIndice + 1,
    diaFin: mejorIndice + k,
    total: mejorTotal
  };
}

/**
 * Encuentra dos productos distintos cuya suma de precios sea la mayor posible
 * sin superar `presupuesto`, usando la técnica de dos punteros sobre una copia ordenada.
 * Acepta tanto un arreglo de objetos del catálogo ({ producto, precio }) como un arreglo de números.
 * No muta el arreglo recibido. Devuelve null si no hay al menos 2 elementos o ninguna pareja cabe en el presupuesto.
 * Complejidad: O(n log n) tiempo (por el ordenamiento; la búsqueda de dos punteros es O(n)), O(n) espacio por la copia ordenada.
 *
 * @param {Array<{ producto: string, precio: number }|number>} catalogoOPrecios
 * @param {number} presupuesto
 * @returns {{ productos: Array<object|number>, suma: number }|null}
 */
function parMasCercano(catalogoOPrecios, presupuesto) {
  if (!Array.isArray(catalogoOPrecios) || catalogoOPrecios.length < 2) {
    return null;
  }

  const precioDe = (item) => (typeof item === "number" ? item : item.precio);
  const ordenados = [...catalogoOPrecios].sort((a, b) => precioDe(a) - precioDe(b));

  let izq = 0;
  let der = ordenados.length - 1;
  let mejorSuma = -1;
  let mejorPar = null;

  while (izq < der) {
    const suma = precioDe(ordenados[izq]) + precioDe(ordenados[der]);
    if (suma <= presupuesto) {
      if (suma > mejorSuma) {
        mejorSuma = suma;
        mejorPar = [ordenados[izq], ordenados[der]];
      }
      if (suma === presupuesto) {
        break;
      }
      izq += 1;
    } else {
      der -= 1;
    }
  }

  if (mejorPar === null) {
    return null;
  }

  return {
    productos: mejorPar,
    suma: mejorSuma
  };
}

module.exports = {
  normalizarCiudad,
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
  ventasDelDia,
  primeraVenta,
  totalVendidoM,
  unidadesVendidasM,
  ventasPorCiudadM,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  totalVendidoContado,
  ventaMayorContada,
  totalPorCiudadContado,
  clientesRecurrentes,
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  comboRegaloBruto,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano
};
