# Ruta Paisa Planificador (`v1.0`)

Planificador de viajes, índice consultable de estaciones, analizador de resiliencia operativa y validador de planes de mantenimiento para la red piloto **Ruta Paisa** (20 estaciones, 21 conexiones, líneas **A, B, K y T**).

Desarrollado en **Node.js (CommonJS, clases ES6)** con **cero dependencias externas**.

---

## Funcionalidades principales

1. **Planificación de rutas mínimas con transbordos y cierres (`BFS` + `Cola` $O(1)$):** valida los códigos en el índice BST, calcula el trayecto con menos paradas, señala cada cambio de línea y recalcula alternativas (o avisa viaje imposible) cuando se cierran estaciones.
2. **Listado ordenado de estaciones (`BST inorden`):** genera el catálogo completo de la red ordenado ascendentemente de `10 Niquía` a `90 La Estrella`.
3. **Consultas por rango de códigos (`BST rango` con poda):** obtiene en orden las estaciones de una zona (ej. Zona Norte `[10, 30]`) sin recorrer subárboles fuera del intervalo.
4. **Análisis de estaciones críticas (`DFS` y componentes conectados):** simula el cierre individual de cada estación e informa qué estaciones fragmentan la red en 2 o más componentes.
5. **Validación del plan de mantenimiento (`GrafoDirigido` + ordenamiento topológico):** detecta dependencias circulares mediante DFS de 3 estados (`T3 → T4 → T5 → T3`) y genera un orden válido de ejecución sobre el plan corregido.
6. **Módulos de analítica operativa (Simulacros I y II):** detección de validaciones duplicadas en $O(n)$, cálculo de hora pico por ventana deslizante en un solo recorrido y ranking de estaciones más usadas.

---

## Arquitectura del repositorio

```text
ruta-paisa-planificador/
├── src/
│   ├── estructuras/
│   │   ├── NodoArbol.js       # Árbol general y funciones recursivas (imprimir, contar, altura)
│   │   ├── ArbolBusqueda.js   # BST: insertar, buscar, recorridos, altura, hojas, mínimo, máximo, rango
│   │   ├── Cola.js            # Cola FIFO enlazada con operaciones O(1) reales
│   │   └── Grafo.js           # Grafo no dirigido (DFS rec/iter, componentes, críticas, BFS) y GrafoDirigido
│   ├── dominio/
│   │   ├── datosRed.js        # Catálogo oficial de estaciones, líneas A/B/K/T, jerarquía y planes de obra
│   │   ├── indice.js          # Constructor y demostración del BST balanceado vs. degenerado
│   │   ├── red.js             # Constructor y demostración del grafo de la red
│   │   └── planificador.js    # Núcleo del planificador integrado y CLI completa
│   ├── retos/
│   │   ├── duplicados.js      # Simulacro I: validaciones duplicadas y monto a corregir con Set
│   │   └── demanda.js         # Simulacro II: hora pico (ventana deslizante) y estaciones más usadas
│   └── planificador.js        # Punto de entrada CLI (re-exporta src/dominio/planificador.js)
├── pruebas/
│   └── todo.js                # Suite automatizada de pruebas (casos normales y borde, OK/FALLA)
├── bitacora.md                # Bitácora técnica completa de los 12 MiniRetos
├── package.json
└── README.md
```

---

## Cómo ejecutar

Requisitos: **Node.js 16+** (no requiere `npm install`).

### Comandos del planificador CLI

```bash
# Demostración completa de las 5 funcionalidades + ayuda
node src/planificador.js

# 1. Ruta óptima con nombres, paradas y transbordos (Niquía -> San Javier: 7 paradas vía Línea T)
node src/planificador.js 10 59

# 1b. Ruta con estaciones cerradas (Santo Domingo -> Poblado sin Estadio: 10 paradas vía Línea A)
node src/planificador.js 29 70 --cerradas 56

# 1c. Viaje imposible por cierre crítico (Niquía -> San Javier sin Estadio)
node src/planificador.js 10 59 --cerradas 56

# 2. Listado ordenado de todas las estaciones (BST inorden)
node src/planificador.js --listar

# 3. Consulta por rango de códigos (Zona Norte: 10 a 30)
node src/planificador.js --rango 10 30

# 4. Análisis de estaciones críticas (DFS + componentes conectados)
node src/planificador.js --criticas

# 5. Validación del plan de mantenimiento (detección de ciclos + orden topológico)
node src/planificador.js --mantenimiento
```

### Scripts de demostración y pruebas automatizadas

```bash
# Suite completa de pruebas automatizadas (imprime OK/FALLA y código de salida != 0 si falla alguna)
node pruebas/todo.js

# Demostraciones individuales por módulo
node src/dominio/indice.js
node src/dominio/red.js
node src/retos/duplicados.js
node src/retos/demanda.js
```

---

## Tabla de decisiones técnicas

| # | Problema | Estructura / Algoritmo elegido | Alternativa descartada | Complejidad | Justificación |
| --- | --- | --- | --- | --- | --- |
| 1 | **Jerarquía de red y servicios** | Árbol general (`NodoArbol`) con recursión | Arreglos anidados sin abstracción | $O(n)$ | Modela niveles variables (líneas → estaciones → servicios) con código limpio, pero evidencia el límite de las estaciones compartidas que motiva el grafo. |
| 2 | **Índice consultable, orden y rangos por código** | Árbol binario de búsqueda (`ArbolBusqueda`) con poda | Búsqueda lineal sobre arreglo | $O(\log n)$ prom. ($O(n)$ degenerado); rango $O(h+k)$ | Permite validar códigos, obtener `minimo`/`maximo` sin recorrido total, listar en orden con `inorden` y podar ramas en `rango(desde, hasta)`. |
| 3 | **Representación de conexiones de la red** | Grafo no dirigido con lista de adyacencia (`Map`) | Matriz de adyacencia (`20×20`) | Memoria $O(V+E)$; vecinos $O(\text{grado})$ | Con $V=20$ y $E=21$ la red es dispersa: la matriz desperdicia 89.5% en ceros y cuesta $O(V)$ consultar vecinos; la lista almacena directamente la línea de cada tramo. |
| 4 | **Detección de cierres y estaciones críticas** | DFS (recursivo e iterativo) + `Set` de visitados | Recalcular caminos entre todos los pares | $O(V+E)$ por cierre; $O(V(V+E))$ todas | Explora alcanzabilidad y componentes conectados en tiempo lineal respecto al tamaño del grafo; `Set` evita ciclos infinitos en $O(1)$. |
| 5 | **Ruta con menor número de paradas** | BFS con `Cola` enlazada $O(1)$ y `Map` de padres | DFS o BFS con `Array.shift()` | $O(V+E)$ | BFS garantiza el camino mínimo en grafos sin pesos (7 paradas Niquía→San Javier vs 11 con DFS); la cola enlazada evita desplazar elementos en $O(V)$ al desencolar. |
| 6 | **Detección de validaciones duplicadas** | `Set` con clave compuesta `tarjeta\|estacion\|hora` | Doble bucle de fuerza bruta | $O(n)$ tiempo, $O(n)$ espacio | Reduce de $O(n^2)$ a tiempo lineal con verificación $O(1)$ por validación, escalando a cientos de miles de registros diarios. |
| 7 | **Ventana de hora pico (5 min consecutivos)** | Ventana deslizante de tamaño fijo | Recalcular suma de $k$ elementos por posición | $O(n)$ tiempo, $O(1)$ espacio | Evita trabajo repetido ($O(n\cdot k)$) sumando el minuto entrante y restando el saliente en una única pasada. |
| 8 | **Estaciones más usadas (Top-3)** | `Map` de frecuencias + Top-K sin ordenamiento completo (y versión con `sort`) | Búsquedas repetidas sobre el arreglo de 50.000 registros | $O(n + m\cdot k)$ vs $O(n + m\log m)$ | El `Map` agrega 50.000 registros en una sola pasada $O(n)$; mantener el podio Top-K evita ordenar las $m$ estaciones cuando solo se necesitan las 3 primeras. |
| 9 | **Validación y orden del plan de mantenimiento** | `GrafoDirigido` + DFS de 3 estados + orden topológico | Ordenamiento manual o grafo no dirigido | $O(V+E)$ | Modela precedencia unidireccional (`requisito -> tarea`), identifica exactamente el ciclo `T3 -> T4 -> T5 -> T3` y produce un plan ejecutable cuando es DAG. |

---

## Guía de sustentación (5 minutos)

1. **Contexto del cliente (45 s):** Necesidades reales de Ruta Paisa (validación de torniquetes, menor número de paradas con transbordos, respuesta ante cierres y mantenimiento sin bloqueos).
2. **Demostración en vivo (1 min 45 s):** Ejecutar `node src/planificador.js 10 59`, `node src/planificador.js 29 70 --cerradas 56` y `node src/planificador.js --mantenimiento`.
3. **Decisión técnica clave (1 min 30 s):** Defensa de lista de adyacencia + BFS con cola $O(1)$ frente a matriz de adyacencia y DFS (contraste de complejidad $O(V+E)$ y resultado de 7 vs. 11 paradas).
4. **Evolución futura (1 min):** Pesos de tiempo real con **Dijkstra** ($O((V+E)\log V)$) y autobalanceo del índice con **árbol AVL** para erradicar el caso degenerado $O(n)$.

Para trazas completas, dibujos ASCII de árboles y grafos, y evaluaciones de los simulacros de entrevista, consultar [bitacora.md](bitacora.md).
