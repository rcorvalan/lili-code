# Academia Lili Code 🐾 — Curso Completo de Programación en Lenguaje Lili

Este curso está desarrollado **100 % en lenguaje Lili (`.lili`)** y utiliza la librería pedagógica estándar [`academia.lili`](../libs/academia.lili) junto con `geometria.lili`, `matematicas.lili`, `juegos.lili`, el **Lienzo interactivo de Lili** y la base de datos **`LiliDB`**.

Todos los programas del curso compilan limpiamente hacia **JavaScript, Python, PHP y C (tipado estático estricto)** para que cada estudiante pueda hacer clic en cualquier línea y comparar cómo se escribe la misma idea en los 4 lenguajes profesionales.

---

## Dos formas de cursarlo

1. **Modo Academia Interactiva (guiado por Lili):**
   - Desde el IDE principal ([`../index.html`](../index.html)): presiona **`🎓 Curso`** y selecciona **Academia Interactiva Completa (`academia_lili.lili`)**, luego haz clic en **▶ Ejecutar**.
   - O abre directamente [`index.html`](index.html) en un servidor web (o en `file://` seleccionando/arrastrando `academia_lili.lili`).
2. **Modo Cuadernos Prácticos Editables (un `.lili` por módulo):**
   - Abre cualquiera de los archivos `modulo_01_*.lili` a `modulo_10_*.lili` o `proyecto_final_graduacion.lili` desde **`🎓 Curso`** en el IDE principal.
   - Ejecuta la demostración, resuelve la sección **`// 🔧 LABORATORIO PARA EDITAR`** y completa la autoevaluación al final: tu puntaje se guarda en la misma tabla `LiliDB` (`curso_lili_progreso`) que usa la Academia.

---

## Malla Curricular (10 Módulos + Proyecto Final)

| # | Archivo `.lili` | Tema principal | Conceptos clave | Puente profesional |
| :-: | :--- | :--- | :--- | :--- |
| **0** | `academia_lili.lili` | **Academia Interactiva** | Menú completo de los 10 módulos, Sala de Trofeos y Examen Final con Diploma. | Aplicación estructurada con 4 librerías y persistencia `LiliDB`. |
| **1** | `modulo_01_primeros_pasos_y_secuencia.lili` | Algoritmos y Secuencia | Comentarios `//`, `mostrar`, `avanzar`, `girar_derecha`, `color`, `ladrar`. | `console.log`, `print`, `echo`, `printf`. |
| **2** | `modulo_02_variables_tipos_y_entrada.lili` | Variables, Tipos y `preguntar` | Cajas de memoria (`ñ`/tildes), `preguntar`, `a_numero`, `a_texto`. | Tipado dinámico vs `double` / `const char*` / `bool` en C. |
| **3** | `modulo_03_matematicas_texto_y_azar.lili` | Matemáticas, `%`, Azar y Texto | Precedencia, módulo `%`, `raiz`, `potencia`, `azar`, `longitud`, `contiene`. | `Math` / `math` / `<math.h>` y `<string.h>`. |
| **4** | `modulo_04_logica_y_decisiones.lili` | Lógica Booleana y `si / sino` | `=` vs `==`, `!= < <= > >=`, `y`, `o`, `no`, diagrama de bifurcación. | `if / else if / else`, `elif`, `&&`, `||`, `!`. |
| **5** | `modulo_05_ciclos_repetir_y_geometria.lili` | Ciclos `repetir` y Geometría | Plano cartesiano `(x, y)`, `ir_a`, giro exterior `360 / lados`, ciclos anidados. | `for (let i=0; ...)`, `for _ in range(N):`, `for (int i=0; ...)`. |
| **6** | `modulo_06_ciclos_mientras_y_validacion.lili` | Ciclos `mientras` | Contadores, acumuladores, validación de entradas y prevención de bucles infinitos. | `while (condicion)` en los 4 lenguajes. |
| **7** | `modulo_07_procedimientos_y_funciones.lili` | `procedimiento` vs `función` | Modularidad, parámetros, variables locales y retorno con `devolver`. | `function` / `def` vs `void` y tipos de retorno en C. |
| **8** | `modulo_08_librerias_modulares.lili` | Librerías `.lili` e `importar` | Uso combinado de `geometria`, `matematicas`, `juegos` y `academia`. | `import`, `require_once` y `#include`. |
| **9** | `modulo_09_bases_de_datos_lilidb.lili` | Bases de Datos CRUD (`LiliDB`) | `db_guardar`, `db_obtener`, `db_existe`, `db_contar`, `db_borrar`, `db_mostrar`. | Consultas SQL reales en SQLite (Python/PHP) y motor TSV en C. |
| **10** | `modulo_10_puente_multilenguaje_y_c.lili` | Puente a JS, Python, PHP y C | Tipado dinámico vs estático, experimento guiado de tipos en C y exportación. | Compilación con `node`, `python`, `php` y `gcc -lm`. |
| **★** | `proyecto_final_graduacion.lili` | **Proyecto Final: Misión Estelar** | Simulación de aterrizaje con física discreta, panel gráfico, récords y Diploma. | Arquitectura completa lista para exportar y expandir. |
