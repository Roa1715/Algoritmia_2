# Algoritmia 2 — Trayecto 2 (Riwi)

Esta carpeta agrupa los **4 productos completos (v1.0)** construidos a lo largo de los **48 MiniRetos** de las 3 semanas del módulo **Algoritmia 2** en **JavaScript (Node.js LTS, CommonJS, cero dependencias externas)**. Cada subcarpeta es un repositorio Git independiente con historial de commits, `README.md` explicativo, `bitacora.md` completa y scripts de prueba/demostración.

---

## Mapa de proyectos

| # | Carpeta / Repositorio | Semanas | Temas y estructuras principales | Comando principal |
|---|---|---|---|---|
| 1 | [`cafe-origen-analitica`](./cafe-origen-analitica/) | Semana 01 (Días 1–2) | Arreglos, complejidad Big O, `Set`, `Map`, ventana deslizante, dos punteros | `node src/reporte.js` y `node src/reporte.js 100000` |
| 2 | [`libro-abierto-catalogo`](./libro-abierto-catalogo/) | Semana 01 (Días 2–3) y Semana 02 (Día 3) | Búsqueda lineal y binaria, Bubble, Selection, Insertion, Merge Sort, Quick Sort, estabilidad, autocompletar `O(log n + k)` | `node src/catalogo.js` y `node src/laboratorio.js` |
| 3 | [`patitas-motor`](./patitas-motor/) | Semana 02 (Días 1–2) | Listas enlazadas (`O(1)` en extremos), Colas FIFO, Pilas LIFO (`deshacer`/`rehacer`), recursión en árboles y listas | `node demo.js` y `node pruebas/todo.js` |
| 4 | [`ruta-paisa-planificador`](./ruta-paisa-planificador/) | Semana 03 (Días 1–3) | Árbol general, Árbol Binario de Búsqueda (BST), Grafo no dirigido (DFS/BFS/estaciones críticas), Grafo dirigido (ciclos y orden topológico), simulacros de entrevista | `node src/planificador.js 10 59` y `node pruebas/todo.js` |

---

## Requisitos de ejecución

- **Node.js LTS** (v18+ recomendada). No requiere `npm install` (cero dependencias externas).
- Para ejecutar cualquier proyecto, entra a su carpeta y corre el comando indicado en su propio `README.md`.

Ejemplo rápido:

```bash
# 1. Café Origen
cd cafe-origen-analitica
node src/verificar.js
node src/reporte.js 100000

# 2. Libro Abierto
cd ../libro-abierto-catalogo
node src/explorar.js
node src/catalogo.js
node src/laboratorio.js

# 3. Patitas
cd ../patitas-motor
node pruebas/todo.js
node demo.js

# 4. Ruta Paisa
cd ../ruta-paisa-planificador
node pruebas/todo.js
node src/planificador.js 10 59
node src/planificador.js 10 59 --cerradas 56
node src/planificador.js --mantenimiento
```

---

## Qué incluye cada repositorio

1. **Código fuente modular (`src/`)** implementado desde cero sin atajos prohibidos (sin `sort` nativo en el catálogo final de Libro Abierto, sin métodos de arreglo prohibidos en los ciclos básicos de Café Origen, estructuras propias `Nodo`, `ListaEnlazada`, `Cola`, `Pila`, `ArbolBusqueda`, `Grafo` y `GrafoDirigido`).
2. **Pruebas y verificadores (`pruebas/` o `src/verificar.js` / `src/laboratorio.js`)** con casos normales y casos borde.
3. **`bitacora.md`** en español con trazas manuales paso a paso, diagramas ASCII, análisis de complejidad Big O, depuración de bugs y cierre de los 12 MiniRetos.
4. **`README.md`** explicativo con guía de uso, tabla de decisiones técnicas y puntos clave para la sustentación.
5. **Repositorio Git inicializado** con commits descriptivos por etapa hasta el lanzamiento `v1.0`.
