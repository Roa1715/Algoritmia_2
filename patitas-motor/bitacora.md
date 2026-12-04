# Bitácora Técnica — Motor Patitas v1.0

Proyecto: **patitas-motor** (Clínica Veterinaria Patitas · Envigado / Nodo Digital)  
Autor: **Robert**  
Tecnología: Node.js (CommonJS, clases ES6, cero dependencias externas)

---

## MiniReto 1 — La consulta cero: el repositorio y el nodo

### 1.1 Diagrama de nodos y flechas (historial inicial de Lola)

Cada atención es un objeto `{ fecha, motivo, veterinario, costo }` envuelto en un `Nodo(dato)` con una referencia `siguiente`:

```text
cabeza
  │
  ▼
┌──────────────────────────────┐     ┌──────────────────────────────┐     ┌──────────────────────────────┐
│ dato:                        │     │ dato:                        │     │ dato:                        │
│  02/02 · Vacunación anual    │     │  15/03 · Control de peso     │     │  20/05 · Limpieza dental     │
│  Dra. Ríos · $85.000         │     │  Dr. Gómez · $40.000         │     │  Dra. Ríos · $150.000        │
├──────────────────────────────┤     ├──────────────────────────────┤     ├──────────────────────────────┤
│ siguiente ───────────────────┼────▶│ siguiente ───────────────────┼────▶│ siguiente: null              │
└──────────────────────────────┘     └──────────────────────────────┘     └──────────────────────────────┘
```

- Recorrido con `while (actual !== null)` (sin índices ni arreglos): visita los 3 nodos en orden cronológico.
- Costo total acumulado: `$85.000 + $40.000 + $150.000 = $275.000`.

### 1.2 Experimento del enlace roto (`cabeza.siguiente = null`)

```text
cabeza
  │
  ▼
┌──────────────────────────────┐     ┌──────────────────────────────┐     ┌──────────────────────────────┐
│ 02/02 · Vacunación anual     │  X  │ 15/03 · Control de peso      │     │ 20/05 · Limpieza dental      │
│ siguiente: null              │ ✕✕✕ │ siguiente ───────────────────┼────▶│ siguiente: null              │
└──────────────────────────────┘     └──────────────────────────────┘     └──────────────────────────────┘
                                       ▲ Nodos huérfanos e inalcanzables desde cabeza
```

**¿Qué ocurre y por qué?**  
En una lista enlazada no existen posiciones contiguas en memoria como en un arreglo; el único camino para llegar al nodo 2 y al nodo 3 es seguir la referencia `siguiente` del nodo 1. Al asignar `cabeza.siguiente = null`, el ciclo `while (actual !== null)` termina tras visitar el primer nodo: solo se reporta 1 atención y un total de `$85.000`. Los nodos 2 y 3 quedan sin referencias entrantes alcanzables y, si no existen otras variables apuntándoles, el recolector de basura (*garbage collector*) los libera de memoria.

---

## MiniReto 2 — El historial clínico como lista enlazada

### 2.1 Diagramas de los 6 casos de inserción en O(1)

#### A) `agregarAlFinal(dato)`

1. **Lista vacía (`cabeza = null`, `cola = null`, `tamanio = 0`)**:
```text
Antes:  cabeza = null, cola = null
Paso:   cabeza = nuevo; cola = nuevo; tamanio = 1
Después:
  cabeza ──▶ [ A | null ] ◀── cola
```

2. **Lista con 1 nodo (`cabeza === cola === A`)**:
```text
Antes:  cabeza ──▶ [ A | null ] ◀── cola
Paso:   cola.siguiente = B; cola = B; tamanio = 2
Después:
  cabeza ──▶ [ A | • ] ──▶ [ B | null ] ◀── cola
```

3. **Lista con varios nodos (`A -> B`)**:
```text
Antes:  cabeza ──▶ [ A | • ] ──▶ [ B | null ] ◀── cola
Paso:   cola.siguiente = C; cola = C; tamanio = 3
Después:
  cabeza ──▶ [ A | • ] ──▶ [ B | • ] ──▶ [ C | null ] ◀── cola
```

#### B) `agregarAlInicio(dato)`

4. **Lista vacía (`cabeza = null`, `cola = null`, `tamanio = 0`)**:
```text
Antes:  cabeza = null, cola = null
Paso:   cabeza = nuevo; cola = nuevo; tamanio = 1
Después:
  cabeza ──▶ [ C | null ] ◀── cola
```

5. **Lista con 1 nodo (`cabeza === cola === C`)**:
```text
Antes:  cabeza ──▶ [ C | null ] ◀── cola
Paso:   nuevo.siguiente = cabeza; cabeza = nuevo; tamanio = 2
Después:
  cabeza ──▶ [ B | • ] ──▶ [ C | null ] ◀── cola
```

6. **Lista con varios nodos (`B -> C`)**:
```text
Antes:  cabeza ──▶ [ B | • ] ──▶ [ C | null ] ◀── cola
Paso:   nuevo.siguiente = cabeza; cabeza = nuevo; tamanio = 3
Después:
  cabeza ──▶ [ A | • ] ──▶ [ B | • ] ──▶ [ C | null ] ◀── cola
```

### 2.2 Complejidad de los métodos base

| Operación | Tiempo | Espacio | Justificación |
| :--- | :---: | :---: | :--- |
| `agregarAlFinal(dato)` | **O(1)** | O(1) | Enlaza directo a `this.cola` sin ciclos. |
| `agregarAlInicio(dato)` | **O(1)** | O(1) | Reasigna `this.cabeza` sin desplazar elementos. |
| `estaVacia()` | **O(1)** | O(1) | Verifica `this.tamanio === 0`. |
| `obtenerTamanio()` | **O(1)** | O(1) | Devuelve el contador mantenido `this.tamanio`. |
| `recorrer(callback)` | **O(n)** | O(1) | Visita cada nodo una sola vez con `while`. |
| `aArreglo()` | **O(n)** | O(n) | Recorre todos los nodos y crea un arreglo de tamaño `n`. |

---

## MiniReto 3 — Corregir el historial sin romper la cadena

### 3.1 Diagramas de los 3 casos de eliminación (`eliminar(condicion)`)

1. **Eliminar la cabeza (`A`)**:
```text
Antes:   cabeza ──▶ [ A | • ] ──▶ [ B | • ] ──▶ [ C | null ] ◀── cola
Paso:    cabeza = actual.siguiente; (si cabeza === null => cola = null)
Después:            cabeza ──▶ [ B | • ] ──▶ [ C | null ] ◀── cola
```

2. **Eliminar un nodo intermedio (`B`)**:
```text
Antes:   cabeza ──▶ [ A | • ] ──▶ [ B | • ] ──▶ [ C | null ] ◀── cola
                    anterior      actual
Paso:    anterior.siguiente = actual.siguiente
Después: cabeza ──▶ [ A | • ] ─────────────────▶ [ C | null ] ◀── cola
```

3. **Eliminar la cola (`C`)**:
```text
Antes:   cabeza ──▶ [ A | • ] ──▶ [ B | • ] ──▶ [ C | null ] ◀── cola
                                  anterior      actual
Paso:    anterior.siguiente = null; cola = anterior
Después: cabeza ──▶ [ A | • ] ──▶ [ B | null ] ◀── cola
```

### 3.2 ¿Por qué eliminar la cola en una lista simplemente enlazada es O(n)?

Aunque la clase guarda la referencia directa `this.cola`, cada `Nodo` solo conoce a su `siguiente` (no existe puntero `anterior`). Para desconectar la cola y dejar la cadena válida, necesitamos actualizar `penultimo.siguiente = null` y mover `this.cola = penultimo`. La única forma de encontrar el penúltimo nodo es recorrer desde `this.cabeza` avanzando con el par `(anterior, actual)` hasta llegar al final: **O(n)** en tiempo y **O(1)** en espacio.

### 3.3 Complejidades de búsqueda, inserción intermedia y eliminación

| Operación | Mejor caso | Peor caso | Espacio |
| :--- | :---: | :---: | :---: |
| `buscar(condicion)` | O(1) (cabeza) | **O(n)** | O(1) |
| `insertarDespuesDe(condicion, dato)` | O(1) (tras cabeza) | **O(n)** | O(1) |
| `eliminar(condicion)` | O(1) (cabeza) | **O(n)** (cola o inexistente) | O(1) |

---

## MiniReto 4 — Patitas v0.1: historiales completos

### 4.1 Resumen de historiales digitalizados

| Mascota | Atenciones | Costo total | Última vacunación (vía `buscar`) |
| :--- | :---: | :---: | :--- |
| **Lola** (gata) | 3 | **$275.000** | 02/02 — Vacunación anual (Dra. Ríos) |
| **Toby** (perro) | 3 | **$265.000** | 05/04 — Vacunación anual (Dra. Ríos) |
| **Mía** (gata) | 2 | **$280.000** | sin registro (`null`) |

### 4.2 Tabla comparativa: `ListaEnlazada` vs. `Array` (5 operaciones)

| Operación | `ListaEnlazada` (con cabeza y cola) | `Array` (JavaScript) | Análisis |
| :--- | :---: | :---: | :--- |
| **Agregar al final** | **O(1)** | O(1) amortizado | Ambos son instantáneos; el arreglo puede redimensionar memoria ocasionalmente. |
| **Agregar al inicio** | **O(1)** | **O(n)** | El arreglo (`unshift`) debe desplazar todos los `n` elementos una posición a la derecha. |
| **Acceder a la atención número `k`** | **O(n)** | **O(1)** | El arreglo calcula la dirección por índice; la lista debe caminar `k` enlaces. |
| **Buscar por condición** | **O(n)** | **O(n)** | Sin ordenamiento ni índice hash, ambas recorren secuencialmente. |
| **Eliminar la primera** | **O(1)** | **O(n)** | En lista basta mover `cabeza = cabeza.siguiente`; en arreglo (`shift`) se desplazan `n - 1` elementos. |

---

## MiniReto 5 — La sala de espera: una cola de turnos (FIFO)

### 5.1 Estados de la cola (`frente` y `final`)

1. **Después de encolar a Lola, Toby y Mía**:
```text
frente                                               final
  │                                                    │
  ▼                                                    ▼
[ Lola | • ] ──▶ [ Toby | • ] ──▶ [ Mía | null ]
tamanio = 3
```

2. **Después de desencolar una vez (sale Lola)**:
```text
frente                           final
  │                                │
  ▼                                ▼
[ Toby | • ] ──▶ [ Mía | null ]
tamanio = 2
```

3. **Al desencolar hasta vaciar la cola**:
```text
frente = null, final = null, tamanio = 0
desencolar() -> null (sin errores)
```

### 5.2 Comparación con arreglo (`push` + `shift`) para 100.000 turnos

| Operación | `Cola` con `Nodo` | `Array` (`push`/`shift`) | 100.000 operaciones combinadas |
| :--- | :---: | :---: | :--- |
| `encolar` / `push` | **O(1)** | O(1) amortizado | 100.000 pasos |
| `desencolar` / `shift` | **O(1)** | **O(n)** | `Cola`: 100.000 pasos (**O(n)** total) vs. `Array`: ~5.000 millones de desplazamientos (**O(n²)** total) |
| `verFrente` / `arr[0]` | **O(1)** | **O(1)** | Igual en ambos |

**Explicación matemática del benchmark (`pruebas/cola.js`):**  
Al ejecutar `shift()` 100.000 veces sobre un arreglo de tamaño `N = 100.000`, cada extracción desplaza los elementos restantes hacia el índice 0:
$$\sum_{i=1}^{N-1} i = \frac{N(N-1)}{2} \approx 4{,}999{,}950{,}000 \text{ desplazamientos}$$
Por ello, mientras `Cola` procesa 100.000 encolados y desencolados en pocos milisegundos (~5–25 ms en Node.js), `Array.shift()` toma varios segundos (~1.000–3.000 ms, decenas o cientos de veces más lento).

---

## MiniReto 6 — Urgencias primero (simulación de la mañana del sábado)

### 6.1 Cálculo manual previo a la programación

Reglas: 1 consultorio, **20 minutos** por atención, urgencias primero (FIFO dentro de urgencias y FIFO dentro de generales), solo se atiende a quien ya llegó (`horaLlegada <= reloj`).

- **8:00** — Llega Toby (G). Consultorio libre → entra **Toby** (8:00–8:20, espera `0 min`).
- **8:05** — Llega Max (G) → cola Generales: `[Max]`.
- **8:10** — Llega Luna (U) → cola Urgencias: `[Luna]`.
- **8:20** — Llega Simón (G) → Generales: `[Max, Simón]`. Consultorio libre; hay urgencia → entra **Luna** (8:20–8:40, espera `10 min`).
- **8:25** — Llega Kira (U) → Urgencias: `[Kira]`.
- **8:40** — Llega Nala (G) → Generales: `[Max, Simón, Nala]`. Consultorio libre; hay urgencia → entra **Kira** (8:40–9:00, espera `15 min`).
- **9:00** — Llega Rocky (U) → Urgencias: `[Rocky]`. Consultorio libre; hay urgencia → entra **Rocky** (9:00–9:20, espera `0 min`).
- **9:20** — Sin urgencias en espera. Entra el primero de Generales → **Max** (9:20–9:40, espera `9:20 - 8:05 = 75 min`).
- **9:40** — Entra **Simón** (9:40–10:00, espera `9:40 - 8:20 = 80 min`).
- **10:00** — Entra **Nala** (10:00–10:20, espera `10:00 - 8:40 = 80 min`).

### 6.2 Tabla verificada (cálculo manual = salida de `node src/simulacion.js`)

| Orden | Mascota | Tipo | Llegada | Inicio | Fin | Espera |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | Toby | General | 8:00 | 8:00 | 8:20 | 0 min |
| 2 | Luna | Urgencia | 8:10 | 8:20 | 8:40 | 10 min |
| 3 | Kira | Urgencia | 8:25 | 8:40 | 9:00 | 15 min |
| 4 | Rocky | Urgencia | 9:00 | 9:00 | 9:20 | 0 min |
| 5 | Max | General | 8:05 | 9:20 | 9:40 | **75 min** |
| 6 | Simón | General | 8:20 | 9:40 | 10:00 | 80 min |
| 7 | Nala | General | 8:40 | **10:00** | 10:20 | 80 min |

- **Promedio Urgencias:** `(10 + 15 + 0) / 3 = 25 / 3 = 8.33 min`
- **Promedio Generales:** `(0 + 75 + 80 + 80) / 4 = 235 / 4 = 58.75 min`
- **Promedio Global:** `260 / 7 = 37.14 min`

La ejecución de `src/simulacion.js` coincide exactamente con los siete turnos, las horas de inicio, las esperas y ambos promedios.

---

## MiniReto 7 — Deshacer y rehacer: la pila y el editor

### 7.1 Decisión de diseño para `Pila`

Se implementó `Pila` con `Nodo` (`this.tope` y `this._tamanio`) en lugar de un arreglo por tres razones:
1. Reutiliza la misma unidad básica (`Nodo`) que `ListaEnlazada` y `Cola`.
2. Garantiza **O(1) estricto** en el peor caso para `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio` y `vaciar` (sin copias internas por redimensionamiento).
3. Expone únicamente la semántica LIFO sin permitir accesos indebidos por índice.

### 7.2 Traza de los 8 pasos con dos pilas (`fondo -> tope`)

| Paso | Operación | Historial resultante | `pilaDeshacer` | `pilaRehacer` | Observación |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `agregar A` | `[A]` | `[+A]` | `[]` | Se apila `+A`. |
| 2 | `agregar B` | `[A, B]` | `[+A, +B]` | `[]` | Se apila `+B`. |
| 3 | `eliminar A` | `[B]` | `[+A, +B, -A(ant:null)]` | `[]` | Guarda predecesor `null` para restaurar en cabeza. |
| 4 | `deshacer()` | `[A, B]` | `[+A, +B]` | `[-A]` | Revierte `-A` insertando `A` al inicio. |
| 5 | `deshacer()` | `[A]` | `[+A]` | `[-A, +B]` | Revierte `+B` eliminando `B`. |
| 6 | `rehacer()` | `[A, B]` | `[+A, +B]` | `[-A]` | Reaplica `+B`. |
| 7 | `agregar C` | `[A, B, C]` | `[+A, +B, +C]` | `[]` | **Acción nueva vacía `pilaRehacer`**. |
| 8 | `rehacer()` | `[A, B, C]` | `[+A, +B, +C]` | `[]` | `pilaRehacer` vacía → devuelve `null`, sin cambios. |

---

## MiniReto 8 — Patitas v0.2: tabla consolidada de estructuras del motor

| Estructura | Principio | Uso en Patitas | Operaciones principales y Big O |
| :--- | :--- | :--- | :--- |
| `Nodo` | Enlace unitario | Eslabón reutilizado en lista, cola y pila | Creación: O(1) |
| `ListaEnlazada` | Secuencial enlazada | Historial clínico cronológico por mascota | `agregarAlFinal` O(1), `agregarAlInicio` O(1), `buscar` O(n), `insertarDespuesDe` O(n), `eliminar` O(n) |
| `Map` (nativo) | Tabla hash (clave-valor) | Índice de mascotas → `ListaEnlazada` en `RegistroClinico` | `get`/`set`/`has`: O(1) promedio |
| `Cola` | FIFO | Sala de espera (`urgencias` y `generales` en `Recepcion`) | `encolar` O(1), `desencolar` O(1), `verFrente` O(1) |
| `Pila` | LIFO | Historial de `pilaDeshacer` y `pilaRehacer` en `Editor` | `apilar` O(1), `desapilar` O(1), `verTope` O(1), `vaciar` O(1) |
| Árbol de categorías | Jerárquica recursiva | Catálogo de servicios y paquetes (`catalogo.js`) | Recorridos y búsquedas DFS: O(C + S) tiempo, O(h) espacio |

---

## MiniReto 9 — El catálogo de servicios anidado

### 9.1 Diseño recursivo (caso base, reducción, combinación)

| Función | Caso base | Reducción | Combinación |
| :--- | :--- | :--- | :--- |
| `contarServicios(cat)` | Implícito: `subcategorias.length === 0` (el `for...of` no itera y devuelve `cat.servicios.length`). | Llamar `contarServicios(sub)` por cada subcategoría. | Sumar `cat.servicios.length` + todos los conteos de subcategorías. |
| `listarCatalogo(cat, nivel)` | Implícito: `subcategorias.length === 0`. | Llamar `listarCatalogo(sub, nivel + 1)`. | Imprimir categoría con sangría `2 * nivel`, sus servicios con `2 * (nivel + 1)` y concatenar sublíneas. |
| `profundidad(cat)` | Explícito: `subcategorias.length === 0` → devuelve `1`. | Llamar `profundidad(sub)` por cada subcategoría. | `1 + max(profundidad(sub))`. |

### 9.2 Traza de la pila de llamadas: `contarServicios(Cirugías)`

```text
1. PUSH contarServicios("Cirugías")             [servicios propios = 0]
   2. PUSH contarServicios("Esterilización")    [servicios propios = 2, sin subcategorías -> caso base]
   2. POP  retorna 2  -> total en "Cirugías" = 0 + 2 = 2
   3. PUSH contarServicios("Limpieza dental")   [servicios propios = 1, sin subcategorías -> caso base]
   3. POP  retorna 1  -> total en "Cirugías" = 2 + 1 = 3
1. POP  contarServicios("Cirugías") retorna 3
```

### 9.3 Verificación de extensibilidad (`Oftalmología`)

Al agregar `{ nombre: "Oftalmología", servicios: [{ nombre: "Consulta oftalmológica", precio: 120000 }], subcategorias: [] }` dentro de `Consultas › Especializada` (sin cambiar una línea de código):
- `contarServicios`: pasa automáticamente de **9** a **10**.
- `profundidad`: pasa automáticamente de **3** a **4**.
- `listarCatalogo`: indenta automáticamente el nivel 4 correctamente.

---

## MiniReto 10 — Buscar en profundidad: rutas y paquetes

### 10.1 Diseño recursivo de búsquedas y cálculos

- **`buscarServicio(cat, nombre)`**: busca en `cat.servicios`; si coincide, **retorna inmediatamente** (retorno temprano). Si no, recorre `cat.subcategorias` y en cuanto una llamada recursiva devuelve distinto de `null`, detiene el ciclo y propaga el resultado. Si ninguna rama coincide, devuelve `null`.
- **`rutaDeServicio(cat, nombre)`**: si el servicio está en `cat.servicios`, devuelve `[cat.nombre, servicio.nombre]`. Si se halla en `sub`, antepone el nombre actual: `[cat.nombre, ...subRuta]`. Para `"Gata"` devuelve `["Patitas", "Cirugías", "Esterilización", "Gata"]`; para `"Peluquería"` devuelve `null`.
- **`precioPaquete(cat)`**: delega la suma bruta a `sumarPrecios(cat)` y aplica el 10 % de descuento **una sola vez al final**: `Math.round(sumarPrecios(cat) * 0.90)`.
- **`serviciosEnRango(cat, min, max)`**: filtra `cat.servicios` con `min <= precio <= max` y concatena los resultados recursivos de todas las subcategorías. Para `[80000, 150000]` devuelve los **5** servicios exactos (`Consulta a domicilio` $90.000, `Dermatología` $110.000, `Cardiología` $130.000, `Con anestesia` $150.000, `Triple felina` $85.000).

### 10.2 Demostración numérica del error del descuento aplicado en cada nivel recursivo

**Cálculo correcto sobre `"Cirugías"` (descuento aplicado UNA vez al final):**
- `sumarPrecios("Esterilización") = 280.000 + 350.000 = 630.000`
- `sumarPrecios("Limpieza dental") = 150.000`
- `sumarPrecios("Cirugías") = 630.000 + 150.000 = 780.000`
- `precioPaquete("Cirugías") = 780.000 × 0.90 = $702.000` (exactamente 10 % de descuento).

**Cálculo INCORRECTO (aplicando `× 0.90` dentro de cada llamada recursiva):**
- `precioMal("Esterilización") = (280.000 + 350.000) × 0.90 = $567.000`
- `precioMal("Limpieza dental") = 150.000 × 0.90 = $135.000`
- `precioMal("Cirugías") = (567.000 + 135.000) × 0.90 = 702.000 × 0.90 = $631.800`

**¿Por qué está mal?**  
Cada nivel de profundidad vuelve a multiplicar por `0.90` los valores ya descontados:
- A profundidad 2 (`Cirugías`), los servicios reciben `0.90² = 0.81` (**19 % de descuento** en lugar de 10 %), haciendo perder **$70.200** a la clínica en un solo paquete.
- En el catálogo completo `Patitas` (profundidad 3, bruto `$1.300.000`), el precio correcto es `$1.170.000`, pero la versión errónea cobra `$970.380` (una pérdida de **$199.620** porque los servicios de nivel 3 se descuentan tres veces: `0.90³ = 0.729`, ¡27.1 % de descuento!).

Por eso la solución correcta separa la recursión pura (`sumarPrecios`) del cálculo comercial final (`precioPaquete`).

---

## MiniReto 11 — El historial, de forma recursiva

### 11.1 Cómo `imprimirAlReves()` invierte el orden sin arreglos ni pilas explícitas

```js
_imprimirAlRevesDesde(nodo, impresora) {
  if (nodo === null) return;
  this._imprimirAlRevesDesde(nodo.siguiente, impresora); // 1. Primero baja hasta el final
  impresora(nodo.dato);                                  // 2. Imprime al desenrollar la pila
}
```

La pila de llamadas (*call stack*) de JavaScript es en sí misma una estructura **LIFO**:
1. Al descender, se apilan en memoria los marcos: `Lola(02/02)` → `Lola(15/03)` → `Lola(20/05)` → `null`.
2. Al alcanzar el caso base `null`, los marcos comienzan a desapilarse en orden inverso, ejecutando `impresora(nodo.dato)` primero para `20/05`, luego para `15/03` y por último para `02/02`.

### 11.2 Experimento con 100.000 nodos y desbordamiento de pila

Al crear una `ListaEnlazada` con `100.000` atenciones y llamar a `tamanioRecursivo()`:
- Node.js (motor V8) lanza **`RangeError: Maximum call stack size exceeded`**.
- **Causa:** cada invocación recursiva sin optimización de llamada de cola apila un marco de ejecución en el *call stack* (memoria **O(n)**). El límite por defecto de V8 ronda ~10.000–15.000 marcos simultáneos, muy por debajo de 100.000.
- En contraste, `obtenerTamanio()` responde `100000` en **O(1)** tiempo y **O(1)** espacio, y cualquier bucle `while` iterativo recorre los 100.000 nodos en milisegundos con **O(1)** espacio adicional.

### 11.3 Comparación iterativo vs. recursivo y decisión oficial en el motor

| Operación | Iterativa (Tiempo / Espacio) | Recursiva (Tiempo / Espacio) | Versión oficial en `patitas-motor` | Justificación |
| :--- | :---: | :---: | :---: | :--- |
| Tamaño | **O(1)** / **O(1)** (contador) o O(n) / O(1) | O(n) / O(n) | **Iterativa (`obtenerTamanio()`)** | O(1) inmediato y nunca desborda la pila. |
| Costo total | **O(n)** / **O(1)** | O(n) / O(n) | **Iterativa (`costoTotal()` vía `recorrer`)** | Mismo tiempo O(n) con memoria constante O(1), segura para historiales largos. |
| Buscar | **O(n)** / **O(1)** | O(n) / O(n) | **Iterativa (`buscar()`)** | Evita desbordamiento de pila y mantiene complejidad espacial O(1). |
| Imprimir al revés | O(n) / O(n) (requiere pila/arreglo auxiliar) | O(n) / O(n) (pila de llamadas) | **Recursiva para historiales cortos** (iterativa con `Pila` si superan miles de nodos) | En historiales clínicos reales (decenas de consultas por mascota), la versión recursiva es más simple y legible sin estructuras auxiliares; para cargas masivas se optaría por `Pila` explícita. |

---

## MiniReto 12 — Cierre de la semana: Patitas v1.0

| MiniReto | Qué se construyó | Estructura / Técnica elegida | Por qué se eligió |
| :---: | :--- | :--- | :--- |
| 1 | `Nodo` y recorrido manual (`pruebas/nodos.js`) | `Nodo(dato, siguiente)` | Unidad mínima para cadenas dinámicas sin arreglos contiguos. |
| 2 | `ListaEnlazada` con inserción al inicio y al final | Lista enlazada con `cabeza`, `cola` y `tamanio` | Inserción O(1) en ambos extremos (nuevas citas al final y papel antiguo al inicio). |
| 3 | `buscar`, `insertarDespuesDe`, `eliminar` con 6 casos borde | Recorrido con punteros `(anterior, actual)` | Correcciones del historial sin romper referencias ni dejar nodos huérfanos. |
| 4 | `RegistroClinico` y `src/reporte.js` (v0.1) | `Map<string, ListaEnlazada>` | Acceso O(1) promedio por nombre de mascota + historial dinámico por paciente. |
| 5 | `Cola` FIFO y benchmark 100.000 turnos | `Cola` basada en `Nodo` (`frente`, `final`) | Evita el costo O(n) de `Array.shift()`, logrando O(1) encolar y desencolar. |
| 6 | `Recepcion` y simulación del sábado (`src/simulacion.js`) | Dos `Cola`s FIFO (`urgencias`, `generales`) | Garantiza prioridad absoluta de urgencias respetando FIFO dentro de cada nivel. |
| 7 | `Pila` y `Editor` con 8 pasos verificados | Dos `Pila`s LIFO sobre `Nodo` | Deshacer/rehacer en O(1) y limpieza inmediata de `pilaRehacer` tras acción nueva. |
| 8 | Integración completa v0.2 con corrección de error y sala vacía | Composición `Recepcion` + `Editor` + `RegistroClinico` | Valida el flujo completo de una jornada real con casos borde controlados. |
| 9 | Catálogo anidado (`contarServicios`, `listarCatalogo`, `profundidad`) | Árbol de categorías + recursión DFS | Profundidad arbitraria sin ciclos anidados fijos; extensible sin tocar código. |
| 10 | `buscarServicio`, `rutaDeServicio`, `precioPaquete`, `serviciosEnRango` | Recursión con retorno temprano y auxiliar `sumarPrecios` | Evita recorridos innecesarios y previene el descuento compuesto erróneo por nivel. |
| 11 | Métodos recursivos en `ListaEnlazada` y prueba de 100.000 nodos | Recursión sobre nodos + análisis de *call stack* | Demuestra el límite práctico O(n) de la pila de llamadas frente a la iteración O(1). |
| 12 | Reorganización modular (`estructuras/`, `dominio/`), `demo.js`, `pruebas/todo.js` | Arquitectura limpia CommonJS sin dependencias | Producto v1.0 demostrable con un solo comando, probado y documentado. |
