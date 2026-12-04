# Motor Patitas v1.0 (`patitas-motor`)

Motor central de gestión clínica, recepción prioritaria, control de cambios (deshacer/rehacer) y catálogo jerárquico de servicios para la **Clínica Veterinaria Patitas** (Envigado), desarrollado en **Node.js (CommonJS, clases ES6)** implementando todas las estructuras de datos y algoritmos recursivos desde cero, con **cero dependencias externas**.

---

## Arquitectura del proyecto

```text
patitas-motor/
├── demo.js                       # Demostración integral v1.0 (5 secciones numeradas)
├── package.json                  # Scripts de ejecución (cero dependencias npm)
├── README.md                     # Documentación técnica del producto
├── bitacora.md                   # Bitácora completa de los 12 MiniRetos (diagramas, trazas y análisis)
├── src/
│   ├── estructuras/              # Estructuras de datos implementadas desde cero
│   │   ├── Nodo.js               # Eslabón base (dato, siguiente)
│   │   ├── ListaEnlazada.js      # Lista con cabeza, cola, tamaño + métodos iterativos y recursivos
│   │   ├── Cola.js               # Cola FIFO estrictamente O(1) reutilizando Nodo
│   │   └── Pila.js               # Pila LIFO estrictamente O(1) reutilizando Nodo
│   ├── dominio/                  # Lógica de negocio de la clínica Patitas
│   │   ├── RegistroClinico.js    # Map<mascota, ListaEnlazada> + 8 atenciones iniciales
│   │   ├── Editor.js             # Deshacer y rehacer con dos pilas LIFO sobre RegistroClinico
│   │   ├── Recepcion.js          # Sala de espera con 2 colas FIFO (urgencias primero)
│   │   └── catalogo.js           # Árbol de servicios y 7 funciones recursivas de profundidad arbitraria
│   ├── reporte.js                # Reporte standalone de historiales clínicos (v0.1)
│   └── simulacion.js             # Simulación standalone de la mañana del sábado (v0.2)
└── pruebas/
    ├── nodos.js                  # Pruebas de nodos enlazados manualmente y enlace roto (MiniReto 1)
    ├── lista.js                  # 6 casos de inserción, 6 bordes de eliminación, recursión y 100k nodos
    ├── cola.js                   # Pruebas FIFO de 5 turnos + benchmark de 100.000 turnos vs Array.shift()
    └── todo.js                   # Suite integral automatizada (OK / FALLA) de todo el motor v1.0
```

---

## Requisitos y ejecución

Solo se requiere **Node.js** (v16 o superior). No es necesario ejecutar `npm install`.

```bash
# 1. Demostración completa del producto v1.0 (las 5 secciones)
node demo.js

# 2. Suite integral de pruebas automatizadas (OK / FALLA)
node pruebas/todo.js

# 3. Reporte de historiales clínicos iniciales (Lola, Toby y Mía)
node src/reporte.js

# 4. Simulación completa de la mañana del sábado con corrección de error
node src/simulacion.js

# 5. Pruebas individuales por estructura
node pruebas/nodos.js
node pruebas/lista.js
node pruebas/cola.js
```

También se pueden invocar vía scripts de `package.json`: `npm start`, `npm test`, `npm run reporte`, `npm run simulacion`.

---

## Módulos y uso en Patitas

- **`Nodo`**: pieza atómica `{ dato, siguiente }` reutilizada en `ListaEnlazada`, `Cola` y `Pila`.
- **`ListaEnlazada`**: almacena el historial clínico cronológico de cada mascota. Permite agregar consultas nuevas al final en O(1), digitalizar hojas antiguas al inicio en O(1), buscar vacunaciones, insertar consultas olvidadas y eliminar duplicados sin romper la cadena. Incluye además versiones recursivas (`tamanioRecursivo`, `costoTotalRecursivo`, `buscarRecursivo`, `imprimirAlReves`).
- **`Cola`**: modela la sala de espera bajo el principio **FIFO**, evitando el costo O(n) de `Array.prototype.shift()`.
- **`Pila`**: modela el historial reversible bajo el principio **LIFO** con dos pilas (`pilaDeshacer` y `pilaRehacer`).
- **`RegistroClinico`**: indexa cada mascota en un `Map` hacia su `ListaEnlazada` e incluye `cargarDatosIniciales()` (Lola `$275.000`, Toby `$265.000`, Mía `$280.000`).
- **`Editor`**: envuelve `RegistroClinico` permitiendo `agregar`, `eliminar`, `deshacer` y `rehacer`. Toda acción nueva limpia `pilaRehacer`, y al deshacer una eliminación restaura la atención en su posición exacta.
- **`Recepcion`**: coordina dos `Cola`s (`urgencias` y `generales`) atendiendo urgencias primero y manteniendo FIFO dentro de cada prioridad, con manejo seguro cuando la sala está vacía (`null`).
- **`catalogo.js`**: árbol de servicios de Patitas (9 servicios originales, profundidad 3) con funciones recursivas que soportan cualquier profundidad (`contarServicios`, `listarCatalogo`, `profundidad`, `buscarServicio`, `rutaDeServicio`, `precioPaquete`, `serviciosEnRango`).

---

## Tabla de estructuras, operaciones y complejidad (Big O)

| Estructura / Módulo | Principio | Operación | Tiempo | Espacio |
| :--- | :--- | :--- | :---: | :---: |
| **`ListaEnlazada`** | Secuencial enlazada | `agregarAlFinal(dato)` | **O(1)** | O(1) |
| | | `agregarAlInicio(dato)` | **O(1)** | O(1) |
| | | `estaVacia()` / `obtenerTamanio()` | **O(1)** | O(1) |
| | | `recorrer(cb)` / `buscar(cond)` | **O(n)** | O(1) |
| | | `insertarDespuesDe(cond, dato)` | **O(n)** | O(1) |
| | | `eliminar(cond)` | O(1) cabeza / **O(n)** medio-cola | O(1) |
| | | `tamanioRecursivo()` / `costoTotalRecursivo()` / `buscarRecursivo()` / `imprimirAlReves()` | **O(n)** | **O(n)** (pila de llamadas) |
| **`Cola`** | FIFO | `encolar(dato)` | **O(1)** | O(1) |
| | | `desencolar()` | **O(1)** | O(1) |
| | | `verFrente()` / `estaVacia()` / `tamanio()` | **O(1)** | O(1) |
| **`Pila`** | LIFO | `apilar(dato)` | **O(1)** | O(1) |
| | | `desapilar()` | **O(1)** | O(1) |
| | | `verTope()` / `estaVacia()` / `tamanio()` / `vaciar()` | **O(1)** | O(1) |
| **`RegistroClinico`** | `Map` + `ListaEnlazada` | `registrarAtencion(mascota, atencion)` | **O(1)** promedio | O(1) |
| | | `obtenerHistorial(mascota)` | **O(1)** promedio | O(1) |
| | | `costoTotal(mascota)` / `ultimaVacunacion(mascota)` / `eliminarAtencion()` | **O(n)** | O(1) |
| **`Recepcion`** | Dos colas FIFO con prioridad | `registrarLlegada(turno)` / `llamarSiguiente()` / `hayEnEspera()` / `resumenEspera()` | **O(1)** | O(1) |
| **`Editor`** | Dos pilas LIFO | `agregar(mascota, atencion)` | **O(1)** | O(1) |
| | | `eliminar(mascota, cond)` / `deshacer()` / `rehacer()` | **O(n)** (por ubicación en lista) / **O(1)** en pilas | O(1) |
| **`catalogo.js`** | Árbol jerárquico (C categorías, S servicios, altura h) | `contarServicios`, `listarCatalogo`, `profundidad`, `sumarPrecios`, `precioPaquete`, `serviciosEnRango` | **O(C + S)** | **O(h)** |
| | | `buscarServicio`, `rutaDeServicio` | O(1) mejor / **O(C + S)** peor | **O(h)** |

---

## Notas clave de diseño para sustentación

1. **¿Por qué `cabeza` y `cola` en `ListaEnlazada`?**  
   Mantener `cola` reduce `agregarAlFinal` de O(n) a **O(1)**, crucial porque el 99 % de las consultas se añaden al final del historial.
2. **¿Por qué eliminar la cola sigue siendo O(n)?**  
   En una lista simplemente enlazada no hay enlace hacia atrás; se requiere recorrer hasta el penúltimo nodo para apuntar `penultimo.siguiente = null` y reasignar `this.cola`.
3. **¿Por qué `Cola` con `Nodo` y no `Array.shift()`?**  
   `Array.shift()` desplaza todos los elementos restantes en cada atención (O(n) por turno → O(n²) para `n` turnos). Con `Nodo`, `encolar` y `desencolar` son estrictamente O(1) (O(n) total para 100.000 turnos).
4. **¿Por qué vaciar `pilaRehacer` ante una acción nueva?**  
   Tras deshacer, el usuario abrió una nueva línea temporal de ediciones; mantener acciones futuras de la rama descartada corrompería el historial.
5. **¿Por qué separar `sumarPrecios` de `precioPaquete`?**  
   Aplicar el 10 % de descuento dentro de la recursión multiplica `0.90` en cada nivel de profundidad (en `Cirugías` produciría `$631.800` —19 % de descuento— en lugar del valor correcto `$702.000`).
6. **¿Por qué las operaciones oficiales sobre `ListaEnlazada` son iterativas y las del catálogo son recursivas?**  
   Una lista puede crecer a cientos de miles de nodos y desbordar el *call stack* (`RangeError: Maximum call stack size exceeded` con 100.000 nodos en `tamanioRecursivo`), mientras que el catálogo de servicios es un árbol de profundidad pequeña (`h = 3` o `4`) donde la recursión expresa la jerarquía de forma natural y segura.
