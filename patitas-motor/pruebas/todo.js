'use strict';

const Nodo = require('../src/estructuras/Nodo');
const ListaEnlazada = require('../src/estructuras/ListaEnlazada');
const Cola = require('../src/estructuras/Cola');
const Pila = require('../src/estructuras/Pila');
const {
  RegistroClinico,
  cargarDatosIniciales,
} = require('../src/dominio/RegistroClinico');
const Editor = require('../src/dominio/Editor');
const Recepcion = require('../src/dominio/Recepcion');
const {
  catalogo,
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
} = require('../src/dominio/catalogo');
const { simularMananaSabado } = require('../src/simulacion');

let totalPruebas = 0;
let aprobadas = 0;
let fallidas = 0;

function probar(nombre, fn) {
  totalPruebas += 1;
  try {
    const resultado = fn();
    if (resultado === false) {
      throw new Error('La aserción devolvió false');
    }
    aprobadas += 1;
    console.log(`OK    | ${nombre}`);
  } catch (err) {
    fallidas += 1;
    console.error(`FALLA | ${nombre} -> ${err.message}`);
  }
}

function afirmar(condicion, mensaje) {
  if (!condicion) {
    throw new Error(mensaje || 'Aserción fallida');
  }
}

console.log('==============================================================================');
console.log('  SUITE INTEGRAL DE PRUEBAS — MOTOR PATITAS v1.0');
console.log('==============================================================================\n');

// ---------------------------------------------------------------------------
// 1. Nodo
// ---------------------------------------------------------------------------
probar('Nodo: crea dato con siguiente = null y enlaza correctamente', () => {
  const n1 = new Nodo({ motivo: 'Vacunación', costo: 85000 });
  const n2 = new Nodo({ motivo: 'Control', costo: 40000 });
  afirmar(n1.siguiente === null, 'siguiente inicial debe ser null');
  n1.siguiente = n2;
  afirmar(n1.siguiente === n2 && n2.siguiente === null, 'enlace manual incorrecto');
});

// ---------------------------------------------------------------------------
// 2. ListaEnlazada (normal, bordes y recursión)
// ---------------------------------------------------------------------------
probar('ListaEnlazada: inserción al inicio y al final en O(1) mantiene cabeza, cola y tamaño', () => {
  const lista = new ListaEnlazada();
  afirmar(lista.estaVacia(), 'lista nueva debe estar vacía');
  lista.agregarAlFinal('B');
  afirmar(lista.cabeza === lista.cola && lista.obtenerTamanio() === 1, 'un solo nodo');
  lista.agregarAlInicio('A');
  lista.agregarAlFinal('C');
  afirmar(lista.cabeza.dato === 'A', 'cabeza debe ser A');
  afirmar(lista.cola.dato === 'C' && lista.cola.siguiente === null, 'cola debe ser C -> null');
  afirmar(lista.obtenerTamanio() === 3, 'tamaño debe ser 3');
  afirmar(JSON.stringify(lista.aArreglo()) === '["A","B","C"]', 'orden incorrecto');
});

probar('ListaEnlazada: casos borde de eliminar e insertarDespuesDe', () => {
  const lista = new ListaEnlazada();
  // Eliminar en vacía
  afirmar(lista.eliminar(() => true) === null, 'eliminar en vacía debe devolver null');

  // Eliminar único nodo
  lista.agregarAlFinal('X');
  afirmar(lista.eliminar((d) => d === 'X') === 'X', 'debe devolver X');
  afirmar(lista.cabeza === null && lista.cola === null && lista.obtenerTamanio() === 0, 'debe quedar vacía');

  // Insertar después de cola y eliminar cabeza, medio, cola e inexistente
  lista.agregarAlFinal('A');
  lista.agregarAlFinal('B');
  afirmar(lista.insertarDespuesDe((d) => d === 'B', 'C') === true, 'insertar tras cola');
  afirmar(lista.cola.dato === 'C' && lista.cola.siguiente === null, 'cola actualizada tras inserción');
  afirmar(lista.eliminar((d) => d === 'Z') === null, 'inexistente devuelve null');
  afirmar(lista.eliminar((d) => d === 'B') === 'B', 'eliminar medio');
  afirmar(lista.eliminar((d) => d === 'C') === 'C', 'eliminar cola');
  afirmar(lista.cola.dato === 'A' && lista.cola.siguiente === null, 'nueva cola.siguiente === null');
  afirmar(lista.eliminar((d) => d === 'A') === 'A', 'eliminar cabeza restante');
  afirmar(lista.estaVacia() && lista.cabeza === null && lista.cola === null, 'estado final vacío');
});

probar('ListaEnlazada: métodos recursivos coinciden con iterativos e imprimirAlReves invierte orden', () => {
  const reg = cargarDatosIniciales();
  const hLola = reg.obtenerHistorial('Lola');
  afirmar(hLola.tamanioRecursivo() === hLola.obtenerTamanio(), 'tamanioRecursivo');
  afirmar(hLola.costoTotalRecursivo() === 275000, 'costoTotalRecursivo de Lola');
  const vacRec = hLola.buscarRecursivo((a) => a.motivo.includes('Vacunación'));
  const vacIter = hLola.buscar((a) => a.motivo.includes('Vacunación'));
  afirmar(vacRec === vacIter && vacRec.fecha === '02/02', 'buscarRecursivo');

  const inverso = [];
  hLola.imprimirAlReves((a) => inverso.push(a.fecha));
  afirmar(JSON.stringify(inverso) === '["20/05","15/03","02/02"]', 'orden inverso incorrecto');
});

probar('ListaEnlazada: 100.000 nodos producen RangeError en tamanioRecursivo() y O(1) en obtenerTamanio()', () => {
  const grande = new ListaEnlazada();
  for (let i = 0; i < 100000; i += 1) {
    grande.agregarAlFinal({ costo: 1 });
  }
  afirmar(grande.obtenerTamanio() === 100000, 'obtenerTamanio debe devolver 100000');
  let atrapoRangeError = false;
  try {
    grande.tamanioRecursivo();
  } catch (err) {
    atrapoRangeError = err instanceof RangeError;
  }
  afirmar(atrapoRangeError, 'se esperaba RangeError por desbordamiento de pila');
});

// ---------------------------------------------------------------------------
// 3. Cola
// ---------------------------------------------------------------------------
probar('Cola: orden FIFO, verFrente y vaciado limpio (frente y final en null)', () => {
  const cola = new Cola();
  afirmar(cola.desencolar() === null, 'cola vacía devuelve null');
  cola.encolar('Lola');
  cola.encolar('Toby');
  cola.encolar('Mía');
  afirmar(cola.verFrente() === 'Lola' && cola.tamanio() === 3, 'verFrente sin mutar');
  afirmar(cola.desencolar() === 'Lola', 'primero Lola');
  afirmar(cola.desencolar() === 'Toby', 'segundo Toby');
  afirmar(cola.desencolar() === 'Mía', 'tercero Mía');
  afirmar(cola.estaVacia() && cola.frente === null && cola.final === null, 'estado vacío consistente');
  afirmar(cola.desencolar() === null, 'desencolar tras vaciar devuelve null');
});

// ---------------------------------------------------------------------------
// 4. Pila
// ---------------------------------------------------------------------------
probar('Pila: orden LIFO, verTope, vaciar y desapilar en vacía', () => {
  const pila = new Pila();
  afirmar(pila.desapilar() === null && pila.verTope() === null, 'pila vacía');
  pila.apilar('A');
  pila.apilar('B');
  pila.apilar('C');
  afirmar(pila.verTope() === 'C' && pila.tamanio() === 3, 'tope es C');
  afirmar(pila.desapilar() === 'C', 'sale C');
  afirmar(pila.desapilar() === 'B', 'sale B');
  pila.vaciar();
  afirmar(pila.estaVacia() && pila.tamanio() === 0 && pila.desapilar() === null, 'vaciar limpia la pila');
});

// ---------------------------------------------------------------------------
// 5. RegistroClinico
// ---------------------------------------------------------------------------
probar('RegistroClinico: totales exactos (275k, 265k, 280k) y última vacunación vía buscar', () => {
  const reg = cargarDatosIniciales();
  afirmar(JSON.stringify(reg.listarMascotas()) === '["Lola","Toby","Mía"]', 'mascotas iniciales');
  afirmar(reg.costoTotal('Lola') === 275000, 'Lola debe sumar 275000');
  afirmar(reg.costoTotal('Toby') === 265000, 'Toby debe sumar 265000');
  afirmar(reg.costoTotal('Mía') === 280000, 'Mía debe sumar 280000');
  afirmar(reg.ultimaVacunacion('Lola').fecha === '02/02', 'vacuna Lola');
  afirmar(reg.ultimaVacunacion('Toby').fecha === '05/04', 'vacuna Toby');
  afirmar(reg.ultimaVacunacion('Mía') === null, 'Mía sin registro de vacunación');
  afirmar(reg.obtenerHistorial('Inexistente') === null && reg.costoTotal('Inexistente') === 0, 'mascota inexistente');
});

// ---------------------------------------------------------------------------
// 6. Editor (deshacer / rehacer con 2 pilas)
// ---------------------------------------------------------------------------
probar('Editor: secuencia oficial de 8 pasos y operaciones seguras en vacío', () => {
  const reg = new RegistroClinico();
  const editor = new Editor(reg);

  // Borde: deshacer/rehacer en vacío
  afirmar(editor.deshacer() === null && editor.rehacer() === null, 'vacío no falla');

  const A = { fecha: '01/06', motivo: 'A', veterinario: 'Dra. Ríos', costo: 10000 };
  const B = { fecha: '02/06', motivo: 'B', veterinario: 'Dra. Ríos', costo: 20000 };
  const C = { fecha: '03/06', motivo: 'C', veterinario: 'Dra. Ríos', costo: 30000 };
  const nombres = () => reg.obtenerHistorial('Lola').aArreglo().map((x) => x.motivo);

  editor.agregar('Lola', A); // 1
  afirmar(JSON.stringify(nombres()) === '["A"]', 'paso 1');
  editor.agregar('Lola', B); // 2
  afirmar(JSON.stringify(nombres()) === '["A","B"]', 'paso 2');
  editor.eliminar('Lola', (x) => x === A); // 3
  afirmar(JSON.stringify(nombres()) === '["B"]', 'paso 3');
  editor.deshacer(); // 4 -> restaura A en cabeza
  afirmar(JSON.stringify(nombres()) === '["A","B"]', 'paso 4');
  editor.deshacer(); // 5 -> quita B
  afirmar(JSON.stringify(nombres()) === '["A"]', 'paso 5');
  editor.rehacer(); // 6 -> vuelve B
  afirmar(JSON.stringify(nombres()) === '["A","B"]', 'paso 6');
  editor.agregar('Lola', C); // 7 -> vacía rehacer
  afirmar(JSON.stringify(nombres()) === '["A","B","C"]', 'paso 7');
  afirmar(editor.pilaRehacer.estaVacia(), 'pila rehacer debe vaciarse tras acción nueva');
  const paso8 = editor.rehacer(); // 8 -> no-op
  afirmar(paso8 === null && JSON.stringify(nombres()) === '["A","B","C"]', 'paso 8 no hace nada');
});

// ---------------------------------------------------------------------------
// 7. Recepcion y Simulación del sábado
// ---------------------------------------------------------------------------
probar('Recepcion: urgencias primero, FIFO interno y sala vacía segura', () => {
  const rec = new Recepcion();
  afirmar(!rec.hayEnEspera() && rec.llamarSiguiente() === null, 'sala vacía segura');
  rec.registrarLlegada({ mascota: 'Max', tipo: 'General' });
  rec.registrarLlegada({ mascota: 'Simón', tipo: 'General' });
  rec.registrarLlegada({ mascota: 'Luna', tipo: 'Urgencia' });
  rec.registrarLlegada({ mascota: 'Kira', tipo: 'Urgencia' });
  const resumen = rec.resumenEspera();
  afirmar(resumen.urgencias === 2 && resumen.generales === 2 && resumen.total === 4, 'resumenEspera');
  afirmar(rec.llamarSiguiente().mascota === 'Luna', '1a urgencia');
  afirmar(rec.llamarSiguiente().mascota === 'Kira', '2a urgencia');
  afirmar(rec.llamarSiguiente().mascota === 'Max', '1a general');
  afirmar(rec.llamarSiguiente().mascota === 'Simón', '2a general');
  afirmar(rec.llamarSiguiente() === null, 'sala vacía al final');
});

probar('Simulación del sábado: orden exacto, Max=75 min, Nala=10:00, promedios e historiales corregidos', () => {
  const sim = simularMananaSabado({ simularErrorRecepcion: true });
  const orden = sim.atencionesRealizadas.map((a) => a.mascota);
  const esperado = ['Toby', 'Luna', 'Kira', 'Rocky', 'Max', 'Simón', 'Nala'];
  afirmar(JSON.stringify(orden) === JSON.stringify(esperado), `orden obtenido: ${orden.join(', ')}`);

  const max = sim.atencionesRealizadas.find((a) => a.mascota === 'Max');
  const nala = sim.atencionesRealizadas.find((a) => a.mascota === 'Nala');
  afirmar(max.horaInicio === '9:20' && max.espera === 75, 'Max debe iniciar 9:20 con 75 min espera');
  afirmar(nala.horaInicio === '10:00' && nala.espera === 80, 'Nala debe iniciar 10:00 con 80 min espera');
  afirmar(Math.abs(sim.promedioUrgencias - 25 / 3) < 1e-9, 'promedio urgencias 8.33 min');
  afirmar(Math.abs(sim.promedioGenerales - 235 / 4) < 1e-9, 'promedio generales 58.75 min');
  afirmar(sim.llamadaSalaVacia === null, 'llamada con sala vacía devuelve null');

  // Verificar que tras deshacer el error, Simón tiene solo su atención y Kira tiene la suya
  const hSimon = sim.registro.obtenerHistorial('Simón').aArreglo();
  const hKira = sim.registro.obtenerHistorial('Kira').aArreglo();
  afirmar(hSimon.length === 1 && hSimon[0].motivo === 'Corte de uñas', 'historial Simón limpio');
  afirmar(hKira.length === 1 && hKira[0].motivo === 'Herida en pata', 'historial Kira correcto');
});

// ---------------------------------------------------------------------------
// 8. Catálogo recursivo (MiniRetos 9 y 10)
// ---------------------------------------------------------------------------
probar('Catálogo: contarServicios (9), profundidad (3), listarCatalogo y extensión con Oftalmología (10 / 4)', () => {
  afirmar(contarServicios(catalogo) === 9, 'catálogo original debe tener 9 servicios');
  afirmar(profundidad(catalogo) === 3, 'catálogo original debe tener profundidad 3');
  const lineas = listarCatalogo(catalogo, 0, () => {});
  afirmar(lineas.length > 9 && lineas[0] === '[Patitas]', 'listarCatalogo genera jerarquía');

  const extendido = crearCatalogoConOftalmologia();
  afirmar(contarServicios(extendido) === 10, 'catálogo con Oftalmología debe tener 10 servicios');
  afirmar(profundidad(extendido) === 4, 'catálogo con Oftalmología debe tener profundidad 4');
  // El catálogo original no debe haber sido mutado
  afirmar(contarServicios(catalogo) === 9 && profundidad(catalogo) === 3, 'original intacto');
});

probar('Catálogo: buscarServicio con retorno temprano, rutaDeServicio, precioPaquete y serviciosEnRango', () => {
  // Retorno temprano verificado en tiempo de ejecución
  let ramaNoVisitadaTocada = false;
  const catRetornoTemprano = {
    nombre: 'Raíz',
    servicios: [],
    subcategorias: [
      {
        nombre: 'Rama 1',
        servicios: [{ nombre: 'Objetivo', precio: 50000 }],
        subcategorias: [],
      },
      {
        nombre: 'Rama 2',
        get servicios() {
          ramaNoVisitadaTocada = true;
          return [];
        },
        subcategorias: [],
      },
    ],
  };
  const hallado = buscarServicio(catRetornoTemprano, 'Objetivo');
  afirmar(hallado !== null && hallado.nombre === 'Objetivo', 'debe encontrar Objetivo');
  afirmar(!ramaNoVisitadaTocada, 'buscarServicio debe detenerse inmediatamente al encontrar');

  // Búsquedas en catálogo real (primer nivel, más profundo e inexistente)
  afirmar(buscarServicio(catalogo, 'Consulta general').precio === 60000, 'primer nivel');
  afirmar(buscarServicio(catalogo, 'Gata').precio === 280000, 'nivel profundo');
  afirmar(buscarServicio(catalogo, 'Peluquería') === null, 'inexistente');

  // Rutas
  afirmar(
    JSON.stringify(rutaDeServicio(catalogo, 'Gata')) ===
      '["Patitas","Cirugías","Esterilización","Gata"]',
    'ruta de Gata'
  );
  afirmar(rutaDeServicio(catalogo, 'Peluquería') === null, 'ruta inexistente');

  // Paquete Cirugías: 780.000 * 0.90 = 702.000
  const cirugias = buscarCategoria(catalogo, 'Cirugías');
  afirmar(sumarPrecios(cirugias) === 780000, 'suma bruta Cirugías');
  afirmar(precioPaquete(cirugias) === 702000, 'precioPaquete Cirugías debe ser 702000');

  // Rango $80.000 a $150.000: 5 servicios exactos
  const rango = serviciosEnRango(catalogo, 80000, 150000);
  afirmar(rango.length === 5, `se esperaban 5 servicios en rango, se obtuvieron ${rango.length}`);
  const nombresRango = rango.map((s) => s.nombre);
  for (const esperado of [
    'Consulta a domicilio',
    'Dermatología',
    'Cardiología',
    'Con anestesia',
    'Triple felina',
  ]) {
    afirmar(nombresRango.includes(esperado), `falta ${esperado} en serviciosEnRango`);
  }

  // Categoría vacía (caso borde)
  const vacia = { nombre: 'Vacía', servicios: [], subcategorias: [] };
  afirmar(contarServicios(vacia) === 0, 'categoría vacía: 0 servicios');
  afirmar(profundidad(vacia) === 1, 'categoría vacía: profundidad 1');
  afirmar(precioPaquete(vacia) === 0, 'categoría vacía: paquete 0');
  afirmar(serviciosEnRango(vacia, 0, 1000000).length === 0, 'categoría vacía: rango vacío');
});

console.log('\n==============================================================================');
console.log(`  RESUMEN: ${aprobadas}/${totalPruebas} pruebas OK | ${fallidas} FALLA`);
console.log('==============================================================================');

if (fallidas > 0) {
  process.exitCode = 1;
}
