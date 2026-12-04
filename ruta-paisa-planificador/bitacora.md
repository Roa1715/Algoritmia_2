# Bitácora Técnica — Planificador Ruta Paisa (`ruta-paisa-planificador`)

Registro semanal de diseño, dibujos de estructuras de datos, trazas paso a paso, análisis de complejidad Big O, evaluaciones de simulacros de entrevista y cierre del producto **Ruta Paisa v1.0**.

---

## MiniReto 01 — Estación base: el repositorio y la jerarquía de la red

### Dibujo del árbol general de la red

```text
Nivel 0 (Raíz)
Red Ruta Paisa
├─ Nivel 1 (Líneas - Nodos internos)
│  ├─ Línea A
│  │  ├─ Nivel 2 (Estaciones)
│  │  │  ├─ Niquía (10)               [hoja]
│  │  │  ├─ Bello (20)                [hoja]
│  │  │  ├─ Caribe (30)               [hoja]  <-- repetida en Línea K
│  │  │  ├─ Universidad (35)          [hoja]
│  │  │  ├─ Hospital (40)             [hoja]
│  │  │  ├─ Parque Berrío (45)        [hoja]
│  │  │  ├─ San Antonio (50)          [nodo interno] <-- repetida en Línea B
│  │  │  │  ├─ Nivel 3 (Servicios)
│  │  │  │  │  ├─ Bicicletas públicas [hoja]
│  │  │  │  │  └─ Ascensor            [hoja]
│  │  │  ├─ Exposiciones (60)         [hoja]
│  │  │  ├─ Industriales (65)         [hoja]
│  │  │  ├─ Poblado (70)              [nodo interno]
│  │  │  │  └─ Nivel 3 (Servicios)
│  │  │  │     └─ Parqueadero         [hoja]
│  │  │  ├─ Itagüí (80)               [hoja]
│  │  │  └─ La Estrella (90)          [hoja]
│  ├─ Línea B
│  │  ├─ San Antonio (50)             [hoja]  <-- repetida en Línea A
│  │  ├─ Cisneros (52)                [hoja]
│  │  ├─ Suramericana (54)            [hoja]
│  │  ├─ Estadio (56)                 [hoja]
│  │  ├─ Floresta (58)                [hoja]
│  │  └─ San Javier (59)              [hoja]
│  └─ Línea K
│     ├─ Caribe (30)                  [hoja]  <-- repetida en Línea A
│     ├─ Acevedo (25)                 [hoja]
│     ├─ Andalucía (27)               [hoja]
│     └─ Santo Domingo (29)           [hoja]
```

### Terminología y métricas verificadas (`NodoArbol.js`)

| Concepto | Valor | Detalle |
| --- | --- | --- |
| **Raíz** | `"Red Ruta Paisa"` | Único nodo sin padre (nivel 0). |
| **Nodos internos** | 6 | Raíz (`1`) + Líneas A, B, K (`3`) + estaciones con servicios: San Antonio y Poblado (`2`). |
| **Hojas** | 23 | 20 apariciones de estaciones sin servicios + 3 servicios (`Bicicletas públicas`, `Ascensor`, `Parqueadero`). |
| **Total de nodos** | **29** | `1 raíz + 3 líneas + 22 apariciones de estaciones + 3 servicios`. |
| **Niveles** | 0, 1, 2, 3 | 3 niveles de sangría bajo la raíz (líneas, estaciones y servicios). |
| **Altura** | **4 niveles** (3 aristas) | Camino más largo: `Red Ruta Paisa -> Línea A -> San Antonio (50) -> Ascensor`. |

### Problema de las estaciones compartidas y estructura alternativa

En un árbol general **cada nodo (salvo la raíz) solo puede tener un único padre** y no pueden existir ciclos. Como **San Antonio (50)** pertenece simultáneamente a las líneas A y B, y **Caribe (30)** pertenece a las líneas A y K, el árbol nos obliga a **duplicar esos nodos**:

1. **Inconsistencia de datos**: si cambia un servicio o estado en San Antonio (por ejemplo, mantenimiento del ascensor o cierre temporal), habría que actualizarlo en dos ramas distintas o quedarían desincronizadas.
2. **Imposibilidad de modelar transbordos y rutas**: el árbol desconoce que `Línea A -> San Antonio` y `Línea B -> San Antonio` son la misma estación física, ni expresa conexiones consecutivas ni ciclos entre líneas.

**Estructura alternativa propuesta:** un **Grafo no dirigido** (donde cada estación es un único vértice sin duplicados y cada tramo entre estaciones consecutivas es una arista etiquetada con su línea). Esto permite representar transbordos, rutas mínimas y cierres sin duplicar entidades.

---

## MiniReto 02 — Índice de estaciones: el árbol binario de búsqueda (BST)

### Orden de inserción oficial (20 estaciones)

`50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45, 52, 56, 65, 90, 27, 29, 54, 58, 59`

### Dibujo del BST resultante

```text
Nivel 1 (prof. 0):                              50 (San Antonio)
                                            /                      \
Nivel 2 (prof. 1):                   30 (Caribe)                 70 (Poblado)
                                   /            \                /           \
Nivel 3 (prof. 2):          20 (Bello)      40 (Hospital)   60 (Exposic.)  80 (Itagüí)
                            /        \       /         \      /         \           \
Nivel 4 (prof. 3):     10 (Niq)  25 (Acev) 35 (Univ) 45 (P.B) 52 (Cis) 65 (Ind)  90 (L.Est)
                                      \                         \
Nivel 5 (prof. 4):                 27 (Andal.)                56 (Estadio)
                                         \                    /          \
Nivel 6 (prof. 5):                 29 (S.Dom.)          54 (Suram.)   58 (Floresta)
                                                                           \
Nivel 7 (prof. 6):                                                     59 (San Javier)
```

### Política ante códigos duplicados

Implementada en `ArbolBusqueda.insertar(codigo, estacion)`: si el código ya existe, **se actualiza el nombre/valor de la estación en el nodo existente** y el método devuelve `false` (sin insertar un nodo repetido ni alterar la forma del árbol). Si es un código nuevo, se inserta y devuelve `true`.

### Relación entre profundidad y número de comparaciones

Para cualquier nodo encontrado en el BST, el número de comparaciones es exactamente `profundidad + 1` (es decir, igual a su **nivel**, contando la raíz como nivel 1):

| Consulta | Resultado | Ruta recorrida | Profundidad | Comparaciones |
| --- | --- | --- | --- | --- |
| `buscar(50)` | San Antonio | `50` | 0 (Nivel 1) | **1** |
| `buscar(59)` | San Javier | `50 -> 70 -> 60 -> 52 -> 56 -> 58 -> 59` | 6 (Nivel 7) | **7** |
| `buscar(10)` | Niquía | `50 -> 30 -> 20 -> 10` | 3 (Nivel 4) | **4** |
| `buscar(45)` | Parque Berrío | `50 -> 30 -> 40 -> 45` | 3 (Nivel 4) | **4** |
| `buscar(33)` | `null` (no existe) | `50 -> 30 -> 40 -> 35 -> null` | — | **4** |

---

## MiniReto 03 — Recorridos del índice

### Predicciones verificadas con el código

- **Inorden (Izq → Raíz → Der)** — genera el listado ordenado ascendente (10 a 90) para tableros informativos:
  `[10, 20, 25, 27, 29, 30, 35, 40, 45, 50, 52, 54, 56, 58, 59, 60, 65, 70, 80, 90]`
- **Preorden (Raíz → Izq → Der)** — permite exportar el índice y reconstruir un BST **con exactamente la misma topología** en otro servidor:
  `[50, 30, 20, 10, 25, 27, 29, 40, 35, 45, 70, 60, 52, 56, 54, 58, 59, 65, 80, 90]`
- **Postorden (Izq → Der → Raíz)** — procesa los hijos antes que el padre, ideal para liberar memoria o destruir el índice de forma segura sin dejar subárboles huérfanos (y para conteos bottom-up):
  `[10, 29, 27, 25, 20, 35, 45, 40, 30, 54, 59, 58, 56, 52, 65, 60, 90, 80, 70, 50]`

### Altura real vs. altura mínima teórica y hojas

- **Hojas (`contarHojas()`):** **8** (`10, 29, 35, 45, 54, 59, 65, 90`).
- **Altura real (`altura()`):** **7 niveles** (rama más profunda hasta `59 San Javier`).
- **Altura mínima teórica para $n = 20$ nodos:**
  $$h_{\min} = \lfloor \log_2(20) \rfloor + 1 = 4 + 1 = \mathbf{5\text{ niveles}}$$
  (con 4 niveles caben máximo $2^4 - 1 = 15$ nodos; con 5 niveles caben hasta $2^5 - 1 = 31$).
- **Conclusión:** nuestro BST está razonablemente balanceado (7 vs 5 niveles), aunque presenta dos ramas cargadas a la derecha (`25 -> 27 -> 29` y `52 -> 56 -> 58 -> 59`).

---

## MiniReto 04 — Ruta Paisa v0.1: el índice consultable y el árbol degenerado

### Consultas optimizadas

- **`minimo()`:** desciende solo por `izquierdo` (`50 -> 30 -> 20 -> 10`) → **10 Niquía** en $O(h)$.
- **`maximo()`:** desciende solo por `derecho` (`50 -> 70 -> 80 -> 90`) → **90 La Estrella** en $O(h)$.
- **`rango(10, 30)` (Zona Norte):** aplica poda — si `nodo.codigo <= 10` no visita la izquierda y si `nodo.codigo >= 30` no visita la derecha (por ejemplo, ignora por completo todo el subárbol derecho de `50` y de `30`). Resultado ordenado:
  `10 Niquía · 20 Bello · 25 Acevedo · 27 Andalucía · 29 Santo Domingo · 30 Caribe`.

### Análisis del árbol degenerado (inserción ascendente `10..90`)

Cuando las 20 estaciones se insertan en orden ascendente, cada nuevo código es mayor que todos los anteriores, por lo que **siempre se cuelga del puntero `derecho`** sin crear ningún hijo izquierdo:

```text
10 -> 20 -> 25 -> 27 -> 29 -> 30 -> ... -> 59 -> ... -> 80 -> 90
```

| Métrica | BST Balanceado (orden oficial) | BST Degenerado (orden ascendente) |
| --- | --- | --- |
| **Altura** | 7 niveles | **20 niveles** (uno por estación) |
| **Hojas** | 8 | **1** (solo 90 La Estrella) |
| **`buscar(59 San Javier)`** | 7 comparaciones | **15 comparaciones** |
| **`buscar(90 La Estrella)`** | 4 comparaciones | **20 comparaciones** |
| **Complejidad de búsqueda** | $O(\log n)$ en promedio | **$O(n)$** (idéntico a una lista enlazada) |

**Lección clave:** el orden de inserción define el rendimiento de un BST clásico. Si llegan datos ordenados desde un archivo, se requiere insertarlos en orden balanceado (mediana primero) o usar un árbol autobalanceado (AVL / Rojo-Negro).

---

## MiniReto 05 — La red como grafo no dirigido

### Dibujo del grafo de la red (20 estaciones, 21 aristas, líneas A, B, K y T)

```text
                                    [K] 29 Santo Domingo
                                         |
                                    [K] 27 Andalucía
                                         |
                                    [K] 25 Acevedo
                                         |
  10 Niquía --[A]-- 20 Bello --[A]-- 30 Caribe* --[A]-- 35 Universidad --[A]-- 40 Hospital*
                                                                                /       \
                                                                             [A]        [T]
                                                                             /            \
                                                                   45 Parque Berrío     56 Estadio* --[B]-- 58 Floresta --[B]-- 59 San Javier
                                                                          |            /       \
                                                                         [A]        [B]        [T]
                                                                          |        /             \
                                                                   50 San Antonio*                \
                                                                    /         \                    \
                                                                 [B]          [A]                   \
                                                                 /              \                    \
                                                           52 Cisneros     60 Exposiciones            |
                                                                |                |                    |
                                                               [B]              [A]                   |
                                                                |                |                   /
                                                          54 Suramericana        |                  /
                                                                \                |                 /
                                                                 +-----[B]---> 56 Estadio*        /
                                                                                 |               /
                                                                          65 Industriales* <----+
                                                                                 |
                                                                                [A]
                                                                                 |
                                                                             70 Poblado --[A]-- 80 Itagüí --[A]-- 90 La Estrella

  (*) Estaciones de transbordo (grado > 2):
      30 Caribe (3), 40 Hospital (3), 50 San Antonio (3), 56 Estadio (4), 65 Industriales (3)
```

### Por qué el grafo resuelve el problema de las estaciones compartidas

Cada estación existe como **un único vértice** en el `Map` de adyacencia. Que Caribe pertenezca a las líneas A y K o que Estadio pertenezca a B y T simplemente se expresa añadiendo aristas con su etiqueta de línea en su lista de vecinos. No hay duplicación de nodos y los ciclos naturales de la ciudad (como el anillo central Hospital–San Antonio–Industriales–Estadio) se representan de forma nativa.

### Comparación: Lista de adyacencia vs. Matriz de adyacencia ($V = 20, E = 21$)

| Criterio | Lista de adyacencia (`Map`) | Matriz de adyacencia (`20 × 20`) |
| --- | --- | --- |
| **Memoria** | $O(V + E) = 20 + 42 = 62$ entradas | $O(V^2) = 400$ celdas (358 son `0`, es decir, **89.5% desperdiciada**) |
| **Consultar vecinos de $u$** | **$O(\text{grado}(u))$** (1 a 4 vecinos) | $O(V)$ (debe recorrer toda la fila de 20 posiciones) |
| **Verificar si existe arista $(u, v)$** | $O(\text{grado}(u)) \le 4$ (prácticamente $O(1)$) | $O(1)$ |
| **Agregar una estación nueva** | $O(1)$ | $O(V^2)$ (redimensionar la matriz completa) |

Como la red de transporte es un **grafo disperso** ($E = 21 \ll V(V-1)/2 = 190$), la **lista de adyacencia** es superior tanto en memoria como en velocidad de recorrido DFS/BFS.

---

## MiniReto 06 — Explorar la red: DFS, cierres y estaciones críticas

### Traza de los primeros 6 pasos del DFS recursivo desde Santo Domingo (29)

Orden de vecinos según inserción de líneas (`A, B, K, T`):

| Paso | Llamada actual | Pila de llamadas (fondo → tope) | `visitados` | Siguiente vecino no visitado |
| --- | --- | --- | --- | --- |
| 1 | `explorar(29)` | `[29]` | `{29}` | `27 (Andalucía)` |
| 2 | `explorar(27)` | `[29, 27]` | `{29, 27}` | `25 (Acevedo)` |
| 3 | `explorar(25)` | `[29, 27, 25]` | `{29, 27, 25}` | `30 (Caribe)` |
| 4 | `explorar(30)` | `[29, 27, 25, 30]` | `{29, 27, 25, 30}` | `20 (Bello)` (primero en lista de Caribe) |
| 5 | `explorar(20)` | `[29, 27, 25, 30, 20]` | `{29, 27, 25, 30, 20}` | `10 (Niquía)` |
| 6 | `explorar(10)` | `[29, 27, 25, 30, 20, 10]` | `{29, 27, 25, 30, 20, 10}` | Ninguno → hace *backtrack* a `20`, luego a `30`, y continúa hacia `35 (Universidad)` |

Con la red completa, tanto `dfs(29)` como `dfsIterativo(29)` alcanzan exactamente las **20 estaciones**.
- **Complejidad de DFS y `componentes()`:** **$O(V + E)$**, porque cada vértice se visita una sola vez y cada arista se inspecciona a lo sumo dos veces (una desde cada extremo).

### Efecto del cierre de Estadio (56)

Al cerrar `56 (Estadio)`, la red se divide en **2 componentes conectados**:
1. **Red principal (17 estaciones):** todas las estaciones de A, K y el tramo San Antonio–Cisneros–Suramericana de B.
2. **Zona aislada (2 estaciones):** **Floresta (58)** y **San Javier (59)**. (Se requieren buses de apoyo hacia Suramericana o el centro).

### Análisis completo de estaciones críticas (11 estaciones)

Evaluando `estacionesCriticas()` cerrando cada estación individualmente ($O(V(V+E))$):

| Estación crítica | Componentes generados | Estaciones que quedan desconectadas del bloque principal |
| --- | --- | --- |
| **20 Bello** | 2 (`1 + 18`) | Niquía (10) |
| **25 Acevedo** | 2 (`17 + 2`) | Andalucía (27), Santo Domingo (29) |
| **27 Andalucía** | 2 (`18 + 1`) | Santo Domingo (29) |
| **30 Caribe** | **3 (`2 + 3 + 14`)** | Niquía–Bello (`2`) y toda la Línea K: Acevedo–Andalucía–Santo Domingo (`3`) |
| **35 Universidad** | 2 (`6 + 13`) | Todo el bloque norte (Niquía, Bello, Caribe y Línea K) |
| **40 Hospital** | 2 (`7 + 12`) | Bloque norte + Universidad (35) |
| **56 Estadio** | 2 (`17 + 2`) | Floresta (58), San Javier (59) |
| **58 Floresta** | 2 (`18 + 1`) | San Javier (59) |
| **65 Industriales** | 2 (`16 + 3`) | Bloque sur: Poblado (70), Itagüí (80), La Estrella (90) |
| **70 Poblado** | 2 (`17 + 2`) | Itagüí (80), La Estrella (90) |
| **80 Itagüí** | 2 (`18 + 1`) | La Estrella (90) |

**Observación arquitectónica:** Las 9 estaciones **no críticas** son las 4 terminales (`10, 29, 59, 90`) y las 5 estaciones del anillo central redundante (`45 Parque Berrío, 50 San Antonio, 52 Cisneros, 54 Suramericana, 60 Exposiciones`), protegidas precisamente porque la Línea T (`40–56–65`) crea rutas alternas alrededor de San Antonio.

---

## MiniReto 07 — Menos paradas: BFS

### Traza de BFS nivel por nivel: Niquía (10) → San Javier (59)

| Nivel (paradas) | Contenido de la `Cola` al iniciar el nivel | Vecinos nuevos descubiertos y encolados |
| --- | --- | --- |
| **0** | `[10 Niquía]` | `20 Bello` (vía A) |
| **1** | `[20 Bello]` | `30 Caribe` (vía A) |
| **2** | `[30 Caribe]` | `35 Universidad` (A), `25 Acevedo` (K) |
| **3** | `[35 Universidad, 25 Acevedo]` | `40 Hospital` (A), `27 Andalucía` (K) |
| **4** | `[40 Hospital, 27 Andalucía]` | `45 Parque Berrío` (A), `56 Estadio` (T), `29 Santo Domingo` (K) |
| **5** | `[45 Parque Berrío, 56 Estadio, 29 Santo Domingo]` | `50 San Antonio` (A), `54 Suramericana` (B), `58 Floresta` (B), `65 Industriales` (T) |
| **6** | `[50 San Antonio, 54 Suramericana, 58 Floresta, 65 Industriales]` | `60 Exposiciones` (A), `52 Cisneros` (B), **`59 San Javier` (B)**, `70 Poblado` (A) |
| **7** | `[60 Exposiciones, 52 Cisneros, 59 San Javier, 70 Poblado]` | **Destino `59 San Javier` alcanzado en 7 paradas** |

### Rutas verificadas y comparación BFS vs. DFS

| Ruta consultada | Paradas | Camino óptimo (BFS) | Observación |
| --- | --- | --- | --- |
| **Niquía → San Javier** | **7** | `10 -> 20 -> 30 -> 35 -> 40 -> 56 -> 58 -> 59` | Toma atajo por **Línea T** (`40 -> 56`) |
| **Santo Domingo → Poblado** | **8** | `29 -> 27 -> 25 -> 30 -> 35 -> 40 -> 56 -> 65 -> 70` | Usa K → A → **T** → A |
| **La Estrella → Floresta** | **5** | `90 -> 80 -> 70 -> 65 -> 56 -> 58` | Usa A → **T** → B |
| **Santo Domingo → Poblado (sin Estadio)** | **10** | `29 -> 27 -> 25 -> 30 -> 35 -> 40 -> 45 -> 50 -> 60 -> 65 -> 70` | Rodea por Línea A (+2 paradas) |
| **Niquía → San Javier (sin Estadio)** | **—** | **INALCANZABLE** | Estadio es punto de corte hacia Floresta y San Javier |

**¿Por qué BFS supera a DFS para encontrar rutas?**
- Para `10 Niquía -> 59 San Javier`, un camino por **DFS** sigue primero toda la Línea A hasta Industriales (`10 -> 20 -> 30 -> 35 -> 40 -> 45 -> 50 -> 60 -> 65 -> 56 -> 58 -> 59`), devolviendo **11 paradas** porque profundiza sin evaluar distancias.
- **BFS** explora por ondas de distancia creciente usando una cola FIFO, garantizando matemáticamente que la primera vez que visita el destino lo hace con el **mínimo número de aristas** (**7 paradas**).
- Al cerrar Estadio: `Santo Domingo -> Poblado` solo se alarga (de 8 a 10 paradas) porque existe la ruta alterna de la Línea A por San Antonio; en cambio, `Niquía -> San Javier` se vuelve imposible porque Estadio es el único puente hacia el componente `{58 Floresta, 59 San Javier}`.

---

## MiniReto 08 — Ruta Paisa v0.2: Tabla de estructuras del planificador

| Estructura | Dónde se usa en Ruta Paisa | Operación principal | Complejidad temporal |
| --- | --- | --- | --- |
| **Árbol general (`NodoArbol`)** | Jerarquía visual de líneas, estaciones y servicios (MiniReto 1) | Recorrido completo / altura / conteos | $O(n)$ |
| **Árbol binario de búsqueda (`ArbolBusqueda`)** | Índice de validación de códigos, listado ordenado (`inorden`), `minimo`, `maximo`, `rango` | Búsqueda por código / Inserción | $O(\log n)$ balanceado · $O(n)$ degenerado |
| **Grafo no dirigido (`Grafo`)** | Red de estaciones y tramos etiquetados con línea (A, B, K, T) | Recorridos DFS / BFS / Componentes | $O(V + E)$ |
| **Grafo dirigido (`GrafoDirigido`)** | Dependencias de mantenimiento (MiniReto 11) | Detección de ciclos y orden topológico | $O(V + E)$ |
| **Cola enlazada (`Cola`)** | Frontera FIFO de BFS para rutas mínimas | `encolar` y `desencolar` | $O(1)$ real |
| **Pila (`Array` como stack)** | DFS iterativo (`dfsIterativo`) y pila de llamadas recursivas | `push` y `pop` | $O(1)$ amortizado |
| **`Set`** | Estaciones `visitados`, `cerradas` y claves compuestas de duplicados | `has` / `add` | $O(1)$ promedio |
| **`Map`** | Lista de adyacencia, `padres` en BFS, `estado` en ciclos, frecuencias de demanda | `get` / `set` | $O(1)$ promedio |

---

## MiniReto 09 — Simulacro de entrevista I: validaciones duplicadas

### Análisis y optimización

- **Fuerza bruta descartada:** doble bucle comparando cada validación con todas las anteriores → $O(n^2)$ en tiempo y $O(1)$ en espacio extra. Con 500.000 validaciones diarias serían $\sim 1.25 \times 10^{11}$ comparaciones (inviable).
- **Solución implementada (`src/retos/duplicados.js`):** un `Set` con clave compuesta `` `${tarjeta}|${estacion}|${hora}` ``.
  - **Tiempo:** **$O(n)$** (una sola pasada con búsquedas $O(1)$ promedio en el `Set`).
  - **Espacio:** **$O(n)$** en el peor caso.
- **Verificación sobre los 8 registros:** detecta **2 duplicados** (`T-101|50|07:02` y `T-330|56|07:05`), monto a corregir **`$6.000`**, y correctamente **NO** marca `T-205` en la estación 30 a las `07:02` y `07:09` porque difieren en la hora.

### Evaluación con rúbrica (Simulacro I)

| Criterio (1–4) | Autoevaluación | Evaluación recibida (Observador) | Comentario |
| --- | --- | --- | --- |
| **Comprensión del problema** | 4/4 | 4/4 | Se reformuló el enunciado y se preguntaron volumen diario y formato de hora antes de codificar. |
| **Diseño y selección de estructura** | 4/4 | 4/4 | Transición clara de fuerza bruta $O(n^2)$ a `Set` con clave compuesta y separador `|`. |
| **Corrección y casos borde** | 4/4 | 4/4 | Se validó arreglo vacío, misma tarjeta en minutos distintos (`T-205`) y triple repetición. |
| **Análisis de complejidad** | 4/4 | 4/4 | Se justificó $O(n)$ en tiempo y $O(n)$ en espacio. |
| **Comunicación en voz alta** | 3/4 | 4/4 | Traza clara sobre la tabla de ejemplo; mantener pausas breves para verificar si el entrevistador tiene dudas. |

- **Fortaleza destacada:** claridad para justificar por qué el separador `|` evita colisiones de concatenación en la clave compuesta.
- **Oportunidad de mejora:** mencionar explícitamente desde el inicio qué ocurre si una tarjeta pasa tres veces en el mismo minuto (se registran 2 cobros de más, lo cual nuestra implementación maneja correctamente).

---

## MiniReto 10 — Simulacro de entrevista II: hora pico y estaciones más usadas

### Señales del problema y soluciones (`src/retos/demanda.js`)

1. **“5 minutos consecutivos con más validaciones” → Ventana deslizante de tamaño fijo:**
   - Recorre `porMinuto` **una única vez** sumando el elemento entrante y restando el saliente ($O(n)$ tiempo, $O(1)$ espacio).
   - Resultado exacto: inicio **`6:14`** (ventana `6:14` a `6:18`: `[290, 320, 350, 360, 310]`) con **`1.630` validaciones**.
2. **“Tres estaciones más usadas” sobre 50.000 validaciones → `Map` de frecuencias:**
   - **Con ordenamiento (`estacionesMasUsadas`):** conteo $O(n)$ + ordenamiento de las $m = 20$ estaciones $O(m \log m)$ → **$O(n + m \log m)$**.
   - **Alternativa sin ordenar todas las estaciones (`estacionesMasUsadasTopK`):** tras el conteo $O(n)$, se mantiene un pequeño podio ordenado de tamaño $k = 3$ insertando cada estación en $O(k)$, logrando **$O(n + m \cdot k)$** (lineal $O(n + m)$ para $k = 3$; y con un *min-heap* de tamaño $k$ sería $O(n + m \log k)$ si $k$ creciera mucho).

### Evaluación con rúbrica (Simulacro II)

- **Pistas progresivas necesarias:** **0 pistas**.

| Criterio (1–4) | Autoevaluación | Evaluación recibida (Observador) | Comentario |
| --- | --- | --- | --- |
| **Comprensión e identificación de patrones** | 4/4 | 4/4 | Identificó inmediatamente ventana deslizante y conteo de frecuencias al leer las palabras clave. |
| **Diseño e implementación** | 4/4 | 4/4 | Ventana deslizante en un único bucle `for` y desempate determinista en Top-K. |
| **Corrección y casos borde** | 4/4 | 4/4 | Validado `k > length`, `k <= 0`, `6:14 = 1.630` y coincidencia exacta entre ambas versiones de Top-3. |
| **Análisis de complejidad** | 4/4 | 4/4 | Explicación precisa de $O(n)$ vs $O(n \cdot k)$ y $O(n + m \log m)$ vs $O(n + m \cdot k)$ / $O(n + m \log k)$. |
| **Comunicación en voz alta** | 4/4 | 4/4 | Pensamiento estructurado y ejemplos numéricos antes de programar. |

- **Fortaleza destacada:** comparación clara entre `sort` completo y Top-K sin ordenamiento al discutir escalabilidad si la red creciera a miles de estaciones.
- **Oportunidad de mejora:** mencionar explícitamente la variante con *min-heap* binario para valores intermedios de $k$.

---

## MiniReto 11 — Plan de mantenimiento sin ciclos

### Dibujo del grafo dirigido original (con ciclo)

Cada flecha `A -> B` significa: *A debe terminarse antes de iniciar B*.

```text
T1 (Cerrar tramo) ──▶ T2 (Cambiar rieles) ──▶ T4 (Probar señalización) ──▶ T6 (Reabrir tramo)
                                                  ▲          │
                                                  │          ▼
                                          T3 (Act. SW) ◀── T5 (Instalar sensores)

                  ╔═══════════════════════════════════════════════╗
                  ║   CICLO DETECTADO:   T3 ──▶ T4 ──▶ T5 ──▶ T3  ║
                  ╚═══════════════════════════════════════════════╝
```

### Corrección operativa justificada

El ciclo surgía porque **T5 (Instalar sensores nuevos)** exigía haber terminado **T4 (Probar la señalización)**, pero es físicamente imposible probar la señalización sin tener instalados los sensores ni el software que los lee.

**Propuesta de corrección:** cambiar el requisito de **T5** de `T4` a **`T2 (Cambiar rieles del tramo)`**: primero se instalan los nuevos sensores sobre los rieles renovados (`T2 -> T5`), luego se actualiza el software que los lee (`T5 -> T3`), después se prueba toda la señalización (`T2 -> T4` y `T3 -> T4`), y por último se reabre el tramo (`T4 -> T6`).

### Grafo dirigido corregido (DAG sin ciclos) y orden de ejecución

```text
T1 ──▶ T2 ──▶ T5 ──▶ T3 ──▶ T4 ──▶ T6
        └───────────────────▲
```

- **`tieneCiclo()`:** `{ hayCiclo: false, ciclo: [] }`
- **`ordenDeEjecucion()` (ordenamiento topológico por finalización DFS):**
  `1. T1 -> 2. T2 -> 3. T5 -> 4. T3 -> 5. T4 -> 6. T6`
- **Complejidad:** **$O(V + E)$** tanto para detección de ciclos con DFS de 3 estados (`0` sin visitar, `1` en proceso, `2` terminada) como para el ordenamiento topológico.

---

## MiniReto 12 — Ruta Paisa v1.0: sustentación y cierre semanal

### Guion de sustentación de 5 minutos

1. **Problema del cliente (0:00 – 0:45):** Ruta Paisa necesita validar estaciones en cada consulta de torniquete, calcular viajes con menor número de paradas indicando transbordos y cierres operativos, identificar puntos críticos de desconexión y verificar planes de mantenimiento sin bloqueos circulares.
2. **Demostración en vivo de dos consultas (0:45 – 2:30):**
   - `node src/planificador.js 10 59`: muestra la ruta óptima **Niquía → San Javier** en **7 paradas** pasando por la Línea T (`Hospital -> Estadio`) con los dos avisos de transbordo (`A -> T` y `T -> B`).
   - `node src/planificador.js 29 70 --cerradas 56` y `node src/planificador.js --mantenimiento`: demuestra cómo el cierre de Estadio recalcula **Santo Domingo → Poblado** de 8 a **10 paradas** por la Línea A, y cómo el módulo de mantenimiento detecta el ciclo `T3 -> T4 -> T5 -> T3` y propone el orden válido `T1 -> T2 -> T5 -> T3 -> T4 -> T6`.
3. **Decisión técnica justificada con complejidad (2:30 – 4:00):** Elegimos **Grafo con lista de adyacencia + BFS con Cola enlazada $O(1)$** frente a matriz de adyacencia + DFS. La lista ahorra casi 90% de memoria en una red dispersa ($O(V+E)$ vs $O(V^2)$), la cola enlazada evita el costo $O(V)$ de `Array.shift()`, y BFS garantiza el camino mínimo en paradas en $O(V+E)$, a diferencia de DFS (que daba 11 paradas en lugar de 7 para Niquía → San Javier).
4. **Mejora futura (4:00 – 5:00):** Incorporar **tiempos reales de viaje y penalización por transbordo** como pesos en las aristas utilizando el **algoritmo de Dijkstra** con cola de prioridad ($O((V+E)\log V)$), y evolucionar el índice BST a un **árbol AVL** para garantizar $O(\log n)$ incluso ante cargas ordenadas de estaciones.

### Resumen de los 12 MiniRetos construidos

| MiniReto | Entregable clave | Estado |
| --- | --- | --- |
| 01. Estación base | `NodoArbol.js` + jerarquía de 29 nodos y análisis de estaciones repetidas | Completado |
| 02. Índice de estaciones | `ArbolBusqueda.js` (`insertar`, `buscar` con conteo de comparaciones y política de duplicados) | Completado |
| 03. Recorridos del índice | `inorden`, `preorden`, `postorden`, `altura` (7) y `contarHojas` (8) | Completado |
| 04. Ruta Paisa v0.1 | `minimo`, `maximo`, `rango` con poda, `indice.js` y estudio del árbol degenerado (altura 20) | Completado |
| 05. La red como grafo | `Grafo.js` (20 estaciones, 21 aristas etiquetadas) y `red.js` (5 transbordos) | Completado |
| 06. DFS y cierres | `dfs`, `dfsIterativo`, `componentes` (Estadio aísla 58 y 59) y 11 `estacionesCriticas` | Completado |
| 07. Menos paradas (BFS) | `Cola.js` $O(1)$ + `rutaMasCorta` con reconstrucción de tramos y casos borde | Completado |
| 08. Ruta Paisa v0.2 | `planificador.js` CLI con validación BST, transbordos y parámetro `--cerradas` | Completado |
| 09. Simulacro I | `src/retos/duplicados.js` con `Set` compuesto $O(n)$ (2 duplicados, `$6.000`) | Completado |
| 10. Simulacro II | `src/retos/demanda.js` con ventana deslizante `6:14 = 1.630` y Top-3 (`Map` + alternativa sin `sort`) | Completado |
| 11. Mantenimiento sin ciclos | `GrafoDirigido` con DFS 3 estados (`T3->T4->T5->T3`) y orden topológico en `--mantenimiento` | Completado |
| 12. Ruta Paisa v1.0 | Arquitectura modular, `pruebas/todo.js` (OK/FALLA), `README.md` y sustentación | Completado |

### Reflexión final de la ruta

La estrategia más útil de toda la ruta fue **identificar primero las operaciones dominantes y las invariantes del problema antes de escribir código**: reconocer cuándo un problema es jerárquico (árbol), cuándo exige orden y rangos (BST), cuándo tiene relaciones simétricas con ciclos (grafo no dirigido + BFS/DFS), cuándo modela dependencias (grafo dirigido + orden topológico) y cuándo bastan técnicas lineales como `Set`, `Map` o ventana deslizante. Esa disciplina convierte decisiones aparentemente intuitivas en argumentos técnicos verificables con complejidad Big O.
