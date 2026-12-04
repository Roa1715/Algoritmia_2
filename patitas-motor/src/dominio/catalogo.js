'use strict';

const { formatearCOP } = require('./RegistroClinico');

/**
 * Catálogo oficial de servicios de la clínica veterinaria Patitas (MiniReto 9).
 * Estructura arbórea recursiva: cada categoría contiene `nombre`, `servicios` y `subcategorias`.
 * Total original: 9 servicios, profundidad 3.
 */
const catalogo = {
  nombre: 'Patitas',
  servicios: [],
  subcategorias: [
    {
      nombre: 'Consultas',
      servicios: [
        { nombre: 'Consulta general', precio: 60000 },
        { nombre: 'Consulta a domicilio', precio: 90000 },
      ],
      subcategorias: [
        {
          nombre: 'Especializada',
          servicios: [
            { nombre: 'Dermatología', precio: 110000 },
            { nombre: 'Cardiología', precio: 130000 },
          ],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: 'Cirugías',
      servicios: [],
      subcategorias: [
        {
          nombre: 'Esterilización',
          servicios: [
            { nombre: 'Gata', precio: 280000 },
            { nombre: 'Perra', precio: 350000 },
          ],
          subcategorias: [],
        },
        {
          nombre: 'Limpieza dental',
          servicios: [{ nombre: 'Con anestesia', precio: 150000 }],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: 'Vacunas',
      servicios: [
        { nombre: 'Rabia', precio: 45000 },
        { nombre: 'Triple felina', precio: 85000 },
      ],
      subcategorias: [],
    },
  ],
};

/**
 * Clona recursivamente una categoría y toda su jerarquía sin mutar el catálogo original.
 * @param {object} categoria
 * @returns {object}
 */
function clonarCatalogo(categoria) {
  return {
    nombre: categoria.nombre,
    servicios: categoria.servicios.map((servicio) => ({ ...servicio })),
    subcategorias: categoria.subcategorias.map((sub) => clonarCatalogo(sub)),
  };
}

/**
 * Busca recursivamente una categoría por nombre dentro del árbol.
 * @param {object} categoria
 * @param {string} nombre
 * @returns {object|null}
 */
function buscarCategoria(categoria, nombre) {
  if (!categoria) {
    return null;
  }
  if (categoria.nombre.toLowerCase() === nombre.toLowerCase()) {
    return categoria;
  }
  for (const sub of categoria.subcategorias) {
    const encontrada = buscarCategoria(sub, nombre);
    if (encontrada !== null) {
      return encontrada;
    }
  }
  return null;
}

/**
 * Crea una copia extendida del catálogo agregando "Oftalmología" dentro de "Especializada"
 * para comprobar que todas las funciones recursivas se adaptan sin modificar su código.
 * @returns {object}
 */
function crearCatalogoConOftalmologia() {
  const copia = clonarCatalogo(catalogo);
  const especializada = buscarCategoria(copia, 'Especializada');
  if (especializada) {
    especializada.subcategorias.push({
      nombre: 'Oftalmología',
      servicios: [{ nombre: 'Consulta oftalmológica', precio: 120000 }],
      subcategorias: [],
    });
  }
  return copia;
}

/**
 * Cuenta recursivamente todos los servicios de una categoría y sus subcategorías a cualquier profundidad.
 * Caso base implícito: cuando `subcategorias` está vacío, solo devuelve `categoria.servicios.length`.
 * @param {object} categoria
 * @returns {number}
 */
function contarServicios(categoria) {
  if (!categoria) {
    return 0;
  }
  let total = categoria.servicios.length;
  for (const sub of categoria.subcategorias) {
    total += contarServicios(sub);
  }
  return total;
}

/**
 * Lista recursivamente el catálogo con sangría según el nivel de profundidad y precios en COP.
 * Además de imprimir mediante `impresora`, devuelve el arreglo de líneas generadas.
 * @param {object} categoria
 * @param {number} [nivel=0]
 * @param {function(string): void} [impresora=console.log]
 * @returns {string[]}
 */
function listarCatalogo(categoria, nivel = 0, impresora = console.log) {
  if (!categoria) {
    return [];
  }
  const lineas = [];
  const sangriaCategoria = '  '.repeat(nivel);
  const sangriaServicio = '  '.repeat(nivel + 1);

  const lineaCategoria = `${sangriaCategoria}[${categoria.nombre}]`;
  lineas.push(lineaCategoria);
  if (typeof impresora === 'function') {
    impresora(lineaCategoria);
  }

  for (const servicio of categoria.servicios) {
    const lineaServicio = `${sangriaServicio}- ${servicio.nombre}: ${formatearCOP(servicio.precio)}`;
    lineas.push(lineaServicio);
    if (typeof impresora === 'function') {
      impresora(lineaServicio);
    }
  }

  for (const sub of categoria.subcategorias) {
    const subLineas = listarCatalogo(sub, nivel + 1, impresora);
    for (const linea of subLineas) {
      lineas.push(linea);
    }
  }

  return lineas;
}

/**
 * Calcula recursivamente la profundidad (número de niveles de categorías) del árbol.
 * Caso base: una categoría sin subcategorías tiene profundidad 1.
 * @param {object} categoria
 * @returns {number}
 */
function profundidad(categoria) {
  if (!categoria) {
    return 0;
  }
  if (!categoria.subcategorias || categoria.subcategorias.length === 0) {
    return 1;
  }

  let maximaSub = 0;
  for (const sub of categoria.subcategorias) {
    const nivelSub = profundidad(sub);
    if (nivelSub > maximaSub) {
      maximaSub = nivelSub;
    }
  }
  return 1 + maximaSub;
}

/**
 * Busca recursivamente un servicio por nombre y se detiene tan pronto lo encuentra (retorno temprano).
 * @param {object} categoria
 * @param {string} nombre
 * @returns {{ nombre: string, precio: number }|null}
 */
function buscarServicio(categoria, nombre) {
  if (!categoria) {
    return null;
  }
  const objetivo = nombre.toLowerCase();

  for (const servicio of categoria.servicios) {
    if (servicio.nombre.toLowerCase() === objetivo) {
      return servicio;
    }
  }

  for (const sub of categoria.subcategorias) {
    const encontrado = buscarServicio(sub, nombre);
    if (encontrado !== null) {
      return encontrado;
    }
  }

  return null;
}

/**
 * Devuelve la ruta jerárquica completa hasta un servicio, por ejemplo:
 * `["Patitas", "Cirugías", "Esterilización", "Gata"]`, o `null` si no existe.
 * @param {object} categoria
 * @param {string} nombre
 * @returns {string[]|null}
 */
function rutaDeServicio(categoria, nombre) {
  if (!categoria) {
    return null;
  }
  const objetivo = nombre.toLowerCase();

  for (const servicio of categoria.servicios) {
    if (servicio.nombre.toLowerCase() === objetivo) {
      return [categoria.nombre, servicio.nombre];
    }
  }

  for (const sub of categoria.subcategorias) {
    const subRuta = rutaDeServicio(sub, nombre);
    if (subRuta !== null) {
      return [categoria.nombre, ...subRuta];
    }
  }

  return null;
}

/**
 * Función auxiliar recursiva que suma los precios brutos de todos los servicios
 * de una categoría y sus subcategorías, SIN aplicar descuentos intermedios.
 * @param {object} categoria
 * @returns {number}
 */
function sumarPrecios(categoria) {
  if (!categoria) {
    return 0;
  }
  let suma = 0;
  for (const servicio of categoria.servicios) {
    suma += servicio.precio;
  }
  for (const sub of categoria.subcategorias) {
    suma += sumarPrecios(sub);
  }
  return suma;
}

/**
 * Calcula el precio de un paquete completo de una categoría aplicando el descuento (10 % por defecto)
 * UNA SOLA VEZ al final sobre la suma total recursiva.
 * Ejemplo: `precioPaquete(Cirugías)` = 780.000 * 0.90 = 702.000.
 * @param {object} categoria
 * @param {number} [descuento=0.10]
 * @returns {number}
 */
function precioPaquete(categoria, descuento = 0.1) {
  const totalBruto = sumarPrecios(categoria);
  return Math.round(totalBruto * (1 - descuento));
}

/**
 * Devuelve todos los servicios cuyo precio cumple `min <= precio <= max` en cualquier nivel.
 * @param {object} categoria
 * @param {number} min
 * @param {number} max
 * @returns {Array<{ nombre: string, precio: number }>}
 */
function serviciosEnRango(categoria, min, max) {
  if (!categoria) {
    return [];
  }
  const encontrados = [];

  for (const servicio of categoria.servicios) {
    if (servicio.precio >= min && servicio.precio <= max) {
      encontrados.push(servicio);
    }
  }

  for (const sub of categoria.subcategorias) {
    const subEncontrados = serviciosEnRango(sub, min, max);
    for (const servicio of subEncontrados) {
      encontrados.push(servicio);
    }
  }

  return encontrados;
}

module.exports = {
  catalogo,
  clonarCatalogo,
  buscarCategoria,
  crearCatalogoConOftalmologia,
  contarServicios,
  listarCatalogo,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  sumarPrecios,
  precioPaquete,
  serviciosEnRango,
};
