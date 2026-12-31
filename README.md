# Lili Code 🐾
> **L.I.L.I.** — *Lenguaje Instructivo de Lógica Interactiva*

**Lili Code** es un lenguaje de programación educativo en español diseñado para estudiantes **desde los 11 años**, pensado como puente real entre la programación por bloques (como Scratch) y los lenguajes profesionales: **JavaScript, Python, PHP y C**.

Funciona **100 % local y sin internet**: basta con abrir el archivo `index.html` con doble clic en cualquier navegador moderno (PC, tablet o celular), sin instalar servidores ni dependencias.

### 🐾 ¿Por qué se llama Lili?
El proyecto debe su nombre e identidad a **Lili**, la perra de su creador, **Rodrigo Corvalán** (`rcorvalan@adecua.cl`). Además de formar el acrónimo **LILI** (*Lenguaje Instructivo de Lógica Interactiva*), Lili es la compañera protagonista dentro del entorno: es quien recorre, salta, dibuja y ladra en el lienzo interactivo cuando ejecutas tus instrucciones, y quien te orienta con pistas cercanas en español cada vez que hay algo por corregir en el código.

---

## Tabla de Contenidos

1. [Inicio Rápido](#1-inicio-rápido)
2. [Guía para Estudiantes](#2-guía-para-estudiantes)
3. [Guía para Docentes](#3-guía-para-docentes)
4. [Referencia Completa del Lenguaje](#4-referencia-completa-del-lenguaje)
5. [Arquitectura del Compilador y Pruebas Automáticas](#5-arquitectura-del-compilador-y-pruebas-automáticas)
6. [Despliegue en Hosting, Librerías `.lili` y Ejecución Directa desde HTML (`lili.js`)](#6-despliegue-en-hosting-librerías-lili-y-ejecución-directa-desde-html-lilijs)
7. [Control de Cambios y Versiones (Editor y Proyecto)](#7-control-de-cambios-y-versiones-editor-y-proyecto)
8. [Autor, Contacto y Licencia](#8-autor-contacto-y-licencia)

---

## 1. Inicio Rápido

1. Haz doble clic sobre **`index.html`** para abrir Lili Code en tu navegador (Chrome, Edge, Firefox o Safari).
2. Escribe tu programa en español en el panel izquierdo o elige uno desde el botón **★ Ejemplos y Proyectos**.
3. Presiona **▶ Ejecutar** (o `Ctrl + Enter`) para ver el resultado en el **Lienzo de Lili**, la **Consola** y el inspector de **Base de Datos**.
4. Haz clic sobre cualquier línea de tu código en español para ver **resaltada en color amarillo** su traducción exacta en las pestañas **JavaScript**, **Python**, **PHP** y **C** (¡y también al revés!).

---

## 2. Guía para Estudiantes

### De los bloques al texto, sin miedo a equivocarse
Si alguna vez usaste bloques de colores para programar, ¡ya sabes pensar como programador/a! En Lili Code escribimos esas mismas ideas con palabras en español:

| En bloques | En Lili Code |
| :--- | :--- |
| Decir `"Hola"` | `mostrar "Hola"` |
| Preguntar `"¿Tu nombre?"` y esperar | `nombre = preguntar "¿Tu nombre?"` |
| Repetir `4` veces | `repetir 4 veces` ... `fin` |
| Si `puntos > 10` entonces | `si puntos > 10` ... `fin` |
| Mis Bloques (acción) | `procedimiento dibujar()` ... `fin` |

> **Regla de oro de los bloques en Lili Code:**
> Cada bloque que abres (`si`, `repetir`, `mientras`, `procedimiento` o `función`) es como una caja que siempre se cierra con la palabra **`fin`**.
> Los espacios al inicio de cada línea (sangría) son opcionales, aunque dejar 2 espacios ayuda a leer mejor tu código.

### Variables (¡aceptan `ñ` y tildes!)
Una variable es una cajita con nombre donde guardas un dato:
```text
nombre = "Valentina"
año = 2026
edad = 12
mostrar "Hola " + nombre + ", tienes " + edad + " años."
```

### Guardar (`=`) vs Comparar (`==`)
- Un solo igual **`=`** sirve para **guardar** un dato: `vidas = 3`
- Dos iguales **`==`** sirven para **preguntar si son iguales**: `si vidas == 0`

```text
edad = a_numero(preguntar "¿Cuántos años tienes?")

si edad >= 12 y edad <= 17
  mostrar "¡Puedes participar en el torneo juvenil!"
sino
  mostrar "¡Te esperamos en otra categoría!"
fin
```
*(Consejo: `preguntar` siempre entrega texto. Si vas a sumar o comparar números, envuélvelo con `a_numero(...)`).*

### ¿Cuál es la diferencia entre `procedimiento` y `función`?
*(Nota: puedes escribir `funcion` o `función`, ambas funcionan igual).*

- Un **`procedimiento`** **hace algo** (dibuja una figura, muestra un cartel, guarda un dato), pero no entrega un resultado matemático:
  ```text
  procedimiento cuadrado(lado)
    repetir 4 veces
      avanzar lado
      girar_derecha 90
    fin
  fin

  cuadrado(80)
  ```
- Una **`función`** **calcula y devuelve** un resultado usando `devolver`:
  ```text
  función area_rectangulo(base, altura)
    devolver base * altura
  fin

  mostrar "El área es: " + area_rectangulo(10, 5)
  ```

### Dibujar en el Lienzo con Lili
**Lili** (nuestra perrita guía, inspirada en la clásica tortuga de Logo) empieza en el centro del lienzo `(x: 0, y: 0)` mirando hacia la derecha (`0°`):
- `avanzar 100` / `retroceder 50`
- `girar_derecha 90` / `girar_izquierda 60`
- `saltar 80` *(salta hacia adelante sin trazar línea y deja su huella `🐾`)*
- `ladrar "¡Hola!"` *(o simplemente `ladrar`, muestra un globo de diálogo sobre Lili)*
- `color "rojo"` *(acepta `"rojo"`, `"azul"`, `"verde"`, `"amarillo"`, `"naranja"`, `"morado"`, `"rosa"`, `"celeste"`, `"dorado"`, `"negro"`, `"gris"` o códigos como `"#ff6600"`)*
- `grosor_lapiz 3`
- `levantar_lapiz` y `bajar_lapiz`
- `ir_a(-100, 50)` y `limpiar_lienzo`

### Guardar datos permanentes en la Base de Datos (`LiliDB`)
¿Quieres que los récords de tu juego no se borren al terminar? Usa `LiliDB` y observa la pestaña **Base de Datos**:
```text
db_guardar("puntajes", "Camila", 250)
si db_existe("puntajes", "Camila")
  mostrar "Puntaje de Camila: " + db_obtener("puntajes", "Camila")
fin
db_mostrar("puntajes")
```

### Si aparece un cartel rojo de aviso... ¡tranquilidad!
Equivocarse al escribir código le pasa todos los días incluso a quienes programan cohetes espaciales. Lili Code te dirá:
1. **En qué línea está el detalle** (haz clic en el botón para saltar directo ahí).
2. **Qué ocurrió** explicado en palabras simples.
3. **Una sugerencia concreta** para resolverlo.

---

## 3. Guía para Docentes

### Propuesta pedagógica
Cuando los estudiantes pasan directamente de Scratch a Python, JavaScript o C suelen enfrentarse a tres barreras simultáneas:
1. **Idioma** (`while`, `return`, `function`, mensajes de error en inglés como `SyntaxError: Unexpected token EOF`).
2. **Puntuación estricta o invisible** (llaves `{}` y `;` en C/JS/PHP, o errores de `IndentationError` y `:` en Python).
3. **Conceptos abstractos ocultos** (tipado estático vs dinámico, alcance de memoria, funciones `void` vs retorno, persistencia en bases de datos).

**Lili Code separa la dificultad conceptual de la dificultad sintáctica:** el estudiante construye primero el modelo mental en español y luego utiliza el **panel de correspondencia línea a línea** para descubrir cómo esa misma idea se escribe en 4 lenguajes reales de la industria.

### Secuencia didáctica sugerida para el aula (6 sesiones)

| Sesión | Objetivo de aprendizaje | Recurso dentro de Lili Code | Lenguaje puente sugerido a observar |
| :--- | :--- | :--- | :--- |
| **1. Entrada, variables y salida** | Comprender variables, tipos básicos y concatenación. | Ejemplos 1 y 2 (*Hola Mundo*, *Preguntar y Decisiones*). | **Python** (`print`, `input`, sin declaración previa). |
| **2. Ciclos y geometría** | Diferenciar repetición contada (`repetir`) de condicional (`mientras`). | Ejemplos 3 y 4 (*Bucles*, *Dibujo con la Tortuga*). | **JavaScript** (`for (let i = 0; ...)` vs `while`). |
| **3. Abstracción modular** | Distinguir **procedimiento** (acción) de **función** (cálculo con `devolver`). | Ejemplo 5 y *Proyecto 1: Estudio de Arte Geométrico*. | **C** (`void poligono(...)` vs `double promedio(...)`). |
| **4. Persistencia de datos** | Entender tablas, claves, valores y operaciones CRUD. | Ejemplo 6 y *Proyecto 2: Registro Veterinario*. | **Python / PHP** (observar las consultas SQL `SELECT` e `INSERT` reales generadas). |
| **5. Tipado dinámico vs estático** | Comprender por qué C exige tipos fijos y reserva memoria. | Actividad guiada de cambio de tipo (ver abajo). | Comparar pestañas **JavaScript/Python** vs **C**. |
| **6. Proyecto integrador** | Diseñar un juego o trivia propia con récords en BD y medalla gráfica. | *Proyecto 3 (Adivina el Número)* y *Proyecto 4 (Trivia)*. | Exportar y ejecutar el archivo `.py` o `.js` fuera del navegador. |
| **7. Computación histórica y espacial** | Comprobar que los mismos ciclos, funciones y ecuaciones mueven misiones reales de la NASA y videojuegos pioneros. | Sección **Juegos Clásicos y Código Histórico Real** (*Nimatron 1940*, *OXO/EDSAC 1952*, *NASA Mercury 1962*, *Apolo 11 AGC 1969*). | **C y Python** (comparar ecuaciones físicas de gravedad, módulo 4 y manejo de prioridades ejecutivas). |

### Curso Completo de Programación en Lenguaje Lili (`curso/` — 10 Módulos + Academia)
Accesible directamente desde el botón **`🎓 Curso`** en el IDE principal (`index.html`) o abriendo [`curso/index.html`](curso/index.html) en modo reproductor limpio:
- **`curso/academia_lili.lili` — Academia Interactiva 100 % en Lili:** Aplicación tutora guiada por Lili con menú de 10 módulos progresivos, animaciones didácticas en el Lienzo, retos evaluados con pistas, Sala de Trofeos, progreso persistente en `LiliDB` y Examen Final con Diploma Dorado.
- **10 Cuadernos Prácticos Editables (`curso/modulo_01_*.lili` a `modulo_10_*.lili`) + `proyecto_final_graduacion.lili`:** Archivos `.lili` individuales con teoría comentada, laboratorios guiados para editar, autoevaluación conectada a `LiliDB` y compilación limpia en **JavaScript, Python, PHP y C**.
- **Librería pedagógica estándar `academia` (`libs/academia.lili`):** Reutilizable con `importar "academia"` para crear cursos, visualizaciones didácticas y evaluaciones en `.lili`.

### Colección de Juegos Clásicos y Código Histórico Real (`ejemplos-historicos/`)
Incluidos tanto en el botón **★ Ejemplos y Proyectos** como en archivos `.lili` independientes listos para abrir o arrastrar al navegador:

1. **`juego_nim_nimatron_1940.lili` — Nimatron (Edward Condon, Feria Mundial de 1940):** Dibuja los 21 cerillos en el lienzo y enfrenta al estudiante con el algoritmo matemático real de aritmética modular (`% 4`). Al inspeccionar la traducción a Python o C, los estudiantes pueden descubrir el invariante matemático y vencer a la máquina.
2. **`juego_oxo_edsac_1952.lili` — OXO / Tres en Raya Gráfico (A. S. Douglas, EDSAC, Cambridge, 1952):** Recreación del primer videojuego gráfico de la historia. Utiliza `LiliDB` como las 9 celdas de memoria de la computadora EDSAC, dibuja el tubo CRT en el Lienzo de Lili y ejecuta una IA táctica de victoria, bloqueo y control del centro.
3. **`nasa_orbita_mercury_1962.lili` — Órbita de Katherine Johnson con Método de Euler (NASA Langley, Proyecto Mercury, 1962):** Sin trucos geométricos prefabricados, integra paso a paso la Ley de Gravitación Universal de Newton ($a = -\mu \cdot \vec{r} / r^3$) igual que el IBM 7090 de la NASA para trazar la órbita elíptica, verificar las leyes de Kepler y simular el encendido de retrocohetes y amerizaje de la cápsula *Friendship 7*.
4. **`nasa_apolo11_agc_1969.lili` — Computadora de Guía del Apolo 11 (`LUMINARY 099` y Alarma 1202, Margaret Hamilton / MIT, 1969):** Simulador interactivo de la rutina de alunizaje `P64` del módulo *Eagle* bajo gravedad lunar real ($1.62\text{ m/s}^2$), con gráfico de telemetría en vivo y el histórico filtro de prioridades ejecutivas que resolvió la sobrecarga **Alarma 1202** a pocos metros de la Luna.

### Actividad destacada en clase: ¿Por qué C rechaza cambiar el tipo de una variable?
Pida a sus estudiantes escribir estas 3 líneas y cambiar entre la pestaña **Python** y la pestaña **C**:
```text
dato = 100
dato = "cien"
mostrar dato
```
- Al presionar **Ejecutar** (JavaScript) y al mirar **Python** o **PHP**, el programa es válido (*tipado dinámico*).
- Al abrir la pestaña **C**, Lili Code muestra una explicación educativa indicando que en la línea 1 `dato` reservó memoria para un **número** (`double`) y en la línea 2 se intentó guardar un **texto** (`const char*`), sugiriendo crear otra variable o usar `a_texto(100)`. Es una forma visual e inmediata de introducir tipos estáticos sin frustración.

### Equivalencia de Gráficos y Base de Datos en los 4 destinos

| Capacidad | En Lili Code (Navegador) | Python exportado (`.py`) | PHP exportado (`.php`) | C exportado (`.c`) |
| :--- | :--- | :--- | :--- | :--- |
| **Ejecución** | En vivo, aislada en **Web Worker** con freno automático ante bucles infinitos. | `python programa.py` | `php programa.php` | `gcc programa.c -o programa -lm` (o `cl /utf-8 programa.c`) |
| **Tortuga gráfica** | Dibujo animado en `<canvas>` cartesiano. | Ventana gráfica real con biblioteca estándar `turtle`. | Genera archivo vectorial **`dibujo.svg`** + nota explicativa en el código. | Genera archivo vectorial **`dibujo.svg`** con `<math.h>` + nota explicativa. |
| **Base de datos (`LiliDB`)** | Inspector visual en vivo + persistencia en `localStorage` + importar/exportar JSON. | Base de datos real **`sqlite3`** (`lilidb.sqlite`) con SQL visible. | **`PDO SQLite`** (`lilidb.sqlite`, con respaldo en memoria). | Motor tabular en C estándar persistido en **`lilidb.tsv`** con liberación total de memoria (`free`). |

---

## 4. Referencia Completa del Lenguaje

*(Todas las instrucciones y funciones con tilde aceptan también su forma sin tilde: `función`/`funcion`, `raíz`/`raiz`, `levantar_lápiz`/`levantar_lapiz`, `mayúsculas`/`mayusculas`, `mínimo`/`minimo`, `máximo`/`maximo`).*

- **Entrada / Salida:** `mostrar expr`, `preguntar expr`
- **Decisiones:** `si cond [entonces]` ... `sino si cond` ... `sino` ... `fin`
- **Repeticiones:** `repetir N veces` ... `fin`, `mientras cond [hacer]` ... `fin`
- **Subrutinas:** `procedimiento nombre(p1, p2)` ... `fin`, `función nombre(p1, p2)` ... `devolver expr` ... `fin`
- **Lógica y comparación:** `y`, `o`, `no`, `verdadero`, `falso`, `==`, `!=`, `<`, `<=`, `>`, `>=`
- **Aritmética:** `+` (suma o unión de texto), `-`, `*`, `/`, `%` (resto)
- **Conversión:** `a_numero(x)`, `a_texto(x)`
- **Matemáticas y azar:** `azar(min, max)` (o `azar(max)`), `redondear(n)`, `raiz(n)`, `potencia(base, exp)`, `absoluto(n)`, `minimo(a, b)`, `maximo(a, b)`
- **Texto:** `longitud(t)`, `mayusculas(t)`, `minusculas(t)`, `unir(a, b)`, `contiene(texto, subtexto)`
- **Lienzo de Lili (estilo tortuga):** `avanzar`, `retroceder`, `girar_derecha`, `girar_izquierda`, `saltar`, `ladrar`, `color`, `grosor_lapiz`, `levantar_lapiz`, `bajar_lapiz`, `ir_a(x, y)`, `limpiar_lienzo`
- **Entorno:** `limpiar_consola`, `esperar(segundos)`
- **Base de Datos (`LiliDB`):** `db_guardar(tabla, clave, valor)`, `db_obtener(tabla, clave)`, `db_existe(tabla, clave)`, `db_contar(tabla)`, `db_borrar(tabla, clave)`, `db_limpiar(tabla)`, `db_mostrar(tabla)`

---

## 5. Arquitectura del Compilador y Pruebas Automáticas

Lili Code implementa un compilador multi-destino clásico (sin traducciones por búsqueda y reemplazo):

```text
Código fuente (.lili)
  └── src/compiler/lexer.js        → Tokens Unicode con línea y columna
       └── src/compiler/parser.js  → Descenso recursivo → AST + Validación semántica
            ├── src/compiler/typechecker.js     → Inferencia y verificación estática de tipos (C)
            ├── src/compiler/generators/js.js   → JavaScript (Display/Node + Web Worker) + SourceMap
            ├── src/compiler/generators/python.js → Python 3 (turtle + sqlite3) + SourceMap
            ├── src/compiler/generators/php.js  → PHP 8+ (PDO SQLite + SVG) + SourceMap
            └── src/compiler/generators/c.js    → ISO C99/C11 (Pool memoria + TSV + SVG) + SourceMap
```

### Ejecutar pruebas automáticas
Si tienes Node.js (y opcionalmente Python 3, PHP y un compilador C como GCC, Clang o MSVC) instalados, puedes correr la batería completa de pruebas desde la terminal:

```bash
npm test
```

O ejecutar cada suite por separado:
- `npm run build`: genera el intérprete web autónomo `lili.js` para usar desde cualquier HTML externo o CDN.
- `node tests/compiler.test.js`: valida el analizador léxico, tildes y `ñ`, sangría opcional, librerías `.lili` e `importar`, mensajes de error pedagógicos con sugerencias, mapa de líneas, verificación estática de tipos para C y el paquete `lili.js`.
- `node tests/cross-lang.test.js`: compila y ejecuta **los mismos programas** en **JavaScript, Python, PHP y C**, comprobando que la salida en consola coincida exactamente en los cuatro lenguajes y que los archivos gráficos `dibujo.svg` se generen correctamente.

---

## 6. Despliegue en Hosting, Librerías `.lili` y Ejecución Directa desde HTML (`lili.js`)

### A. Subir el Traductor y Reproductor a tu Hosting Web
Lili Code es 100 % estático (no requiere base de datos en el servidor ni backend):
1. Sube todo el contenido del proyecto a una carpeta pública de tu hosting (por ejemplo `https://tu-hosting.com/lili/`). El archivo `.htaccess` incluido habilita automáticamente UTF-8 y cabeceras CORS para `.lili` y `lili.js`.
2. Tus usuarios tendrán disponibles tres puntos de acceso:
   - **`https://tu-hosting.com/lili/index.html`** → **Traductor, Playground Online y PWA Instalable**: barra limpia enfocada en el estudiante (`▶ Ejecutar`, `★ Ejemplos`, `Guardar | Abrir | 🔗 Compartir`, `? Guía` y `💬 Tablón`), editor con **resaltado de sintaxis en vivo y autocompletado pedagógico**, enlaces compartibles (`#lili=...` comprimido o `?p=...` corto) e instalación como app sin conexión (**PWA** desde el navegador o `⚙ Herramientas → 📲 Instalar aplicación`).
   - **`https://tu-hosting.com/lili/ejecutar.html`** → **Reproductor limpio**: pantalla de ejecución sin paneles técnicos donde los estudiantes pueden abrir o arrastrar sus archivos `.lili` y librerías (o abrir enlaces directos como `ejecutar.html?src=programa.lili`).
   - **`https://tu-hosting.com/lili/lili.js`** → **Intérprete JS vía Internet (CDN)** para llamar desde cualquier página HTML.
   - **`https://tu-hosting.com/lili/api/index.php`** → **Métricas y Tablón Comunitario (PHP + SQLite automático)**: si tu hosting soporta PHP (cPanel / Apache / LiteSpeed), crea automáticamente su base de datos SQLite protegida en `api/storage/` sin configurar credenciales. La primera vez que entres a **`⚙ Herramientas → 📊 Métricas y Moderación`**, podrás definir tu **clave de administrador** para ver métricas detalladas de uso online y descargas (exportables a CSV) y moderar o responder mensajes del tablón.

### B. Sistema de Librerías (`.lili`)
Puedes reutilizar `procedimiento` y `función` entre proyectos de dos maneras:
1. **Con la instrucción `importar` al inicio de tu archivo `.lili`:**
   ```text
   importar "geometria"
   importar "matematicas"
   importar "mi_libreria.lili"

   mostrar "Promedio: " + promedio(60, 70)
   estrella(100)
   ```
   *(Librerías estándar ya incluidas: `geometria`, `matematicas`, `juegos` y `academia`, disponibles también en la carpeta `libs/`).*
2. **Adjuntando archivos `.lili`** desde el botón **📦 Librerías** en el traductor, o con el atributo `data-libs="lib1.lili, lib2.lili"` en HTML.

### C. Plantilla HTML Mínima (3 líneas) para que el estudiante solo edite `.lili`
En la carpeta `plantilla-estudiante/` encontrarás una plantilla lista para entregar en clases:
- `index.html` (plantilla fija que el estudiante **no necesita abrir ni tocar**):
  ```html
  <!DOCTYPE html>
  <meta charset="UTF-8">
  <script src="https://tu-hosting.com/lili/lili.js" data-src="programa.lili"></script>
  ```
- `programa.lili` (único archivo que el estudiante abre y edita con código 100 % Lili).

`lili.js` construye automáticamente el lienzo gráfico, la consola interactiva para `mostrar`/`preguntar` y los avisos pedagógicos de error. Si el alumno abre `index.html` en un servidor o hosting, ejecuta `programa.lili` al instante; si lo abre con **doble clic local (`file://`)**, ofrece elegir o arrastrar `programa.lili` y habilita el botón **↻ Recargar archivo** para actualizar cambios en un clic mientras edita en Bloc de notas o VS Code.

### D. Incrustar código Lili directo dentro de un HTML personalizado
También puedes escribir bloques `<script type="text/lili">` (con lienzo y consola propios o automáticos):
```html
<canvas id="mi-lienzo" width="400" height="300"></canvas>
<pre id="mi-consola"></pre>

<script src="https://tu-hosting.com/lili/lili.js"></script>
<script type="text/lili" src="mi_libreria.lili" data-library></script>
<script type="text/lili" data-canvas="#mi-lienzo" data-console="#mi-consola">
  importar "geometria"
  mostrar "¡Ejecutando Lili directo desde HTML!"
  color "azul"
  cuadrado(90)
</script>
```

---

## 7. Control de Cambios y Versiones (Editor y Proyecto)

### A. Historial de Versiones para Programas `.lili` (Estudiantes y Docentes)
Lili Code incluye un sistema de control de versiones educativo integrado directamente en el editor (100 % local, sin servidor):
- **Guardado rápido de versiones (`📌 Guardar versión` o `Ctrl + S`)**: crea hitos numerados (`v1`, `v2`, `v3`...) con notas descriptivas.
- **Capturas automáticas y respaldos de seguridad**: registra automáticamente hitos cuando un programa se ejecuta sin errores y guarda respaldos preventivos antes de restaurar una versión antigua, abrir otro archivo `.lili` o cargar un ejemplo del catálogo.
- **Comparador visual de diferencias (`🕒 Versiones`)**: muestra línea por línea qué instrucciones se agregaron (`+`) o eliminaron (`−`) respecto a la versión anterior o respecto al código actual en el editor.
- **Portabilidad para el aula**: permite descargar cualquier versión histórica como `.lili` o exportar/importar el historial completo en un archivo `.lili-historial.json`.

### B. Control de Versiones del Código Fuente de Lili (Git Flow, Hooks y CI/CD)
El código fuente del proyecto cuenta con gobernanza Git completa (detallada en **[CONTRIBUTING.md](CONTRIBUTING.md)**):
- **Ramas estructuradas**: `main` (producción estable etiquetada), `develop` (integración), `feature/<nombre>` y `hotfix/<nombre>`.
- **Hooks automáticos sin dependencias externas (`.githooks/`)**:
  - Activar entorno local y diff semántico para `.lili`: `npm run git:setup`
  - Ver panel de estado del repositorio y SemVer: `npm run git:status`
  - `pre-commit` verifica protección de tags en `main`, ausencia de conflictos/binarios, sincronización exacta de `lili.js` (`npm run build:check`), manifiestos SemVer y pruebas unitarias.
  - `commit-msg` exige **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, etc.).
  - `pre-push` ejecuta las pruebas cruzadas en **JS, Python, PHP y C**.
- **Promoción atómica de releases SemVer (`MAJOR.MINOR.PATCH` + `+BUILD`)**:
  - `npm run git:promote -- patch --title "Descripción"` (incrementa manifiestos, actualiza `CHANGELOG.md`, regenera `lili.js`, fusiona en `main`, crea el tag `vX.Y.Z`, empaqueta `releases/vX.Y.Z/` y sincroniza `develop`).
- **CI/CD listo para GitHub Actions y GitLab CI**: incluye `.github/workflows/ci.yml`, `.github/workflows/release.yml` y `.gitlab-ci.yml` para validar los 4 lenguajes en cada push/PR y publicar artefactos automáticamente al subir tags `v*.*.*`.

---

## 8. Autor, Contacto y Licencia

- **Autor:** Rodrigo Corvalán ([rcorvalan@adecua.cl](mailto:rcorvalan@adecua.cl))
- **Licencia:** Este proyecto es software libre y de código abierto distribuido bajo la **[Licencia MIT](LICENSE)** (`Copyright (c) 2026 Rodrigo Corvalán`).
