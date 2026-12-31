# Catálogo de Librerías Estándar de Lili Code (`libs/`) 🐾

Las **librerías `.lili`** son colecciones reutilizables de `procedimiento` y `función` escritas **100 % en lenguaje Lili**. Permiten resolver tareas frecuentes —dibujo geométrico y artístico, cálculos matemáticos, teoría de números, física, conversiones de unidades, formato de texto, juegos, persistencia en `LiliDB` y evaluaciones didácticas— sin volver a escribir el mismo código en cada proyecto.

Todas las librerías estándar incluidas en esta carpeta:
- Están **pre-registradas en memoria** dentro del IDE (`index.html`), del reproductor (`ejecutar.html`) y del intérprete embebible (`lili.js`), por lo que funcionan **100 % sin conexión y sin servidor (`file://`)**.
- Compilan limpiamente hacia los **4 lenguajes destino** de Lili Code: **JavaScript, Python, PHP y C (tipado estático estricto)**.
- No tienen colisiones de nombres entre sí, por lo que puedes importar varias librerías en el mismo programa.

---

## Cómo usar una librería

### 1. Con `importar` al inicio de tu programa `.lili`
Puedes escribir el nombre con o sin extensión `.lili`, e incluso con tildes o mayúsculas:

```text
importar "geometria"
importar "matematicas"
importar "texto"

titulo_caja("Mi primer programa modular")
mostrar "Promedio: " + promedio(60, 70)
color "azul"
estrella(100)
```

### 2. Desde el Gestor de Librerías en el IDE
Abre el menú **Más ▾ → 📦 Librerías** en `index.html` para:
- Insertar `importar "<nombre>"` con un clic.
- Marcar una librería como **Adjunta siempre** para todos tus proyectos.
- Descargar el archivo `.lili` para estudiarlo o adaptarlo.
- Subir o crear tus propias librerías personalizadas.

### 3. Desde HTML externo con `lili.js`
```html
<script src="https://rcorvalan.github.io/lili-code/lili.js" data-src="programa.lili" data-libs="mi_libreria.lili"></script>
```

---

## Resumen de Librerías Incorporadas (10)

| # | Importación | Archivo | Área | Contenido principal |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `importar "geometria"` | [`geometria.lili`](geometria.lili) | Lienzo / Figuras | `poligono`, `cuadrado`, `triangulo`, `rectangulo`, `estrella`, `circulo` |
| 2 | `importar "matematicas"` | [`matematicas.lili`](matematicas.lili) | Matemáticas | `promedio`, `es_par`, `es_impar`, `limitar`, `hipotenusa`, `porcentaje` |
| 3 | `importar "juegos"` | [`juegos.lili`](juegos.lili) | Juegos y Récords | `lanzar_dado`, `lanzar_moneda`, `guardar_record`, `obtener_record` |
| 4 | `importar "academia"` | [`academia.lili`](academia.lili) | Curso y Docencia | Banners, diagramas en lienzo, retos con pistas, progreso en `LiliDB` y diploma |
| 5 | `importar "arte"` | [`arte.lili`](arte.lili) | Arte y Patrones | `espiral`, `roseta`, `arcoiris_lineas`, `cuadricula`, `marco_decorativo`, `casa_simple`, `flor` |
| 6 | `importar "texto"` | [`texto.lili`](texto.lili) | Texto y Consola | `repetir_texto`, `linea_separadora`, `titulo_caja`, `es_vacio`, `es_correo_simple`, `tiene_longitud_minima`, `etiqueta_valor` |
| 7 | `importar "unidades"` | [`unidades.lili`](unidades.lili) | Conversiones | Temperatura (°C/°F/K), distancia (km/millas/m/pies), masa (kg/lb) y tiempo |
| 8 | `importar "fisica"` | [`fisica.lili`](fisica.lili) | Física y Ciencias | Velocidad, MRU, aceleración, energía cinética/potencial, peso planetario, fuerza y distancia |
| 9 | `importar "numeros"` | [`numeros.lili`](numeros.lili) | Teoría de Números | `factorial`, `es_primo`, `mcd`, `mcm`, `fibonacci`, `suma_hasta`, `es_divisible`, `signo` |
| 10 | `importar "datos"` | [`datos.lili`](datos.lili) | `LiliDB` y Gráficos | Lectura/escritura numérica, contadores persistentes, valores por defecto y barras gráficas |

---

## Referencia Detallada por Librería

### 1. `geometria` (`libs/geometria.lili`) — Geometría y Figuras
Procedimientos de dibujo para el Lienzo interactivo de Lili que encapsulan figuras geométricas básicas.

| Nombre | Tipo | Parámetros | Qué hace |
| :--- | :--- | :--- | :--- |
| `poligono(lados, largo)` | Procedimiento | `lados` (número), `largo` (número) | Dibuja un polígono regular con la cantidad de lados y longitud indicadas. |
| `cuadrado(lado)` | Procedimiento | `lado` (número) | Dibuja un cuadrado de lado `lado`. |
| `triangulo(lado)` | Procedimiento | `lado` (número) | Dibuja un triángulo equilátero de lado `lado`. |
| `rectangulo(ancho, alto)` | Procedimiento | `ancho` (número), `alto` (número) | Dibuja un rectángulo de dimensiones `ancho × alto`. |
| `estrella(largo)` | Procedimiento | `largo` (número) | Dibuja una estrella de 5 puntas. |
| `circulo(radio)` | Procedimiento | `radio` (número) | Traza una aproximación suave de círculo de radio `radio` en 36 segmentos. |

**Ejemplo:**
```text
importar "geometria"

color "azul"
poligono(6, 55)
saltar 120
color "dorado"
estrella(80)
```

---

### 2. `matematicas` (`libs/matematicas.lili`) — Matemáticas Escolares
Funciones de cálculo frecuentes en ejercicios de matemáticas, notas y rangos numéricos.

| Nombre | Tipo | Parámetros | Devuelve | Qué hace |
| :--- | :--- | :--- | :--- | :--- |
| `promedio(a, b)` | Función | `a`, `b` (números) | Número | Calcula el promedio aritmético `(a + b) / 2`. |
| `es_par(numero)` | Función | `numero` (número) | Lógico | Devuelve `verdadero` si el número es divisible por 2. |
| `es_impar(numero)` | Función | `numero` (número) | Lógico | Devuelve `verdadero` si el número no es divisible por 2. |
| `limitar(valor, min_val, max_val)` | Función | `valor`, `min_val`, `max_val` (números) | Número | Restringe `valor` al rango `[min_val, max_val]`. |
| `hipotenusa(cateto_a, cateto_b)` | Función | `cateto_a`, `cateto_b` (números) | Número | Calcula la hipotenusa mediante Pitágoras: $\sqrt{a^2 + b^2}$. |
| `porcentaje(parte, total)` | Función | `parte`, `total` (números) | Número | Calcula qué porcentaje representa `parte` sobre `total`. |

**Ejemplo:**
```text
importar "matematicas"

mostrar "Promedio: " + promedio(55, 65)
mostrar "Hipotenusa (3, 4): " + hipotenusa(3, 4)
mostrar "Porcentaje (18 de 20): " + porcentaje(18, 20) + "%"
mostrar "Valor limitado: " + limitar(150, 0, 100)
```

---

### 3. `juegos` (`libs/juegos.lili`) — Juegos y Récords
Utilidades de azar y manejo automático de puntuaciones máximas guardadas en `LiliDB`.

| Nombre | Tipo | Parámetros | Devuelve | Qué hace |
| :--- | :--- | :--- | :--- | :--- |
| `lanzar_dado(caras)` | Función | `caras` (número) | Número | Devuelve un entero aleatorio entre `1` y `caras`. |
| `lanzar_moneda()` | Función | *(ninguno)* | Texto | Devuelve `"cara"` o `"sello"` al azar. |
| `guardar_record(tabla_juego, jugador, puntos)` | Procedimiento | `tabla_juego` (texto), `jugador` (texto), `puntos` (número) | — | Guarda `puntos` en `LiliDB` solo si supera el récord previo del jugador. |
| `obtener_record(tabla_juego, jugador)` | Función | `tabla_juego` (texto), `jugador` (texto) | Número | Devuelve el récord actual guardado del jugador (o `0` si no tiene). |

**Ejemplo:**
```text
importar "juegos"

tiro = lanzar_dado(6)
moneda = lanzar_moneda()
mostrar "Dado: " + tiro + " | Moneda: " + moneda

guardar_record("trivia_espacial", "Valentina", 320)
mostrar "Mejor récord: " + obtener_record("trivia_espacial", "Valentina")
```

---

### 4. `academia` (`libs/academia.lili`) — Academia Lili (Curso y Evaluaciones)
Motor pedagógico utilizado por el Curso Completo de Programación (`curso/`). Permite construir clases interactivas, diagramas visuales en el Lienzo, retos evaluados con pistas y seguimiento de avance en `LiliDB`.

| Nombre | Tipo | Parámetros | Devuelve | Qué hace |
| :--- | :--- | :--- | :--- | :--- |
| `mostrar_banner_modulo(numero_mod, titulo)` | Procedimiento | `numero_mod` (número), `titulo` (texto) | — | Muestra un encabezado formateado de módulo en la consola. |
| `mostrar_puente_lenguajes(nota_dinamicos, nota_c)` | Procedimiento | `nota_dinamicos` (texto), `nota_c` (texto) | — | Muestra notas comparativas para JS/Python/PHP y C. |
| `pausar_clase(mensaje)` | Procedimiento | `mensaje` (texto) | — | Pausa la ejecución esperando Enter con un mensaje opcional. |
| `dibujar_barra_progreso_curso(aprobados, total_modulos)` | Procedimiento | `aprobados`, `total_modulos` (números) | — | Dibuja una barra visual de módulos aprobados en el Lienzo. |
| `dibujar_caja_variable(pos_x, pos_y, ancho, color_borde, texto_ladrido)` | Procedimiento | `pos_x`, `pos_y`, `ancho` (números), `color_borde`, `texto_ladrido` (texto) | — | Dibuja una caja ilustrativa de variable con globo de Lili. |
| `dibujar_bifurcacion_decision(tomo_camino_verdadero)` | Procedimiento | `tomo_camino_verdadero` (lógico) | — | Grafica un diagrama de flujo `si / sino` iluminando la rama ejecutada. |
| `dibujar_insignia_logro(lados, tamano, color_trazo, lema)` | Procedimiento | `lados`, `tamano` (números), `color_trazo`, `lema` (texto) | — | Dibuja una insignia geométrica giratoria con lema. |
| `dibujar_diploma_academia(estudiante, puntos_totales)` | Procedimiento | `estudiante` (texto), `puntos_totales` (número) | — | Dibuja el diploma de graduación con marco dorado y estrellas. |
| `evaluar_reto_texto(pregunta, esperada, pista)` | Función | `pregunta`, `esperada`, `pista` (texto) | Número | Evalúa una respuesta textual con pista y segundo intento (`10`, `5` o `0` pts). |
| `evaluar_reto_numero(pregunta, esperado, pista)` | Función | `pregunta` (texto), `esperado` (número), `pista` (texto) | Número | Evalúa una respuesta numérica con pista y segundo intento (`10`, `5` o `0` pts). |
| `guardar_estudiante_academia(nombre)` | Procedimiento | `nombre` (texto) | — | Guarda el nombre del estudiante en `curso_lili_perfil`. |
| `obtener_estudiante_academia()` | Función | *(ninguno)* | Texto | Recupera el nombre del estudiante guardado (o `""`). |
| `registrar_logro_modulo(numero_mod, puntos)` | Procedimiento | `numero_mod`, `puntos` (números) | — | Registra el mejor puntaje obtenido en un módulo dentro de `curso_lili_progreso`. |
| `modulo_esta_aprobado(numero_mod)` | Función | `numero_mod` (número) | Lógico | Indica si el módulo ya figura aprobado en `LiliDB`. |
| `obtener_puntos_modulo(numero_mod)` | Función | `numero_mod` (número) | Número | Devuelve el puntaje guardado de un módulo (o `0`). |
| `contar_modulos_aprobados(total_modulos)` | Función | `total_modulos` (número) | Número | Cuenta cuántos módulos del `1` al `total_modulos` están aprobados. |
| `sumar_puntos_curso(total_modulos)` | Función | `total_modulos` (número) | Número | Suma los puntos acumulados entre el módulo `1` y `total_modulos`. |

**Ejemplo:**
```text
importar "academia"

mostrar_banner_modulo(1, "Mi Clase Personalizada")
dibujar_insignia_logro(6, 40, "morado", "¡Buen trabajo!")
```

---

### 5. `arte` (`libs/arte.lili`) — Arte y Dibujo Creativo
Procedimientos avanzados para crear patrones, mandalas, escenarios y tableros en el Lienzo de Lili.

| Nombre | Tipo | Parámetros | Qué hace |
| :--- | :--- | :--- | :--- |
| `espiral(pasos, incremento, angulo)` | Procedimiento | `pasos`, `incremento`, `angulo` (números) | Traza una espiral creciente aumentando el largo en cada paso. |
| `roseta(petalos, lados, largo)` | Procedimiento | `petalos`, `lados`, `largo` (números) | Dibuja una mandala rotando polígonos regulares alrededor del punto inicial. |
| `arcoiris_lineas(largo)` | Procedimiento | `largo` (número) | Dibuja 6 franjas paralelas con los colores del arcoíris. |
| `cuadricula(pos_x, pos_y, columnas, filas, tamano)` | Procedimiento | `pos_x`, `pos_y`, `columnas`, `filas`, `tamano` (números) | Dibuja una grilla o tablero de `columnas × filas` celdas de lado `tamano`. |
| `marco_decorativo(ancho, alto, color_borde)` | Procedimiento | `ancho`, `alto` (números), `color_borde` (texto) | Traza un marco rectangular centrado en `(0, 0)`. |
| `casa_simple(tamano)` | Procedimiento | `tamano` (número) | Dibuja una casita con base cuadrada y techo triangular. |
| `flor(petalos, tamano)` | Procedimiento | `petalos`, `tamano` (números) | Dibuja una flor simétrica con pétalos en forma de rombo. |

**Ejemplo:**
```text
importar "arte"

marco_decorativo(320, 220, "azul")
levantar_lapiz
ir_a(0, 0)
bajar_lapiz
color "rosa"
flor(8, 45)
```

---

### 6. `texto` (`libs/texto.lili`) — Texto y Consola
Herramientas para construir interfaces de consola limpias, banners, separadores y validaciones de texto.

| Nombre | Tipo | Parámetros | Devuelve | Qué hace |
| :--- | :--- | :--- | :--- | :--- |
| `repetir_texto(cadena, cantidad)` | Función | `cadena` (texto), `cantidad` (número) | Texto | Repite `cadena` la cantidad de veces indicada. |
| `linea_separadora(caracter, largo)` | Procedimiento | `caracter` (texto), `largo` (número) | — | Imprime una línea horizontal en consola repitiendo `caracter`. |
| `titulo_caja(titulo)` | Procedimiento | `titulo` (texto) | — | Muestra un título en mayúsculas encuadrado con bordes `=`. |
| `es_vacio(cadena)` | Función | `cadena` (texto) | Lógico | Devuelve `verdadero` si la cadena tiene longitud `0`. |
| `es_correo_simple(correo)` | Función | `correo` (texto) | Lógico | Verifica de forma básica si contiene `"@"`, `"."` y al menos 5 caracteres. |
| `tiene_longitud_minima(cadena, minimo_chars)` | Función | `cadena` (texto), `minimo_chars` (número) | Lógico | Comprueba si la longitud de `cadena` es mayor o igual a `minimo_chars`. |
| `etiqueta_valor(etiqueta, valor)` | Función | `etiqueta` (texto), `valor` (texto) | Texto | Devuelve `"etiqueta: valor"`. *(En C, convierte números con `a_texto(...)`).* |

**Ejemplo:**
```text
importar "texto"

titulo_caja("Registro Escolar")
mostrar etiqueta_valor("Estudiante", "Camila")
linea_separadora("-", 28)
mostrar "¿Correo válido?: " + es_correo_simple("camila@escuela.cl")
mostrar "¿Clave segura (>=6)?: " + tiene_longitud_minima("lili2026", 6)
```

---

### 7. `unidades` (`libs/unidades.lili`) — Conversión de Unidades y Tiempo
Funciones directas para proyectos de ciencias, matemáticas y vida cotidiana.

| Nombre | Tipo | Parámetros | Devuelve | Fórmula / Conversión |
| :--- | :--- | :--- | :--- | :--- |
| `celsius_a_fahrenheit(celsius)` | Función | `celsius` (número) | Número | $(°C \times 9 / 5) + 32$ |
| `fahrenheit_a_celsius(fahrenheit)` | Función | `fahrenheit` (número) | Número | $(°F - 32) \times 5 / 9$ |
| `celsius_a_kelvin(celsius)` | Función | `celsius` (número) | Número | $°C + 273.15$ |
| `km_a_millas(kilometros)` | Función | `kilometros` (número) | Número | $\text{km} \times 0.621371$ |
| `millas_a_km(millas)` | Función | `millas` (número) | Número | $\text{millas} \times 1.609344$ |
| `metros_a_pies(metros)` | Función | `metros` (número) | Número | $\text{m} \times 3.28084$ |
| `kg_a_libras(kilogramos)` | Función | `kilogramos` (número) | Número | $\text{kg} \times 2.20462$ |
| `horas_a_segundos(horas)` | Función | `horas` (número) | Número | $\text{horas} \times 3600$ |
| `minutos_a_segundos(minutos)` | Función | `minutos` (número) | Número | $\text{minutos} \times 60$ |

**Ejemplo:**
```text
importar "unidades"

mostrar "25 °C en °F: " + celsius_a_fahrenheit(25)
mostrar "0 °C en K: " + celsius_a_kelvin(0)
mostrar "10 km en millas: " + km_a_millas(10)
mostrar "2 horas en segundos: " + horas_a_segundos(2)
```

---

### 8. `fisica` (`libs/fisica.lili`) — Física y Ciencias
Fórmulas clásicas de mecánica y geometría analítica listas para simulaciones escolares y proyectos científicos.

| Nombre | Tipo | Parámetros | Devuelve | Fórmula / Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `velocidad_media(distancia, tiempo)` | Función | `distancia`, `tiempo` (números) | Número | $v = d / t$ (devuelve `0` si `tiempo == 0`). |
| `distancia_mru(velocidad, tiempo)` | Función | `velocidad`, `tiempo` (números) | Número | $d = v \cdot t$ (Movimiento Rectilíneo Uniforme). |
| `aceleracion(vel_inicial, vel_final, tiempo)` | Función | `vel_inicial`, `vel_final`, `tiempo` (números) | Número | $a = (v_f - v_i) / t$ (devuelve `0` si `tiempo == 0`). |
| `energia_cinetica(masa, velocidad)` | Función | `masa`, `velocidad` (números) | Número | $E_c = 0.5 \cdot m \cdot v^2$. |
| `energia_potencial(masa, altura)` | Función | `masa`, `altura` (números) | Número | $E_p = m \cdot 9.81 \cdot h$ (gravedad terrestre). |
| `peso_en_planeta(masa, gravedad)` | Función | `masa`, `gravedad` (números) | Número | $P = m \cdot g$ (Tierra: `9.81`, Luna: `1.62`, Marte: `3.71`). |
| `fuerza_newton(masa, aceleracion_val)` | Función | `masa`, `aceleracion_val` (números) | Número | Segunda Ley de Newton: $F = m \cdot a$. |
| `distancia_entre_puntos(x1, y1, x2, y2)` | Función | `x1`, `y1`, `x2`, `y2` (números) | Número | Distancia euclidiana $\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$. |

**Ejemplo:**
```text
importar "fisica"

mostrar "Velocidad media (150 m en 10 s): " + velocidad_media(150, 10) + " m/s"
mostrar "Energía cinética (2 kg a 10 m/s): " + energia_cinetica(2, 10) + " J"
mostrar "Peso de 60 kg en la Luna: " + peso_en_planeta(60, 1.62) + " N"
mostrar "Distancia entre (0,0) y (6,8): " + distancia_entre_puntos(0, 0, 6, 8)
```

---

### 9. `numeros` (`libs/numeros.lili`) — Teoría de Números y Álgebra
Algoritmos numéricos fundamentales para practicar ciclos, divisibilidad y pensamiento algorítmico.

| Nombre | Tipo | Parámetros | Devuelve | Qué hace |
| :--- | :--- | :--- | :--- | :--- |
| `factorial(n)` | Función | `n` (número) | Número | Calcula $n!$ de forma iterativa (`1` para $n \le 1$). |
| `es_primo(n)` | Función | `n` (número) | Lógico | Devuelve `verdadero` si `n` es un número primo. |
| `mcd(a, b)` | Función | `a`, `b` (números) | Número | Máximo común divisor mediante el algoritmo de Euclides. |
| `mcm(a, b)` | Función | `a`, `b` (números) | Número | Mínimo común múltiplo entre `a` y `b`. |
| `fibonacci(n)` | Función | `n` (número) | Número | Devuelve el término $F_n$ de Fibonacci ($F_0 = 0, F_1 = 1, F_6 = 8\dots$). |
| `suma_hasta(n)` | Función | `n` (número) | Número | Suma de los enteros del `1` al `n` mediante la fórmula de Gauss. |
| `es_divisible(numero, divisor)` | Función | `numero`, `divisor` (números) | Lógico | Devuelve `verdadero` si `divisor != 0` y `numero % divisor == 0`. |
| `signo(numero)` | Función | `numero` (número) | Número | Devuelve `1` si es positivo, `-1` si es negativo o `0` si es cero. |

**Ejemplo:**
```text
importar "numeros"

mostrar "5! = " + factorial(5)
mostrar "¿17 es primo?: " + es_primo(17)
mostrar "MCD(24, 36) = " + mcd(24, 36)
mostrar "MCM(12, 18) = " + mcm(12, 18)
mostrar "Fibonacci(7) = " + fibonacci(7)
```

---

### 10. `datos` (`libs/datos.lili`) — Datos, Contadores y Gráficos (`LiliDB`)
Simplifica el trabajo numérico con `LiliDB` (encuestas, inventarios, puntajes acumulados) e incluye dibujo de barras para visualizar resultados en el Lienzo.

| Nombre | Tipo | Parámetros | Devuelve | Qué hace |
| :--- | :--- | :--- | :--- | :--- |
| `guardar_numero(tabla, clave, valor)` | Procedimiento | `tabla` (texto), `clave` (texto), `valor` (número) | — | Guarda un número en `LiliDB` convertido automáticamente a texto. |
| `obtener_numero(tabla, clave, defecto)` | Función | `tabla` (texto), `clave` (texto), `defecto` (número) | Número | Lee el número guardado o devuelve `defecto` si la clave no existe. |
| `incrementar_contador(tabla, clave, paso)` | Función | `tabla` (texto), `clave` (texto), `paso` (número) | Número | Suma `paso` al contador persistente en `LiliDB` y devuelve el nuevo total. |
| `reiniciar_contador(tabla, clave)` | Procedimiento | `tabla` (texto), `clave` (texto) | — | Establece el contador en `"0"`. |
| `guardar_si_no_existe(tabla, clave, valor)` | Procedimiento | `tabla` (texto), `clave` (texto), `valor` (texto) | — | Guarda el registro solo si la clave todavía no existe en la tabla. |
| `dibujar_barra_dato(pos_x, pos_y, valor, escala, color_barra)` | Procedimiento | `pos_x`, `pos_y`, `valor`, `escala` (números), `color_barra` (texto) | — | Dibuja una barra vertical proporcional en el Lienzo de Lili. |

**Ejemplo:**
```text
importar "datos"

db_limpiar("encuesta")
votos_perro = incrementar_contador("encuesta", "perro", 3)
votos_gato = incrementar_contador("encuesta", "gato", 2)

mostrar "Perro: " + votos_perro + " | Gato: " + votos_gato
dibujar_barra_dato(-60, -80, votos_perro, 25, "azul")
dibujar_barra_dato(10, -80, votos_gato, 25, "naranja")
```

---

## Cómo crear tu propia librería `.lili`

1. Crea un archivo con extensión `.lili` (por ejemplo `mi_libreria.lili`) que contenga únicamente definiciones de `procedimiento` y `función` (y opcionalmente otros `importar`).
2. **Buena práctica para compatibilidad con C:** asegura el tipo de cada parámetro desde la primera línea de la función (por ejemplo `x = valor * 1` para números, o `t = cadena + ""` para texto) y evita cambiar el tipo de una misma variable dentro del bloque.
3. Adjunta el archivo desde **Más ▾ → 📦 Librerías → Subir `.lili`** en el IDE, o cárgalo en HTML con `data-libs="mi_libreria.lili"`.
4. Úsalo en tu programa escribiendo:
   ```text
   importar "mi_libreria.lili"
   ```
