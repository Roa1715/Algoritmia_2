# Bitácora Técnica — Motor de Analítica Café Origen (`cafe-origen-analitica`)

Registro cronológico de análisis de datos, planes en pseudocódigo, trazas manuales, depuración sistemática, mediciones Big O y estrategias de optimización a lo largo de los **12 MiniRetos** de la semana.

---

## MiniReto 1 — Primer tueste: el repositorio y los datos

### Diccionario de datos (`src/datos.js`)

Cada elemento del arreglo `ventas` representa una transacción registrada por Café Origen:

| Propiedad | Tipo | Ejemplo | Significado de negocio |
| --- | --- | --- | --- |
| `id` | `number` | `1` | Identificador numérico único y consecutivo de la venta. |
| `fecha` | `string` | `"2026-09-01"` | Fecha de la venta en formato ISO `YYYY-MM-DD`. |
| `cliente` | `string` | `"C01"` | Código identificador del cliente que realizó la compra. |
| `producto` | `string` | `"Origen Huila 500 g"` | Nombre del producto de Café Origen vendido. |
| `ciudad` | `string` | `"Medellín"` | Ciudad donde se realizó o envió el pedido. |
| `cantidad` | `number` | `2` | Número de unidades vendidas en esa línea de pedido. |
| `precio` | `number` | `42000` | Precio unitario del producto en pesos colombianos (COP). |

### Casos borde detectados en la muestra (y decisiones tomadas)

1. **Inconsistencia de mayúsculas en `ciudad` (id 5: `"medellín"` vs `"Medellín"`):**
   - *Riesgo:* Si se compara o agrupa de forma exacta, `"Medellín"` y `"medellín"` aparecerían como dos ciudades distintas y el total de Medellín quedaría incompleto.
   - *Decisión:* Preservar el dato crudo en `src/datos.js` (sin editar la fuente) y aplicar una función pura `normalizarCiudad()` (`trim()` + `toLowerCase()` + capitalización) en todas las funciones de filtrado y agrupación.
2. **Venta con `cantidad: 0` (id 8: cliente `C06`, `Origen Huila 500 g`, Cali, `cantidad: 0`):**
   - *Riesgo:* No suma dinero (`0 * 42000 = 0`) ni unidades, pero si se cuenta dentro del denominador del ticket promedio distorsionaría el promedio a la baja (dividiría por 12 en lugar de 11 ventas reales). Tampoco debería contar como compra efectiva al calcular el producto estrella por ciudad.
   - *Decisión:* Mantener el registro en `src/datos.js` como evidencia de pedido anulado/sin despacho; excluir `cantidad <= 0` del denominador de `ticketPromedio` y del conteo de `productoEstrellaPorCiudad`.
3. **Espacios sobrantes en textos (p. ej. `"Bogotá "` o `" medellín "` en búsquedas o nuevas exportaciones):**
   - *Riesgo:* Un espacio al final genera claves duplicadas en objetos agrupadores (`"Bogotá"` y `"Bogotá "`).
   - *Decisión:* Aplicar siempre `.trim()` en `normalizarCiudad()`, `ventasDelDia()`, `unidadesPorProducto()` y `topProductosPorValor()`.
4. **Clientes repetidos y fechas repetidas (`C01` aparece 3 veces; `C02` y `C03` 2 veces; dos ventas por fecha):**
   - *Riesgo:* Confundir cantidad de transacciones con cantidad de clientes únicos o asumir una única venta por fecha.
   - *Decisión:* Tratar cada elemento como una transacción individual; usar conjuntos (`Set`) o mapas (`Map`) cuando se requiera agrupar o deduplicar clientes, y devolver arreglos en `ventasDelDia()`.

---

## MiniReto 2 — Los números del día: recorrer, filtrar y acumular

### Pseudocódigo de los indicadores

1. **`valorVenta(venta)`**
   - Si no existe `venta`, retornar `0`.
   - Retornar `venta.cantidad * venta.precio`.
2. **`totalVendido(ventas)`**
   - Iniciar acumulador `total = 0`.
   - Recorrer cada `venta` en `ventas`: sumar `valorVenta(venta)` a `total`.
   - Retornar `total`.
3. **`unidadesVendidas(ventas)`**
   - Iniciar acumulador `unidades = 0`.
   - Recorrer cada `venta` en `ventas`: sumar `venta.cantidad` a `unidades`.
   - Retornar `unidades`.
4. **`ventaMayor(ventas)`**
   - Si `ventas` está vacío, retornar `null`.
   - Iniciar `mayor = ventas[0]` y `mayorValor = valorVenta(mayor)`.
   - Recorrer cada `venta` en `ventas`: si `valorVenta(venta) > mayorValor`, actualizar `mayor` y `mayorValor`.
   - Retornar el registro completo `mayor`.
5. **`ticketPromedio(ventas)`**
   - Iniciar `total = 0` y contador `ventasValidas = 0`.
   - Recorrer cada `venta` en `ventas`: si `venta.cantidad > 0`, sumar `valorVenta(venta)` a `total` e incrementar `ventasValidas`.
   - Si `ventasValidas === 0`, retornar `0` (evita `0 / 0 = NaN`).
   - Retornar `total / ventasValidas`.
6. **`ventasPorCiudad(ventas, ciudad)`**
   - Normalizar `objetivo = normalizarCiudad(ciudad)`.
   - Iniciar `total = 0`.
   - Recorrer cada `venta` en `ventas`: si `normalizarCiudad(venta.ciudad) === objetivo`, sumar `valorVenta(venta)` a `total`.
   - Retornar `total`.

### Decisiones con entradas vacías `[]` y de 1 elemento

| Función | Con `[]` | Con `[ventas[0]]` | Con `[ventas[7]]` (`cantidad: 0`) |
| --- | --- | --- | --- |
| `totalVendido` | `0` | `84000` | `0` |
| `unidadesVendidas` | `0` | `2` | `0` |
| `ventaMayor` | `null` | registro id 1 | registro id 8 |
| `ticketPromedio` | `0` (nunca `NaN`) | `84000` | `0` (nunca `NaN`) |
| `ventasPorCiudad(v, "Medellín")` | `0` | `84000` | `0` |

### Trazas manuales verificadas

#### Traza 1: `totalVendido(ventas)` y `ticketPromedio(ventas)` sobre los 12 registros

| Paso (id) | Producto | Ciudad | `cantidad` | `precio` | `valorVenta` | `total` acumulado | `ventasValidas` |
| :---: | --- | --- | :---: | ---: | ---: | ---: | :---: |
| Inicio | — | — | — | — | — | 0 | 0 |
| 1 | Origen Huila 500 g | Medellín | 2 | 42.000 | 84.000 | 84.000 | 1 |
| 2 | Origen Nariño 250 g | Bogotá | 1 | 26.000 | 26.000 | 110.000 | 2 |
| 3 | Prensa francesa | Cali | 1 | 95.000 | 95.000 | 205.000 | 3 |
| 4 | Origen Huila 500 g | Medellín | 1 | 42.000 | 42.000 | 247.000 | 4 |
| 5 | Origen Sierra 500 g | medellín | 3 | 45.000 | 135.000 | 382.000 | 5 |
| 6 | Origen Nariño 250 g | Bogotá | 2 | 26.000 | 52.000 | 434.000 | 6 |
| 7 | Molino manual | Bogotá | 1 | 120.000 | 120.000 | 554.000 | 7 |
| 8 | Origen Huila 500 g | Cali | **0** | 42.000 | 0 | 554.000 | **7** (no suma) |
| 9 | Origen Sierra 500 g | Cali | 2 | 45.000 | 90.000 | 644.000 | 8 |
| 10 | Origen Huila 500 g | Pereira | 4 | 42.000 | 168.000 | 812.000 | 9 |
| 11 | Prensa francesa | Medellín | 1 | 95.000 | 95.000 | 907.000 | 10 |
| 12 | Origen Nariño 250 g | Bogotá | 3 | 26.000 | 78.000 | **985.000** | **11** |

- Resultado `totalVendido`: **$985.000** (coincide 100%).
- Resultado `ticketPromedio`: $985.000 / 11 = \mathbf{\$89.545,45}$.

#### Traza 2: `ventaMayor(ventas)` y `ventasPorCiudad(ventas, "Medellín")`

- **`ventaMayor`:** inicia con id 1 (`84.000`) → id 3 supera (`95.000`) → id 5 supera (`135.000`) → id 10 supera (`168.000`, `Origen Huila 500 g`, Pereira) → ningún registro posterior supera `168.000`. Retorna el objeto completo de **id 10**.
- **`ventasPorCiudad(ventas, "Medellín")`:** objetivo normalizado `"Medellín"`. Coinciden id 1 (`84.000`) + id 4 (`42.000`) + id 5 (`"medellín"` → `"Medellín"`, `135.000`) + id 11 (`95.000`) = **$356.000**.

---

## MiniReto 3 — Del ciclo al método: rankings y agrupaciones

### Las cinco preguntas sobre colecciones por función

| Función | ¿Qué recorro? | ¿Qué filtro? | ¿Qué transformo? | ¿Qué acumulo? | ¿Cómo agrupo? |
| --- | --- | --- | --- | --- | --- |
| `totalVendidoM` | `ventas` | Nada | Cada venta → `valorVenta(v)` (`map`) | Suma desde `0` (`reduce`) | No agrupa |
| `unidadesVendidasM` | `ventas` | Nada | Cada venta → `v.cantidad` (`map`) | Suma desde `0` (`reduce`) | No agrupa |
| `ventasPorCiudadM` | `ventas` | `normalizarCiudad(v.ciudad) === objetivo` (`filter`) | Cada venta filtrada → `valorVenta(v)` (`map`) | Suma desde `0` (`reduce`) | No agrupa |
| `totalPorCiudad` | `ventas` | Nada | Clave `normalizarCiudad(v.ciudad)` y `valorVenta(v)` | Suma por clave en diccionario (`reduce`) | Objeto `{ ciudad: total }` (4 ciudades: Medellín $356.000, Bogotá $276.000, Cali $185.000, Pereira $168.000) |
| `unidadesPorProducto` | `ventas` | Nada | Clave `v.producto.trim()` y `v.cantidad` | Suma de unidades por producto (`reduce`) | Objeto `{ producto: unidades }` |
| `topProductosPorValor` | `ventas` y luego entradas del diccionario | Primeros `k` con `slice(0, k)` | `Object.entries` → `{ producto, total }`, ordenado en copia `[...lista].sort(...)` | Suma de valor por producto (`reduce`) | Objeto `{ producto: total }` → Top 3: Huila 500 g ($294.000), Sierra 500 g ($225.000), Prensa francesa ($190.000) |

**Verificación de inmutabilidad:** `topProductosPorValor` ordena sobre una copia superficial (`[...lista]`) construida desde `Object.entries(...)`; el arreglo original `ventas` nunca se modifica (comprobado en `src/verificar.js`).

---

## MiniReto 4 — Analítica v0.1: el primer reporte y depuración

Documentación de los **dos errores reportados por la gerente** usando el formato de 6 partes:

### Bug 1: "Bogotá aparecía dos veces"

1. **Síntoma:** En la sección de ventas por ciudad, `"Bogotá"` aparecía en dos filas separadas dividiendo sus ingresos.
2. **Entrada que lo produce:** Un arreglo de ventas que mezcla `"Bogotá"` y `"Bogotá "` (con espacio final) o `"medellín"` y `"Medellín"`, por ejemplo:
   `[{ ciudad: "Bogotá", cantidad: 1, precio: 26000 }, { ciudad: "Bogotá ", cantidad: 1, precio: 35000 }]`.
3. **Hipótesis:** El código del compañero usaba `venta.ciudad` directamente como clave del objeto acumulador (`acumulado[venta.ciudad]`), sin eliminar espacios ni unificar mayúsculas/minúsculas.
4. **Prueba realizada:** En `src/verificar.js` se inyectó una venta adicional con `ciudad: "Bogotá "` sobre la muestra original de 12 ventas y se inspeccionaron `Object.keys(totalPorCiudad(...))` y el total de `"Bogotá"`.
5. **Causa raíz:** En JavaScript `"Bogotá" !== "Bogotá "` y `"Medellín" !== "medellín"`, por lo que los diccionarios crean propiedades distintas para cada variante tipográfica.
6. **Corrección:** Se centralizó `normalizarCiudad(ciudad)` (`trim().toLowerCase()` + capitalización) y se invocó antes de leer o escribir claves en `totalPorCiudad`, `ventasPorCiudad`, `ventasPorCiudadM`, `totalCiudadUnaPasada` y `productoEstrellaPorCiudad`. Resultado comprobado: exactamente **4 ciudades** y total consolidado de Bogotá = `$311.000` en la prueba con el registro extra (`$276.000` en la muestra real).

### Bug 2: "El ticket promedio daba `NaN` cuando filtraba un día sin ventas"

1. **Síntoma:** Al consultar el resumen de una fecha sin transacciones (p. ej. `"2026-09-15"`), el reporte mostraba `Ticket promedio: $NaN`.
2. **Entrada que lo produce:** `ventasDelDia(ventas, "2026-09-15")` devuelve `[]`, o un subconjunto que solo contiene registros con `cantidad: 0` (como `[ventas[7]]`).
3. **Hipótesis:** La implementación preliminar dividía `total / ventasValidas` sin comprobar si el denominador era `0`, generando la operación indeterminada `0 / 0 = NaN`.
4. **Prueba realizada:** En `src/verificar.js` se ejecutó `ticketPromedio([])`, `ticketPromedio([ventas[7]])` y `ticketPromedio(ventasDelDia(ventas, "2026-09-15"))`, verificando igualdad estricta con `0` y `!Number.isNaN(...)`.
5. **Causa raíz:** Falta de guarda explícita para denominador cero antes de la división.
6. **Corrección:** En `ticketPromedio(ventas)` se agregó `if (ventasValidas === 0) return 0;` antes de `return total / ventasValidas;`, y en `src/reporte.js` el resumen de un día sin ventas imprime un mensaje claro y valores en `$0`.

---

## MiniReto 5 — ¿Cuánto cuesta cada reporte?

### Predicciones previas a la medición

- **`primeraVenta`:** Al multiplicar $n$ por 10, las operaciones se multiplicarán por **1** (siempre hará 1 sola operación, acceso por índice `ventas[0]`).
- **`totalVendidoContado`, `ventaMayorContada`, `totalPorCiudadContado`:** Al multiplicar $n$ por 10, las operaciones se multiplicarán aproximadamente por **10**, porque cada una recorre el arreglo completo exactamente una vez.

### Resultados de `src/medir.js` y comparación

| $n$ | `primeraVenta` | `totalVendidoContado` | `ventaMayorContada` | `totalPorCiudadContado` |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 1 | 100 | 200 | 200 |
| 1.000 | 1 | 1.000 | 2.000 | 2.000 |
| 10.000 | 1 | 10.000 | 20.000 | 20.000 |
| 100.000 | 1 | 100.000 | 200.000 | 200.000 |

**Conclusión:** Las predicciones se cumplieron exactamente.
- `primeraVenta` es **$O(1)$** (constante): 1 acceso directo sin ciclos.
- `totalVendido` ($1n$), `ventaMayor` ($2n$) y `totalPorCiudad` ($2n$) son **$O(n)$** (lineales): al eliminar las constantes multiplicativas (`1`, `2`), todas crecen de forma directamente proporcional a $n$.

---

## MiniReto 6 — El reporte que se volvió lento

### Traza manual de `clientesRecurrentes` con $n = 5$ ventas

Supongamos las primeras 5 ventas (`clientes = [C01, C02, C03, C01, C04]`):

| `i` (`ventas[i]`) | Valores de `j` comparados | Comparaciones en esta iteración | Coincidencias |
| :---: | --- | :---: | --- |
| 0 (`C01`) | `j = 1, 2, 3, 4` | 4 | `j=3` (`C01`) → agrega `C01` |
| 1 (`C02`) | `j = 2, 3, 4` | 3 | Ninguna |
| 2 (`C03`) | `j = 3, 4` | 2 | Ninguna |
| 3 (`C01`) | `j = 4` | 1 | Ninguna |
| 4 (`C04`) | ninguno | 0 | Ninguna |
| **Total** | | **4 + 3 + 2 + 1 = 10** | `["C01"]` |

**Generalización para $n$ ventas:** $\sum_{k=1}^{n-1} k = \frac{n(n-1)}{2} = \frac{n^2 - n}{2} \in O(n^2)$.

### Crecimiento al duplicar $n$ y estimación

- Al pasar de $n$ a $2n$: $\frac{(2n)^2}{n^2} = 4$. Cada duplicación cuadruplica el trabajo y el tiempo (~18 ms en 1k → ~72 ms en 2k → ~290 ms en 4k → ~1.160 ms en 8k → ~4.650 ms en 16k).
- **Proyección desde $n = 16.000$:**
  - Para $100.000$ ventas: $4{,}65\text{ s} \times (100.000 / 16.000)^2 \approx 4{,}65 \times 39{,}06 \approx \mathbf{181\text{ s}}$ (~3 minutos; supera el umbral de 2 minutos, por eso se omite su ejecución directa en `medir.js`).
  - Para $1.000.000$ ventas: $4{,}65\text{ s} \times (1.000.000 / 16.000)^2 \approx 4{,}65 \times 3.906{,}25 \approx \mathbf{18.164\text{ s}}$ (~5 horas).

### Costo oculto: `recurrentes.includes(...)`

Dentro del doble ciclo `for (i)` / `for (j)`, cada vez que `ventas[i].cliente === ventas[j].cliente` se ejecuta `!recurrentes.includes(ventas[i].cliente)`. El método `.includes()` realiza una **búsqueda lineal $O(r)$** sobre el arreglo `recurrentes` (donde $r$ puede ser hasta $n/2$). En el peor caso (muchos clientes repetidos), un recorrido lineal dentro de dos ciclos anidados eleva la complejidad real hasta **$O(n^3)$**.

### Conclusión para la gerente (en lenguaje de negocio)

> Imagine que tiene una pila de facturas y quiere saber qué clientes compraron más de una vez. El programa actual toma la primera factura y la compara una por una con todas las demás de la pila; luego toma la segunda y vuelve a revisar toda la pila restante. Con 12 facturas eso son apenas 66 comparaciones y termina al instante. Pero con 100.000 facturas el programa tiene que hacer **5.000 millones de comparaciones**, por eso "se queda pensando" varios minutos. La solución no es comprar un computador más caro, sino cambiar la forma de revisar la pila: ir anotando cada cliente en una libreta ordenada alfabéticamente para saber al instante si ya lo vimos antes.

---

## MiniReto 7 — Tiempo, memoria y cadenas de métodos

### Comparación `totalCiudadCadena` vs `totalCiudadUnaPasada`

| Aspecto | `totalCiudadCadena` | `totalCiudadUnaPasada` |
| --- | --- | --- |
| Recorridos completos / parciales | **4** (`map` → `filter` → `map` → `reduce`) | **1** (`for...of`) |
| Arreglos intermedios creados | **3** (copia normalizada, filtrado, valores) | **0** |
| Complejidad temporal exacta | $O(4n)$ → **$O(n)$** | $O(1n)$ → **$O(n)$** |
| Complejidad espacial adicional | **$O(n)$** | **$O(1)$** |

### ¿Por qué $O(4n)$ se simplifica a $O(n)$?

La notación Big O describe la **tasa de crecimiento** cuando $n \to \infty$, ignorando factores constantes positivos. Si $n$ se multiplica por 10, tanto $n$ como $4n$ crecen exactamente 10 veces; la pendiente cambia en un factor constante (4×), pero la forma de la curva sigue siendo una recta lineal. Sin embargo, en ingeniería real las constantes sí importan para la **memoria** y la latencia: 3 arreglos intermedios significan $O(n)$ de RAM extra frente a $O(1)$.

### Clasificación espacial del motor

- **$O(1)$ espacio adicional:** `valorVenta`, `primeraVenta`, `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad`, `totalCiudadUnaPasada`, `mejorSemana`, `mejorSemanaBruta`, `comboRegaloBruto`.
- **$O(c)$ / $O(p)$ espacio adicional (acotado por categorías distintas):** `totalPorCiudad` ($O(c) \approx O(1)$ al haber 4 ciudades), `unidadesPorProducto` ($O(p)$), `topProductosPorValor` ($O(p)$ para el diccionario y la copia ordenada de productos), `productoEstrellaPorCiudad` ($O(c \cdot p)$).
- **$O(n)$ espacio adicional:** `totalVendidoM`, `unidadesVendidasM`, `ventasPorCiudadM`, `totalCiudadCadena`, `ventasDelDia` (en peor caso todas las ventas son de un mismo día), `clientesRecurrentes`, `clientesRecurrentesSet`, `comprasPorCliente`, `clientesRecurrentesMap`, `primerClienteUnico`, `comboRegalo`, `parMasCercano` (copia ordenada).

### Decisión de diseño

Se deja **`totalCiudadUnaPasada`** en el motor de producción (`src/reporte.js`). Aunque la cadena de métodos es expresiva, el servidor del marketplace tiene memoria limitada y una sola pasada con `for...of` sigue siendo completamente legible, evita 3 asignaciones de arreglos intermedios y reduce la presión sobre el recolector de basura manteniendo espacio $O(1)$.

---

## MiniReto 8 — Analítica v0.2: informe de rendimiento y revisión por pares

Se consolidó `RENDIMIENTO.md` con tabla completa, proyección a 1.000.000, ranking de riesgos y plan de optimización.

### Revisión por pares (observación y respuesta)

- **Observación del compañero:** *"En `topProductosPorValor` ordenas con `.sort()`, así que ¿no debería ser $O(n \log n)$ en lugar de $O(n + p \log p)$?"*
- **Respuesta técnica:** Excelente observación. Si se ordenara el arreglo original de $n$ ventas sí sería $O(n \log n)$. Sin embargo, primero agrupamos las $n$ ventas por producto en $O(n)$ y luego ordenamos **solo los $p$ productos distintos** ($p \le 8$ en el catálogo actual). Por eso la complejidad exacta es $O(n + p \log p)$, que cuando $p \ll n$ se comporta como $O(n)$ en la práctica. Se dejó explícita esta distinción en `RENDIMIENTO.md`.

---

## MiniReto 9 — Clientes recurrentes en tiempo lineal (Las 6 fases del método)

1. **Entender:**
   - *Entrada:* arreglo `ventas` de longitud $n$, donde cada objeto tiene la propiedad `cliente` (string).
   - *Salida:* arreglo de códigos de `cliente` sin duplicados que aparecen al menos 2 veces.
   - *Restricción:* procesar $n = 100.000$ en menos de 1 segundo.
2. **Ejemplos y casos borde:**
   - Día 1 (12 ventas) → `["C01", "C02", "C03"]`.
   - Arreglo vacío `[]` → `[]`.
   - 1 sola venta → `[]`.
   - Todos clientes distintos → `[]`.
   - Un cliente con 5 compras → aparece 1 sola vez en la salida.
3. **Fuerza bruta:** Doble ciclo anidado + `includes` → $O(n^2)$ pares / $O(n^3)$ peor caso, $O(n)$ espacio. Inviable para 100.000 ventas (~3 min).
4. **Optimizar:** Sustituir las búsquedas repetidas hacia adelante por memoria de lo ya visto en tiempo $O(1)$ promedio:
   - Dos `Set` (`vistos`, `recurrentes`) → una pasada $O(n)$ tiempo, $O(n)$ espacio.
   - Un `Map` (`comprasPorCliente`) → cuenta frecuencias en $O(n)$ y filtra `compras > 1` en $O(u) \le O(n)$.
5. **Implementar:** `clientesRecurrentesSet`, `comprasPorCliente` y `clientesRecurrentesMap` en `src/analitica.js`.
6. **Probar:** En `src/verificar.js` las tres versiones coinciden (comparando arreglos ordenados) tanto con los 12 datos del Día 1 como con 5.000 ventas generadas.

### Tabla comparativa e intercambio tiempo–memoria

| $n$ | Original $O(n^2)$ | `Set` $O(n)$ | `Map` $O(n)$ |
| ---: | ---: | ---: | ---: |
| 1.000 | ~18 ms | ~0,2 ms | ~0,3 ms |
| 10.000 | ~1.800 ms | ~1,6 ms | ~2,1 ms |
| 100.000 | ~180.000 ms (proyectado) | **~16 ms** | **~22 ms** |

**Intercambio tiempo–memoria:** Invertimos $O(n)$ memoria adicional para mantener las tablas hash internas de `Set`/`Map` a cambio de eliminar el factor cuadrático $n$ en tiempo, bajando de ~3 minutos a ~16 ms en 100.000 ventas.

---

## MiniReto 10 — Combos de regalo y frecuencias

### Complejidad de `comboRegalo`

- **Fuerza bruta (`comboRegaloBruto`):** doble ciclo probando pares $(i, j)$ con $i < j$ → **$O(n^2)$** tiempo, $O(1)$ espacio.
- **Optimizada (`comboRegalo`):** una sola pasada con `Map` de complementos → **$O(n)$** tiempo, $O(n)$ espacio.

### Traza manual de `comboRegalo(catalogo, 87000)`

| Paso | Producto leído | `precio` | `complemento = 87000 - precio` | ¿Existe en `vistos`? | Estado de `vistos` tras el paso |
| :---: | --- | ---: | ---: | :---: | --- |
| 1 | Origen Nariño 250 g | 26.000 | 61.000 | No | `{ 26000 → Nariño 250 g }` |
| 2 | Origen Huila 500 g | 42.000 | 45.000 | No | `{ 26000 → Nariño, 42000 → Huila 500 g }` |
| 3 | Origen Sierra 500 g | 45.000 | **42.000** | **¡SÍ!** (`Huila 500 g`) | Retorna **`[Origen Huila 500 g, Origen Sierra 500 g]`** |

**Pruebas adicionales:**
- `comboRegalo(catalogo, 61000)` → `[Origen Nariño 250 g ($26.000), Taza de cerámica ($35.000)]`.
- `comboRegalo(catalogo, 50000)` → `null` (ningún par suma 50.000).

### `productoEstrellaPorCiudad(ventas)` y `primerClienteUnico(ventas)`

- **`productoEstrellaPorCiudad` ($O(n)$):** construye un `Map` anidado (`ciudad -> Map(producto -> apariciones)`) ignorando registros anulados (`cantidad <= 0`). Luego busca el máximo de cada ciudad.
  - *Regla de desempate:* comparación estricta `apariciones > maxApariciones`, por lo que ante un empate conserva el primer producto que apareció en los registros de esa ciudad. En el Día 1: Medellín → `Origen Huila 500 g` (2), Bogotá → `Origen Nariño 250 g` (3), Cali → `Prensa francesa` (1, empate 1-1 con `Origen Sierra 500 g`), Pereira → `Origen Huila 500 g` (1).
- **`primerClienteUnico` ($O(n)$):** pasada 1 cuenta compras por cliente en un `Map` (`C01:3, C02:2, C03:2, C04:1, C05:1, C06:1, C07:1, C08:1`); pasada 2 recorre `ventas` en orden cronológico y retorna el primer cliente cuyo conteo es `1` → **`"C04"`** (id 5). Dos pasadas secuenciales $O(2n) = O(n)$ tiempo y $O(n)$ espacio.

---

## MiniReto 11 — La mejor racha y el presupuesto exacto

### Ventana deslizante: `mejorSemana(ventasDiarias, 7)`

- **Fuerza bruta (`mejorSemanaBruta`):** $O(n \cdot k)$ tiempo, $O(1)$ espacio.
- **Ventana deslizante (`mejorSemana`):** **$O(n)$** tiempo (independiente de $k$), $O(1)$ espacio.

#### Dibujo de las tres primeras posiciones de la ventana ($k = 7$) en septiembre

```text
Día:    1    2    3    4    5    6    7    8    9   10
Valor: 320  410  280  390  510  620  700  300  290  450 ...

Ventana 1 (días 1–7):
       [320  410  280  390  510  620  700]
       Suma inicial = 320+410+280+390+510+620+700 = 3.230 (miles COP)

Ventana 2 (días 2–8): sale 320, entra 300
            [410  280  390  510  620  700  300]
       Suma = 3.230 - 320 + 300 = 3.210 (miles COP)

Ventana 3 (días 3–9): sale 410, entra 290
                 [280  390  510  620  700  300  290]
       Suma = 3.210 - 410 + 290 = 3.090 (miles COP)
```

- **Mejor semana de septiembre:** inicia en el **día 24** (días 24 a 30: `[440, 500, 590, 650, 720, 400, 370]`), con un total máximo de **3.670 miles COP ($3.670.000)**.

### Dos punteros: `parMasCercano(catalogo, presupuesto)`

Catálogo ordenado ascendentemente por precio (sobre una copia, sin mutar `catalogo`):
`[0: Filtros 18k, 1: Nariño 26k, 2: Taza 35k, 3: Huila 500g 42k, 4: Sierra 500g 45k, 5: Huila 1kg 79k, 6: Prensa 95k, 7: Molino 120k]`

#### Traza de dos punteros para presupuesto = `$100.000`

| Paso | `izq` (precio) | `der` (precio) | `suma` | Comparación con `100.000` | Mejor suma | Movimiento y por qué |
| :---: | :---: | :---: | ---: | --- | ---: | --- |
| 1 | 0 (18.000) | 7 (120.000) | 138.000 | `> 100.000` (excede) | -1 | `der--` para reducir la suma |
| 2 | 0 (18.000) | 6 (95.000) | 113.000 | `> 100.000` (excede) | -1 | `der--` para reducir la suma |
| 3 | 0 (18.000) | 5 (79.000) | **97.000** | `<= 100.000` (válida, mejora) | **97.000** | `izq++` para intentar acercarse más a 100.000 |
| 4 | 1 (26.000) | 5 (79.000) | 105.000 | `> 100.000` (excede) | 97.000 | `der--` para reducir la suma |
| 5 | 1 (26.000) | 4 (45.000) | 71.000 | `<= 100.000` (no supera 97k) | 97.000 | `izq++` para subir la suma |
| 6 | 2 (35.000) | 4 (45.000) | 80.000 | `<= 100.000` (no supera 97k) | 97.000 | `izq++` para subir la suma |
| 7 | 3 (42.000) | 4 (45.000) | 87.000 | `<= 100.000` (no supera 97k) | 97.000 | `izq++` → `izq === der` (4 === 4), fin del ciclo |

- **Resultado para `$100.000`:** `Filtros de papel x100` ($18.000) + `Origen Huila 1 kg` ($79.000) = **$97.000**.
- **Resultado para `$140.000`:** `Origen Sierra 500 g` ($45.000) + `Prensa francesa` ($95.000) = **$140.000** (exacto).
- **Resultado para `$40.000`:** **`null`** (el par más barato es 18.000 + 26.000 = 44.000 > 40.000).
- **Complejidad:** el barrido de dos punteros es $O(n)$, pero ordenar la copia del catálogo cuesta **$O(n \log n)$**, que domina el tiempo total; el espacio adicional es $O(n)$ por la copia ordenada.

---

## MiniReto 12 — Cierre de la semana: Analítica Café Origen v1.0

### Resumen de los 12 MiniRetos y estrategias aplicadas

| MiniReto | Qué se construyó | Estrategia / Patrón aplicado | Resultado clave |
| :---: | --- | --- | --- |
| 1 | Repositorio, `src/datos.js`, `src/explorar.js`, diccionario y casos borde | Análisis exploratorio previo al código | Detectados `"medellín"` y `cantidad: 0` antes de programar |
| 2 | Indicadores básicos con ciclos `for...of` | Acumulador, contador, máximo, normalización y guardas de vacío | Total $985.000, ticket $89.545,45, sin `NaN` |
| 3 | Versiones `M`, agrupaciones, `topProductosPorValor` y `src/verificar.js` | `map`, `filter`, `reduce`, diccionario e inmutabilidad (`...`) | 100% equivalencia ciclo/método en `"OK"` |
| 4 | `ventasDelDia`, reporte v0.1 y depuración formal | Depuración en 6 pasos (síntoma → corrección) | Eliminados bugs de Bogotá duplicada y `NaN` |
| 5 | `src/generador.js`, funciones instrumentadas y `src/medir.js` | Conteo empírico de operaciones $O(1)$ vs $O(n)$ | Crecimiento exacto ×10 confirmado |
| 6 | Diagnóstico de `clientesRecurrentes` | Análisis de ciclos anidados y costo oculto de `includes` | Identificado cuello de botella $O(n^2)/O(n^3)$ |
| 7 | `totalCiudadCadena` vs `totalCiudadUnaPasada` | Análisis espacial y simplificación $O(4n) \to O(n)$ | Recorrido único $O(1)$ espacio elegido para producción |
| 8 | `RENDIMIENTO.md` v0.2 con proyecciones y riesgos | Proyección asintótica a 1M de ventas y plan de optimización | Priorizado el reemplazo de `clientesRecurrentes` |
| 9 | `clientesRecurrentesSet`, `comprasPorCliente`, `clientesRecurrentesMap` | Método de 6 fases + `Set`/`Map` ($O(1)$ búsqueda) | De ~3 min a ~16 ms en 100.000 ventas |
| 10 | `src/catalogo.js`, `comboRegalo`, `productoEstrellaPorCiudad`, `primerClienteUnico` | Complementos con `Map` y conteo de frecuencias | Todo en $O(n)$: combo $87k, cliente cupón `C04` |
| 11 | `ventasDiarias`, `mejorSemana`, `parMasCercano` | Ventana deslizante fija $O(n)$ y dos punteros $O(n \log n)$ | Mejor semana días 24–30 ($3.670.000), par $97.000 |
| 12 | `src/reporte.js` v1.0 (con argumento CLI `n`), `RENDIMIENTO.md` v1.0, `README.md` | Integración limpia sin funciones $O(n^2)$ | Reporte completo 100k ventas en < 0,2 s (SLA < 5 s) |

### Reflexión final

Pasar de la v0.1 a la v1.0 demostró que **optimizar no consiste en complicar el código, sino en elegir la estructura de datos y el patrón de recorrido adecuados para no repetir trabajo**. El motor quedó limpio, modular, sin dependencias externas, verificado con pruebas automáticas y listo para escalar al marketplace nacional.
