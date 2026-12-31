# Guía para Docentes 🐾

[← Volver al inicio](../README.md)

## Propuesta pedagógica
Cuando los estudiantes pasan directamente de Scratch a Python, JavaScript o C suelen enfrentarse a tres barreras simultáneas:
1. **Idioma** (`while`, `return`, `function`, mensajes de error en inglés como `SyntaxError: invalid syntax`).
2. **Puntuación estricta o invisible** (llaves `{}` y `;` en C/JS/PHP, o errores de `IndentationError` y `:` en Python).
3. **Conceptos abstractos ocultos** (tipado estático vs dinámico, alcance de memoria, funciones `void` vs retorno, persistencia en bases de datos).

**Lili Code separa la dificultad conceptual de la dificultad sintáctica:** el estudiante construye primero el modelo mental en español y luego utiliza el **panel de correspondencia línea a línea** para descubrir cómo esa misma idea se escribe en 4 lenguajes reales de la industria.

## Secuencia didáctica sugerida para el aula (7 sesiones)

| Sesión | Objetivo de aprendizaje | Recurso dentro de Lili Code | Lenguaje puente sugerido a observar |
| :--- | :--- | :--- | :--- |
| **1. Entrada, variables y salida** | Comprender variables, tipos básicos y concatenación. | Ejemplos 1 y 2 (*Hola Mundo*, *Preguntar y Decisiones*). | **Python** (`print`, `input`, sin declaración previa). |
| **2. Ciclos y geometría** | Diferenciar repetición contada (`repetir`) de condicional (`mientras`). | Ejemplos 3 y 4 (*Bucles*, *Dibujo con la Tortuga*). | **JavaScript** (`for (let i = 0; ...)` vs `while`). |
| **3. Abstracción modular** | Distinguir **procedimiento** (acción) de **función** (cálculo con `devolver`). | Ejemplo 5 y *Proyecto 1: Estudio de Arte Geométrico*. | **C** (`void poligono(...)` vs `double promedio(...)`). |
| **4. Persistencia de datos** | Entender tablas, claves, valores y operaciones CRUD. | Ejemplo 6 y *Proyecto 2: Registro Veterinario*. | **Python / PHP** (observar las consultas SQL `SELECT` e `INSERT` reales generadas). |
| **5. Tipado dinámico vs estático** | Comprender por qué C exige tipos fijos y reserva memoria. | Actividad guiada de cambio de tipo (ver abajo). | Comparar pestañas **JavaScript/Python** vs **C**. |
| **6. Proyecto integrador** | Diseñar un juego o trivia propia con récords en BD y medalla gráfica. | *Proyecto 3 (Adivina el Número)* y *Proyecto 4 (Trivia)*. | Exportar y ejecutar el archivo `.py` o `.js` fuera del navegador. |
| **7. Computación histórica y espacial** | Comprobar que los mismos ciclos, funciones y ecuaciones sirven para recrear misiones de la NASA y videojuegos pioneros. | Sección **Juegos Clásicos y Recreaciones Históricas** (*Nimatron 1940*, *OXO/EDSAC 1952*, *NASA Mercury 1962*, *Apolo 11 AGC 1969*). | **C y Python** (comparar ecuaciones físicas de gravedad, módulo 4 y manejo de prioridades ejecutivas). |

## Curso Completo de Programación en Lenguaje Lili (`curso/` — 10 Módulos + Academia)
Accesible desde **`Más ▾ → 🎓 Curso de Lili Code`** en el IDE principal (`index.html`) o abriendo [`curso/index.html`](../curso/index.html) en modo reproductor limpio:
- **`curso/academia_lili.lili` — Academia Interactiva 100 % en Lili:** Aplicación tutora guiada por Lili con menú de 10 módulos progresivos, animaciones didácticas en el Lienzo, retos evaluados con pistas, Sala de Trofeos, progreso persistente en `LiliDB` y Examen Final con Diploma Dorado.
- **10 Cuadernos Prácticos Editables (`curso/modulo_01_*.lili` a `modulo_10_*.lili`) + `proyecto_final_graduacion.lili`:** Archivos `.lili` individuales con teoría comentada, laboratorios guiados para editar, autoevaluación conectada a `LiliDB` y compilación limpia en **JavaScript, Python, PHP y C**.
- **Librería pedagógica estándar `academia` (`libs/academia.lili`):** Reutilizable con `importar "academia"` para crear cursos, visualizaciones didácticas y evaluaciones en `.lili`.

## Colección de Recreaciones Históricas (`ejemplos-historicos/`)
Son versiones didácticas inspiradas en hechos reales, no el código original. En el programa aparecen en la sección *Juegos Clásicos y Recreaciones Históricas*.

Incluidos tanto en el botón **★ Ejemplos y Proyectos** como en archivos `.lili` independientes listos para abrir o arrastrar al navegador:

1. **`juego_nim_nimatron_1940.lili` — Nim de los 21 cerillos (inspirado en Nimatron, Edward Condon, 1940):** Retira 1, 2 o 3 cerillos por turno contra una estrategia de aritmética modular (`% 4`). Es una variante simplificada: el Nimatron original se jugaba con cuatro columnas de siete luces. Al mirar la traducción a Python o C, los estudiantes pueden descubrir la regla y vencer a la máquina.
2. **`juego_oxo_edsac_1952.lili` — Tres en Raya (inspirado en OXO, A. S. Douglas, EDSAC, Cambridge, 1952):** Recreación de uno de los primeros videojuegos con gráficos. Usa `LiliDB` para representar las 9 casillas, dibuja el tablero en el Lienzo de Lili y juega buscando ganar, bloquear y controlar el centro.
3. **`nasa_orbita_mercury_1962.lili` — Órbita con el método de Euler (inspirado en Katherine Johnson y el Proyecto Mercury, 1962):** Calcula paso a paso la Ley de Gravitación Universal de Newton ($a = -\mu \cdot \vec{r} / r^3$) para trazar una órbita elíptica y simular el reingreso de la cápsula *Friendship 7*. Es un modelo simplificado para el aula.
4. **`nasa_apolo11_agc_1969.lili` — Alunizaje del Apolo 11 (inspirado en la computadora de a bordo y la alarma 1202, 1969):** Simulador interactivo de los últimos 240 metros con gravedad lunar ($1.62\text{ m/s}^2$) y telemetría en vivo. Muestra cómo la computadora priorizó las tareas esenciales ante la **alarma 1202**. Por razones didácticas, aquí suena cerca de la superficie; en la misión real la primera ocurrió a unos 10 000 metros de altura.

## Actividad destacada en clase: ¿Por qué C rechaza cambiar el tipo de una variable?
Pida a sus estudiantes escribir estas 3 líneas, abrir **`Más ▾ → 🔄 Ver traducciones`** y cambiar entre la pestaña **Python** y la pestaña **C**:
```text
dato = 100
dato = "cien"
mostrar dato
```
- Al presionar **Ejecutar** (JavaScript) y al mirar **Python** o **PHP**, el programa es válido (*tipado dinámico*).
- Al abrir la pestaña **C**, Lili Code muestra una explicación educativa indicando que en la línea 1 `dato` reservó memoria para un **número** (`double`) y en la línea 2 se intentó guardar un **texto** (`const char*`), sugiriendo crear otra variable o usar `a_texto(100)`. Es una forma visual e inmediata de introducir tipos estáticos sin frustración.

## Equivalencia de Gráficos y Base de Datos en los 4 destinos

| Capacidad | En Lili Code (Navegador) | Python exportado (`.py`) | PHP exportado (`.php`) | C exportado (`.c`) |
| :--- | :--- | :--- | :--- | :--- |
| **Ejecución** | En vivo, aislada en **Web Worker** con freno automático ante bucles infinitos. | `python programa.py` | `php programa.php` | `gcc programa.c -o programa -lm` (o `cl /utf-8 programa.c`) |
| **Tortuga gráfica** | Dibujo animado en `<canvas>` cartesiano. | Ventana gráfica real con biblioteca estándar `turtle`. | Genera archivo vectorial **`dibujo.svg`** + nota explicativa en el código. | Genera archivo vectorial **`dibujo.svg`** con `<math.h>` + nota explicativa. |
| **Base de datos (`LiliDB`)** | Inspector visual en vivo + persistencia en `localStorage` + importar/exportar JSON. | Base de datos real **`sqlite3`** (`lilidb.sqlite`) con SQL visible. | **`PDO SQLite`** (`lilidb.sqlite`, con respaldo en memoria). | Motor tabular en C estándar persistido en **`lilidb.tsv`** con liberación total de memoria (`free`). |
