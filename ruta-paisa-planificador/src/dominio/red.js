'use strict';

const { Grafo } = require('../estructuras/Grafo');
const { LINEAS_RED } = require('./datosRed');
const { construirIndice } = require('./indice');

/**
 * Construye el grafo completo de Ruta Paisa con las líneas A, B, K y T
 * (20 estaciones y 21 conexiones bidireccionales etiquetadas con su línea).
 * @returns {Grafo}
 */
function construirRed() {
  const grafo = new Grafo();

  for (const [linea, estaciones] of Object.entries(LINEAS_RED)) {
    for (let i = 0; i < estaciones.length; i += 1) {
      grafo.agregarEstacion(estaciones[i]);
      if (i > 0) {
        grafo.conectar(estaciones[i - 1], estaciones[i], linea);
      }
    }
  }

  return grafo;
}

/**
 * Ejecuta el análisis básico de la red (MiniReto 5).
 */
function ejecutarDemoRed() {
  const grafo = construirRed();
  const indice = construirIndice();

  const nombre = (codigo) => {
    const { estacion } = indice.buscar(codigo);
    return estacion || `Desconocida (${codigo})`;
  };

  console.log('=== RED RUTA PAISA COMO GRAFO NO DIRIGIDO (MiniReto 5) ===');
  console.log(
    `Total de estaciones (V): ${grafo.totalEstaciones()} | Total de conexiones (E): ${grafo.totalAristas()}`
  );

  console.log('\nEstaciones de transbordo (grado > 2):');
  for (const cod of grafo.estacionesTransbordo()) {
    const vecinosTxt = grafo
      .vecinos(cod)
      .map((v) => `${nombre(v.destino)} [${v.linea}]`)
      .join(', ');
    console.log(`  ${cod} - ${nombre(cod)} (grado ${grafo.grado(cod)}): ${vecinosTxt}`);
  }

  console.log('\n=== ANÁLISIS DFS Y CIERRES (MiniReto 6) ===');
  const rec = grafo.dfs(29);
  const iter = grafo.dfsIterativo(29);
  const mismoConjunto =
    rec.length === iter.length &&
    JSON.stringify([...rec].sort((a, b) => a - b)) ===
      JSON.stringify([...iter].sort((a, b) => a - b));
  console.log(
    `DFS desde Santo Domingo (29): ${rec.length} estaciones alcanzables | Recursivo === Iterativo: ${mismoConjunto ? 'SÍ' : 'NO'}`
  );

  const compSinEstadio = grafo.componentes(new Set([56]));
  console.log(`\nCierre de Estadio (56) -> ${compSinEstadio.length} componentes:`);
  compSinEstadio.forEach((comp, idx) => {
    const etiqueta = comp.length <= 3 ? ' [AISLADAS]' : ' [RED PRINCIPAL]';
    console.log(
      `  Componente ${idx + 1} (${comp.length} estaciones)${etiqueta}: ${comp.map((c) => `${c} ${nombre(c)}`).join(', ')}`
    );
  });

  const criticas = grafo.estacionesCriticas();
  console.log(`\nEstaciones críticas (${criticas.length}):`);
  for (const { codigo, componentes } of criticas) {
    const tamanios = componentes.map((c) => c.length).join(' + ');
    console.log(
      `  ${codigo} - ${nombre(codigo)}: divide la red en ${componentes.length} componentes (${tamanios})`
    );
  }

  console.log('\n=== RUTAS MÁS CORTAS CON BFS (MiniReto 7) ===');
  const consultas = [
    { titulo: 'Niquía -> San Javier', origen: 10, destino: 59, cerradas: new Set() },
    { titulo: 'Santo Domingo -> Poblado', origen: 29, destino: 70, cerradas: new Set() },
    { titulo: 'La Estrella -> Floresta', origen: 90, destino: 58, cerradas: new Set() },
    { titulo: 'Santo Domingo -> Poblado (sin Estadio)', origen: 29, destino: 70, cerradas: new Set([56]) },
    { titulo: 'Niquía -> San Javier (sin Estadio)', origen: 10, destino: 59, cerradas: new Set([56]) },
  ];

  for (const q of consultas) {
    const res = grafo.rutaMasCorta(q.origen, q.destino, q.cerradas);
    if (!res) {
      console.log(`  ${q.titulo}: INALCANZABLE`);
    } else {
      const rutaTxt = res.camino.map((c) => `${nombre(c)} (${c})`).join(' -> ');
      console.log(`  ${q.titulo} (${res.paradas} paradas): ${rutaTxt}`);
    }
  }
}

if (require.main === module) {
  ejecutarDemoRed();
}

module.exports = {
  construirRed,
  ejecutarDemoRed,
};
