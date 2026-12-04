# Café Origen — Motor de Analítica v1.0

Motor de analítica de ventas en **Node.js (JavaScript CommonJS, cero dependencias externas)** desarrollado para **Café Origen**, una tostadora de café de especialidad de Medellín que escala sus ventas hacia grandes superficies y un marketplace nacional.

El proyecto evoluciona a través de **12 MiniRetos** desde una primera exploración de 12 ventas reales (`v0.1`), pasando por el diagnóstico de complejidad algorítmica y memoria (`v0.2`), hasta el lanzamiento de un motor completamente optimizado (`v1.0`) capaz de procesar **100.000 ventas en una fracción de segundo**, con **cero funciones $O(n^2)$** en el reporte de producción.

---

## Requisitos

- **Node.js** versión LTS (18+ o 20+ recomendado).
- **Cero dependencias externas** (`dependencies: {}`): utiliza únicamente JavaScript estándar y el módulo nativo `perf_hooks` de Node.js.

---

## Cómo ejecutar cada script

Desde la raíz del proyecto (`cafe-origen-analitica/`):

| Comando | Script npm equivalente | Descripción |
| --- | --- | --- |
| `node src/explorar.js` | `npm run explorar` | Muestra cantidad de registros, primer y último registro, producto en posición 4 y la tabla completa de las 12 ventas reales. |
| `node src/verificar.js` | `npm run verificar` | Ejecuta la batería completa de verificación (`OK` / `DIFERENTE`): equivalencia ciclo vs métodos, casos borde, regresión de bugs, recurrentes (Original vs Set vs Map), cadena vs 1 pasada, combos, frecuencias, ventana deslizante y dos punteros. |
| `node src/medir.js` | `npm run medir` | Ejecuta conteo de operaciones ($n = 100$ a $100.000$), benchmark cuadrático duplicando $n$, comparativa de `clientesRecurrentes`, ventana deslizante y pipeline v0.1 vs v1.0. |
| `node src/reporte.js` | `npm run reporte` | Ejecuta el reporte completo v1.0 sobre la **muestra real de 12 ventas** del Día 1. |
| `node src/reporte.js 100000` | `npm run reporte:100k` | Genera **100.000 ventas sintéticas** y ejecuta el reporte completo v1.0 en tiempo lineal (< 1 s). |

---

## Estructura del proyecto

```text
cafe-origen-analitica/
├── package.json        # Metadatos y scripts de ejecución (cero dependencias)
├── README.md           # Documentación del producto y guía de sustentación
├── RENDIMIENTO.md      # Informe técnico de complejidad Big O, proyecciones y v0.1 vs v1.0
├── bitacora.md         # Diario técnico completo de los 12 MiniRetos (trazas, bugs, decisiones)
└── src/
    ├── datos.js        # 12 ventas reales del Día 1 (con errores originales) y 30 días de septiembre
    ├── catalogo.js     # Catálogo oficial de 8 productos con precios en COP
    ├── analitica.js    # Módulo de funciones puras (ciclos, métodos, instrumentadas y optimizadas)
    ├── generador.js    # Generador realista de n ventas y n días para pruebas de carga
    ├── explorar.js     # Script de exploración inicial del dataset
    ├── verificar.js    # Script de pruebas automáticas y verificación de equivalencia
    ├── medir.js        # Script de conteo de operaciones y benchmarks de rendimiento
    └── reporte.js      # Reporte gerencial v1.0 por consola (acepta n opcional por CLI)
```

---

## Preguntas de negocio que responde el motor

Resultados exactos sobre la muestra real de 12 ventas (`node src/reporte.js`):

1. **¿Cuánto se vendió en total?** → **$985.000** COP (`21` unidades vendidas en `11` ventas válidas).
2. **¿Cuál es el ticket promedio real?** → **$89.545,45** COP (excluye del denominador la venta anulada id 8 con `cantidad: 0`, evitando sesgos y `NaN`).
3. **¿Cuál fue la venta más grande?** → **ID #10**: `Origen Huila 500 g` (4 uds., Pereira) por **$168.000**.
4. **¿Qué ciudad compra más?** → **Medellín ($356.000)**, seguida de Bogotá ($276.000), Cali ($185.000) y Pereira ($168.000), normalizando automáticamente variantes como `"medellín"` o `"Bogotá "`.
5. **¿Cuáles son los 3 productos que más dinero generan?** → 1) `Origen Huila 500 g` ($294.000), 2) `Origen Sierra 500 g` ($225.000), 3) `Prensa francesa` ($190.000).
6. **¿Cómo se comportó un día específico (con o sin ventas)?** → `2026-09-01`: 2 ventas por $110.000; un día sin ventas reporta `$0` y un mensaje claro (nunca `NaN`).
7. **¿Quiénes son los clientes recurrentes?** → **`C01`** (3 compras), **`C02`** (2 compras) y **`C03`** (2 compras).
8. **¿Cuál es el producto estrella de cada ciudad?** → Medellín: `Origen Huila 500 g` (2), Bogotá: `Origen Nariño 250 g` (3), Cali: `Prensa francesa` (1, por desempate de orden de aparición), Pereira: `Origen Huila 500 g` (1).
9. **¿Qué dos productos sugerir para la tarjeta regalo de $87.000?** → **`Origen Huila 500 g` ($42.000) + `Origen Sierra 500 g` ($45.000)**.
10. **¿A qué primer cliente de una sola compra enviar un cupón de regreso?** → **`C04`** (id 5).
11. **¿Cuál fue la mejor semana de ventas de septiembre?** → **Días 24 al 30**, con un acumulado de **3.670 miles COP ($3.670.000)**.
12. **¿Qué par de productos se acerca más a un presupuesto corporativo de $100.000 sin pasarse?** → **`Filtros de papel x100` ($18.000) + `Origen Huila 1 kg` ($79.000) = $97.000**.

---

## Algoritmos clave y complejidades Big O

| Problema de negocio | Función en producción (`v1.0`) | Estrategia algorítmica | Tiempo | Espacio |
| --- | --- | --- | :---: | :---: |
| Primera venta | `primeraVenta` | Acceso directo por índice | $O(1)$ | $O(1)$ |
| Indicadores básicos y total por ciudad | `totalVendido`, `ticketPromedio`, `ventaMayor`, `totalCiudadUnaPasada` | Recorrido único `for...of` | $O(n)$ | $O(1)$ |
| Top $k$ productos por valor | `topProductosPorValor` | Diccionario + ordenamiento sobre copia de $p$ productos | $O(n + p \log p)$ | $O(p)$ |
| Clientes recurrentes | `clientesRecurrentesSet` / `comprasPorCliente` | Dos `Set` / `Map` de frecuencias (elimina doble ciclo $O(n^2)$) | $O(n)$ | $O(n)$ |
| Combo exacto tarjeta regalo | `comboRegalo` | `Map` de complementos (`valor - precio`) en 1 pasada | $O(n)$ | $O(n)$ |
| Producto estrella por ciudad | `productoEstrellaPorCiudad` | `Map` anidado de frecuencias por ciudad | $O(n)$ | $O(c \cdot p)$ |
| Primer cliente único | `primerClienteUnico` | `Map` de frecuencias en 2 pasadas secuenciales | $O(n)$ | $O(n)$ |
| Mejor semana (7 días consecutivos) | `mejorSemana` | Ventana deslizante de tamaño fijo (`+entra -sale`) | $O(n)$ | $O(1)$ |
| Par más cercano al presupuesto | `parMasCercano` | Ordenamiento en copia + técnica de dos punteros | $O(n \log n)$ | $O(n)$ |

Para el análisis detallado de todas las funciones (incluidas las versiones de diagnóstico), proyecciones a 1.000.000 de ventas y comparativa v0.1 vs v1.0, consulta [RENDIMIENTO.md](RENDIMIENTO.md).

---

## Guía para la sustentación

Si vas a presentar o defender este proyecto frente a evaluadores o stakeholders, sigue este hilo narrativo en 4 minutos:

1. **Calidad de datos antes de programar (MiniReto 1 y 4):**
   - Explica por qué `src/datos.js` conserva los errores reales (`"medellín"`, `cantidad: 0`) y cómo `normalizarCiudad()` y las guardas de `ticketPromedio()` eliminan de raíz las ciudades duplicadas y los `NaN`.
2. **Equivalencia e inmutabilidad (MiniReto 2 y 3):**
   - Ejecuta `node src/verificar.js` para demostrar con pruebas automáticas que los métodos de arreglo dan exactamente lo mismo que los ciclos `for...of` y que ningún ordenamiento muta `ventas` ni `catalogo`.
3. **Evidencia antes de optimizar (MiniRetos 5 a 8):**
   - Muestra `RENDIMIENTO.md` y `node src/medir.js`: cómo las funciones lineales crecen ×10 cuando $n$ crece ×10, cómo `clientesRecurrentes` cuadruplica su tiempo al duplicar $n$ (más el costo oculto de `.includes()`), y por qué se eligió `totalCiudadUnaPasada` ($O(1)$ espacio) frente a la cadena de 4 métodos ($O(n)$ espacio).
4. **Optimización con propósito y demo en vivo (MiniRetos 9 a 12):**
   - Explica cada estructura elegida (`Set`/`Map` para $O(1)$ búsqueda, complementos para el combo de $87.000, ventana deslizante para septiembre, dos punteros para el presupuesto de $100.000).
   - Cierra ejecutando `node src/reporte.js` (datos reales) y `node src/reporte.js 100000` (100.000 ventas en menos de 1 segundo).
