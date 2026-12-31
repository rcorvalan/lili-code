/**
 * ============================================================================
 * LILI CODE — Catálogo Pedagógico de Ejemplos y Proyectos (examples/catalog.js)
 * ============================================================================
 * Organizado en tres niveles para acompañar una secuencia didáctica real:
 *  1. Ejemplos paso a paso (conceptos individuales).
 *  2. Proyectos completos de aula (integran funciones, procedimientos,
 *     tortuga gráfica y el motor de base de datos LiliDB).
 *  3. Juegos clásicos e hitos históricos reales (Nimatron 1940, OXO/EDSAC 1952,
 *     órbita NASA Mercury 1962 y computadora Apolo 11 AGC 1969).
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const EXAMPLES_CATALOG = [
    // ========================================================================
    // NIVEL 1: CONCEPTOS PASO A PASO
    // ========================================================================
    {
      id: 'hola-variables',
      group: 'Paso a paso',
      title: '1. Hola Mundo y Variables',
      badge: 'Inicial',
      description: 'Muestra mensajes, usa variables con ñ y tildes, y realiza cuentas básicas.',
      code: `// ¡Bienvenido a Lili Code!
// Haz clic en cualquier línea para ver cómo se traduce a otros lenguajes.

nombre = "Sofía"
año_actual = 2026
edad = 12

mostrar "¡Hola, " + nombre + "!"
mostrar "Tienes " + edad + " años en el año " + año_actual
mostrar "Dentro de 5 años tendrás: " + (edad + 5)`
    },
    {
      id: 'preguntar-decisiones',
      group: 'Paso a paso',
      title: '2. Preguntar y Decisiones (si / sino)',
      badge: 'Condicionales',
      description: 'Interactúa con el usuario usando preguntar y toma decisiones con si, sino si y sino.',
      code: `// Preguntamos datos y tomamos decisiones
nombre = preguntar "¿Cómo te llamas?"
edad = a_numero(preguntar "¿Cuántos años tienes?")

mostrar "Hola " + nombre + ", revisemos tu categoría:"

si edad < 11
  mostrar "Categoría: Exploradores Junior"
sino si edad <= 14
  mostrar "Categoría: Creadores de Código"
sino
  mostrar "Categoría: Desarrolladores Avanzados"
fin`
    },
    {
      id: 'bucles-repetir-mientras',
      group: 'Paso a paso',
      title: '3. Bucles (repetir y mientras)',
      badge: 'Repeticiones',
      description: 'Compara cuándo usar "repetir N veces" y cuándo usar "mientras".',
      code: `// Bucle 1: cuando sabemos cuántas veces repetir
mostrar "--- Tabla del 7 ---"
numero = 1
repetir 5 veces
  mostrar "7 x " + numero + " = " + (7 * numero)
  numero = numero + 1
fin

// Bucle 2: cuenta regresiva con "mientras"
mostrar "--- Despegue ---"
cuenta = 3
mientras cuenta > 0
  mostrar "Faltan " + cuenta + "..."
  cuenta = cuenta - 1
fin
mostrar "¡Despegue exitoso!"`
    },
    {
      id: 'tortuga-estrella',
      group: 'Paso a paso',
      title: '4. Dibujo en el Lienzo con Lili',
      badge: 'Gráficos',
      description: 'Mueve a Lili para dibujar un cuadrado y una estrella, saltar dejando huellas y ladrar un saludo.',
      code: `// Dibujemos figuras geométricas guiando a Lili por el lienzo
limpiar_lienzo
grosor_lapiz 3

// Primero un cuadrado azul a la izquierda
levantar_lapiz
ir_a(-150, -40)
bajar_lapiz
color "azul"

repetir 4 veces
  avanzar 90
  girar_izquierda 90
fin

// Lili salta hacia la derecha sin dibujar línea (dejando su huella)
saltar 170
color "rojo"

// Ahora dibuja una estrella de 5 puntas
repetir 5 veces
  avanzar 110
  girar_derecha 144
fin

ladrar "¡Arte listo!"
mostrar "¡Dibujo terminado! Mira a Lili en el lienzo."`
    },
    {
      id: 'funciones-vs-procedimientos',
      group: 'Paso a paso',
      title: '5. Funciones vs Procedimientos',
      badge: 'Modularidad',
      description: 'Aprende la diferencia entre un procedimiento (hace una acción) y una función (calcula y devuelve).',
      code: `// Un PROCEDIMIENTO ejecuta una acción (no usa devolver con valor)
procedimiento mostrar_banner(titulo)
  mostrar "=============================="
  mostrar "  " + mayusculas(titulo)
  mostrar "=============================="
fin

// Una FUNCIÓN calcula y DEVUELVE un resultado
función promedio_tres(n1, n2, n3)
  suma = n1 + n2 + n3
  devolver redondear(suma / 3)
fin

mostrar_banner("Boletín de Notas")
final_mate = promedio_tres(60, 65, 70)
mostrar "Promedio redondeado: " + final_mate

si final_mate >= 60 y no (final_mate == 0)
  mostrar "¡Aprobado con excelente nota!"
fin`
    },
    {
      id: 'lilidb-basico',
      group: 'Paso a paso',
      title: '6. Base de Datos LiliDB',
      badge: 'Datos',
      description: 'Guarda, consulta, cuenta y muestra registros en el motor de base de datos local.',
      code: `// LiliDB guarda tus datos en tablas locales
// ¡Mira la pestaña "Base de Datos" al ejecutar!

db_limpiar("inventario")

db_guardar("inventario", "Manzanas", 25)
db_guardar("inventario", "Naranjas", 18)
db_guardar("inventario", "Plátanos", 30)

mostrar "Total de frutas distintas: " + db_contar("inventario")

si db_existe("inventario", "Manzanas")
  cantidad = a_numero(db_obtener("inventario", "Manzanas"))
  mostrar "Hay " + cantidad + " manzanas en bodega."
fin

// Actualizamos un registro y mostramos toda la tabla
db_guardar("inventario", "Manzanas", 29)
db_mostrar("inventario")`
    },

    // ========================================================================
    // NIVEL 2: PROYECTOS COMPLETOS PARA EL AULA
    // ========================================================================
    {
      id: 'proyecto-arte-mandala',
      group: 'Proyectos completos',
      title: 'Proyecto 1: Estudio de Arte Geométrico (Mandala)',
      badge: 'Proyecto Gráfico',
      description: 'Combina procedimientos con parámetros, bucles anidados y paleta de colores para crear un mandala.',
      code: `// PROYECTO 1: Estudio de Arte Geométrico
// Creamos nuestro propio procedimiento para dibujar cualquier polígono

procedimiento poligono(lados, largo)
  angulo = 360 / lados
  repetir lados veces
    avanzar largo
    girar_derecha angulo
  fin
fin

procedimiento dibujar_mandala(petalos, tamaño)
  giro = 360 / petalos
  paso = 1
  repetir petalos veces
    si paso % 3 == 1
      color "morado"
    sino si paso % 3 == 2
      color "celeste"
    sino
      color "rosa"
    fin
    poligono(6, tamaño)
    girar_derecha giro
    paso = paso + 1
  fin
fin

limpiar_lienzo
grosor_lapiz 2
dibujar_mandala(12, 55)
mostrar "Mandala de 12 hexágonos generado con éxito."`
    },
    {
      id: 'proyecto-mascotas-db',
      group: 'Proyectos completos',
      title: 'Proyecto 2: Registro Veterinario con Base de Datos',
      badge: 'Proyecto BD',
      description: 'Mini sistema que registra mascotas con procedimientos propios, funciones de búsqueda y LiliDB.',
      code: `// PROYECTO 2: Registro Veterinario de Mascotas
// Usa procedimientos, funciones y la base de datos LiliDB

procedimiento registrar_mascota(nombre, especie, edad)
  ficha = especie + " (" + edad + " años)"
  db_guardar("mascotas", nombre, ficha)
  mostrar "Registrado: " + nombre + " -> " + ficha
fin

función buscar_ficha(nombre)
  si db_existe("mascotas", nombre)
    devolver db_obtener("mascotas", nombre)
  sino
    devolver "No se encontró esa mascota"
  fin
fin

db_limpiar("mascotas")
registrar_mascota("Luna", "Perro", 4)
registrar_mascota("Michi", "Gato", 2)
registrar_mascota("Coco", "Loro", 7)

mostrar ""
mostrar "Buscando a Michi: " + buscar_ficha("Michi")
mostrar "Buscando a Rex: " + buscar_ficha("Rex")
mostrar ""
db_mostrar("mascotas")`
    },
    {
      id: 'proyecto-adivina-record',
      group: 'Proyectos completos',
      title: 'Proyecto 3: Juego Adivina el Número + Récord en BD',
      badge: 'Videojuego',
      description: 'Elige un número secreto al azar y guarda en la base de datos el récord de menos intentos.',
      code: `// PROYECTO 3: Juego "Adivina el Número" con Récord Histórico
// ¡Los récords quedan guardados en la Base de Datos aunque cierres la página!

jugador = preguntar "¿Cuál es tu nombre, jugador/a?"
secreto = azar(1, 20)
intentos = 0
adivinado = falso

mostrar "¡Hola " + jugador + "! Pensé un número del 1 al 20."

mientras no adivinado
  intento = a_numero(preguntar "Escribe tu número (1 al 20):")
  intentos = intentos + 1

  si intento == secreto
    adivinado = verdadero
    mostrar "¡Correcto! Lo lograste en " + intentos + " intentos."
  sino si intento < secreto
    mostrar "Pista: mi número secreto es MÁS GRANDE."
  sino
    mostrar "Pista: mi número secreto es MÁS PEQUEÑO."
  fin
fin

// Revisamos en LiliDB si superó su mejor marca personal
si db_existe("records_adivina", jugador)
  mejor_anterior = a_numero(db_obtener("records_adivina", jugador))
  si intentos < mejor_anterior
    mostrar "¡NUEVO RÉCORD PERSONAL! Superaste tu marca de " + mejor_anterior
    db_guardar("records_adivina", jugador, intentos)
  sino
    mostrar "Tu mejor récord sigue siendo: " + mejor_anterior + " intentos."
  fin
sino
  db_guardar("records_adivina", jugador, intentos)
  mostrar "¡Primer récord registrado a tu nombre!"
fin

db_mostrar("records_adivina")`
    },
    {
      id: 'proyecto-trivia-aula',
      group: 'Proyectos completos',
      title: 'Proyecto 4: Trivia de Ciencias con Tabla de Puntajes',
      badge: 'Educativo',
      description: 'Evalúa respuestas sin importar mayúsculas, dibuja una medalla si apruebas y guarda puntajes.',
      code: `// PROYECTO 4: Trivia Interactiva + Medalla con Tortuga + LiliDB

función evaluar_pregunta(enunciado, correcta)
  resp = minusculas(preguntar(enunciado))
  si resp == minusculas(correcta)
    mostrar "¡Muy bien! (+10 puntos)"
    devolver 10
  sino
    mostrar "Casi... La respuesta era: " + correcta
    devolver 0
  fin
fin

procedimiento dibujar_medalla(color_medalla)
  limpiar_lienzo
  grosor_lapiz 4
  color color_medalla
  repetir 18 veces
    avanzar 45
    retroceder 45
    girar_derecha 20
  fin
fin

alumno = preguntar "Nombre del participante:"
puntos = 0

puntos = puntos + evaluar_pregunta("1) ¿Cuál es el planeta rojo?", "marte")
puntos = puntos + evaluar_pregunta("2) ¿Cuánto es la raíz cuadrada de 49?", "7")
puntos = puntos + evaluar_pregunta("3) ¿Qué gas respiramos para vivir?", "oxigeno")

mostrar ""
mostrar "Puntaje final de " + alumno + ": " + puntos + " / 30"
db_guardar("puntajes_trivia", alumno, puntos + " pts")

si puntos >= 20
  dibujar_medalla("dorado")
  mostrar "¡Ganaste una medalla dorada en el lienzo!"
sino
  dibujar_medalla("celeste")
  mostrar "¡Ganaste una medalla de participación en el lienzo!"
fin

db_mostrar("puntajes_trivia")`
    },
    {
      id: 'proyecto-librerias-modulares',
      group: 'Proyectos completos',
      title: 'Proyecto 5: Arte y Récords con Librerías (importar)',
      badge: 'Librerías .lili',
      description: 'Importa las librerías estándar "geometria", "matematicas" y "juegos" para reutilizar funciones.',
      code: `// PROYECTO 5: Programación Modular con Librerías (.lili)
// Con "importar" puedes reutilizar funciones de librerías estándar o propias

importar "geometria"
importar "matematicas"
importar "juegos"

dado1 = lanzar_dado(6)
dado2 = lanzar_dado(6)
media = promedio(dado1, dado2)

mostrar "Dados lanzados: " + dado1 + " y " + dado2
mostrar "Promedio: " + media + " | ¿Suma par?: " + es_par(dado1 + dado2)

guardar_record("torneo_dados", "Valeria", dado1 + dado2)
mostrar "Mejor récord de Valeria: " + obtener_record("torneo_dados", "Valeria")

limpiar_lienzo
grosor_lapiz 3
color "morado"
estrella(95)
saltar 85
color "turquesa"
poligono(6, 38)
ladrar "¡Librerías listas!"`
    },

    // ========================================================================
    // NIVEL 3: JUEGOS CLÁSICOS Y CÓDIGO HISTÓRICO REAL (COMPUTACIÓN Y NASA)
    // ========================================================================
    {
      id: 'clasico-nimatron-1940',
      group: 'Juegos Clásicos y Código Histórico Real',
      title: 'Clásico 1 (1940): Nim de los 21 Cerillos — Máquina Nimatron',
      badge: 'Juego 1940',
      description: 'Uno de los primeros juegos electrónicos de la historia (Edward Condon, 1940). Dibuja los cerillos en vivo y juega con su algoritmo real de módulo 4.',
      code: `// ============================================================================
// CLÁSICO HISTÓRICO (1940): NIM DE LOS 21 CERILLOS — MÁQUINA "NIMATRON"
// ============================================================================
// En 1940, el físico Edward Condon presentó en Nueva York el "Nimatron",
// una máquina de una tonelada que ganó más de 90.000 partidas usando este
// mismo algoritmo matemático real de restos de división (módulo 4).
//
// Regla: Hay 21 cerillos. Por turnos toma 1, 2 o 3. ¡Quien tome el último gana!
// Pista: Mira jugada_nimatron() en Python o C para descubrir cómo vencerla.

procedimiento dibujar_cerillos(cantidad)
  limpiar_lienzo
  indice = 0
  mientras indice < cantidad
    pos_x = -190 + (indice * 19)

    // Palito de madera del cerillo
    levantar_lapiz
    ir_a(pos_x, -55)
    bajar_lapiz
    grosor_lapiz 5
    color "dorado"
    ir_a(pos_x, 35)

    // Cabeza roja del fósforo
    grosor_lapiz 9
    color "rojo"
    ir_a(pos_x, 47)

    indice = indice + 1
  fin

  levantar_lapiz
  ir_a(0, -115)
  si cantidad > 0
    ladrar "Quedan " + a_texto(cantidad) + " cerillos"
  sino
    ladrar "¡Mesa limpia!"
  fin
fin

// Algoritmo matemático original de Nimatron (1940) / Nimrod (1951):
// Busca dejar siempre al rival un múltiplo exacto de 4 (16, 12, 8, 4, 0).
función jugada_nimatron(restantes)
  resto = (restantes * 1) % 4
  si resto == 0
    devolver minimo(restantes, azar(1, 3))
  sino
    devolver resto
  fin
fin

procedimiento sumar_victoria_nim(ganador)
  actual = 0
  si db_existe("marcador_nim", ganador)
    actual = a_numero(db_obtener("marcador_nim", ganador))
  fin
  db_guardar("marcador_nim", ganador, actual + 1)
fin

mostrar "=============================================="
mostrar "  NIMATRON (1940) — JUEGO DE LOS 21 CERILLOS"
mostrar "=============================================="
mostrar "Regla: Toma 1, 2 o 3 cerillos por turno."
mostrar "¡Quien se lleve el ÚLTIMO cerillo gana!"
mostrar ""

cerillos = 21
turno_humano = verdadero
dibujar_cerillos(cerillos)

mientras cerillos > 0
  si turno_humano
    max_permitido = minimo(3, cerillos)
    elegidos = a_numero(preguntar "Quedan " + a_texto(cerillos) + ". ¿Cuántos tomas (1 a " + a_texto(max_permitido) + ")?")

    si elegidos < 1 o elegidos > max_permitido
      mostrar "Jugada no válida: debes elegir entre 1 y " + max_permitido + "."
    sino
      cerillos = cerillos - elegidos
      mostrar "-> Tú retiraste " + elegidos + ". Quedan: " + cerillos
      dibujar_cerillos(cerillos)

      si cerillos == 0
        mostrar ""
        mostrar "¡INCREÍBLE! ¡Descubriste el invariante matemático y venciste a Nimatron!"
        ladrar "¡Me ganaste con matemáticas!"
        sumar_victoria_nim("Estudiante")
      sino
        turno_humano = falso
      fin
    fin
  sino
    tomados_ia = jugada_nimatron(cerillos)
    cerillos = cerillos - tomados_ia
    mostrar "-> Nimatron (Lili) retira " + tomados_ia + ". Quedan: " + cerillos
    dibujar_cerillos(cerillos)

    si cerillos == 0
      mostrar ""
      mostrar "Nimatron tomó el último cerillo y gana la partida."
      mostrar "Consejo: inspecciona la función jugada_nimatron() para descubrir su truco."
      ladrar "¡Ganó el algoritmo de 1940!"
      sumar_victoria_nim("Nimatron_1940")
    sino
      turno_humano = verdadero
    fin
  fin
fin

mostrar ""
db_mostrar("marcador_nim")`
    },
    {
      id: 'clasico-oxo-edsac-1952',
      group: 'Juegos Clásicos y Código Histórico Real',
      title: 'Clásico 2 (1952): OXO / Tres en Raya Gráfico — Computadora EDSAC',
      badge: 'Juego 1952',
      description: 'El primer videojuego con pantalla gráfica del mundo (A. S. Douglas, Cambridge, 1952). Usa LiliDB como memoria de 9 celdas y dibuja X y O en el lienzo.',
      code: `// ============================================================================
// CLÁSICO HISTÓRICO (1952): "OXO" — EL PRIMER VIDEOJUEGO GRÁFICO DEL MUNDO
// ============================================================================
// En 1952, Alexander S. Douglas programó "OXO" (Tres en Raya / El Gato) en la
// computadora de tubos de vacío EDSAC de la Universidad de Cambridge.
// Aquí LiliDB actúa como las 9 celdas de memoria de EDSAC y el Lienzo de Lili
// recrea su tubo de rayos catódicos dibujando cada X y cada O en tiempo real.

función leer_celda(casilla)
  devolver db_obtener("edsac_oxo", a_texto(casilla * 1))
fin

procedimiento escribir_celda(casilla, ficha)
  db_guardar("edsac_oxo", a_texto(casilla * 1), ficha + "")
fin

función centro_x(casilla)
  c = casilla * 1
  si c == 1 o c == 4 o c == 7
    devolver -90
  sino si c == 2 o c == 5 o c == 8
    devolver 0
  sino
    devolver 90
  fin
fin

función centro_y(casilla)
  c = casilla * 1
  si c <= 3
    devolver 90
  sino si c <= 6
    devolver 0
  sino
    devolver -90
  fin
fin

procedimiento dibujar_simbolo(casilla, ficha)
  cx = centro_x(casilla)
  cy = centro_y(casilla)
  grosor_lapiz 4

  si ficha == "X"
    color "rojo"
    levantar_lapiz
    ir_a(cx - 24, cy - 24)
    bajar_lapiz
    ir_a(cx + 24, cy + 24)
    levantar_lapiz
    ir_a(cx - 24, cy + 24)
    bajar_lapiz
    ir_a(cx + 24, cy - 24)
  sino si ficha == "O"
    color "azul"
    levantar_lapiz
    ir_a(cx + 26, cy)
    bajar_lapiz
    ir_a(cx + 18, cy + 18)
    ir_a(cx, cy + 26)
    ir_a(cx - 18, cy + 18)
    ir_a(cx - 26, cy)
    ir_a(cx - 18, cy - 18)
    ir_a(cx, cy - 26)
    ir_a(cx + 18, cy - 18)
    ir_a(cx + 26, cy)
  fin
fin

procedimiento redibujar_pantalla_crt()
  limpiar_lienzo
  grosor_lapiz 3
  color "negro"

  levantar_lapiz
  ir_a(-45, 135)
  bajar_lapiz
  ir_a(-45, -135)
  levantar_lapiz
  ir_a(45, 135)
  bajar_lapiz
  ir_a(45, -135)

  levantar_lapiz
  ir_a(-135, 45)
  bajar_lapiz
  ir_a(135, 45)
  levantar_lapiz
  ir_a(-135, -45)
  bajar_lapiz
  ir_a(135, -45)

  pos = 1
  repetir 9 veces
    valor = leer_celda(pos)
    si valor == "X" o valor == "O"
      dibujar_simbolo(pos, valor)
    fin
    pos = pos + 1
  fin

  levantar_lapiz
  ir_a(0, -155)
fin

procedimiento mostrar_tablero_consola()
  f1 = leer_celda(1) + " | " + leer_celda(2) + " | " + leer_celda(3)
  f2 = leer_celda(4) + " | " + leer_celda(5) + " | " + leer_celda(6)
  f3 = leer_celda(7) + " | " + leer_celda(8) + " | " + leer_celda(9)
  mostrar "  " + f1
  mostrar " ---+---+---"
  mostrar "  " + f2
  mostrar " ---+---+---"
  mostrar "  " + f3
fin

función linea_ganadora(a, b, c, ficha)
  devolver leer_celda(a) == ficha y leer_celda(b) == ficha y leer_celda(c) == ficha
fin

función hay_victoria(ficha)
  f = ficha + ""
  si linea_ganadora(1, 2, 3, f) o linea_ganadora(4, 5, 6, f) o linea_ganadora(7, 8, 9, f)
    devolver verdadero
  fin
  si linea_ganadora(1, 4, 7, f) o linea_ganadora(2, 5, 8, f) o linea_ganadora(3, 6, 9, f)
    devolver verdadero
  fin
  si linea_ganadora(1, 5, 9, f) o linea_ganadora(3, 5, 7, f)
    devolver verdadero
  fin
  devolver falso
fin

función celda_libre(casilla)
  v = leer_celda(casilla)
  devolver v != "X" y v != "O"
fin

función buscar_jugada_decisiva(ficha)
  candidata = 1
  elegida = 0
  mientras candidata <= 9 y elegida == 0
    si celda_libre(candidata)
      original = leer_celda(candidata)
      escribir_celda(candidata, ficha)
      si hay_victoria(ficha)
        elegida = candidata
      fin
      escribir_celda(candidata, original)
    fin
    candidata = candidata + 1
  fin
  devolver elegida
fin

función elegir_jugada_edsac()
  ganar = buscar_jugada_decisiva("O")
  si ganar > 0
    devolver ganar
  fin

  bloquear = buscar_jugada_decisiva("X")
  si bloquear > 0
    devolver bloquear
  fin

  si celda_libre(5)
    devolver 5
  fin
  si celda_libre(1)
    devolver 1
  fin
  si celda_libre(3)
    devolver 3
  fin
  si celda_libre(7)
    devolver 7
  fin
  si celda_libre(9)
    devolver 9
  fin

  borde = 2
  mientras borde <= 8
    si celda_libre(borde)
      devolver borde
    fin
    borde = borde + 2
  fin
  devolver 1
fin

db_limpiar("edsac_oxo")
i = 1
repetir 9 veces
  escribir_celda(i, a_texto(i))
  i = i + 1
fin

mostrar "=================================================="
mostrar "  OXO (EDSAC, 1952) — PRIMER VIDEOJUEGO GRÁFICO"
mostrar "=================================================="
mostrar "Tú juegas con X (rojo) • EDSAC juega con O (azul)"
mostrar ""

redibujar_pantalla_crt()
ladrar "EDSAC 1952 lista"

turnos = 0
terminado = falso

mientras no terminado y turnos < 9
  mostrar_tablero_consola()
  casilla = a_numero(preguntar "Elige una casilla libre (1 al 9):")

  si casilla < 1 o casilla > 9
    mostrar "Escribe un número entre 1 y 9."
  sino si no celda_libre(casilla)
    mostrar "Esa casilla ya está ocupada. Elige otra."
  sino
    escribir_celda(casilla, "X")
    turnos = turnos + 1
    redibujar_pantalla_crt()

    si hay_victoria("X")
      terminado = verdadero
      mostrar_tablero_consola()
      mostrar "¡VICTORIA! Lograste vencer al algoritmo OXO de 1952."
      ladrar "¡Ganaste con tres X!"
    sino si turnos < 9
      jugada_ia = elegir_jugada_edsac()
      escribir_celda(jugada_ia, "O")
      turnos = turnos + 1
      mostrar "-> Computadora EDSAC marca O en la casilla " + jugada_ia
      redibujar_pantalla_crt()

      si hay_victoria("O")
        terminado = verdadero
        mostrar_tablero_consola()
        mostrar "La computadora EDSAC (1952) completó tres O en línea."
        ladrar "¡Tres en línea para EDSAC!"
      fin
    fin
  fin
fin

si no terminado
  mostrar_tablero_consola()
  mostrar "¡EMPATE PERFECTO! Igual que contra la EDSAC original en Cambridge."
  ladrar "¡Empate táctico!"
fin`
    },
    {
      id: 'historia-nasa-mercury-1962',
      group: 'Juegos Clásicos y Código Histórico Real',
      title: 'NASA 1 (1962): Órbita de Katherine Johnson — Método de Euler (Mercury)',
      badge: 'NASA 1962',
      description: 'Ejecución directa: integra paso a paso la Gravedad de Newton como el IBM 7090 de la NASA para trazar la órbita y el amerizaje de la cápsula Friendship 7.',
      code: `// ============================================================================
// HISTORIA NASA (1962): ÓRBITA DE KATHERINE JOHNSON — MÉTODO DE EULER
// ============================================================================
// En 1962, antes de despegar en la cápsula Friendship 7 (Mercury-Atlas 6),
// el astronauta John Glenn pidió que la matemática de la NASA Katherine Johnson
// verificara las ecuaciones orbitales de la computadora IBM 7090.
//
// Aquí NO hay ningún círculo prefabricado: Lili aplica en cada paso la Ley de
// Gravitación de Newton (a = -mu * pos / r^3) con el Método de Euler, haciendo
// emerger sola la elipse orbital, las leyes de Kepler y la reentrada al mar.

procedimiento dibujar_planeta_tierra(radio_tierra)
  r_atm = radio_tierra + 7
  paso_atm = (2 * 3.141593 * r_atm) / 36
  levantar_lapiz
  ir_a(0, 0 - r_atm)
  bajar_lapiz
  color "celeste"
  grosor_lapiz 2
  girar_izquierda 5
  repetir 36 veces
    avanzar paso_atm
    girar_izquierda 10
  fin
  girar_derecha 5

  paso_mar = (2 * 3.141593 * radio_tierra) / 36
  levantar_lapiz
  ir_a(0, 0 - radio_tierra)
  bajar_lapiz
  color "azul"
  grosor_lapiz 4
  girar_izquierda 5
  repetir 36 veces
    avanzar paso_mar
    girar_izquierda 10
  fin
  girar_derecha 5

  color "verde"
  grosor_lapiz 2
  levantar_lapiz
  ir_a(0 - radio_tierra, 0)
  bajar_lapiz
  ir_a(radio_tierra, 0)
fin

función distancia_al_centro(px, py)
  devolver raiz((px * px) + (py * py))
fin

limpiar_lienzo
radio_planeta = 36
dibujar_planeta_tierra(radio_planeta)

// Parámetros físicos orbitales (mu = G * Masa_Tierra a escala del lienzo)
mu = 3200
dt = 0.8

// Inserción orbital de la cápsula Friendship 7 en el perigeo
pos_x = 95
pos_y = 0
vel_x = 0
vel_y = 6.45

perigeo = distancia_al_centro(pos_x, pos_y)
apogeo = perigeo
vel_max = vel_y
vel_min = vel_y

mostrar "======================================================"
mostrar "  NASA LANGLEY (1962) — INTEGRACIÓN ORBITAL DE EULER"
mostrar "  Misión: Mercury-Atlas 6 (Cápsula Friendship 7)"
mostrar "======================================================"
mostrar "1) Iniciando inserción orbital con Gravedad de Newton..."

levantar_lapiz
ir_a(pos_x, pos_y)
bajar_lapiz
grosor_lapiz 2.5

// Fase 1: Órbita completa (195 pasos de integración numérica de Euler)
paso = 1
repetir 195 veces
  r = distancia_al_centro(pos_x, pos_y)
  rapidez = distancia_al_centro(vel_x, vel_y)

  perigeo = minimo(perigeo, r)
  apogeo = maximo(apogeo, r)
  vel_max = maximo(vel_max, rapidez)
  vel_min = minimo(vel_min, rapidez)

  // Aceleración gravitatoria vectorial de Newton
  r_cubo = r * r * r
  acel_x = ((0 - mu) * pos_x) / r_cubo
  acel_y = ((0 - mu) * pos_y) / r_cubo

  // Integración simpléctica de Euler
  vel_x = vel_x + (acel_x * dt)
  vel_y = vel_y + (acel_y * dt)
  pos_x = pos_x + (vel_x * dt)
  pos_y = pos_y + (vel_y * dt)

  si rapidez > 5.8
    color "naranja"
  sino
    color "morado"
  fin
  ir_a(pos_x, pos_y)
  paso = paso + 1
fin

mostrar "   -> Radio de Perigeo (punto más cercano): " + redondear(perigeo) + " u"
mostrar "   -> Radio de Apogeo  (punto más lejano) : " + redondear(apogeo) + " u"
mostrar "   -> Ley de Kepler verificada: velocidad oscila entre " + redondear(vel_min) + " y " + redondear(vel_max)

// Fase 2: Encendido de retrocohetes para reentrada y amerizaje
mostrar "2) Encendiendo retrocohetes (frenado orbital del 28%)..."
vel_x = vel_x * 0.72
vel_y = vel_y * 0.72
color "rojo"
grosor_lapiz 3

pasos_reentrada = 0
r_actual = distancia_al_centro(pos_x, pos_y)

mientras pasos_reentrada < 140 y r_actual > radio_planeta
  r_cubo = r_actual * r_actual * r_actual
  acel_x = ((0 - mu) * pos_x) / r_cubo
  acel_y = ((0 - mu) * pos_y) / r_cubo

  vel_x = vel_x + (acel_x * dt)
  vel_y = vel_y + (acel_y * dt)
  pos_x = pos_x + (vel_x * dt)
  pos_y = pos_y + (vel_y * dt)

  ir_a(pos_x, pos_y)
  r_actual = distancia_al_centro(pos_x, pos_y)
  pasos_reentrada = pasos_reentrada + 1
fin

ladrar "¡Amerizaje exitoso!"
mostrar "3) ¡Amerizaje confirmado en (" + redondear(pos_x) + ", " + redondear(pos_y) + ") tras " + pasos_reentrada + " pasos de descenso!"

db_guardar("telemetria_nasa", "Mercury_Apogeo", a_texto(redondear(apogeo)) + " u")
db_guardar("telemetria_nasa", "Mercury_Perigeo", a_texto(redondear(perigeo)) + " u")
db_guardar("telemetria_nasa", "Mercury_Amerizaje", "(" + a_texto(redondear(pos_x)) + ", " + a_texto(redondear(pos_y)) + ")")
mostrar ""
db_mostrar("telemetria_nasa")`
    },
    {
      id: 'historia-nasa-apolo11-1969',
      group: 'Juegos Clásicos y Código Histórico Real',
      title: 'NASA 2 (1969): Computadora Apolo 11 (AGC Luminary y Alarma 1202)',
      badge: 'NASA 1969',
      description: 'Pilota el descenso lunar del Eagle (gravedad 1.62 m/s²) mientras el planificador de prioridades de Margaret Hamilton (MIT) filtra la histórica Alarma 1202.',
      code: `// ============================================================================
// HISTORIA NASA (1969): COMPUTADORA APOLO 11 (AGC LUMINARY) Y ALARMA 1202
// ============================================================================
// El 20 de julio de 1969, durante el descenso del módulo lunar "Eagle" (rutina
// P64 del código fuente "LUMINARY 099" dirigido por Margaret Hamilton en el MIT),
// se disparó la ALARMA 1202: el radar saturó la computadora de solo 4 KB de RAM.
//
// El planificador ejecutivo descartó las tareas secundarias del radar y salvó
// la misión manteniendo activo el motor de descenso. ¡Pilota el alunizaje!

procedimiento dibujar_escenario_lunar()
  limpiar_lienzo

  levantar_lapiz
  ir_a(-210, -125)
  bajar_lapiz
  color "gris"
  grosor_lapiz 3
  ir_a(-130, -125)
  ir_a(-115, -137)
  ir_a(-90, -137)
  ir_a(-75, -125)
  ir_a(35, -125)

  // Plataforma segura: Mar de la Tranquilidad (verde)
  color "verde"
  grosor_lapiz 5
  ir_a(165, -125)

  color "gris"
  grosor_lapiz 3
  ir_a(210, -125)
fin

procedimiento dibujar_modulo_eagle(px, py, tono)
  grosor_lapiz 2.5
  color "dorado"
  levantar_lapiz
  ir_a(px - 14, py)
  bajar_lapiz
  ir_a(px - 7, py + 10)
  ir_a(px + 7, py + 10)
  ir_a(px + 14, py)

  color tono
  levantar_lapiz
  ir_a(px - 9, py + 10)
  bajar_lapiz
  ir_a(px + 9, py + 10)
  ir_a(px + 6, py + 22)
  ir_a(px - 6, py + 22)
  ir_a(px - 9, py + 10)
fin

// Planificador Ejecutivo del AGC (inspirado en EXECUTIVE.agc de Margaret Hamilton)
función verificar_ejecutivo_agc(altitud_m, alarma_ya_vista)
  carga_cpu = 74
  si altitud_m <= 140 y no alarma_ya_vista
    carga_cpu = 118
  fin

  si carga_cpu > 100
    mostrar ""
    mostrar "  *** [AGC ALARMA 1202] SOBRECARGA EJECUTIVA (CPU " + carga_cpu + "%) ***"
    mostrar "  [MIT LUMINARY] Descartando radar secundario -> Guía P64 ACTIVA."
    mostrar "  [HOUSTON] ¡Adelante Eagle! Es alarma 1202, continúa el descenso."
    mostrar ""
    devolver verdadero
  fin
  devolver alarma_ya_vista
fin

mostrar "========================================================"
mostrar "  NASA APOLO 11 (1969) — COMPUTADORA AGC (RUTINA P64)"
mostrar "========================================================"
mostrar "Objetivo: Tocar la Luna a 3 m/s o menos sin agotar combustible."
mostrar "Gravedad lunar real: 1.62 m/s² | Potencia 2 casi mantiene el vuelo."
mostrar ""

comandante = preguntar "Nombre del comandante de misión:"
si comandante == ""
  comandante = "Armstrong"
fin

dibujar_escenario_lunar()

gravedad_lunar = 1.62
dt = 2
tiempo = 0
altitud = 240
velocidad = 18
combustible = 140
alarma_1202_resuelta = falso

graf_x = -180
graf_y = -125 + (altitud * 1.05)
levantar_lapiz
ir_a(graf_x, graf_y)
bajar_lapiz
grosor_lapiz 3

mientras altitud > 0
  alarma_1202_resuelta = verificar_ejecutivo_agc(altitud, alarma_1202_resuelta)

  mostrar "[T+" + tiempo + "s] Altitud: " + redondear(altitud) + " m | Caída: " + redondear(velocidad) + " m/s | Combustible: " + combustible + " kg"

  potencia_motor = 0
  si combustible > 0
    potencia_motor = a_numero(preguntar "Potencia del motor DPS (0=apagado, 2=sostener, 5=frenado máx):")
    potencia_motor = minimo(5, maximo(0, redondear(potencia_motor)))
    gasto = potencia_motor * 4
    si gasto > combustible
      potencia_motor = redondear(combustible / 4)
      gasto = combustible
    fin
    combustible = combustible - gasto
  sino
    mostrar "¡Sin combustible! Caída libre bajo gravedad lunar..."
  fin

  empuje = potencia_motor * 0.85
  aceleracion_neta = gravedad_lunar - empuje
  velocidad_nueva = velocidad + (aceleracion_neta * dt)
  velocidad_media = (velocidad + velocidad_nueva) / 2
  altitud = altitud - (velocidad_media * dt)
  velocidad = velocidad_nueva
  tiempo = tiempo + dt

  si altitud < 0
    altitud = 0
  fin

  si velocidad <= 4
    color "verde"
  sino si velocidad <= 9
    color "naranja"
  sino
    color "rojo"
  fin

  graf_x = minimo(160, -180 + (tiempo * 10))
  graf_y = -125 + (altitud * 1.05)
  ir_a(graf_x, graf_y)
fin

vel_impacto = maximo(0, redondear(velocidad))
mostrar ""
mostrar "=== CONTACTO LUNAR A " + vel_impacto + " m/s ==="

resultado = ""
si velocidad <= 3.5
  resultado = "Alunizaje perfecto (" + a_texto(vel_impacto) + " m/s)"
  dibujar_modulo_eagle(graf_x, -125, "azul")
  ladrar "¡El Eagle ha alunizado!"
  mostrar "¡HISTÓRICO! Houston, aquí Base Tranquilidad. ¡El Eagle ha alunizado!"
sino si velocidad <= 6.5
  resultado = "Alunizaje brusco a salvo (" + a_texto(vel_impacto) + " m/s)"
  dibujar_modulo_eagle(graf_x, -125, "naranja")
  ladrar "¡A salvo en la Luna!"
  mostrar "Aterrizaje brusco, pero los amortiguadores del Eagle resistieron."
sino
  resultado = "Impacto fuerte (" + a_texto(vel_impacto) + " m/s)"
  dibujar_modulo_eagle(graf_x, -125, "rojo")
  ladrar "¡Demasiado rápido!"
  mostrar "Impacto demasiado rápido. ¡Intenta frenar antes con potencia 4 o 5!"
fin

db_guardar("bitacora_apolo11", comandante, resultado)
mostrar ""
db_mostrar("bitacora_apolo11")`
    }
  ];

  const exported = { EXAMPLES_CATALOG };
  LiliCode.Examples = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
