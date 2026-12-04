# Catálogo Libro Abierto v1.0

Motor de búsqueda, ordenamiento, ranking y autocompletar para la red de bibliotecas comunitarias **Libro Abierto** del Valle de Aburrá (5 sedes iniciales en expansión a 15 sedes y más de 100.000 volúmenes).

Desarrollado en **Node.js (CommonJS)** con **cero dependencias externas** y **sin utilizar funciones nativas de búsqueda ni ordenamiento** (`find`, `filter`, `indexOf`, `Array.includes`, `Array.sort`) en la lógica del catálogo: todos los algoritmos fueron implementados desde cero para garantizar control total sobre la complejidad temporal, la estabilidad y el uso de memoria.

---

## Estructura del proyecto

```text
libro-abierto-catalogo/
├── package.json          # Metadatos y scripts de ejecución
├── README.md             # Documentación del producto y decisiones técnicas
├── bitacora.md           # Trazas, mediciones y bitácora de los 12 MiniRetos
└── src/
    ├── muestra.js        # Muestra oficial (8 obras colombianas) y muestra de estabilidad (5 obras)
    ├── generador.js      # Generador de catálogos (únicos, duplicados, ordenados, invertidos, casi ordenados)
    ├── explorar.js       # Validación de unicidad con Set y exploración estadística de 10.000 libros
    ├── busqueda.js       # Búsquedas lineales, binarias (iterativa, recursiva, límite inferior) y autocompletar
    ├── ordenamiento.js   # Comparadores, 5 algoritmos de ordenamiento propios, verificador y Top-K
    ├── catalogo.js       # Demostración integral de Libro Abierto v1.0 (sin Array.sort)
    └── laboratorio.js    # Laboratorio de rendimiento (hasta 100.000 libros, estabilidad y Top-K)
```

---

## Requisitos y ejecución

Solo se requiere **Node.js** (v16 o superior). No es necesario instalar paquetes (`npm install` no hace falta).

```bash
# 1. Explorar el catálogo generado (10.000 libros) y verificar unicidad de ISBN
node src/explorar.js

# 2. Ejecutar la demostración completa del catálogo Libro Abierto v1.0
#    (índices con Merge Sort, consultas lineales/binarias, copias por sede,
#     Top 10 más prestados, autocompletar y exhibición literaria)
node src/catalogo.js

# 3. Ejecutar el laboratorio completo de rendimiento, estabilidad y Top-K
node src/laboratorio.js
```

También están disponibles los atajos en `package.json`: `npm run explorar`, `npm run catalogo` y `npm run laboratorio`.

---

## Algoritmos implementados

### Algoritmos de búsqueda (`src/busqueda.js`)

| Algoritmo / Función | Complejidad | Precondición | Uso en Libro Abierto |
| --- | --- | --- | --- |
| `buscarPorTitulo` (lineal con retorno temprano) | Mejor `O(1)` · Peor `O(n)` | Ninguna | Consultas exactas sobre el catálogo sin ordenar por título |
| `buscarPorAutor` (lineal completa) | `Θ(n)` | Ninguna | Listar todas las obras de un autor |
| `buscarPorPalabra` (lineal completa) | `Θ(n)` | Ninguna | Búsqueda por palabra clave dentro del título |
| `buscarPorIsbn` / `buscarPorIsbnRecursivo` (binaria) | Mejor `O(1)` · Peor `O(log n)` | Ordenado por ISBN | Lectores de código de barras en préstamo instantáneo |
| `primeraPosicionIsbn` + `contarEjemplaresIsbn` | `O(log n + c)` | Ordenado por ISBN | Encontrar todas las copias físicas del mismo ISBN entre sedes |
| `primeraPosicionPrefijo` + `autocompletar` | `O(log n + k)` | Ordenado por título | Sugerencias en vivo mientras el usuario escribe en el buscador |

### Los 5 algoritmos de ordenamiento (`src/ordenamiento.js`)

| Algoritmo | Mejor caso | Caso promedio | Peor caso | Espacio auxiliar | ¿Estable? | Uso en Libro Abierto |
| --- | --- | --- | --- | --- | --- | --- |
| **Bubble Sort** (optimizado) | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | **Sí** | Línea base pedagógica del laboratorio |
| **Selection Sort** | `O(n²)` | `O(n²)` | `O(n²)` | `O(1)` | **No** | Referencia de mínimo número de intercambios (`≤ n - 1`) y demostración de inestabilidad |
| **Insertion Sort** | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | **Sí** | **Inserción diaria** (catálogo casi ordenado) y **listas pequeñas de exhibición** (~20 libros) |
| **Merge Sort** | `O(n log n)` | `O(n log n)` | **`O(n log n)`** | `O(n)` | **Sí** | **Reordenamiento nocturno**, preparación de índices por ISBN/título y ranking Top-K general |
| **Quick Sort** (pivote aleatorio / mediana de 3) | `O(n log n)` | `O(n log n)` | `O(n²)`* | **`O(log n)`** | **No** | Alternativa en el lugar para **equipos antiguos de sedes con poca RAM** |

*\*En Quick Sort, el peor caso `O(n²)` ocurre con pivote fijo sobre datos ordenados o invertidos; elegir el pivote de forma aleatoria o por mediana de tres elimina ese riesgo en la práctica.*

---

## Decisiones técnicas (actualizadas para v1.0)

Con los datos del laboratorio (`node src/laboratorio.js`) que comparan los cinco algoritmos hasta 100.000 libros, las tres recomendaciones operativas de la red quedan definidas así:

1. **Reordenamiento nocturno del catálogo completo (10.000 → 100.000+ libros):**  
   - **Recomendación principal: Merge Sort (`O(n log n)` garantizado y estable).** En el laboratorio ordena 100.000 libros en una fracción de segundo con menos de `n · log₂(n)` comparaciones, sin degradarse ante datos previamente ordenados y conservando el orden secundario en inventarios multi-criterio (como autor y título).  
   - **Alternativa para sedes con computadores antiguos de poca memoria: Quick Sort con pivote aleatorio o mediana de tres.** Ordena en el lugar con `O(log n)` espacio en pila (evitando las copias temporales `O(n)` de Merge Sort) y previene el bloqueo cuadrático de la versión con pivote fijo.
2. **Inserción diaria de los libros que llegan a las sedes (catálogo casi ordenado):**  
   - **Recomendación: Insertion Sort (`O(n)` en datos casi ordenados, estable).** Aunque en datos aleatorios es `O(n²)`, cuando llegan decenas de libros nuevos al final de un catálogo ya ordenado, Insertion Sort supera incluso a algoritmos `O(n log n)` en comparaciones y memoria, y respeta la estabilidad.
3. **Listas pequeñas de exhibición (~20 libros, como "Un siglo de literatura colombiana"):**  
   - **Recomendación: Insertion Sort.** Para `n ≤ 30`, su constante multiplicativa es mínima, no crea subarreglos recursivos en memoria y es estable.

### Decisiones adicionales de v1.0
- **Ranking "Lo que más lee el Valle" (Top-K):** para `k` pequeño (`k = 10` sobre `10.000` libros, donde `k < log₂(n)`), la selección parcial `topPrestadosSeleccion` en `O(k · n)` realiza menos comparaciones y cero memoria extra; si la campaña requiere rankings grandes (`k = 5.000`), `topPrestados` con Merge Sort en `O(n log n)` es órdenes de magnitud más rápido.
- **Autocompletar en `O(log n + k)`:** se prepara una copia ordenada por título con `mergeSort(..., porTitulo)` usando `localeCompare("es", { sensitivity: "base" })` y se consulta con búsqueda binaria de límite inferior (`primeraPosicionPrefijo`), encontrando hasta `max` sugerencias sin recorrer todo el catálogo y manejando prefijo frecuente, único, inexistente y cadena vacía.

---

## Guía rápida de sustentación técnica

- **¿Por qué el ISBN es texto y no número?** Porque es un identificador estructurado (no una cantidad), puede llevar ceros a la izquierda o guiones y evita riesgos de coerción/precisión.
- **¿Por qué Merge Sort y no Quick Sort como motor principal?** Porque Merge Sort garantiza `O(n log n)` en el peor caso y es **estable** (clave para inventarios por autor/título); Quick Sort con pivote aleatorio queda disponible cuando la restricción crítica es la RAM.
- **¿Por qué falló Quick Sort en el proyecto anterior del líder técnico?** Porque tomar el último elemento como pivote sobre datos ya ordenados produce particiones `(n - 1, 0)` y degrada el tiempo a `O(n²)` (`49.995.000` comparaciones para 10.000 libros). Se corrige con pivote aleatorio o mediana de tres y eliminación de recursión de cola.
- **¿Cómo se verifica que los algoritmos realmente ordenan bien?** El laboratorio ejecuta `estaOrdenado(resultado, comparador)` tras cada corrida e imprime `"OK"` o `"FALLA"`, además de comprobar la estabilidad en dos pasos sobre `muestraEstabilidad`.
