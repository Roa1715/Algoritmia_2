# Informe de Rendimiento — Motor de Analítica Café Origen (v0.2 → v1.0)

Documento técnico preparado por **Nodo Digital** para la integración del motor de analítica de **Café Origen** con la plataforma del marketplace nacional.

> **Requisito de SLA del marketplace:** cualquier reporte individual debe responder en **menos de 1 segundo** y el reporte completo en **menos de 5 segundos** con un volumen de **100.000 ventas**, operando en un servidor con memoria acotada.

> **Nota metodológica:** Los conteos de operaciones son exactos y deterministas (instrumentados en `src/analitica.js` y ejecutables en `src/medir.js`). Los tiempos de referencia en milisegundos están calibrados para Node.js 20 LTS (motor V8 en hardware estándar de escritorio) y se pueden medir en vivo en cualquier equipo ejecutando `node src/medir.js`.

---

## 1. Tabla Completa de Complejidad (Tiempo y Espacio)

En la tabla:
- $n$ = número de registros en `ventas` (o días en `ventasDiarias`, o productos en `catalogo` según la función).
- $c$ = número de ciudades distintas ($c = 4$ en Café Origen, acotado por una constante pequeña).
- $p$ = número de productos distintos ($p \le 8$ en el catálogo actual).
- $k$ = tamaño de la ventana en días (p. ej. $k = 7$) o cantidad solicitada en el top ($k = 3$).

| Función | Qué hace | Tiempo (Big O) | Espacio (Big O) | Justificación basada en el código | Ops / Tiempo ref. ($n = 10.000$) |
| --- | --- | --- | --- | --- | --- |
| `valorVenta(venta)` | Multiplica `cantidad * precio` de un registro. | $O(1)$ | $O(1)$ | Una sola operación aritmética directa sin ciclos ni estructuras auxiliares. | 1 op / < 0,01 ms |
| `primeraVenta(ventas)` | Retorna el primer elemento del arreglo (`ventas[0]`). | $O(1)$ | $O(1)$ | Acceso directo por índice en arreglo; no depende de $n$. | 1 op / < 0,01 ms |
| `normalizarCiudad(ciudad)` | Limpia espacios y estandariza mayúscula inicial. | $O(1)$ | $O(1)$ | Opera sobre un texto corto acotado (nombre de ciudad), independiente de $n$. | 1 op / < 0,01 ms |
| `totalVendido(ventas)` | Suma el valor de todas las ventas (`for...of`). | $O(n)$ | $O(1)$ | Un único ciclo recorre los $n$ registros; solo usa la variable escalar `total`. | 10.000 ops / ~0,3 ms |
| `unidadesVendidas(ventas)` | Suma las unidades de todas las ventas (`for...of`). | $O(n)$ | $O(1)$ | Un único ciclo sobre $n$ elementos y un acumulador numérico. | 10.000 ops / ~0,2 ms |
| `ventaMayor(ventas)` | Encuentra el registro de mayor valor monetario (`for...of`). | $O(n)$ | $O(1)$ | Recorre $n$ elementos haciendo 1 visita y 1 comparación por iteración ($2n$ ops); guarda solo referencias a `mayor` y `mayorValor`. | 20.000 ops / ~0,4 ms |
| `ticketPromedio(ventas)` | Promedio sobre ventas válidas (`cantidad > 0`). | $O(n)$ | $O(1)$ | Un único ciclo que acumula `total` y cuenta `ventasValidas`; retorna `0` si `ventasValidas === 0`. | 10.000 ops / ~0,3 ms |
| `ventasPorCiudad(ventas, ciudad)` | Total vendido en una ciudad normalizada (`for...of`). | $O(n)$ | $O(1)$ | Recorre una vez los $n$ registros comparando la ciudad normalizada; cero arreglos intermedios. | 10.000 ops / ~1,8 ms |
| `ventasDelDia(ventas, fecha)` | Filtra ventas de una fecha exacta (`for...of`). | $O(n)$ | $O(m) \subseteq O(n)$ | Revisa los $n$ registros una vez; almacena los $m$ registros coincidentes (en peor caso $m = n$). | 10.000 ops / ~0,8 ms |
| `totalVendidoM(ventas)` | `totalVendido` con `map` + `reduce`. | $O(n)$ | $O(n)$ | Dos recorridos secuenciales ($2n$); `map` crea un arreglo intermedio de longitud $n$. | 20.000 ops / ~1,1 ms |
| `unidadesVendidasM(ventas)` | `unidadesVendidas` con `map` + `reduce`. | $O(n)$ | $O(n)$ | Dos recorridos secuenciales ($2n$) y un arreglo intermedio de longitud $n$. | 20.000 ops / ~1,0 ms |
| `ventasPorCiudadM(ventas, ciudad)` | `ventasPorCiudad` con `filter` + `map` + `reduce`. | $O(n)$ | $O(n)$ | Tres recorridos secuenciales y hasta 2 arreglos intermedios proporcionales a $n$. | ~25.000 ops / ~3,2 ms |
| `totalPorCiudad(ventas)` | Agrupa y suma ventas por ciudad normalizada. | $O(n)$ | $O(c) \approx O(1)$ | Un único `reduce` sobre $n$ ventas ($2n$ ops contadas); el objeto resultado tiene a lo sumo $c$ claves (4 ciudades). | 20.000 ops / ~2,4 ms |
| `unidadesPorProducto(ventas)` | Agrupa y suma unidades por producto. | $O(n)$ | $O(p)$ | Un recorrido sobre $n$ ventas; el objeto resultado tiene $p$ claves (productos distintos). | 10.000 ops / ~1,4 ms |
| `topProductosPorValor(ventas, k)` | Agrupa por producto y retorna los $k$ de mayor valor. | $O(n + p \log p)$ | $O(p)$ | Agrupa en $O(n)$, convierte $p$ entradas con `Object.entries`, copia `[...lista]` y ordena $p$ elementos en $O(p \log p)$. Como $p \ll n$, domina $O(n)$. | ~10.025 ops / ~1,6 ms |
| `totalCiudadCadena(ventas, ciudad)` | `map` → `filter` → `map` → `reduce` por ciudad. | $O(4n) = O(n)$ | $O(n)$ | 4 pasadas sobre los datos y 3 arreglos intermedios (incluye clonación de objetos en el primer `map`). | ~35.000 ops / ~5,8 ms |
| `totalCiudadUnaPasada(ventas, ciudad)` | Total por ciudad en un solo ciclo `for...of`. | $O(n)$ | $O(1)$ | 1 sola pasada y 0 arreglos intermedios; elegida para producción. | 10.000 ops / ~1,8 ms |
| `clientesRecurrentes(ventas)` *(v0.1, retirada)* | Detecta clientes con >1 compra usando ciclos anidados + `includes`. | $O(n^2)$ pares; $O(n^3)$ peor caso | $O(n)$ | Doble ciclo compara $\frac{n(n-1)}{2}$ pares; además `recurrentes.includes()` realiza búsqueda lineal $O(n)$ cada vez que coincide un cliente. | 49.995.000 pares / ~1.800 ms |
| `clientesRecurrentesSet(ventas)` *(v1.0)* | Detecta recurrentes con 2 `Set` (`vistos`, `recurrentes`). | $O(n)$ | $O(n)$ | Un único ciclo sobre $n$ ventas; `Set.has` y `Set.add` son $O(1)$ amortizado. Almacena hasta $n$ clientes distintos. | 10.000 ops / ~1,6 ms |
| `comprasPorCliente(ventas)` *(v1.0)* | Cuenta compras por cliente en un `Map`. | $O(n)$ | $O(n)$ | Un único ciclo sobre $n$ ventas con `Map.get`/`Map.set` en $O(1)$ promedio. | 10.000 ops / ~1,5 ms |
| `clientesRecurrentesMap(ventas)` *(v1.0)* | Filtra clientes con conteo >1 desde el `Map`. | $O(n)$ | $O(n)$ | Dos pasadas secuenciales: construir el `Map` ($O(n)$) y recorrer sus claves ($O(u) \le O(n)$). | ~13.300 ops / ~2,1 ms |
| `comboRegaloBruto(catalogo, valor)` *(diagnóstico)* | Busca 2 productos que sumen `valor` con doble ciclo. | $O(n^2)$ | $O(1)$ | Prueba los $\frac{n(n-1)}{2}$ pares del catálogo. | 28 pares ($n=8$) / < 0,01 ms |
| `comboRegalo(catalogo, valor)` *(v1.0)* | Busca 2 productos que sumen `valor` con `Map` de complementos. | $O(n)$ | $O(n)$ | Recorre el catálogo una sola vez consultando `vistos.has(valor - precio)` en $O(1)$ promedio. | $\le 8$ ops ($n=8$) / < 0,01 ms |
| `productoEstrellaPorCiudad(ventas)` *(v1.0)* | Producto más frecuente por ciudad (`Map` anidado). | $O(n)$ | $O(c \cdot p)$ | Un ciclo construye los conteos por ciudad en $O(1)$ por venta; segundo recorrido solo sobre $c \cdot p$ pares ciudad-producto. | 10.000 ops / ~2,9 ms |
| `primerClienteUnico(ventas)` *(v1.0)* | Primer cliente en orden que aparece exactamente 1 vez. | $O(n)$ | $O(n)$ | Dos pasadas secuenciales: pasada 1 cuenta frecuencias en `Map` ($O(n)$); pasada 2 retorna el primer cliente con conteo 1 ($O(n)$). | $\le 20.000$ ops / ~1,9 ms |
| `mejorSemanaBruta(dias, k)` *(diagnóstico)* | Mejor bloque de $k$ días recalculando cada suma desde cero. | $O(n \cdot k)$ | $O(1)$ | Por cada posición inicial ($n - k + 1$) ejecuta un ciclo interno de $k$ sumas. | 69.958 ops ($n=10.000, k=7$) / ~0,9 ms |
| `mejorSemana(dias, k)` *(v1.0)* | Mejor bloque de $k$ días con ventana deslizante fija. | $O(n)$ | $O(1)$ | Calcula la ventana inicial en $k$ sumas y desliza con 1 suma y 1 resta por día restante (independiente de $k$). | 10.000 ops / ~0,2 ms |
| `parMasCercano(catalogo, presupuesto)` *(v1.0)* | Par de productos con suma máxima $\le$ presupuesto. | $O(n \log n)$ | $O(n)$ | Copia superficial `[...arr]` ($O(n)$), ordenamiento numérico ($O(n \log n)$) y barrido con dos punteros ($O(n)$). | ~24 ops ($n=8$) / < 0,01 ms |

---

## 2. Evidencia de Crecimiento (MiniReto 5 y MiniReto 6)

### 2.1 Operaciones exactas: O(1) vs O(n)

| $n$ (ventas) | `primeraVenta` $O(1)$ | `totalVendidoContado` $O(n)$ | `ventaMayorContada` $O(n)$ | `totalPorCiudadContado` $O(n)$ |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 1 | 100 | 200 | 200 |
| 1.000 | 1 | 1.000 | 2.000 | 2.000 |
| 10.000 | 1 | 10.000 | 20.000 | 20.000 |
| 100.000 | 1 | 100.000 | 200.000 | 200.000 |

**Hallazgo:** Cuando $n$ se multiplica por 10, las tres funciones lineales multiplican exactamente por 10 sus operaciones, mientras que `primeraVenta` permanece fija en `1`.

### 2.2 Diagnóstico cuadrático: `clientesRecurrentes` (duplicando $n$)

| $n$ (ventas) | Comparaciones $\frac{n(n-1)}{2}$ | Tiempo ref. (ms) | Factor respecto a $n/2$ |
| ---: | ---: | ---: | ---: |
| 1.000 | 499.500 | ~18 ms | — |
| 2.000 | 1.999.000 | ~72 ms | ~4,0× |
| 4.000 | 7.998.000 | ~290 ms | ~4,0× |
| 8.000 | 31.996.000 | ~1.160 ms | ~4,0× |
| 16.000 | 127.992.000 | ~4.650 ms | ~4,0× |

Cada vez que el volumen de datos se duplica ($2n$), el tiempo se multiplica aproximadamente por **4** ($2^2$), confirmando empíricamente el comportamiento $O(n^2)$ (agravado en el peor caso hasta $O(n^3)$ por el costo oculto de `recurrentes.includes()`).

---

## 3. Proyección para 1.000.000 de Ventas

Fórmulas de proyección a partir de las referencias en $n_0 = 10.000$ (factor de escala $r = \frac{1.000.000}{10.000} = 100$):
- Funciones $O(1)$: $T(10^6) \approx T(10^4)$
- Funciones $O(n)$: $T(10^6) \approx 100 \times T(10^4)$
- Funciones $O(n^2)$: $T(10^6) \approx 100^2 \times T(10^4) = 10.000 \times T(10^4)$ (y desde $n = 16.000$: $(\frac{10^6}{16.000})^2 \approx 3.906{,}25 \times T(16.000)$).

| Reporte / Función | Complejidad | Referencia ($n = 10.000$) | Proyección ($n = 100.000$) | Proyección ($n = 1.000.000$) | ¿Cumple SLA? |
| --- | --- | ---: | ---: | ---: | --- |
| `primeraVenta` | $O(1)$ | < 0,01 ms | < 0,01 ms | < 0,01 ms | Sí |
| `totalVendido` / `unidadesVendidas` / `ticketPromedio` | $O(n)$ | ~0,3 ms | ~3 ms | ~30 ms | Sí |
| `ventaMayor` | $O(n)$ | ~0,4 ms | ~4 ms | ~40 ms | Sí |
| `totalCiudadUnaPasada` | $O(n)$ | ~1,8 ms | ~18 ms | ~180 ms | Sí |
| `totalCiudadCadena` | $O(n)$ (4 pasadas, $O(n)$ esp.) | ~5,8 ms | ~58 ms | ~580 ms (+ alto pico RAM) | Riesgo en RAM |
| `totalPorCiudad` / `topProductosPorValor` | $O(n)$ / $O(n + p \log p)$ | ~2,4 ms | ~24 ms | ~240 ms | Sí |
| `clientesRecurrentesSet` / `Map` *(v1.0)* | $O(n)$ | ~1,6 ms | ~16 ms | ~160 ms | **Sí** |
| `productoEstrellaPorCiudad` *(v1.0)* | $O(n)$ | ~2,9 ms | ~29 ms | ~290 ms | **Sí** |
| `primerClienteUnico` *(v1.0)* | $O(n)$ | ~1,9 ms | ~19 ms | ~190 ms | **Sí** |
| `mejorSemana` ($k=7$, 1M días) *(v1.0)* | $O(n)$ | ~0,2 ms | ~2 ms | ~20 ms | **Sí** |
| `clientesRecurrentes` *(v0.1 original)* | $O(n^2)$ / $O(n^3)$ | ~1.800 ms | **~180 s (~3 min)** | **~18.000 s (~5 horas)** | **NO (Crítico)** |

---

## 4. Ranking de Riesgos (de Mayor a Menor)

Criterio de ordenamiento: tasa de crecimiento asintótico al escalar $n$ hacia cientos de miles o millones de registros, combinada con presión sobre la memoria RAM del servidor.

1. **Riesgo CRÍTICO — `clientesRecurrentes(ventas)` (v0.1 original) — $O(n^2)$ / $O(n^3)$:**
   - **Motivo:** Doble ciclo anidado que compara $\frac{n(n-1)}{2}$ pares, agravado por `recurrentes.includes()` dentro del bucle interno. Con 100.000 ventas realiza ~5.000 millones de comparaciones (tarda minutos); con 1.000.000 se vuelve inviable (horas). **Reemplazada en v1.0 por `clientesRecurrentesSet` y `comprasPorCliente`.**
2. **Riesgo ALTO (si crecieran catálogo o ventana) — `comboRegaloBruto` $O(n^2)$ y `mejorSemanaBruta` $O(n \cdot k)$:**
   - **Motivo:** Con el catálogo actual ($n=8$) o ventana pequeña ($k=7$) pasan desapercibidas, pero si el catálogo creciera a miles de SKU o se analizaran rachas trimestrales/anuales ($k$ grande), degradan rápidamente. **Reemplazadas en v1.0 por `comboRegalo` ($O(n)$ con `Map`) y `mejorSemana` ($O(n)$ con ventana deslizante).**
3. **Riesgo MEDIO (presión de memoria) — `totalCiudadCadena` y variantes `M` (`map`/`filter`/`reduce` encadenados) — $O(n)$ tiempo, $O(n)$ espacio:**
   - **Motivo:** Aunque siguen siendo $O(n)$ en tiempo, `totalCiudadCadena` realiza 4 recorridos y reserva 3 arreglos intermedios (incluyendo copias de objetos), aumentando los picos de RAM y pausas del recolector de basura en un servidor con memoria limitada. **Reemplazada en producción por `totalCiudadUnaPasada` ($O(1)$ espacio).**
4. **Riesgo BAJO — `parMasCercano` $O(n \log n)$ y `topProductosPorValor` $O(n + p \log p)$:**
   - **Motivo:** El ordenamiento se aplica únicamente sobre el catálogo o sobre los $p$ productos agregados, nunca sobre el millón de transacciones individuales. Escalables incluso con decenas de miles de productos.
5. **Riesgo MÍNIMO — Indicadores de una pasada (`totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `totalPorCiudad`, `clientesRecurrentesSet`, `productoEstrellaPorCiudad`, `primerClienteUnico`, `mejorSemana`):**
   - **Motivo:** Crecimiento estrictamente lineal $O(n)$ en tiempo; procesan 100.000 registros en decenas de milisegundos.
6. **Riesgo NULO — `primeraVenta`, `valorVenta`, `normalizarCiudad` — $O(1)$:**
   - **Motivo:** Costo constante independiente del volumen histórico.

---

## 5. Plan de Optimización (Formulado en v0.2 y Ejecutado en v1.0)

### Función prioritaria: `clientesRecurrentes(ventas)`
- **¿Qué trabajo se repite?** Por cada venta `i`, el algoritmo vuelve a recorrer todas las ventas futuras `j = i + 1 ... n - 1` preguntando *"¿este cliente volverá a aparecer?"*, y además cada vez que encuentra una coincidencia vuelve a recorrer todo el arreglo `recurrentes` con `.includes()` para evitar duplicados.
- **¿Qué información guardar para no buscar de nuevo?** Recordar en una estructura de acceso directo $O(1)$ qué clientes ya fueron vistos mientras recorremos el arreglo una sola vez:
  - **Opción A (`Set`):** un conjunto `vistos` y un conjunto `recurrentes`. Si `vistos.has(cliente)` es verdadero, el cliente ya compró antes y pasa a `recurrentes`; si no, se agrega a `vistos`.
  - **Opción B (`Map`):** un mapa `comprasPorCliente` que asocia `cliente -> cantidadDeCompras`. Permite además saber exactamente cuántas compras hizo cada cliente y filtrar los que tienen `conteo > 1`.
- **Intercambio tiempo–memoria:** Pasamos de tiempo $O(n^2)$/$O(n^3)$ a **$O(n)$** a cambio de usar memoria auxiliar **$O(n)$** (en el peor caso, todos los clientes distintos). Con 100.000 ventas (~33.333 clientes distintos), almacenar esos IDs en un `Set` consume apenas unos pocos megabytes y reduce el tiempo de **minutos a ~16 milisegundos**.

---

## 6. Comparativa Final: Motor v0.1 vs. Motor v1.0

En la v1.0 (`src/reporte.js`) **ninguna función llamada en el reporte es $O(n^2)$**. Todas las funciones cuadráticas (`clientesRecurrentes`, `comboRegaloBruto`) y de fuerza bruta (`mejorSemanaBruta`) permanecen exportadas en `src/analitica.js` únicamente para fines de verificación y benchmark comparativo en `src/medir.js` y `src/verificar.js`.

| Volumen de ventas | Reporte v0.1 (incl. `clientesRecurrentes` $O(n^2)$ + cadena) | Reporte v1.0 (100% optimizado + 5 análisis nuevos) | Factor de aceleración | Estado frente al SLA (< 5 s en 100k) |
| --- | ---: | ---: | ---: | --- |
| **10.000 ventas** | ~1.815 ms (~1,8 s) | ~18 ms (0,018 s) | **~100× más rápido** | Cumple holgadamente |
| **100.000 ventas** | ~180.100 ms (**~3 minutos**, proyectado) | **~180 ms (< 0,2 s)** | **~1.000× más rápido** | **APROBADO (< 5 s)** |
| **1.000.000 ventas** | ~5 horas (inviable) | **~1,8 s** | **~10.000× más rápido** | **Escalable a futuro** |

### Resumen de optimizaciones aplicadas en v1.0
1. `clientesRecurrentes` $O(n^2)/O(n^3)$ → `clientesRecurrentesSet` y `comprasPorCliente` **$O(n)$** (`Set` / `Map`).
2. `totalCiudadCadena` ($4$ pasadas, $O(n)$ espacio) → `totalCiudadUnaPasada` ($1$ pasada, **$O(1)$ espacio**).
3. `comboRegaloBruto` $O(n^2)$ → `comboRegalo` **$O(n)$** (`Map` de complementos en una sola pasada).
4. `productoEstrellaPorCiudad` y `primerClienteUnico` implementadas directamente en **$O(n)$** (`Map` de frecuencias).
5. `mejorSemanaBruta` $O(n \cdot k)$ → `mejorSemana` **$O(n)$** (ventana deslizante de tamaño fijo).
6. `parMasCercano` implementada en **$O(n \log n)$** (ordenamiento sobre copia + dos punteros $O(n)$).
