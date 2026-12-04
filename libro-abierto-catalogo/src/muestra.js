"use strict";

/**
 * Muestra oficial de referencia de Libro Abierto (8 obras colombianas).
 * El ISBN se almacena como cadena de 13 caracteres (no como número)
 * para preservar formato, ceros iniciales, compatibilidad con guiones
 * y evitar operaciones aritméticas o pérdida de precisión.
 */
const muestra = [
  {
    isbn: "9789584295125",
    titulo: "Cien años de soledad",
    autor: "Gabriel García Márquez",
    anio: 1967,
    prestamos: 412,
  },
  {
    isbn: "9789588886121",
    titulo: "La vorágine",
    autor: "José Eustasio Rivera",
    anio: 1924,
    prestamos: 158,
  },
  {
    isbn: "9789584270344",
    titulo: "El olvido que seremos",
    autor: "Héctor Abad Faciolince",
    anio: 2006,
    prestamos: 367,
  },
  {
    isbn: "9789587047462",
    titulo: "Delirio",
    autor: "Laura Restrepo",
    anio: 2004,
    prestamos: 201,
  },
  {
    isbn: "9789584264879",
    titulo: "Rosario Tijeras",
    autor: "Jorge Franco",
    anio: 1999,
    prestamos: 189,
  },
  {
    isbn: "9789588948485",
    titulo: "Los ejércitos",
    autor: "Evelio Rosero",
    anio: 2007,
    prestamos: 96,
  },
  {
    isbn: "9789584276049",
    titulo: "La casa de las dos palmas",
    autor: "Manuel Mejía Vallejo",
    anio: 1988,
    prestamos: 74,
  },
  {
    isbn: "9789587434477",
    titulo: "Satanás",
    autor: "Mario Mendoza",
    anio: 2002,
    prestamos: 233,
  },
];

/**
 * Muestra específica para el experimento de estabilidad del MiniReto 7:
 * 5 libros de Laura Restrepo y Mario Mendoza. Al ordenar en dos pasos
 * (primero por título y luego solo por autor), los algoritmos estables
 * conservan el orden alfabético por título dentro de cada autor, mientras
 * que los inestables (Selection Sort, Quick Sort) lo alteran.
 */
const muestraEstabilidad = [
  {
    isbn: "9789587047462",
    titulo: "Delirio",
    autor: "Laura Restrepo",
    anio: 2004,
    prestamos: 201,
  },
  {
    isbn: "9789584210111",
    titulo: "Cobro de sangre",
    autor: "Mario Mendoza",
    anio: 2004,
    prestamos: 145,
  },
  {
    isbn: "9789584210222",
    titulo: "Dulce compañía",
    autor: "Laura Restrepo",
    anio: 1995,
    prestamos: 178,
  },
  {
    isbn: "9789584210333",
    titulo: "Buda Blues",
    autor: "Mario Mendoza",
    anio: 2009,
    prestamos: 162,
  },
  {
    isbn: "9789584210444",
    titulo: "La novia oscura",
    autor: "Laura Restrepo",
    anio: 1999,
    prestamos: 190,
  },
];

module.exports = {
  muestra,
  muestraEstabilidad,
};
