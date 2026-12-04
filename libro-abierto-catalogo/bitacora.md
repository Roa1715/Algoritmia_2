# Bitácora Técnica — Catálogo Libro Abierto v1.0

**Proyecto:** `libro-abierto-catalogo`  
**Cliente:** Red de cinco bibliotecas comunitarias del Valle de Aburrá (en expansión a quince sedes)  
**Agencia:** Nodo Digital  
**Stack:** Node.js (CommonJS, cero dependencias externas, algoritmos 100 % implementados desde cero)

---

## MiniReto 1 · Estantería digital: el repositorio y el catálogo

### 1.1 ¿Por qué el ISBN se modela como texto (`string`) y no como número (`number`)?
1. **Es un identificador, no una magnitud aritmética:** nunca se suman, promedian ni multiplican códigos ISBN; su valor es simbólico y estructurado (prefijo EAN `978`, grupo regional `958` para Colombia, editorial, título y dígito verificador).
2. **Conservación de ceros a la izquierda y formato:** algunos ISBN-10 antiguos (como `0140449132`) comienzan por `0` o terminan en `X` como dígito de control; como número perderían el cero inicial o fallarían al parsearse. Además, el estándar permite separadores con guiones (`978-958-429-512-5`).
3. **Seguridad frente a precisión y coerción:** aunque un ISBN-13 cabe dentro de `Number.MAX_SAFE_INTEGER` (`9.007.199.254.740.991`), cualquier extensión futura con código de sede o ejemplar superaría los 15–16 dígitos seguros en IEEE 754 y sufriría pérdida silenciosa de dígitos. Como `string` de 13 caracteres (`padStart(7, "0")`), la comparación lexicográfica (`<`, `>`, `===`) es exacta y determinista.

### 1.2 Comprobación de unicidad con `n = 10.000`
En [`src/generador.js`](./src/generador.js), `generarIsbnUnico(usados)` mantiene un `Set` de códigos emitidos y genera sufijos de 7 dígitos con `padStart(7, "0")` sobre el prefijo `978958`, repitiendo si ya existe en el conjunto. En [`src/explorar.js`](./src/explorar.js), se valida de forma independiente recorriendo los 10.000 libros generados, insertando cada `libro.isbn` en un nuevo `Set` y comprobando dos invariantes:
- `conjuntoIsbns.size === catalogo.length` (exactamente 10.000 ISBN distintos, 0 duplicados).
- `typeof libro.isbn === "string" && libro.isbn.length === 13` para todos los registros.

### 1.3 Consultas de la red y cardinalidad del resultado

| Tipo de consulta | Campo | ¿Devuelve uno o varios libros? | Justificación de negocio |
| --- | --- | --- | --- |
| Búsqueda por título exacto | `titulo` | **Uno** (o `null`) | El usuario pregunta por una obra concreta; el retorno temprano detiene la búsqueda al hallarla. |
| Búsqueda por autor | `autor` | **Varios** (arreglo) | Un autor suele tener múltiples obras en la red (p. ej. Laura Restrepo o Mario Mendoza). |
| Búsqueda por palabra clave | `titulo` | **Varios** (arreglo) | Varias obras pueden contener la misma palabra (p. ej. `"soledad"`, `"casa"`). |
| Búsqueda por ISBN | `isbn` | **Uno** (estándar) o **varios ejemplares** | El ISBN identifica de forma única una edición; cuando varias sedes tienen copias físicas del mismo ISBN, `contarEjemplaresIsbn` retorna todos los ejemplares contiguos. |

---

## MiniReto 2 · Buscar sin orden: búsqueda lineal

### 2.1 Traza manual de `"Delirio"` en la muestra de 8 libros
Arreglo `muestra` sin ordenar por título:

| Paso | Índice `i` | `muestra[i].titulo` | ¿Igual a `"delirio"`? | Comparaciones acumuladas | Acción |
| --- | --- | --- | --- | --- | --- |
| 1 | `0` | `Cien años de soledad` | No | `1` | Avanzar |
| 2 | `1` | `La vorágine` | No | `2` | Avanzar |
| 3 | `2` | `El olvido que seremos` | No | `3` | Avanzar |
| 4 | `3` | `Delirio` | **Sí** | **`4`** | **Retorno temprano (`libro` hallado)** |

Total: **4 comparaciones** (sin revisar los índices `4..7`).

### 2.2 ¿Por qué `buscarPorAutor` siempre recorre el catálogo completo?
Porque el arreglo no está ordenado por autor y un mismo autor puede tener obras repartidas en cualquier posición, incluso en el último índice `n - 1`. Detenerse en la primera coincidencia omitiría el resto de su bibliografía. Por ello su complejidad es estrictamente **Θ(n)** en el mejor, promedio y peor caso.

### 2.3 ¿Cuándo la búsqueda lineal es la única opción posible?
- Cuando los datos **no están ordenados** por el campo consultado (ni existe un índice auxiliar).
- Cuando el criterio busca **subcadenas arbitrarias** en medio del texto (`buscarPorPalabra`), donde el orden alfabético por prefijo no permite descartar mitades.
- Cuando el costo de ordenar `O(n log n)` para una sola consulta puntual supera el costo de una pasada lineal `O(n)`.

### 2.4 Tabla de comparaciones de `buscarPorTitulo` (mejor, promedio y peor caso)

| Tamaño `n` | Primero — Mejor caso `O(1)` | Medio — Caso promedio `≈ n/2` | Último — Peor caso `O(n)` | Inexistente — Peor caso `O(n)` |
| --- | --- | --- | --- | --- |
| `100` | `1` | `51` | `100` | `100` |
| `1.000` | `1` | `501` | `1.000` | `1.000` |
| `10.000` | `1` | `5.001` | `10.000` | `10.000` |

En todos los tamaños, el peor caso crece de forma exactamente proporcional a `n`, mientras que el caso promedio (cuando el libro existe con probabilidad uniforme) realiza aproximadamente `(n + 1) / 2` comparaciones.

---

## MiniReto 3 · Buscar en orden: búsqueda binaria

### 3.1 Muestra de 8 libros ordenada por ISBN

| Índice | ISBN | Título | Año |
| --- | --- | --- | --- |
| `0` | `9789584264879` | Rosario Tijeras | 1999 |
| `1` | `9789584270344` | El olvido que seremos | 2006 |
| `2` | `9789584276049` | La casa de las dos palmas | 1988 |
| `3` | `9789584295125` | Cien años de soledad | 1967 |
| `4` | `9789587047462` | Delirio | 2004 |
| `5` | `9789587434477` | Satanás | 2002 |
| `6` | `9789588886121` | La vorágine | 1924 |
| `7` | `9789588948485` | Los ejércitos | 2007 |

### 3.2 Traza A — ISBN existente: `"9789587434477"` (*Satanás*)

| Paso | `inicio` | `fin` | `medio = floor((inicio+fin)/2)` | `isbn[medio]` | Comparación con objetivo | Próximo paso |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `0` | `7` | `3` | `9789584295125` | `< 9789587434477` | `inicio = 4` |
| 2 | `4` | `7` | `5` | `9789587434477` | **`===` (Encontrado)** | Retorna *Satanás* en **2 comparaciones** |

### 3.3 Traza B — ISBN inexistente: `"9789587100000"`

| Paso | `inicio` | `fin` | `medio` | `isbn[medio]` | Comparación con objetivo | Próximo paso |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `0` | `7` | `3` | `9789584295125` | `< 9789587100000` | `inicio = 4` |
| 2 | `4` | `7` | `5` | `9789587434477` | `> 9789587100000` | `fin = 4` |
| 3 | `4` | `4` | `4` | `9789587047462` | `< 9789587100000` | `inicio = 5` |
| Fin | `5` | `4` | — | — | `inicio > fin` | Retorna `null` en **3 comparaciones** (`log₂(8) = 3`) |

### 3.4 Comparación Lineal vs. Binaria (`1.000`, `10.000` y `1.000.000` libros)

| Tamaño `n` | Búsqueda lineal (peor caso `n`) | Búsqueda binaria (peor caso real) | Máximo teórico `⌈log₂(n)⌉` | Factor de reducción |
| --- | --- | --- | --- | --- |
| `1.000` | `1.000` | `10` | `⌈9,97⌉ = 10` | **100×** menos comparaciones |
| `10.000` | `10.000` | `14` | `⌈13,29⌉ = 14` | **714×** menos comparaciones |
| `1.000.000` | `1.000.000` | `20` | `⌈19,93⌉ = 20` | **50.000×** menos comparaciones |

Tanto la versión iterativa (`buscarPorIsbn`) como la recursiva (`buscarPorIsbnRecursivo`) producen exactamente el mismo libro y el mismo número de comparaciones, sin superar jamás **20 comparaciones** con 1.000.000 de libros.

### 3.5 Demostración: por qué la búsqueda binaria falla sobre datos sin ordenar
Al buscar `"9789584270344"` (*El olvido que seremos*, ubicado en el índice `2`) directamente sobre `muestra` **sin ordenar**:
- Paso 1: `inicio = 0, fin = 7, medio = 3` → `muestra[3].isbn = "9789587047462"` (`> objetivo`) → descarta `[3..7]`, `fin = 2`.
- Paso 2: `inicio = 0, fin = 2, medio = 1` → `muestra[1].isbn = "9789588886121"` (`> objetivo`) → **descarta `[1..2]`, eliminando el índice `2` donde sí estaba el libro**, `fin = 0`.
- Paso 3: `inicio = 0, fin = 0, medio = 0` → `muestra[0].isbn = "9789584295125"` (`> objetivo`) → `fin = -1`.
- Resultado: devuelve **`null`** aunque el libro existe en el arreglo. Sin orden previo, la premisa de que *"todo a la derecha es mayor y todo a la izquierda es menor"* es falsa y se descarta la mitad incorrecta.

---

## MiniReto 4 · Libro Abierto v0.1: el buscador integrado

### 4.1 Tabla de decisión de algoritmos de búsqueda

| Tipo de consulta | ¿Datos ordenados por ese campo? | Algoritmo elegido | Complejidad |
| --- | --- | --- | --- |
| Por ISBN (lector de barras) | **Sí** (índice `catalogoPorIsbn`) | Búsqueda binaria iterativa (`buscarPorIsbn`) | `O(log n)` |
| Ejemplares repetidos por ISBN | **Sí** (índice `catalogoPorIsbn`) | Búsqueda binaria límite inferior (`primeraPosicionIsbn`) + recorrido contiguo | `O(log n + c)` |
| Autocompletar por prefijo de título | **Sí** (índice `catalogoPorTitulo`, desde MiniReto 11) | Búsqueda binaria límite inferior (`primeraPosicionPrefijo`) + recorrido de `k` resultados | `O(log n + k)` |
| Por título exacto (catálogo base) | No | Búsqueda lineal con retorno temprano (`buscarPorTitulo`) | `O(n)` |
| Por autor | No | Búsqueda lineal completa (`buscarPorAutor`) | `Θ(n)` |
| Por palabra contenida en título | No (subcadena arbitraria) | Búsqueda lineal completa (`buscarPorPalabra`) | `Θ(n)` |

### 4.2 Manejo de copias duplicadas en distintas sedes
Cuando varias sedes poseen copias del mismo ISBN, en el catálogo ordenado aparecen contiguas. Una búsqueda binaria estándar puede caer en cualquiera de ellas (p. ej. la tercera copia). Por eso `primeraPosicionIsbn` guarda el índice encontrado (`primeraPosicion = medio`) y continúa reduciendo hacia la izquierda (`fin = medio - 1`) hasta asegurar la primera aparición; luego `contarEjemplaresIsbn` avanza hacia la derecha mientras el ISBN coincida.

---

## MiniReto 5 · Ordenar a mano: Bubble Sort

### 5.1 Traza de las dos primeras pasadas sobre los años de la muestra
Arreglo inicial de años: `[1967, 1924, 2006, 2004, 1999, 2007, 1988, 2002]`

**Pasada 1 (`i = 0`, 7 comparaciones):**
- `j = 0`: `1967 > 1924` → intercambio → `[1924, 1967, 2006, 2004, 1999, 2007, 1988, 2002]`
- `j = 1`: `1967 > 2006` (No)
- `j = 2`: `2006 > 2004` → intercambio → `[1924, 1967, 2004, 2006, 1999, 2007, 1988, 2002]`
- `j = 3`: `2006 > 1999` → intercambio → `[1924, 1967, 2004, 1999, 2006, 2007, 1988, 2002]`
- `j = 4`: `2006 > 2007` (No)
- `j = 5`: `2007 > 1988` → intercambio → `[1924, 1967, 2004, 1999, 2006, 1988, 2007, 2002]`
- `j = 6`: `2007 > 2002` → intercambio → **`[1924, 1967, 2004, 1999, 2006, 1988, 2002, 2007]`** *(5 intercambios; `2007` queda fijo en su posición final)*

**Pasada 2 (`i = 1`, 6 comparaciones):**
- `j = 0`: `1924 > 1967` (No)
- `j = 1`: `1967 > 2004` (No)
- `j = 2`: `2004 > 1999` → intercambio → `[1924, 1967, 1999, 2004, 2006, 1988, 2002, 2007]`
- `j = 3`: `2004 > 2006` (No)
- `j = 4`: `2006 > 1988` → intercambio → `[1924, 1967, 1999, 2004, 1988, 2006, 2002, 2007]`
- `j = 5`: `2006 > 2002` → intercambio → **`[1924, 1967, 1999, 2004, 1988, 2002, 2006, 2007]`** *(3 intercambios; `2006` queda fijo en índice 6)*

### 5.2 Bubble Sort original vs. optimizado (`n = 1.000` libros por año)

| Estado inicial | Original (Comp.) | Original (Interc.) | Optimizado (Comp.) | Optimizado (Interc.) | Complejidad observada |
| --- | --- | --- | --- | --- | --- |
| **Aleatorio** | `499.500` | `≈ 247.500` | `≈ 497.000` | `≈ 247.500` | `O(n²)` |
| **Ya ordenado** | `499.500` | `0` | **`999`** (`n - 1`) | **`0`** | Original `O(n²)` vs. Optimizado **`O(n)`** |
| **Invertido** | `499.500` | `≈ 495.500` | `499.500` | `≈ 495.500` | Peor caso `O(n²)` |

La bandera `huboIntercambio` reduce el mejor caso de `n(n-1)/2 = 499.500` a exactamente **`n - 1 = 999`** comparaciones (`O(n)`), pero mantiene `O(n²)` cuando los datos son aleatorios o invertidos.

---

## MiniReto 6 · Selección e inserción

### 6.1 Traza de Selection Sort sobre `[2006, 1967, 2004, 1924, 1999]`

| Pasada `i` | Mínimo hallado (índice) | Intercambio | Estado del arreglo al final de la pasada | Comp. |
| --- | --- | --- | --- | --- |
| `0` | `1924` (idx 3) | `arr[0] ↔ arr[3]` | `[1924, 1967, 2004, 2006, 1999]` | `4` |
| `1` | `1967` (idx 1) | Ninguno | `[1924, 1967, 2004, 2006, 1999]` | `3` |
| `2` | `1999` (idx 4) | `arr[2] ↔ arr[4]` | `[1924, 1967, 1999, 2006, 2004]` | `2` |
| `3` | `2004` (idx 4) | `arr[3] ↔ arr[4]` | **`[1924, 1967, 1999, 2004, 2006]`** | `1` |

Total Selection Sort: **10 comparaciones**, **3 intercambios**.

### 6.2 Traza de Insertion Sort sobre `[2006, 1967, 2004, 1924, 1999]`

| Pasada `i` | Elemento `actual` | Desplazamientos | Estado del arreglo al final de la pasada | Comp. |
| --- | --- | --- | --- | --- |
| `1` | `1967` | `2006 →` (1) | `[1967, 2006, 2004, 1924, 1999]` | `1` |
| `2` | `2004` | `2006 →` (1) | `[1967, 2004, 2006, 1924, 1999]` | `2` |
| `3` | `1924` | `2006, 2004, 1967 →` (3) | `[1924, 1967, 2004, 2006, 1999]` | `3` |
| `4` | `1999` | `2006, 2004 →` (2) | **`[1924, 1967, 1999, 2004, 2006]`** | `3` |

Total Insertion Sort: **9 comparaciones**, **7 desplazamientos**.

### 6.3 Comportamiento con `n = 2.000` libros en cuatro estados y respuestas de análisis

| Estado (`n = 2.000`) | Bubble (opt) Comp. / Interc. | Selection Comp. / Interc. | Insertion Comp. / Despl. | Ganador |
| --- | --- | --- | --- | --- |
| **Aleatorio** | `≈ 1.997.000` / `≈ 992.000` | `1.999.000` / **`≤ 1.999`** | `≈ 994.000` / `≈ 992.000` | **Insertion Sort** |
| **Ya ordenado** | `1.999` / `0` | `1.999.000` / `0` | **`1.999` / `0`** | **Insertion / Bubble** |
| **Invertido** | `1.999.000` / `≈ 1.983.000` | `1.999.000` / **`≈ 1.000`** | `≈ 1.985.000` / `≈ 1.983.000` | **Selection Sort** (en escrituras) |
| **Casi ordenado (15 al final)** | `≈ 1.980.000` / `≈ 15.000` | `1.999.000` / `≤ 1.999` | **`≈ 17.000` / `≈ 15.000`** | **Insertion Sort (abrumador)** |

- **¿Cuál hace menos intercambios?** **Selection Sort**: realiza como máximo `n - 1` intercambios (`≤ 1.999` con `n = 2.000`), frente a casi un millón de intercambios/desplazamientos de Bubble e Insertion en datos aleatorios.
- **¿Cuál aprovecha mejor los datos casi ordenados?** **Insertion Sort**: con 15 libros recién llegados al final de 2.000, realiza solo `~17.000` comparaciones (casi 100× menos que Selection y Bubble), porque los elementos ya ordenados solo requieren 1 comparación cada uno y los 15 nuevos se insertan directamente en su hueco.
- **¿Cuál hace siempre la misma cantidad de comparaciones?** **Selection Sort**: ejecuta `n(n-1)/2 = 1.999.000` comparaciones exactamente igual en aleatorio, ordenado, invertido y casi ordenado porque siempre busca el mínimo en toda la sublista restante.
- **¿Por qué los tres son `O(n²)` en el peor caso aunque sus tiempos difieran?** Porque la notación Big O mide la **tasa de crecimiento asintótica** despreciando constantes multiplicativas. Aunque Insertion haga la mitad de operaciones que Bubble en promedio (`~n²/4` vs `~n²/2`), ambos crecen de forma cuadrática cuando `n` aumenta.

---

## MiniReto 7 · Orden por autor y título: comparadores y estabilidad

### 7.1 Definición de estabilidad y ejemplo en Libro Abierto
Un algoritmo de ordenamiento es **estable** cuando, ante dos registros con la **misma clave de ordenamiento**, preserva el orden relativo que tenían antes de ordenar.

**Ejemplo real en Libro Abierto:** si el bibliotecario ya tiene el catálogo ordenado por **año de publicación** (del más antiguo al más reciente) y luego solicita agruparlo por **autor**, un algoritmo estable garantiza que las obras de cada autor sigan apareciendo en orden cronológico sin tener que definir un comparador compuesto nuevo.

### 7.2 Experimento del bibliotecario (dos pasos: título → autor)
Tras el **Paso 1** (ordenar por título ascendente), los 5 libros quedan:
`[0: MM - Buda Blues, 1: MM - Cobro de sangre, 2: LR - Delirio, 3: LR - Dulce compañía, 4: LR - La novia oscura]`

Ahora ejecutamos el **Paso 2** (ordenar **solo** por `autor`) con **Selection Sort**:
- `i = 0`: mínimo autor es `"Laura Restrepo"` en índice `2` (`Delirio`). Intercambia `0 ↔ 2`:  
  `[LR - Delirio, MM - Cobro de sangre, MM - Buda Blues, LR - Dulce compañía, LR - La novia oscura]`  
  *(Obsérvese que `Buda Blues` saltó detrás de `Cobro de sangre` por un intercambio a distancia).*
- `i = 1`: mínimo autor en `1..4` es `"Laura Restrepo"` en índice `3` (`Dulce compañía`). Intercambia `1 ↔ 3`:  
  `[LR - Delirio, LR - Dulce compañía, MM - Buda Blues, MM - Cobro de sangre, LR - La novia oscura]`
- `i = 2`: mínimo autor en `2..4` es `"Laura Restrepo"` en índice `4` (`La novia oscura`). Intercambia `2 ↔ 4`:  
  `[LR - Delirio, LR - Dulce compañía, LR - La novia oscura, MM - Cobro de sangre, MM - Buda Blues]`
- `i = 3`: en `3..4`, ambos son `"Mario Mendoza"` (`comparar === 0`, no `< 0`), no hay intercambio.

**Resultado del experimento de estabilidad (2 pasos):**
- **Estables (`Buda Blues → Cobro de sangre`):** Bubble Sort, Insertion Sort, Merge Sort.
- **Inestables (`Cobro de sangre → Buda Blues`):** Selection Sort, Quick Sort (partición Lomuto).
- Con el comparador compuesto `porAutorYTitulo`, **todos** los algoritmos producen el orden correcto porque el desempate queda explícito en la clave.
- `invertir(porAnio)` permite ordenar del libro más reciente (`2007`) al más antiguo (`1924`) reutilizando el comparador existente mediante una función de orden superior.

---

## MiniReto 8 · Libro Abierto v0.2: laboratorio de ordenamiento

### 8.1 Crecimiento al duplicar `n` y relación con `O(n²)`
Al duplicar el tamaño del catálogo aleatorio (`500 → 1.000 → 2.000 → 4.000`):
- Las comparaciones de Selection/Bubble/Insertion crecen por un factor de **~4×** cada vez que `n` se duplica: `(2n)² = 4n²`.
  - `n = 500`: `~124.750` comparaciones.
  - `n = 1.000`: `~499.500` comparaciones (**4,00×**).
  - `n = 2.000`: `~1.999.000` comparaciones (**4,00×**).
  - `n = 4.000`: `~7.998.000` comparaciones (**4,00×**).
- El tiempo de ejecución en milisegundos sigue la misma curva cuadrática (~4× por cada duplicación), mientras que `Array.prototype.sort` (Timsort, `O(n log n)`) apenas poco más que se duplica.

### 8.2 Recomendaciones iniciales de la v0.2 (antes de los algoritmos avanzados)
1. **Reordenamiento nocturno de 10.000 libros:** ninguno de los algoritmos `O(n²)` escala bien (a 100.000 libros tardaría cientos de veces más); en v0.2 se identificó la urgencia de migrar a un algoritmo `O(n log n)` en el Día 3.
2. **Inserción diaria de libros nuevos:** **Insertion Sort** (aprovecha el estado casi ordenado en `O(n)` y es estable).
3. **Listas pequeñas de exhibición (~20 libros):** **Insertion Sort** (prácticamente instantáneo, mínimo overhead y estable).

---

## MiniReto 9 · Divide y vencerás: Merge Sort

### 9.1 Árbol de divisiones y mezclas sobre `[2006, 1967, 2004, 1924, 1999, 2007, 1988, 2002]`

```text
FASE DE DIVISIÓN (3 niveles = log₂(8))
-------------------------------------------------------------------------
Nivel 0:              [2006, 1967, 2004, 1924, 1999, 2007, 1988, 2002]
                                  /                      \
Nivel 1:          [2006, 1967, 2004, 1924]        [1999, 2007, 1988, 2002]
                       /            \                  /            \
Nivel 2:        [2006, 1967]    [2004, 1924]    [1999, 2007]    [1988, 2002]
                  /      \        /      \        /      \        /      \
Nivel 3 (base): [2006] [1967]  [2004] [1924]   [1999] [2007]   [1988] [2002]

FASE DE MEZCLA (combinando mitades ordenadas en O(n) por nivel)
-------------------------------------------------------------------------
Mezcla 1:       [1967, 2006]    [1924, 2004]    [1999, 2007]    [1988, 2002]
                       \            /                  \            /
Mezcla 2:         [1924, 1967, 2004, 2006]        [1988, 1999, 2002, 2007]
                                  \                      /
Mezcla 3 (final):     [1924, 1967, 1988, 1999, 2002, 2004, 2006, 2007]
```

### 9.2 Comparaciones medidas vs. cota teórica `n · log₂(n)`

| Tamaño `n` | Comparaciones Merge Sort (típicas) | `n · log₂(n)` | ¿`< n · log₂(n)`? | Estabilidad |
| --- | --- | --- | --- | --- |
| `1.000` | `≈ 8.700` | `9.966` | **Sí** | **Estable** (`<=` en `mezclar`) |
| `10.000` | `≈ 120.400` | `132.877` | **Sí** | **Estable** |
| `100.000` | `≈ 1.536.000` | `1.660.964` | **Sí** | **Estable** |

Con `n = 4.000` libros aleatorios, Merge Sort completa el ordenamiento en pocos milisegundos, superando ampliamente a Bubble Sort, Selection Sort e Insertion Sort, y además supera el experimento de estabilidad del MiniReto 7 porque en `mezclar` usa `comparar(izquierda[i], derecha[j]) <= 0`.

---

## MiniReto 10 · Quick Sort y el pivote

### 10.1 Traza de la primera partición (Lomuto) sobre `[2006, 1967, 2004, 1924, 1999, 2007, 1988, 2002]`
Pivote elegido: último elemento `arreglo[7] = 2002`. Índice frontera inicial `i = -1`.

| `j` | `arreglo[j]` | ¿`≤ 2002`? | Acción | Estado del arreglo | `i` |
| --- | --- | --- | --- | --- | --- |
| `0` | `2006` | No | Ninguna | `[2006, 1967, 2004, 1924, 1999, 2007, 1988, 2002]` | `-1` |
| `1` | `1967` | **Sí** | `i = 0`, swap `0 ↔ 1` | `[1967, 2006, 2004, 1924, 1999, 2007, 1988, 2002]` | `0` |
| `2` | `2004` | No | Ninguna | `[1967, 2006, 2004, 1924, 1999, 2007, 1988, 2002]` | `0` |
| `3` | `1924` | **Sí** | `i = 1`, swap `1 ↔ 3` | `[1967, 1924, 2004, 2006, 1999, 2007, 1988, 2002]` | `1` |
| `4` | `1999` | **Sí** | `i = 2`, swap `2 ↔ 4` | `[1967, 1924, 1999, 2006, 2004, 2007, 1988, 2002]` | `2` |
| `5` | `2007` | No | Ninguna | `[1967, 1924, 1999, 2006, 2004, 2007, 1988, 2002]` | `2` |
| `6` | `1988` | **Sí** | `i = 3`, swap `3 ↔ 6` | `[1967, 1924, 1999, 1988, 2004, 2007, 2006, 2002]` | `3` |
| Fin | — | — | Colocar pivote: swap `4 ↔ 7` | **`[1967, 1924, 1999, 1988, 2002, 2007, 2006, 2004]`** | `4` |

Resultado: el pivote `2002` queda fijo en el índice **`4`**, con `[1967, 1924, 1999, 1988]` (`≤ 2002`) a su izquierda y `[2007, 2006, 2004]` (`> 2002`) a su derecha.

### 10.2 Análisis del peor caso: pivote fijo vs. pivote aleatorio (`n = 10.000` ya ordenados)
- **Pivote fijo (último elemento) sobre datos ya ordenados:** en cada paso el pivote es el elemento más grande del subarreglo, produciendo particiones completamente desbalanceadas de tamaño `n - 1` y `0`. El número total de comparaciones es `(n - 1) + (n - 2) + ... + 1 = n(n-1)/2 = 49.995.000` → **`O(n²)`** (además, sin eliminación de recursión de cola causaría `Maximum call stack size exceeded`).
- **Pivote aleatorio (`quickSortPivoteAleatorio`) y mediana de tres (`quickSortMedianaDeTres`):** rompen la correlación con el orden de entrada y producen particiones balanceadas con esperanza **`O(n log n)`** (`≈ 155.000` comparaciones en vez de `49.995.000` — más de **300×** menos trabajo).
- **Estabilidad:** Quick Sort con partición Lomuto es **inestable** (en `muestraEstabilidad` invierte *Cobro de sangre* antes que *Buda Blues*).

### 10.3 Tabla comparativa: Merge Sort vs. Quick Sort

| Criterio | Merge Sort | Quick Sort (pivote aleatorio / mediana de 3) |
| --- | --- | --- |
| **Mejor caso** | `O(n log n)` | `O(n log n)` |
| **Caso promedio** | `O(n log n)` | `O(n log n)` |
| **Peor caso** | **`O(n log n)` garantizado** | `O(n²)` (teórico, probabilidad despreciable con pivote aleatorio) |
| **Memoria adicional** | `O(n)` (arreglos auxiliares en `slice`/`mezclar`) | **`O(log n)`** (en el lugar + pila acotada) |
| **Estabilidad** | **Sí (estable)** | **No (inestable)** |
| **Cuándo elegirlo en Libro Abierto** | Servidor central / reordenamiento nocturno donde se exige estabilidad y rendimiento predecible. | Equipos antiguos de sedes con RAM muy limitada donde ordenar en el lugar es prioritario. |

---

## MiniReto 11 · Los más prestados y el autocompletar

### 11.1 Top-K: `topPrestados` `O(n log n)` vs. `topPrestadosSeleccion` `O(k · n)`
Evaluación sobre `n = 10.000` libros (`log₂(10.000) ≈ 13,29`):

| Escenario | `topPrestados` (Merge Sort `O(n log n)`) | `topPrestadosSeleccion` (`O(k · n)`) | ¿Cuál conviene y por qué? |
| --- | --- | --- | --- |
| **`k = 10`** (Top 10 anual) | `≈ 120.400` comparaciones + memoria `O(n)` | **`≈ 99.945` comparaciones**, sin arreglos auxiliares | **Selección parcial `O(k · n)`**: cuando `k < log₂(n)`, hacer `k` pasadas cuesta menos trabajo y menos memoria que ordenar todo el catálogo. |
| **`k = 5.000`** (mitad del catálogo) | **`≈ 120.400` comparaciones** | `≈ 37.497.500` comparaciones (~310× más) | **Merge Sort `O(n log n)`**: cuando `k` crece por encima de `log₂(n)`, `k · n` se aproxima a `O(n²)` mientras `n log n` permanece casi constante. |

### 11.2 Casos borde del autocompletar (`autocompletar`)

| Caso de prueba | Entrada (`prefijo`) | Comportamiento verificado |
| --- | --- | --- |
| **Prefijo frecuente** | `"la ca"` | Encuentra la primera posición con búsqueda binaria y recoge hasta `max = 5` títulos que empiezan por `"La ca..."`, deteniéndose sin recorrer el resto. |
| **Prefijo con un solo resultado** | `"el olvido"` | Ubica `"El olvido que seremos"`, lo agrega a `sugerencias`, verifica el título siguiente (no coincide) y termina de inmediato. |
| **Prefijo sin resultados** | `"zzz"` | La búsqueda binaria llega al final del arreglo (`posicionInicial === n`) y devuelve `[]` en `~log₂(n)` comparaciones. |
| **Cadena vacía** | `""` (o espacios) | Retorno inmediato: `sugerencias = []`, `comparaciones = 0`, evitando mostrar resultados arbitrarios cuando el usuario aún no ha escrito. |

### 11.3 Justificación de la complejidad `O(log n + k)` del autocompletar
1. **Fase 1 — Ubicación del límite inferior (`primeraPosicionPrefijo`):** sobre el catálogo previamente ordenado por título (`porTitulo`), la búsqueda binaria descarta la mitad del espacio en cada iteración, costando exactamente **`O(log n)`** comparaciones (~14 pasos para 10.000 libros, ~17 para 100.000).
2. **Fase 2 — Recolección de sugerencias:** a partir de esa posición, todas las obras cuyo título comienza por el prefijo están garantizadas como **contiguas**. El ciclo recorre como máximo **`k`** elementos (donde `k = min(coincidencias, max)`) y aplica `break` en la primera no coincidencia, costando **`O(k)`**.
3. **Costo total:** `O(log n) + O(k) = O(log n + k)`, totalmente independiente del resto de libros del catálogo.

---

## MiniReto 12 · Cierre semanal — Resumen de los 12 MiniRetos (Libro Abierto v1.0)

| # | MiniReto | Qué se construyó | Aporte al producto final (v1.0) |
| --- | --- | --- | --- |
| 1 | Estantería digital | `src/muestra.js`, `src/generador.js`, `src/explorar.js` | Modelo de libro con ISBN texto de 13 dígitos y generador validado con `Set`. |
| 2 | Buscar sin orden | `buscarPorTitulo`, `buscarPorAutor`, `buscarPorPalabra` | Búsquedas lineales manuales con conteo de comparaciones y retorno temprano. |
| 3 | Buscar en orden | `buscarPorIsbn`, `buscarPorIsbnRecursivo` | Búsqueda binaria iterativa y recursiva (`≤ 20` comparaciones en 1.000.000 libros). |
| 4 | Libro Abierto v0.1 | `primeraPosicionIsbn`, `contarEjemplaresIsbn`, `src/catalogo.js` | Buscador integrado con manejo de copias por sede y tabla de decisión. |
| 5 | Ordenar a mano: Bubble Sort | `bubbleSortSinOptimizar`, `bubbleSort`, `porAnio` | Primer algoritmo propio con salida temprana `O(n)` en datos ordenados. |
| 6 | Selección e inserción | `selectionSort`, `insertionSort`, `casiOrdenado` | Análisis empírico de impacto del estado inicial (`Selection` mín. intercambios, `Insertion` óptimo en casi ordenados). |
| 7 | Comparadores y estabilidad | `porAutorYTitulo`, `porPrestamosDesc`, `invertir`, `muestraEstabilidad` | Comparadores compuestos, función de orden superior y prueba formal de estabilidad. |
| 8 | Libro Abierto v0.2 | `src/laboratorio.js`, `estaOrdenado` | Laboratorio automatizado con verificación `"OK"`/`"FALLA"` y análisis cuadrático. |
| 9 | Divide y vencerás: Merge Sort | `mezclar`, `mergeSort` | Ordenamiento `O(n log n)` estable que prepara los índices del catálogo v1.0. |
| 10 | Quick Sort y el pivote | `particion`, `quickSort`, `quickSortPivoteAleatorio`, `quickSortMedianaDeTres` | Ordenamiento en el lugar `O(log n)` pila y solución al peor caso cuadrático. |
| 11 | Más prestados y autocompletar | `topPrestados`, `topPrestadosSeleccion`, `primeraPosicionPrefijo`, `autocompletar` | Ranking Top-10 ("Lo que más lee el Valle") y autocompletar en `O(log n + k)`. |
| 12 | Libro Abierto v1.0 | Integración final sin `Array.sort`, laboratorio hasta 100.000 libros, `README.md` y cierre | Producto v1.0 listo para las 15 sedes de la red con evidencia cuantitativa. |
