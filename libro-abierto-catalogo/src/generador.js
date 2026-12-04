"use strict";

const PREFIJOS_TITULO = [
  "La casa",
  "El camino",
  "Los días",
  "Las sombras",
  "Un siglo",
  "Crónica",
  "Memorias",
  "Cartas",
  "Historia",
  "Relatos",
  "El secreto",
  "La noche",
  "El viento",
  "Los ecos",
  "La ciudad",
  "El puente",
  "La memoria",
  "El jardín",
  "La niebla",
  "Los años",
];

const COMPLEMENTOS_TITULO = [
  "de las palmas",
  "del silencio",
  "de la montaña",
  "del Valle de Aburrá",
  "de soledad",
  "en la lluvia",
  "del río Cauca",
  "de otoño",
  "sin regreso",
  "de piedra y sal",
  "del café",
  "de la frontera",
  "del olvido",
  "en Medellín",
  "de agua dulce",
  "de papel",
  "del amanecer",
  "de ceniza",
  "del laberinto",
  "de invierno",
  "en el trópico",
  "de la tarde",
  "del horizonte",
  "de barro",
  "de la colina",
];

const SUBTITULOS = [
  "",
  "azul",
  "antiguo",
  "perdido",
  "eterno",
  "lejano",
  "secreto",
  "dorado",
  "oculto",
  "vivo",
  "profundo",
  "inmortal",
  "lento",
  "despierto",
  "brillante",
];

const NOMBRES_AUTOR = [
  "Gabriel",
  "Laura",
  "Mario",
  "Héctor",
  "Carolina",
  "Andrés",
  "Sofía",
  "Mateo",
  "Valentina",
  "Esteban",
  "Camila",
  "Tomás",
  "Elena",
  "Julián",
  "Mariana",
  "Santiago",
  "Lucía",
  "Nicolás",
  "Isabela",
  "Daniel",
];

const APELLIDOS_AUTOR = [
  "Restrepo",
  "Mendoza",
  "Giraldo",
  "Ospina",
  "Vélez",
  "Jaramillo",
  "Arango",
  "Mejía",
  "Salazar",
  "Castaño",
  "Botero",
  "Cardona",
  "Londoño",
  "Echeverri",
  "Quintero",
  "Valencia",
  "Montoya",
  "Ramírez",
  "Betancur",
  "Correa",
];

const SEDES = [
  "Biblioteca Itagüí",
  "Biblioteca Envigado",
  "Biblioteca Bello",
  "Biblioteca Sabaneta",
  "Biblioteca Medellín Centro",
];

function enteroAleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function elegirAleatorio(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

function construirTitulo() {
  const prefijo = elegirAleatorio(PREFIJOS_TITULO);
  const complemento = elegirAleatorio(COMPLEMENTOS_TITULO);
  const subtitulo = elegirAleatorio(SUBTITULOS);
  return subtitulo ? `${prefijo} ${complemento} ${subtitulo}` : `${prefijo} ${complemento}`;
}

function construirAutor() {
  return `${elegirAleatorio(NOMBRES_AUTOR)} ${elegirAleatorio(APELLIDOS_AUTOR)}`;
}

/**
 * Genera un ISBN único de 13 dígitos en formato texto (prefijo editorial Colombia 978958)
 * usando padStart para asegurar exactamente 13 caracteres.
 */
function generarIsbnUnico(usados) {
  let isbn;
  do {
    const sufijo = String(enteroAleatorio(0, 9999999)).padStart(7, "0");
    isbn = `978958${sufijo}`;
  } while (usados.has(isbn));
  usados.add(isbn);
  return isbn;
}

/**
 * Genera un catálogo sintético de n libros con ISBN únicos de 13 dígitos,
 * títulos y autores combinados, año entre 1900 y 2026 y préstamos entre 0 y 500.
 *
 * Opciones:
 * - incluirDuplicados (boolean): inserta copias repetidas del mismo ISBN para simular
 *   ejemplares del mismo título registrados en distintas sedes de la red.
 * - copiasPorDuplicado (number): copias adicionales a crear por ISBN duplicado (default 3).
 * - excluirIsbns (Iterable<string>): ISBNs que no deben generarse (para evitar colisiones con la muestra).
 */
function generarCatalogo(n, opciones = {}) {
  const {
    incluirDuplicados = false,
    copiasPorDuplicado = 3,
    excluirIsbns = [],
  } = opciones;

  if (n <= 0) {
    return [];
  }

  const usados = new Set(excluirIsbns);
  const cantidadCopiasExtra = incluirDuplicados
    ? Math.min(copiasPorDuplicado, Math.max(0, n - 1))
    : 0;
  const cantidadUnicos = n - cantidadCopiasExtra;

  const libros = new Array(n);

  for (let i = 0; i < cantidadUnicos; i++) {
    libros[i] = {
      isbn: generarIsbnUnico(usados),
      titulo: construirTitulo(),
      autor: construirAutor(),
      anio: enteroAleatorio(1900, 2026),
      prestamos: enteroAleatorio(0, 500),
      sede: SEDES[i % SEDES.length],
    };
  }

  if (cantidadCopiasExtra > 0) {
    const base = libros[0];
    for (let c = 0; c < cantidadCopiasExtra; c++) {
      libros[cantidadUnicos + c] = {
        isbn: base.isbn,
        titulo: base.titulo,
        autor: base.autor,
        anio: base.anio,
        prestamos: enteroAleatorio(0, 500),
        sede: SEDES[(c + 1) % SEDES.length],
      };
    }
  }

  return libros;
}

/**
 * Genera un catálogo de n libros ya ordenado por año (1900..2026) sin usar sort nativo.
 */
function generarOrdenadoPorAnio(n) {
  const libros = generarCatalogo(n);
  const divisor = Math.max(1, n - 1);
  for (let i = 0; i < n; i++) {
    libros[i].anio = 1900 + Math.floor((i / divisor) * 126);
  }
  return libros;
}

/**
 * Genera un catálogo de n libros ordenado por año de forma inversa (2026..1900) sin usar sort nativo.
 */
function generarInvertidoPorAnio(n) {
  const libros = generarCatalogo(n);
  const divisor = Math.max(1, n - 1);
  for (let i = 0; i < n; i++) {
    libros[i].anio = 2026 - Math.floor((i / divisor) * 126);
  }
  return libros;
}

/**
 * Genera un catálogo de n libros ordenado por año con `cambios` libros fuera de lugar al final,
 * simulando el escenario diario en el que llegan libros nuevos y se agregan al final del catálogo.
 */
function casiOrdenado(n, cambios = 10) {
  const libros = generarOrdenadoPorAnio(n);
  const cantidadCambios = Math.min(Math.max(0, cambios), n);
  const inicioDesorden = n - cantidadCambios;

  for (let i = inicioDesorden; i < n; i++) {
    // Años entre 1900 y 2010 para garantizar que quedan fuera de lugar al final
    libros[i].anio = enteroAleatorio(1900, 2010);
  }

  return libros;
}

/**
 * Genera un catálogo de n libros ya ordenados por ISBN ascendente en O(n)
 * (útil para pruebas de búsqueda binaria a gran escala como n = 1.000.000).
 */
function generarOrdenadoPorIsbn(n) {
  const libros = new Array(n);
  for (let i = 0; i < n; i++) {
    libros[i] = {
      isbn: `978958${String(i).padStart(7, "0")}`,
      titulo: `Libro #${i + 1}`,
      autor: construirAutor(),
      anio: 1900 + (i % 127),
      prestamos: i % 501,
    };
  }
  return libros;
}

module.exports = {
  generarCatalogo,
  generarOrdenadoPorAnio,
  generarInvertidoPorAnio,
  generarOrdenadoPorIsbn,
  casiOrdenado,
};
