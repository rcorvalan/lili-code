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
    },

    // ========================================================================
    // NIVEL 4: CURSO COMPLETO DE PROGRAMACIÓN EN LENGUAJE LILI (10 MÓDULOS)
    // ========================================================================
    {
      id: "curso-academia-interactiva",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "academia_lili.lili",
      title: "🎓 Academia Interactiva Completa (Menú 10 Módulos + Examen)",
      badge: "Academia Lili",
      description: "Curso interactivo 100 % programado en Lili con teoría, animaciones en Lienzo, retos con pistas, progreso en LiliDB y Diploma.",
      code: "// ============================================================================\n// ACADEMIA LILI CODE — CURSO COMPLETO E INTERACTIVO EN LENGUAJE LILI\n// ============================================================================\n// Programa tutor 100 % escrito en lenguaje Lili (.lili).\n// Incluye 10 módulos progresivos con demostraciones gráficas en el Lienzo,\n// retos evaluados con pistas, progreso persistente en LiliDB, Sala de Trofeos\n// y Examen Final con Diploma de Graduación.\n//\n// Compatible con JavaScript, Python, PHP y C (tipado estático estricto).\n// ============================================================================\n\nimportar \"geometria\"\nimportar \"matematicas\"\nimportar \"juegos\"\nimportar \"academia\"\n\nfunción etiqueta_estado_modulo(numero_mod)\n  num = numero_mod * 1\n  si modulo_esta_aprobado(num)\n    devolver \"[✓ \" + a_texto(obtener_puntos_modulo(num)) + \"/10]\"\n  fin\n  devolver \"[  pendiente ]\"\nfin\n\nprocedimiento mostrar_menu_academia(estudiante)\n  est = estudiante + \"\"\n  hechos = contar_modulos_aprobados(10)\n  puntos = sumar_puntos_curso(10)\n\n  limpiar_lienzo\n  dibujar_barra_progreso_curso(hechos, 10)\n\n  mostrar \"\"\n  mostrar \"========================================================\"\n  mostrar \"  🐾 ACADEMIA LILI CODE — CURSO DE PROGRAMACIÓN EN LILI\"\n  mostrar \"========================================================\"\n  mostrar \"  Estudiante: \" + est + \" | Avance: \" + a_texto(hechos) + \"/10 módulos | Puntos: \" + a_texto(puntos)\n  mostrar \"--------------------------------------------------------\"\n  mostrar \"   1. \" + etiqueta_estado_modulo(1) + \" Algoritmos, secuencia y primeros pasos\"\n  mostrar \"   2. \" + etiqueta_estado_modulo(2) + \" Variables, tipos de datos y preguntar\"\n  mostrar \"   3. \" + etiqueta_estado_modulo(3) + \" Matemáticas, módulo (%), azar y texto\"\n  mostrar \"   4. \" + etiqueta_estado_modulo(4) + \" Lógica booleana y decisiones (si/sino)\"\n  mostrar \"   5. \" + etiqueta_estado_modulo(5) + \" Ciclos repetir y geometría cartesiana\"\n  mostrar \"   6. \" + etiqueta_estado_modulo(6) + \" Ciclos mientras, contadores y validación\"\n  mostrar \"   7. \" + etiqueta_estado_modulo(7) + \" Procedimientos vs Funciones (devolver)\"\n  mostrar \"   8. \" + etiqueta_estado_modulo(8) + \" Librerías modulares (.lili e importar)\"\n  mostrar \"   9. \" + etiqueta_estado_modulo(9) + \" Bases de datos y CRUD con LiliDB\"\n  mostrar \"  10. \" + etiqueta_estado_modulo(10) + \" Puente profesional a JS, Python, PHP y C\"\n  mostrar \"--------------------------------------------------------\"\n  mostrar \"  11. 🎓 Examen Final Integrador y Diploma de Graduación\"\n  mostrar \"  12. 🏆 Mi Libreta de Calificaciones y Sala de Trofeos\"\n  mostrar \"  13. ⚙ Cambiar nombre o reiniciar progreso\"\n  mostrar \"   0. Salir de la Academia (tu avance queda en LiliDB)\"\n  mostrar \"========================================================\"\nfin\n\nprocedimiento clase_modulo_01()\n  mostrar_banner_modulo(1, \"Algoritmos, Secuencia y Primeros Pasos\")\n  mostrar \"Un algoritmo es una lista ordenada de instrucciones precisas.\"\n  mostrar \"En Lili usamos 'mostrar' para la consola y órdenes de movimiento para el Lienzo.\"\n  mostrar \"\"\n\n  limpiar_lienzo\n  grosor_lapiz 4\n  color \"azul\"\n  avanzar 70\n  girar_izquierda 90\n  avanzar 50\n  color \"verde\"\n  girar_derecha 90\n  avanzar 70\n  ladrar \"¡Secuencia ejecutada!\"\n\n  mostrar_puente_lenguajes(\"mostrar -> console.log() en JS, print() en Python, echo en PHP.\", \"mostrar -> printf() en C, donde cada línea termina con punto y coma ';'.\")\n\n  pts = evaluar_reto_texto(\"Reto 1: ¿Qué instrucción de Lili muestra un mensaje en la consola?\", \"mostrar\", \"Empieza con 'm' y se usa para imprimir texto o números.\")\n  registrar_logro_modulo(1, pts)\n  si pts > 0\n    dibujar_insignia_logro(4, 34, \"azul\", \"¡Módulo 1 superado!\")\n  fin\nfin\n\nprocedimiento clase_modulo_02()\n  mostrar_banner_modulo(2, \"Variables, Tipos de Datos y Entrada\")\n  mostrar \"Una variable es una caja con nombre donde guardas un número, texto o valor lógico.\"\n  mostrar \"Como 'preguntar' siempre entrega texto, usamos a_numero(...) antes de sumar.\"\n  mostrar \"\"\n\n  color_fav = preguntar \"Mini-lab: Escribe tu color favorito (ej. azul, rojo, morado):\"\n  si longitud(color_fav) == 0\n    color_fav = \"azul\"\n  fin\n  numero_fav = a_numero(preguntar \"Mini-lab: Escribe un número entero pequeño (ej. 7):\")\n  mostrar \"Guardamos en memoria: color_fav = '\" + color_fav + \"' y doble = \" + a_texto(numero_fav * 2)\n\n  limpiar_lienzo\n  dibujar_caja_variable(-160, 20, 120, color_fav, \"color: \" + color_fav)\n  dibujar_caja_variable(20, 20, 120, \"verde\", \"doble: \" + a_texto(numero_fav * 2))\n\n  mostrar_puente_lenguajes(\"En JS/Python/PHP el tipo de la variable se detecta automáticamente.\", \"En C cada variable declara su tipo fijo: double, const char* o bool.\")\n\n  pts = evaluar_reto_texto(\"Reto 2: ¿Qué función convierte un texto leído con 'preguntar' en número?\", \"a_numero\", \"Se escribe con guion bajo: a_...\")\n  registrar_logro_modulo(2, pts)\n  si pts > 0\n    dibujar_insignia_logro(5, 32, \"verde\", \"¡Módulo 2 superado!\")\n  fin\nfin\n\nprocedimiento clase_modulo_03()\n  mostrar_banner_modulo(3, \"Matemáticas, Resto (%) y Texto\")\n  mostrar \"Lili respeta la precedencia matemática: primero paréntesis, luego * / %, luego + -.\"\n  mostrar \"También incluye raiz, potencia, redondear, azar, longitud, mayusculas y contiene.\"\n  mostrar \"\"\n  mostrar \"Ejemplo vivo: (3 + 5) * 2 = \" + a_texto((3 + 5) * 2) + \" | 14 % 4 = \" + a_texto(14 % 4)\n  mostrar \"Raíz de 64 = \" + a_texto(raiz(64)) + \" | longitud(\\\"Lili\\\") = \" + a_texto(longitud(\"Lili\"))\n\n  dado_demo = lanzar_dado(6)\n  limpiar_lienzo\n  grosor_lapiz 12\n  color \"turquesa\"\n  levantar_lapiz\n  ir_a(-110, 0)\n  bajar_lapiz\n  avanzar dado_demo * 34\n  ladrar \"Dado al azar: \" + a_texto(dado_demo)\n\n  mostrar_puente_lenguajes(\"Math.sqrt / math.sqrt y métodos de cadena (.length, len()).\", \"<math.h> (sqrt, pow, fmod) y <string.h> (strlen, strstr).\")\n\n  pts = evaluar_reto_numero(\"Reto 3: ¿Cuál es el resultado de 15 % 4 (el resto de dividir 15 entre 4)?\", 3, \"4 x 3 = 12. ¿Cuánto falta desde 12 para llegar a 15?\")\n  registrar_logro_modulo(3, pts)\n  si pts > 0\n    dibujar_insignia_logro(6, 30, \"turquesa\", \"¡Módulo 3 superado!\")\n  fin\nfin\n\nprocedimiento clase_modulo_04()\n  mostrar_banner_modulo(4, \"Lógica Booleana y Decisiones\")\n  mostrar \"Con 'si ... sino si ... sino ... fin' el programa elige qué camino ejecutar.\"\n  mostrar \"Recuerda: '=' guarda en una variable; '==' compara si dos valores son iguales.\"\n  mostrar \"\"\n\n  temp = a_numero(preguntar \"Mini-lab: Ingresa una temperatura en °C (ej. 24 o 8):\")\n  si temp >= 18\n    mostrar \"Temperatura agradable (\" + a_texto(temp) + \"°C) -> Lili toma el camino SI.\"\n    dibujar_bifurcacion_decision(verdadero)\n  sino\n    mostrar \"Día fresco (\" + a_texto(temp) + \"°C) -> Lili toma el camino SINO.\"\n    dibujar_bifurcacion_decision(falso)\n  fin\n\n  mostrar_puente_lenguajes(\"JS/PHP usan &&, ||, !; Python usa and, or, not y elif.\", \"C usa if/else if/else con &&, ||, ! y exige comparar tipos iguales.\")\n\n  pts = evaluar_reto_texto(\"Reto 4: ¿Qué operador de dos caracteres compara si dos valores son iguales?\", \"==\", \"Es el signo igual escrito dos veces seguidas.\")\n  registrar_logro_modulo(4, pts)\n  si pts > 0\n    dibujar_insignia_logro(3, 42, \"naranja\", \"¡Módulo 4 superado!\")\n  fin\nfin\n\nprocedimiento clase_modulo_05()\n  mostrar_banner_modulo(5, \"Ciclos Repetir y Geometría Cartesiana\")\n  mostrar \"Cuando sabes exactamente cuántas veces repetir algo, usa 'repetir N veces ... fin'.\"\n  mostrar \"Para dibujar un polígono regular de N lados, Lili gira (360 / N) grados en cada esquina.\"\n  mostrar \"\"\n\n  n_lados = a_numero(preguntar \"Mini-lab: ¿De cuántos lados dibujamos la flor geométrica? (3 a 8):\")\n  n_lados = limitar(n_lados, 3, 8)\n\n  limpiar_lienzo\n  grosor_lapiz 2\n  color \"morado\"\n  repetir 6 veces\n    poligono(n_lados, 45)\n    girar_derecha 60\n  fin\n  levantar_lapiz\n  ir_a(0, -110)\n  ladrar \"Polígono de \" + a_texto(n_lados) + \" lados\"\n\n  mostrar_puente_lenguajes(\"Se compila a 'for (let i = 0; i < N; i++)' en JS/PHP y 'for _ in range(N):' en Python.\", \"En C se traduce a un bucle 'for (int i = 0; i < N; i++)'.\")\n\n  pts = evaluar_reto_numero(\"Reto 5: ¿Cuántos grados gira Lili en cada esquina para dibujar un cuadrado (4 lados)?\", 90, \"Divide 360 grados entre 4 esquinas iguales.\")\n  registrar_logro_modulo(5, pts)\n  si pts > 0\n    dibujar_insignia_logro(5, 34, \"morado\", \"¡Módulo 5 superado!\")\n  fin\nfin\n\nprocedimiento clase_modulo_06()\n  mostrar_banner_modulo(6, \"Ciclos Mientras, Contadores y Validación\")\n  mostrar \"El ciclo 'mientras condicion ... fin' repite mientras la condición siga siendo verdadera.\"\n  mostrar \"Es ideal para validar entradas, esperar eventos o sumar hasta alcanzar una meta.\"\n  mostrar \"\"\n\n  paso = 1\n  total_demo = 0\n  mientras paso <= 5\n    total_demo = total_demo + paso\n    mostrar \"  Iteración \" + a_texto(paso) + \" -> acumulador = \" + a_texto(total_demo)\n    paso = paso + 1\n  fin\n\n  limpiar_lienzo\n  color \"verde\"\n  grosor_lapiz 5\n  barra = 1\n  mientras barra <= 5\n    bx = -100 + (barra * 35)\n    levantar_lapiz\n    ir_a(bx, -50)\n    bajar_lapiz\n    ir_a(bx, -50 + (barra * 22))\n    barra = barra + 1\n  fin\n  levantar_lapiz\n  ir_a(0, 95)\n  ladrar \"Acumulador final: \" + a_texto(total_demo)\n\n  mostrar_puente_lenguajes(\"Equivale directamente a 'while' en JavaScript, Python y PHP.\", \"En C es 'while (condicion) { ... }'. Siempre actualiza la variable de control.\")\n\n  pts = evaluar_reto_numero(\"Reto 6: Si contador inicia en 3 y en cada vuelta restamos 1 'mientras contador > 0', ¿cuántas vueltas da?\", 3, \"Cuenta los valores que toma antes de llegar a 0: 3, 2 y 1.\")\n  registrar_logro_modulo(6, pts)\n  si pts > 0\n    dibujar_insignia_logro(6, 32, \"verde\", \"¡Módulo 6 superado!\")\n  fin\nfin\n\nprocedimiento clase_modulo_07()\n  mostrar_banner_modulo(7, \"Procedimientos vs Funciones\")\n  mostrar \"Dividir un programa en subrutinas hace tu código limpio y reutilizable:\"\n  mostrar \"  • procedimiento nombre(datos) -> ejecuta acciones (no devuelve valor).\"\n  mostrar \"  • función nombre(datos)       -> calcula y entrega un dato con 'devolver'.\"\n  mostrar \"\"\n  mostrar \"Ejemplo: promedio(60, 80) es una FUNCIÓN -> devuelve \" + a_texto(promedio(60, 80))\n  mostrar \"Ejemplo: estrella(80) es un PROCEDIMIENTO -> dibuja directamente en el lienzo.\"\n\n  limpiar_lienzo\n  grosor_lapiz 3\n  color \"dorado\"\n  levantar_lapiz\n  ir_a(-45, 15)\n  bajar_lapiz\n  estrella(90)\n  levantar_lapiz\n  ir_a(0, -85)\n  ladrar \"estrella(90) ejecutada\"\n\n  mostrar_puente_lenguajes(\"JS/PHP usan function; Python usa def + return.\", \"C distingue claramente 'void' (procedimiento) de tipos de retorno como 'double' (función).\")\n\n  pts = evaluar_reto_texto(\"Reto 7: ¿Qué palabra clave usa una 'función' para entregar su resultado al programa?\", \"devolver\", \"En inglés equivale a 'return'; en español empieza con 'dev...'.\")\n  registrar_logro_modulo(7, pts)\n  si pts > 0\n    dibujar_insignia_logro(7, 28, \"dorado\", \"¡Módulo 7 superado!\")\n  fin\nfin\n\nprocedimiento clase_modulo_08()\n  mostrar_banner_modulo(8, \"Librerías Modulares (.lili e importar)\")\n  mostrar \"Esta misma Academia funciona gracias a 4 librerías importadas arriba del archivo:\"\n  mostrar \"  importar \\\"geometria\\\", \\\"matematicas\\\", \\\"juegos\\\" y \\\"academia\\\"\"\n  mostrar \"\"\n  mostrar \"Prueba en vivo -> hipotenusa(3, 4) = \" + a_texto(hipotenusa(3, 4))\n  mostrar \"Prueba en vivo -> lanzar_moneda()  = \" + lanzar_moneda()\n\n  limpiar_lienzo\n  grosor_lapiz 3\n  color \"azul\"\n  levantar_lapiz\n  ir_a(-110, 0)\n  bajar_lapiz\n  cuadrado(60)\n  color \"rojo\"\n  levantar_lapiz\n  ir_a(35, 30)\n  bajar_lapiz\n  circulo(35)\n  levantar_lapiz\n  ir_a(0, -90)\n  ladrar \"importar ahorra código\"\n\n  mostrar_puente_lenguajes(\"Equivale a import en JS/Python y require_once en PHP.\", \"Equivale a #include en C; Lili enlaza todas las librerías en el AST antes de compilar.\")\n\n  pts = evaluar_reto_texto(\"Reto 8: ¿Qué instrucción se coloca al inicio de un archivo .lili para cargar una librería?\", \"importar\", \"La usamos en las líneas 12 a 15 de este mismo programa.\")\n  registrar_logro_modulo(8, pts)\n  si pts > 0\n    dibujar_insignia_logro(8, 28, \"azul\", \"¡Módulo 8 superado!\")\n  fin\nfin\n\nprocedimiento clase_modulo_09()\n  mostrar_banner_modulo(9, \"Bases de Datos y CRUD con LiliDB\")\n  mostrar \"LiliDB almacena datos en tablas permanentes (clave -> valor):\"\n  mostrar \"  db_guardar, db_obtener, db_existe, db_contar, db_borrar, db_limpiar, db_mostrar.\"\n  mostrar \"\"\n\n  db_guardar(\"demo_curso_bd\", \"lenguaje\", \"Lili Code\")\n  db_guardar(\"demo_curso_bd\", \"version\", \"1.6.0\")\n  mostrar \"Registros guardados en tabla demo_curso_bd: \" + a_texto(db_contar(\"demo_curso_bd\"))\n  db_mostrar(\"demo_curso_bd\")\n\n  limpiar_lienzo\n  dibujar_caja_variable(-150, 20, 125, \"azul\", \"lenguaje -> Lili\")\n  dibujar_caja_variable(20, 20, 125, \"verde\", \"version -> 1.6\")\n\n  mostrar_puente_lenguajes(\"En Python y PHP LiliDB genera SQL real (SELECT, INSERT OR REPLACE, DELETE) en SQLite.\", \"En C utiliza un motor tabular persistido en lilidb.tsv con manejo de memoria.\")\n\n  pts = evaluar_reto_texto(\"Reto 9: ¿Qué procedimiento de LiliDB sirve para guardar o actualizar un registro en una tabla?\", \"db_guardar\", \"Empieza con 'db_' seguido de la acción de guardar.\")\n  registrar_logro_modulo(9, pts)\n  si pts > 0\n    dibujar_insignia_logro(6, 34, \"celeste\", \"¡Módulo 9 superado!\")\n  fin\nfin\n\nprocedimiento clase_modulo_10()\n  mostrar_banner_modulo(10, \"Puente Profesional a JS, Python, PHP y C\")\n  mostrar \"Todo lo que aprendiste en Lili ya existe en los lenguajes profesionales:\"\n  mostrar \"  • Tipado dinámico (JS, Python, PHP): las variables pueden cambiar de tipo.\"\n  mostrar \"  • Tipado estático (C): cada variable tiene tipo fijo (double, const char*, bool).\"\n  mostrar \"\"\n  mostrar \"Haz clic en cualquier línea de este curso dentro del IDE para ver su traducción exacta.\"\n\n  limpiar_lienzo\n  dibujar_insignia_logro(8, 36, \"morado\", \"Lili -> JS, Py, PHP, C\")\n\n  mostrar_puente_lenguajes(\"Puedes exportar tu código a .js, .py o .php y ejecutarlo directo en tu computador.\", \"Al exportar a .c compílalo con: gcc programa.c -o programa -lm\")\n\n  pts = evaluar_reto_texto(\"Reto 10: ¿Cuál de los 4 lenguajes destino (JS, Python, PHP o C) exige tipado estático estricto?\", \"c\", \"Es el lenguaje de una sola letra con tipos double, const char* y void.\")\n  registrar_logro_modulo(10, pts)\n  si pts > 0\n    dibujar_insignia_logro(10, 26, \"morado\", \"¡Módulo 10 superado!\")\n  fin\nfin\n\nprocedimiento examen_final_graduacion(estudiante)\n  est = estudiante + \"\"\n  mostrar \"\"\n  mostrar \"========================================================\"\n  mostrar \"  🎓 EXAMEN FINAL INTEGRADOR — ACADEMIA LILI CODE\"\n  mostrar \"========================================================\"\n  mostrar \"Responde estos 5 desafíos para obtener tu Diploma Oficial.\"\n  mostrar \"\"\n\n  nota_examen = 0\n  nota_examen = nota_examen + evaluar_reto_texto(\"1/5) ¿Qué función convierte texto ingresado por teclado en número?\", \"a_numero\", \"Se usa junto a preguntar: a_numero(preguntar ...)\")\n  nota_examen = nota_examen + evaluar_reto_numero(\"2/5) ¿Cuánto vale (10 + 5) * 2?\", 30, \"Primero 10 + 5 = 15, luego 15 * 2.\")\n  nota_examen = nota_examen + evaluar_reto_texto(\"3/5) ¿Con qué palabra clave se cierran los bloques si, repetir, mientras y función?\", \"fin\", \"Es una palabra de 3 letras.\")\n  nota_examen = nota_examen + evaluar_reto_texto(\"4/5) ¿Cómo se llama una subrutina que SÍ devuelve un valor usando 'devolver'?\", \"funcion\", \"Se opone a 'procedimiento'.\")\n  nota_examen = nota_examen + evaluar_reto_texto(\"5/5) ¿Qué instrucción carga una librería como \\\"geometria\\\" o \\\"academia\\\"?\", \"importar\", \"Va al comienzo del archivo .lili.\")\n\n  mostrar \"\"\n  mostrar \"Resultado del Examen Final: \" + a_texto(nota_examen) + \" / 50 puntos.\"\n  db_guardar(\"curso_lili_perfil\", \"examen_final\", a_texto(nota_examen))\n\n  total_global = sumar_puntos_curso(10) + nota_examen\n  si nota_examen >= 30\n    db_guardar(\"curso_lili_perfil\", \"estado_graduacion\", \"Graduado/a con honores\")\n    mostrar \"¡FELICIDADES, \" + mayusculas(est) + \"! ¡HAS APROBADO LA ACADEMIA LILI CODE!\"\n    dibujar_diploma_academia(est, total_global)\n  sino\n    mostrar \"Aún puedes repasar los módulos y volver a rendir el examen cuando quieras.\"\n    dibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)\n  fin\nfin\n\nprocedimiento mostrar_sala_trofeos(estudiante)\n  est = estudiante + \"\"\n  hechos = contar_modulos_aprobados(10)\n  puntos = sumar_puntos_curso(10)\n\n  mostrar \"\"\n  mostrar \"========================================================\"\n  mostrar \"  🏆 LIBRETA DE CALIFICACIONES — \" + mayusculas(est)\n  mostrar \"========================================================\"\n  mostrar \"  Módulos completados: \" + a_texto(hechos) + \" / 10\"\n  mostrar \"  Puntaje acumulado:   \" + a_texto(puntos) + \" / 100\"\n  si db_existe(\"curso_lili_perfil\", \"examen_final\")\n    mostrar \"  Examen Final:        \" + db_obtener(\"curso_lili_perfil\", \"examen_final\") + \" / 50\"\n  fin\n  mostrar \"\"\n  db_mostrar(\"curso_lili_progreso\")\n\n  limpiar_lienzo\n  grosor_lapiz 2\n  idx = 1\n  mientras idx <= 10\n    col_x = -150 + (((idx - 1) % 5) * 72)\n    fila_y = 55\n    si idx > 5\n      fila_y = -25\n    fin\n    levantar_lapiz\n    ir_a(col_x, fila_y)\n    bajar_lapiz\n    si modulo_esta_aprobado(idx)\n      color \"dorado\"\n    sino\n      color \"gris\"\n    fin\n    estrella(28)\n    idx = idx + 1\n  fin\n\n  dibujar_barra_progreso_curso(hechos, 10)\nfin\n\n// ============================================================================\n// PROGRAMA PRINCIPAL DE LA ACADEMIA INTERACTIVA\n// ============================================================================\nestudiante_actual = obtener_estudiante_academia()\nsi longitud(estudiante_actual) == 0\n  mostrar \"¡Bienvenido/a a la Academia Lili Code!\"\n  estudiante_actual = preguntar \"¿Cuál es tu nombre para personalizar tu curso y diploma?\"\n  si longitud(estudiante_actual) == 0\n    estudiante_actual = \"Estudiante Lili\"\n  fin\n  guardar_estudiante_academia(estudiante_actual)\nfin\n\nacademia_activa = verdadero\nmientras academia_activa\n  mostrar_menu_academia(estudiante_actual)\n  opcion = a_numero(preguntar \"Elige una opción (1-10 módulo, 11 examen, 12 libreta, 13 ajustes, 0 salir):\")\n\n  si opcion == 0\n    academia_activa = falso\n  sino si opcion == 1\n    clase_modulo_01()\n  sino si opcion == 2\n    clase_modulo_02()\n  sino si opcion == 3\n    clase_modulo_03()\n  sino si opcion == 4\n    clase_modulo_04()\n  sino si opcion == 5\n    clase_modulo_05()\n  sino si opcion == 6\n    clase_modulo_06()\n  sino si opcion == 7\n    clase_modulo_07()\n  sino si opcion == 8\n    clase_modulo_08()\n  sino si opcion == 9\n    clase_modulo_09()\n  sino si opcion == 10\n    clase_modulo_10()\n  sino si opcion == 11\n    examen_final_graduacion(estudiante_actual)\n  sino si opcion == 12\n    mostrar_sala_trofeos(estudiante_actual)\n  sino si opcion == 13\n    conf = minusculas(preguntar \"Escribe 'nombre' para cambiar tu nombre o 'reiniciar' para borrar tu avance:\")\n    si conf == \"nombre\"\n      nuevo_nom = preguntar \"Escribe tu nuevo nombre:\"\n      si longitud(nuevo_nom) > 0\n        estudiante_actual = nuevo_nom\n        guardar_estudiante_academia(estudiante_actual)\n        mostrar \"Nombre actualizado a: \" + estudiante_actual\n      fin\n    sino si conf == \"reiniciar\"\n      db_limpiar(\"curso_lili_progreso\")\n      mostrar \"Tu progreso de módulos fue reiniciado en LiliDB.\"\n    sino\n      mostrar \"No se realizaron cambios.\"\n    fin\n  sino\n    mostrar \"Opción no reconocida. Ingresa un número entre 0 y 13.\"\n  fin\nfin\n\nmostrar \"\"\nmostrar \"¡Hasta pronto, \" + estudiante_actual + \"! Tu progreso quedó guardado en LiliDB.\"\nmostrar \"Módulos aprobados: \" + a_texto(contar_modulos_aprobados(10)) + \" / 10 | Puntos: \" + a_texto(sumar_puntos_curso(10))\nlevantar_lapiz\nir_a(0, 0)\nladrar \"¡Sigue programando!\""
    },
    {
      id: "curso-modulo-01",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "modulo_01_primeros_pasos_y_secuencia.lili",
      title: "Módulo 1: Algoritmos, Secuencia y Primeros Pasos",
      badge: "Módulo 1",
      description: "Aprende secuencia de instrucciones, comentarios //, mostrar y primeros movimientos de Lili.",
      code: "// ============================================================================\n// CURSO DE PROGRAMACIÓN EN LENGUAJE LILI — MÓDULO 1\n// Tema: Pensar en Algoritmos, Consola y Primeros Pasos con Lili\n// ============================================================================\n// Objetivos:\n//   1. Entender que un algoritmo es una secuencia ordenada de pasos.\n//   2. Usar comentarios (//) y mostrar mensajes con `mostrar`.\n//   3. Guiar a Lili en el lienzo con `avanzar`, `girar_derecha`, `color` y `ladrar`.\n//\n// Consejo: Haz clic en cualquier línea y mira las pestañas JavaScript, Python,\n// PHP y C para ver cómo esta misma idea se escribe en lenguajes profesionales.\n\nimportar \"academia\"\n\nmostrar_banner_modulo(1, \"Algoritmos, Secuencia y Primeros Pasos\")\n\nmostrar \"1) Un programa se ejecuta paso a paso, de arriba hacia abajo.\"\nmostrar \"2) Las líneas que empiezan con // son comentarios para humanos.\"\nmostrar \"3) Con la instrucción 'mostrar' escribimos resultados en la consola.\"\nmostrar \"\"\n\n// Demostración visual: Lili dibuja una escalera de 2 peldaños\nlimpiar_lienzo\ngrosor_lapiz 4\ncolor \"azul\"\n\nmostrar \"Mira el Lienzo: Lili seguirá 6 órdenes en secuencia exacta...\"\navanzar 60\ngirar_izquierda 90\navanzar 50\ngirar_derecha 90\ncolor \"verde\"\navanzar 60\ngirar_izquierda 90\navanzar 50\nladrar \"¡Subí 2 peldaños!\"\n\nmostrar_puente_lenguajes(\"mostrar se traduce a console.log() en JS, print() en Python y echo en PHP.\", \"En C se traduce a printf(...) y requiere punto y coma ';' al final de cada orden.\")\n\n// 🔧 LABORATORIO PARA EDITAR:\n// 1. Cambia el color \"verde\" por \"morado\" o \"naranja\".\n// 2. Agrega un tercer peldaño debajo de 'avanzar 50' usando girar_derecha 90 y avanzar 60.\n// 3. Cambia el saludo dentro de ladrar \"...\" por tu propio mensaje.\n\n// --- AUTOEVALUACIÓN DEL MÓDULO 1 ---\nmostrar \"--- Reto de comprobación del Módulo 1 ---\"\npts = evaluar_reto_texto(\"¿Qué palabra clave de Lili sirve para escribir un mensaje en la consola?\", \"mostrar\", \"Mira la línea 17 de este programa: empieza con la letra 'm'.\")\n\nregistrar_logro_modulo(1, pts)\nmostrar \"Puntaje guardado para Módulo 1: \" + a_texto(pts) + \" / 10\"\ndibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)"
    },
    {
      id: "curso-modulo-02",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "modulo_02_variables_tipos_y_entrada.lili",
      title: "Módulo 2: Variables, Tipos de Datos y preguntar",
      badge: "Módulo 2",
      description: "Cajas de memoria en el Lienzo, tipos número/texto/lógico y conversión a_numero / a_texto.",
      code: "// ============================================================================\n// CURSO DE PROGRAMACIÓN EN LENGUAJE LILI — MÓDULO 2\n// Tema: Variables (Cajas de Memoria), Tipos de Datos y `preguntar`\n// ============================================================================\n// Objetivos:\n//   1. Crear variables con nombres claros (¡Lili acepta ñ y tildes!).\n//   2. Distinguir los 3 tipos básicos: número, texto y lógico (verdadero/falso).\n//   3. Leer datos del teclado con `preguntar` y convertirlos con `a_numero`.\n\nimportar \"academia\"\n\nmostrar_banner_modulo(2, \"Variables, Tipos de Datos y Entrada\")\n\n// Tres cajas de memoria con distinto tipo de dato\nnombre_curso = \"Lili Code\"\naño_actual = 2026\nes_divertido = verdadero\n\nmostrar \"Texto   -> nombre_curso = \" + nombre_curso\nmostrar \"Número  -> año_actual   = \" + a_texto(año_actual)\nmostrar \"Lógico  -> es_divertido = \" + a_texto(es_divertido)\nmostrar \"\"\n\n// Entrada interactiva: preguntar SIEMPRE devuelve texto\nestudiante = preguntar \"¿Cómo te llamas?\"\nedad = a_numero(preguntar \"¿Cuántos años tienes?\")\nedad_futura = edad + 10\n\nmostrar \"¡Hola, \" + estudiante + \"!\"\nmostrar \"Hoy tienes \" + a_texto(edad) + \" años; en 10 años tendrás \" + a_texto(edad_futura) + \".\"\n\n// Pizarra visual: dibujamos las 3 cajas de memoria en el Lienzo de Lili\nlimpiar_lienzo\ndibujar_caja_variable(-170, 30, 100, \"azul\", \"nombre: \" + estudiante)\ndibujar_caja_variable(-50, 30, 100, \"verde\", \"edad: \" + a_texto(edad))\ndibujar_caja_variable(70, 30, 100, \"morado\", \"+10: \" + a_texto(edad_futura))\n\nmostrar_puente_lenguajes(\"En JS/Python/PHP las variables no declaran tipo; en Python se usa input() e int()/float().\", \"En C cada caja tiene tipo fijo: const char* (texto), double (número) y bool (lógico).\")\n\n// 🔧 LABORATORIO PARA EDITAR:\n// 1. Crea una variable llamada 'ciudad' usando preguntar \"¿En qué ciudad vives?\".\n// 2. Muestra una frase completa combinando estudiante, edad y ciudad con '+'.\n// 3. Calcula en qué año naciste aproximadamente: año_nacimiento = año_actual - edad.\n\n// --- AUTOEVALUACIÓN DEL MÓDULO 2 ---\nmostrar \"--- Reto de comprobación del Módulo 2 ---\"\npts = evaluar_reto_texto(\"¿Qué función convierte el texto de 'preguntar' en un número para poder sumar?\", \"a_numero\", \"Usa guion bajo y está en la línea 25: a_...\")\n\nregistrar_logro_modulo(2, pts)\nmostrar \"Puntaje guardado para Módulo 2: \" + a_texto(pts) + \" / 10\"\ndibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)"
    },
    {
      id: "curso-modulo-03",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "modulo_03_matematicas_texto_y_azar.lili",
      title: "Módulo 3: Matemáticas, Resto (%), Azar y Texto",
      badge: "Módulo 3",
      description: "Precedencia matemática, operador módulo %, raiz, potencia, azar y funciones de texto.",
      code: "// ============================================================================\n// CURSO DE PROGRAMACIÓN EN LENGUAJE LILI — MÓDULO 3\n// Tema: Matemáticas, Operador Módulo (%), Azar y Manipulación de Texto\n// ============================================================================\n// Objetivos:\n//   1. Aplicar precedencia matemática con paréntesis y resto de división (%).\n//   2. Usar funciones matemáticas: raiz, potencia, redondear, absoluto, minimo, maximo y azar.\n//   3. Procesar textos con longitud, mayusculas, minusculas, unir y contiene.\n\nimportar \"academia\"\n\nmostrar_banner_modulo(3, \"Matemáticas, Azar y Texto\")\n\n// 1. Precedencia y operador módulo (%)\nsin_parentesis = 2 + 3 * 4\ncon_parentesis = (2 + 3) * 4\nresto = 17 % 5\n\nmostrar \"Sin paréntesis: 2 + 3 * 4 = \" + a_texto(sin_parentesis)\nmostrar \"Con paréntesis: (2 + 3) * 4 = \" + a_texto(con_parentesis)\nmostrar \"Resto de 17 dividido por 5 (17 % 5) = \" + a_texto(resto)\nmostrar \"\"\n\n// 2. Funciones matemáticas y azar\nlado = 5\nhipo = raiz(potencia(3, 2) + potencia(4, 2))\ndado = azar(1, 6)\n\nmostrar \"Área de cuadrado de lado 5 (potencia): \" + a_texto(potencia(lado, 2))\nmostrar \"Hipotenusa de triángulo 3-4 (raiz): \" + a_texto(hipo)\nmostrar \"Redondear 6.7 -> \" + a_texto(redondear(6.7)) + \" | Absoluto(-12) -> \" + a_texto(absoluto(-12))\nmostrar \"Mínimo(15, 9) -> \" + a_texto(minimo(15, 9)) + \" | Máximo(15, 9) -> \" + a_texto(maximo(15, 9))\nmostrar \"Lanzamiento de dado al azar(1, 6): \" + a_texto(dado)\nmostrar \"\"\n\n// 3. Funciones de texto\nfrase = \"Programar en Lili es genial\"\nmostrar \"Frase original: \" + frase\nmostrar \"MAYÚSCULAS: \" + mayusculas(frase)\nmostrar \"minúsculas: \" + minusculas(frase)\nmostrar \"Cantidad de caracteres (longitud): \" + a_texto(longitud(frase))\nmostrar \"¿Contiene la palabra 'Lili'?: \" + a_texto(contiene(frase, \"Lili\"))\n\n// Visualización: Lili dibuja un gráfico de barras con el número del dado\nlimpiar_lienzo\ngrosor_lapiz 14\ncolor \"turquesa\"\nlevantar_lapiz\nir_a(-120, -20)\nbajar_lapiz\navanzar dado * 35\nladrar \"¡Salió un \" + a_texto(dado) + \"!\"\n\nmostrar_puente_lenguajes(\"En JS usamos Math.sqrt/Math.pow y .toUpperCase(); en Python math.sqrt y .upper().\", \"En C estas funciones viven en <math.h> (sqrt, pow, fabs) y <string.h> (strlen, strstr).\")\n\n// 🔧 LABORATORIO PARA EDITAR:\n// 1. Pide una palabra al usuario y muestra cuántas letras tiene con longitud(...).\n// 2. Simula dos dados con azar(1, 6) y muestra la suma total.\n// 3. Calcula el resto de 25 % 4 y comprueba mentalmente el resultado.\n\n// --- AUTOEVALUACIÓN DEL MÓDULO 3 ---\nmostrar \"--- Reto de comprobación del Módulo 3 ---\"\npts1 = evaluar_reto_numero(\"¿Cuánto da (2 + 4) * 3 en Lili Code?\", 18, \"Resuelve primero el paréntesis (2 + 4 = 6) y luego multiplica por 3.\")\npts2 = evaluar_reto_numero(\"¿Cuál es el resultado de 10 % 3 (el resto de dividir 10 entre 3)?\", 1, \"3 cabe 3 veces en 10 (3 x 3 = 9). ¿Cuánto sobra para llegar a 10?\")\n\npromedio_mod = redondear((pts1 + pts2) / 2)\nregistrar_logro_modulo(3, promedio_mod)\nmostrar \"Puntaje guardado para Módulo 3: \" + a_texto(promedio_mod) + \" / 10\"\ndibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)"
    },
    {
      id: "curso-modulo-04",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "modulo_04_logica_y_decisiones.lili",
      title: "Módulo 4: Lógica Booleana y Decisiones (si / sino)",
      badge: "Módulo 4",
      description: "Diferencia entre = y ==, operadores y/o/no y diagrama de bifurcación dibujado en vivo.",
      code: "// ============================================================================\n// CURSO DE PROGRAMACIÓN EN LENGUAJE LILI — MÓDULO 4\n// Tema: Lógica Booleana y Toma de Decisiones (`si`, `sino si`, `sino`)\n// ============================================================================\n// Objetivos:\n//   1. Diferenciar claramente asignar (=) de comparar (==).\n//   2. Combinar condiciones usando los operadores lógicos `y`, `o`, `no`.\n//   3. Controlar el flujo del programa con `si ... sino si ... sino ... fin`.\n\nimportar \"academia\"\n\nmostrar_banner_modulo(4, \"Lógica Booleana y Decisiones\")\n\nmostrar \"Regla de oro:\"\nmostrar \"  • Un solo '=' GUARDA un valor:       nota = 65\"\nmostrar \"  • Doble '==' COMPARA dos valores:    si nota == 65\"\nmostrar \"\"\n\npuntaje = a_numero(preguntar \"Ingresa un puntaje de prueba (0 a 100):\")\ntiene_bono = verdadero\n\nsi puntaje >= 90 y tiene_bono\n  mostrar \"Resultado: ¡Nivel ORO con honores!\"\n  dibujar_bifurcacion_decision(verdadero)\nsino si puntaje >= 60\n  mostrar \"Resultado: ¡Aprobado! Seguiste el camino positivo.\"\n  dibujar_bifurcacion_decision(verdadero)\nsino\n  mostrar \"Resultado: En progreso. ¡Practiquemos un poco más!\"\n  dibujar_bifurcacion_decision(falso)\nfin\n\n// Tabla rápida de lógica booleana\nmostrar \"\"\nmostrar \"Lógica booleana en acción:\"\nmostrar \"  verdadero y falso  -> \" + a_texto(verdadero y falso)\nmostrar \"  verdadero o falso  -> \" + a_texto(verdadero o falso)\nmostrar \"  no falso           -> \" + a_texto(no falso)\n\nmostrar_puente_lenguajes(\"En JS y PHP 'y/o/no' son &&, ||, !; en Python se escriben and, or, not y 'sino si' es elif.\", \"En C también se usa if / else if / else con &&, ||, ! y llaves { ... } en vez de fin.\")\n\n// 🔧 LABORATORIO PARA EDITAR:\n// 1. Cambia tiene_bono = falso y vuelve a probar con puntaje 95.\n// 2. Agrega un caso 'sino si puntaje < 0 o puntaje > 100' para avisar \"Puntaje fuera de rango\".\n// 3. Prueba qué pasa en la pestaña C si comparas un número con un texto.\n\n// --- AUTOEVALUACIÓN DEL MÓDULO 4 ---\nmostrar \"--- Reto de comprobación del Módulo 4 ---\"\npts = evaluar_reto_texto(\"¿Qué operador de dos símbolos se usa en Lili para preguntar si dos valores son iguales?\", \"==\", \"Un solo '=' sirve para guardar. Para comparar se repite el mismo símbolo dos veces.\")\n\nregistrar_logro_modulo(4, pts)\nmostrar \"Puntaje guardado para Módulo 4: \" + a_texto(pts) + \" / 10\"\ndibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)"
    },
    {
      id: "curso-modulo-05",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "modulo_05_ciclos_repetir_y_geometria.lili",
      title: "Módulo 5: Ciclos repetir y Geometría Cartesiana",
      badge: "Módulo 5",
      description: "Plano cartesiano (x, y), giro exterior 360/lados y bucles repetir anidados.",
      code: "// ============================================================================\n// CURSO DE PROGRAMACIÓN EN LENGUAJE LILI — MÓDULO 5\n// Tema: Ciclos Contados (`repetir N veces`) y Geometría en el Lienzo\n// ============================================================================\n// Objetivos:\n//   1. Evitar código repetitivo con `repetir N veces ... fin`.\n//   2. Dominar el plano cartesiano (x, y) y la fórmula del giro exterior: 360 / lados.\n//   3. Combinar ciclos anidados para crear patrones geométricos.\n\nimportar \"academia\"\n\nmostrar_banner_modulo(5, \"Ciclos Repetir y Geometría\")\n\nmostrar \"Teorema del giro total de Lili:\"\nmostrar \"Para cerrar cualquier polígono regular, Lili debe girar 360 grados en total.\"\nmostrar \"Por eso en cada esquina gira: angulo = 360 / lados.\"\nmostrar \"\"\n\nlados = a_numero(preguntar \"¿Cuántos lados tendrá tu polígono? (ej. 3, 4, 5, 6 u 8):\")\nsi lados < 3\n  lados = 3\n  mostrar \"Ajustamos a 3 lados (el polígono mínimo es un triángulo).\"\nfin\n\nangulo = 360 / lados\nmostrar \"Dibujando un patrón rotado con polígonos de \" + a_texto(lados) + \" lados (giro \" + a_texto(redondear(angulo)) + \"°)...\"\n\nlimpiar_lienzo\ngrosor_lapiz 2\nlevantar_lapiz\nir_a(0, 20)\nbajar_lapiz\n\n// Ciclo anidado: 6 repeticiones externas x 'lados' repeticiones internas\npaso = 1\nrepetir 6 veces\n  si paso % 2 == 1\n    color \"azul\"\n  sino\n    color \"morado\"\n  fin\n\n  repetir lados veces\n    avanzar 55\n    girar_derecha angulo\n  fin\n\n  girar_derecha 60\n  paso = paso + 1\nfin\n\nlevantar_lapiz\nir_a(0, -110)\nladrar \"¡Patrón de \" + a_texto(lados) + \" lados listo!\"\n\nmostrar_puente_lenguajes(\"repetir N veces se traduce a un bucle 'for (let i = 0; i < N; i++)' en JS/PHP y 'for _ in range(N):' en Python.\", \"En C se genera un bucle 'for (int i = 0; i < N; i++)' con contador entero explícito.\")\n\n// 🔧 LABORATORIO PARA EDITAR:\n// 1. Cambia 'repetir 6 veces' por 'repetir 12 veces' y 'girar_derecha 60' por 'girar_derecha 30'.\n// 2. Agrega un tercer color (\"turquesa\") usando paso % 3.\n// 3. Usa 'saltar 90' para dibujar una segunda figura en otro cuadrante del plano.\n\n// --- AUTOEVALUACIÓN DEL MÓDULO 5 ---\nmostrar \"--- Reto de comprobación del Módulo 5 ---\"\npts = evaluar_reto_numero(\"¿Cuántos grados debe girar Lili en cada esquina para dibujar un hexágono (6 lados)?\", 60, \"Divide una vuelta completa (360 grados) entre 6 lados.\")\n\nregistrar_logro_modulo(5, pts)\nmostrar \"Puntaje guardado para Módulo 5: \" + a_texto(pts) + \" / 10\"\ndibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)"
    },
    {
      id: "curso-modulo-06",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "modulo_06_ciclos_mientras_y_validacion.lili",
      title: "Módulo 6: Ciclos mientras, Contadores y Acumuladores",
      badge: "Módulo 6",
      description: "Validación de entradas con mientras, acumuladores y prevención de bucles infinitos.",
      code: "// ============================================================================\n// CURSO DE PROGRAMACIÓN EN LENGUAJE LILI — MÓDULO 6\n// Tema: Ciclos Condicionales (`mientras`), Contadores y Acumuladores\n// ============================================================================\n// Objetivos:\n//   1. Usar `mientras` cuando NO sabemos de antemano cuántas repeticiones habrá.\n//   2. Aplicar los patrones clásicos: contador, acumulador y centinela.\n//   3. Validar datos ingresados por el usuario y evitar bucles infinitos.\n\nimportar \"academia\"\n\nmostrar_banner_modulo(6, \"Ciclos Mientras, Contadores y Acumuladores\")\n\nmostrar \"Usamos 'mientras' cuando la repetición depende de una condición.\"\nmostrar \"Regla vital: ¡algo dentro del bloque debe cambiar para que la condición termine!\"\nmostrar \"\"\n\n// Patrón 1: Validación de entrada con 'mientras'\nmeta = a_numero(preguntar \"¿Hasta qué número positivo quieres sumar? (1 al 20):\")\nmientras meta < 1 o meta > 20\n  mostrar \"Valor fuera de rango. Intenta con un número entre 1 y 20.\"\n  meta = a_numero(preguntar \"Ingresa un número entre 1 y 20:\")\nfin\n\n// Patrón 2: Contador (n) + Acumulador (suma) + Gráfica escalonada en el Lienzo\nlimpiar_lienzo\ngrosor_lapiz 4\ncolor \"verde\"\n\nn = 1\nsuma = 0\nmientras n <= meta\n  suma = suma + n\n  mostrar \"Paso \" + a_texto(n) + \" -> Acumulado = \" + a_texto(suma)\n\n  // Dibuja una barra vertical proporcional al número actual\n  px = -150 + (n * 14)\n  levantar_lapiz\n  ir_a(px, -60)\n  bajar_lapiz\n  ir_a(px, -60 + (n * 7))\n\n  n = n + 1\nfin\n\nlevantar_lapiz\nir_a(0, 105)\nladrar \"Suma total: \" + a_texto(suma)\n\nmostrar \"\"\nmostrar \"La suma de 1 hasta \" + a_texto(meta) + \" es: \" + a_texto(suma)\n\nmostrar_puente_lenguajes(\"mientras se traduce directamente a 'while (condicion)' en JS/PHP y 'while condicion:' en Python.\", \"En C es 'while (condicion) { ... }'. Si la condición nunca se vuelve falsa, el programa se congela.\")\n\n// 🔧 LABORATORIO PARA EDITAR:\n// 1. Cambia el ciclo para que sume SOLO los números pares (pista: usa si n % 2 == 0).\n// 2. Crea una cuenta regresiva desde 5 hasta 1 usando 'mientras cuenta > 0'.\n// 3. Prueba qué ocurre si validas una clave secreta con 'mientras clave != \"lili\"'.\n\n// --- AUTOEVALUACIÓN DEL MÓDULO 6 ---\nmostrar \"--- Reto de comprobación del Módulo 6 ---\"\npts = evaluar_reto_numero(\"Si 'suma' parte en 0 y acumulamos 1 + 2 + 3 + 4 con un ciclo mientras, ¿qué valor final tiene 'suma'?\", 10, \"Suma paso a paso: 0+1=1, 1+2=3, 3+3=6, 6+4=...\")\n\nregistrar_logro_modulo(6, pts)\nmostrar \"Puntaje guardado para Módulo 6: \" + a_texto(pts) + \" / 10\"\ndibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)"
    },
    {
      id: "curso-modulo-07",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "modulo_07_procedimientos_y_funciones.lili",
      title: "Módulo 7: Procedimientos vs Funciones (devolver)",
      badge: "Módulo 7",
      description: "Modularidad con parámetros: procedimiento (acción/void) frente a función con devolver.",
      code: "// ============================================================================\n// CURSO DE PROGRAMACIÓN EN LENGUAJE LILI — MÓDULO 7\n// Tema: Abstracción Modular — `procedimiento` vs `función` (`devolver`)\n// ============================================================================\n// Objetivos:\n//   1. Dividir un problema grande en bloques pequeños y reutilizables.\n//   2. Distinguir `procedimiento` (hace una acción, sin retorno) de `función`\n//      (calcula y entrega un resultado mediante `devolver`).\n//   3. Comprender parámetros y variables locales.\n\nimportar \"academia\"\n\n// Un PROCEDIMIENTO ejecuta una acción (en C se traduce a `void`)\nprocedimiento dibujar_casa(pos_x, pos_y, lado, color_techo)\n  cx = pos_x * 1\n  cy = pos_y * 1\n  l = lado * 1\n\n  // Paredes cuadradas\n  levantar_lapiz\n  ir_a(cx, cy)\n  bajar_lapiz\n  grosor_lapiz 3\n  color \"azul\"\n  ir_a(cx + l, cy)\n  ir_a(cx + l, cy + l)\n  ir_a(cx, cy + l)\n  ir_a(cx, cy)\n\n  // Techo triangular\n  color(color_techo + \"\")\n  levantar_lapiz\n  ir_a(cx - 8, cy + l)\n  bajar_lapiz\n  ir_a(cx + (l / 2), cy + l + (l * 0.65))\n  ir_a(cx + l + 8, cy + l)\n  ir_a(cx - 8, cy + l)\nfin\n\n// Una FUNCIÓN calcula y DEVUELVE un resultado reutilizable\nfunción area_rectangulo(base, altura)\n  devolver (base * 1) * (altura * 1)\nfin\n\nfunción perimetro_rectangulo(base, altura)\n  devolver 2 * ((base * 1) + (altura * 1))\nfin\n\nmostrar_banner_modulo(7, \"Procedimientos y Funciones\")\n\nmostrar \"1) PROCEDIMIENTO = realiza una acción (dibujar, imprimir, guardar).\"\nmostrar \"2) FUNCIÓN       = calcula y devuelve un valor con 'devolver'.\"\nmostrar \"\"\n\nbase_terreno = a_numero(preguntar \"Ancho del terreno en metros (ej. 12):\")\nalto_terreno = a_numero(preguntar \"Largo del terreno en metros (ej. 8):\")\n\narea = area_rectangulo(base_terreno, alto_terreno)\nperimetro = perimetro_rectangulo(base_terreno, alto_terreno)\n\nmostrar \"Área calculada por función:      \" + a_texto(area) + \" m2\"\nmostrar \"Perímetro calculado por función: \" + a_texto(perimetro) + \" m\"\n\n// Reutilizamos el mismo procedimiento 3 veces con distintos parámetros\nlimpiar_lienzo\ndibujar_casa(-145, -35, 65, \"rojo\")\ndibujar_casa(-35, -35, 80, \"morado\")\ndibujar_casa(85, -35, 55, \"naranja\")\nlevantar_lapiz\nir_a(0, -80)\nladrar \"¡3 casas con 1 procedimiento!\"\n\nmostrar_puente_lenguajes(\"En JS y PHP ambos usan 'function'; en Python se usa 'def' y 'return'.\", \"En C la diferencia es explícita: procedimiento -> 'void nombre(...)' y función -> 'double nombre(...)'.\")\n\n// 🔧 LABORATORIO PARA EDITAR:\n// 1. Crea una función `area_triangulo(base, altura)` que devuelva (base * altura) / 2.\n// 2. Agrega una cuarta casa en el lienzo llamando a dibujar_casa(...) con color \"verde\".\n// 3. Mira la pestaña C y observa el tipo `void` de dibujar_casa frente a `double` de area_rectangulo.\n\n// --- AUTOEVALUACIÓN DEL MÓDULO 7 ---\nmostrar \"--- Reto de comprobación del Módulo 7 ---\"\npts = evaluar_reto_texto(\"¿Qué palabra clave se usa dentro de una 'función' para entregar su resultado?\", \"devolver\", \"Empieza con 'd' y en JavaScript/Python/C equivale a 'return'.\")\n\nregistrar_logro_modulo(7, pts)\nmostrar \"Puntaje guardado para Módulo 7: \" + a_texto(pts) + \" / 10\"\ndibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)"
    },
    {
      id: "curso-modulo-08",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "modulo_08_librerias_modulares.lili",
      title: "Módulo 8: Librerías Modulares (.lili e importar)",
      badge: "Módulo 8",
      description: "Combina geometria, matematicas, juegos y academia en un proyecto modular.",
      code: "// ============================================================================\n// CURSO DE PROGRAMACIÓN EN LENGUAJE LILI — MÓDULO 8\n// Tema: Reutilización de Código y Librerías Modulares (`.lili` e `importar`)\n// ============================================================================\n// Objetivos:\n//   1. Combinar librerías estándar usando `importar` al inicio del archivo.\n//   2. Usar `geometria`, `matematicas`, `juegos` y `academia` en un solo proyecto.\n//   3. Aprender a crear y adjuntar tus propias librerías `.lili`.\n\nimportar \"geometria\"\nimportar \"matematicas\"\nimportar \"juegos\"\nimportar \"academia\"\n\nmostrar_banner_modulo(8, \"Librerías Modulares (.lili)\")\n\nmostrar \"Con 'importar' no necesitas reescribir funciones que ya funcionan.\"\nmostrar \"Lili Code incluye 4 librerías estándar:\"\nmostrar \"  • geometria   -> cuadrado, triangulo, poligono, estrella, circulo\"\nmostrar \"  • matematicas -> promedio, es_par, es_impar, limitar, hipotenusa, porcentaje\"\nmostrar \"  • juegos      -> lanzar_dado, lanzar_moneda, guardar_record, obtener_record\"\nmostrar \"  • academia    -> banners, pizarra visual, evaluadores y progreso en LiliDB\"\nmostrar \"\"\n\n// Usamos funciones de 'juegos' y 'matematicas'\ndado_a = lanzar_dado(6)\ndado_b = lanzar_dado(6)\nsuma_dados = dado_a + dado_b\nmedia_dados = promedio(dado_a, dado_b)\nmoneda = lanzar_moneda()\n\nmostrar \"Dados lanzados: \" + a_texto(dado_a) + \" y \" + a_texto(dado_b)\nmostrar \"Suma: \" + a_texto(suma_dados) + \" | Promedio: \" + a_texto(media_dados)\nmostrar \"¿Suma par?: \" + a_texto(es_par(suma_dados)) + \" | Moneda: \" + moneda\nmostrar \"Hipotenusa de catetos 6 y 8: \" + a_texto(hipotenusa(6, 8))\nmostrar \"Porcentaje (18 de 20): \" + a_texto(porcentaje(18, 20)) + \"%\"\n\n// Usamos procedimientos de 'geometria' para componer una escena\nlimpiar_lienzo\ngrosor_lapiz 3\n\nlevantar_lapiz\nir_a(-145, 25)\nbajar_lapiz\ncolor \"azul\"\nestrella(85)\n\nlevantar_lapiz\nir_a(-15, 35)\nbajar_lapiz\ncolor \"morado\"\npoligono(6, 42)\n\nlevantar_lapiz\nir_a(105, 55)\nbajar_lapiz\ncolor \"turquesa\"\ncirculo(35)\n\nlevantar_lapiz\nir_a(0, -85)\nladrar \"¡4 librerías trabajando juntas!\"\n\nmostrar_puente_lenguajes(\"Equivale a 'import' en JS/Python y 'require_once' en PHP.\", \"En C equivale a '#include \\\"libreria.h\\\"'; Lili enlaza el AST completo antes de generar C.\")\n\n// 🔧 LABORATORIO PARA EDITAR:\n// 1. Abre el menú '⚙ Herramientas -> 📦 Librerías (.lili)' y crea una librería propia.\n// 2. Agrega en este dibujo un triangulo(70) de color \"rojo\" usando la librería geometria.\n// 3. Usa guardar_record(\"mini_torneo\", \"TuNombre\", suma_dados) y mira la pestaña Base de Datos.\n\n// --- AUTOEVALUACIÓN DEL MÓDULO 8 ---\nmostrar \"--- Reto de comprobación del Módulo 8 ---\"\npts = evaluar_reto_texto(\"¿Qué instrucción se escribe arriba del todo en Lili para cargar una librería?\", \"importar\", \"Mira las primeras 4 líneas de este archivo.\")\n\nregistrar_logro_modulo(8, pts)\nmostrar \"Puntaje guardado para Módulo 8: \" + a_texto(pts) + \" / 10\"\ndibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)"
    },
    {
      id: "curso-modulo-09",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "modulo_09_bases_de_datos_lilidb.lili",
      title: "Módulo 9: Bases de Datos y CRUD con LiliDB",
      badge: "Módulo 9",
      description: "Crear, leer, actualizar y borrar registros permanentes y ver SQL generado en Python/PHP.",
      code: "// ============================================================================\n// CURSO DE PROGRAMACIÓN EN LENGUAJE LILI — MÓDULO 9\n// Tema: Persistencia de Datos y Operaciones CRUD con `LiliDB`\n// ============================================================================\n// Objetivos:\n//   1. Entender por qué las variables se borran al terminar, pero una BD persiste.\n//   2. Practicar las 4 operaciones CRUD (Crear, Leer, Actualizar y Borrar).\n//   3. Observar cómo LiliDB se traduce a SQLite real en Python y PHP.\n\nimportar \"academia\"\n\nprocedimiento registrar_libro(codigo, titulo_autor)\n  db_guardar(\"biblioteca_curso\", codigo + \"\", titulo_autor + \"\")\n  mostrar \"  [+] Guardado: \" + (codigo + \"\") + \" -> \" + (titulo_autor + \"\")\nfin\n\nfunción consultar_libro(codigo)\n  clave = codigo + \"\"\n  si db_existe(\"biblioteca_curso\", clave)\n    devolver db_obtener(\"biblioteca_curso\", clave)\n  fin\n  devolver \"(No encontrado en la biblioteca)\"\nfin\n\nmostrar_banner_modulo(9, \"Bases de Datos y CRUD con LiliDB\")\n\nmostrar \"Las variables viven en memoria temporal; LiliDB guarda datos en tablas permanentes.\"\nmostrar \"¡Abre la pestaña 'Base de Datos' a la derecha para ver la tabla en vivo!\"\nmostrar \"\"\n\n// CREATE (Crear registros en una tabla limpia)\ndb_limpiar(\"biblioteca_curso\")\nmostrar \"1) CREAR registros con db_guardar:\"\nregistrar_libro(\"L01\", \"El Principito — Antoine de Saint-Exupéry\")\nregistrar_libro(\"L02\", \"Introducción a los Algoritmos — Lili Press\")\nregistrar_libro(\"L03\", \"Viaje a la Luna — Julio Verne\")\nmostrar \"Total en catálogo (db_contar): \" + a_texto(db_contar(\"biblioteca_curso\"))\nmostrar \"\"\n\n// READ (Leer y verificar existencia)\nmostrar \"2) LEER con db_existe y db_obtener:\"\nmostrar \"  Buscando L02 -> \" + consultar_libro(\"L02\")\nmostrar \"  Buscando L99 -> \" + consultar_libro(\"L99\")\nmostrar \"\"\n\n// UPDATE (Actualizar usando la misma clave)\nmostrar \"3) ACTUALIZAR (guardar con una clave que ya existe):\"\nnuevo_titulo = preguntar \"Escribe el nombre de tu libro favorito para agregarlo como L04:\"\nsi longitud(nuevo_titulo) == 0\n  nuevo_titulo = \"Mi Libro Favorito\"\nfin\nregistrar_libro(\"L04\", nuevo_titulo)\n\n// DELETE (Borrar un registro por clave)\nmostrar \"4) BORRAR L03 con db_borrar:\"\ndb_borrar(\"biblioteca_curso\", \"L03\")\nmostrar \"Total final en biblioteca: \" + a_texto(db_contar(\"biblioteca_curso\"))\nmostrar \"\"\ndb_mostrar(\"biblioteca_curso\")\n\n// Visualización de las 3 fichas activas en el Lienzo\nlimpiar_lienzo\ndibujar_caja_variable(-170, 20, 100, \"azul\", \"L01 activo\")\ndibujar_caja_variable(-50, 20, 100, \"verde\", \"L02 activo\")\ndibujar_caja_variable(70, 20, 100, \"dorado\", \"L04 nuevo\")\n\nmostrar_puente_lenguajes(\"En Python y PHP LiliDB genera SQL real (CREATE TABLE, INSERT OR REPLACE, SELECT, DELETE) sobre SQLite.\", \"En C genera un motor tabular persistido en lilidb.tsv con gestión explícita de memoria dinámica.\")\n\n// 🔧 LABORATORIO PARA EDITAR:\n// 1. Agrega un libro L05 con tu propio nombre de autor.\n// 2. Abre la pestaña 'Python' o 'PHP' y busca las consultas SQL generadas automáticamente.\n// 3. Prueba exportar tu tabla como JSON desde la pestaña 'Base de Datos -> Opciones'.\n\n// --- AUTOEVALUACIÓN DEL MÓDULO 9 ---\nmostrar \"--- Reto de comprobación del Módulo 9 ---\"\npts = evaluar_reto_texto(\"¿Qué función de LiliDB devuelve verdadero o falso para saber si una clave existe en una tabla?\", \"db_existe\", \"Empieza con 'db_' y se usó dentro de consultar_libro.\")\n\nregistrar_logro_modulo(9, pts)\nmostrar \"Puntaje guardado para Módulo 9: \" + a_texto(pts) + \" / 10\"\ndibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)"
    },
    {
      id: "curso-modulo-10",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "modulo_10_puente_multilenguaje_y_c.lili",
      title: "Módulo 10: Puente Profesional a JS, Python, PHP y C",
      badge: "Módulo 10",
      description: "Tipado dinámico vs estático en C, experimento interactivo de tipos y exportación de código.",
      code: "// ============================================================================\n// CURSO DE PROGRAMACIÓN EN LENGUAJE LILI — MÓDULO 10\n// Tema: El Puente Profesional — De Lili a JavaScript, Python, PHP y C\n// ============================================================================\n// Objetivos:\n//   1. Comparar línea a línea cómo un mismo algoritmo se traduce a 4 lenguajes.\n//   2. Entender la diferencia entre tipado dinámico (JS, Python, PHP) y tipado\n//      estático estricto (C).\n//   3. Preparar programas limpios para exportar y ejecutar fuera del navegador.\n\nimportar \"matematicas\"\nimportar \"academia\"\n\nfunción clasificar_velocidad(km_h)\n  vel = km_h * 1\n  si vel >= 28000\n    devolver \"Velocidad orbital (¡espacio!)\"\n  sino si vel >= 900\n    devolver \"Avión comercial\"\n  sino si vel >= 100\n    devolver \"Autopista\"\n  sino\n    devolver \"Recorrido urbano\"\n  fin\nfin\n\nmostrar_banner_modulo(10, \"Puente a JS, Python, PHP y C\")\n\n// Buenas prácticas de tipado limpio (válido en los 4 lenguajes):\n// Cada variable conserva siempre su mismo tipo en memoria.\nvelocidad_num = 120\nvelocidad_txt = a_texto(velocidad_num) + \" km/h\"\nes_rapido = velocidad_num >= 100\n\nmostrar \"Variable numérica (double en C): \" + a_texto(velocidad_num)\nmostrar \"Variable texto (const char* en C): \" + velocidad_txt\nmostrar \"Variable lógica (bool en C): \" + a_texto(es_rapido)\nmostrar \"Clasificación: \" + clasificar_velocidad(velocidad_num)\nmostrar \"\"\n\n// ============================================================================\n// 🧪 EXPERIMENTO EN VIVO DE TIPADO ESTÁTICO (PARA PROBAR EN EL EDITOR):\n// Descomenta las 2 líneas siguientes (quita los //), mira la pestaña Python\n// (donde funciona) y luego abre la pestaña C para leer la explicación de Lili:\n//\n// dato_experimento = 100\n// dato_experimento = \"cien\"\n// ============================================================================\n\nmostrar \"Comandos para ejecutar tus archivos exportados fuera del navegador:\"\nmostrar \"  • JavaScript -> node programa.js\"\nmostrar \"  • Python     -> python programa.py\"\nmostrar \"  • PHP        -> php programa.php\"\nmostrar \"  • C          -> gcc programa.c -o programa -lm\"\n\nlimpiar_lienzo\ndibujar_insignia_logro(8, 38, \"morado\", \"¡Listo para 4 lenguajes!\")\n\nmostrar_puente_lenguajes(\"En JS, Python y PHP una variable puede cambiar de número a texto sobre la marcha.\", \"En C cada variable reserva un tamaño exacto en memoria: por eso usamos a_texto() y variables separadas.\")\n\n// --- AUTOEVALUACIÓN DEL MÓDULO 10 ---\nmostrar \"--- Reto de comprobación del Módulo 10 ---\"\npts = evaluar_reto_texto(\"Entre JavaScript, Python, PHP y C, ¿cuál de estos 4 lenguajes exige tipado estático estricto?\", \"c\", \"Tiene solo una letra y sus tipos son double, const char*, bool y void.\")\n\nregistrar_logro_modulo(10, pts)\nmostrar \"Puntaje guardado para Módulo 10: \" + a_texto(pts) + \" / 10\"\ndibujar_barra_progreso_curso(contar_modulos_aprobados(10), 10)"
    },
    {
      id: "curso-proyecto-final",
      group: "Curso Completo de Programación en Lili (10 Módulos)",
      fileName: "proyecto_final_graduacion.lili",
      title: "★ Proyecto Final: Misión Estelar Lili-1 y Diploma",
      badge: "Graduación",
      description: "Proyecto integrador de los 10 módulos: simulador de aterrizaje, récords en LiliDB y diploma gráfico.",
      code: "// ============================================================================\n// PROYECTO FINAL DE GRADUACIÓN — CURSO COMPLETO EN LENGUAJE LILI\n// \"Misión Estelar Lili-1: Control de Vuelo, Simulación y Diploma\"\n// ============================================================================\n// Integra los 10 módulos del curso en una sola aplicación real:\n//   • Módulos 1-3: Secuencia, variables, entrada interactiva, matemáticas y texto.\n//   • Módulos 4-6: Lógica booleana, decisiones, ciclos `repetir` y `mientras`.\n//   • Módulos 7-8: Procedimientos, funciones propias y 4 librerías (`importar`).\n//   • Módulos 9-10: Persistencia CRUD en `LiliDB` y tipado limpio compatible con C.\n\nimportar \"geometria\"\nimportar \"matematicas\"\nimportar \"juegos\"\nimportar \"academia\"\n\nprocedimiento dibujar_panel_mision(altura_actual, combustible_actual, paso_num)\n  alt = altura_actual * 1\n  comb = combustible_actual * 1\n  paso = paso_num * 1\n\n  limpiar_lienzo\n\n  // Superficie del planeta (base verde)\n  grosor_lapiz 5\n  color \"verde\"\n  levantar_lapiz\n  ir_a(-180, -100)\n  bajar_lapiz\n  ir_a(180, -100)\n\n  // Estrella guía en el cielo\n  grosor_lapiz 2\n  color \"dorado\"\n  levantar_lapiz\n  ir_a(-145, 95)\n  bajar_lapiz\n  estrella(28)\n\n  // Barra lateral izquierda de combustible\n  grosor_lapiz 10\n  si comb > 30\n    color \"celeste\"\n  sino\n    color \"rojo\"\n  fin\n  levantar_lapiz\n  ir_a(-155, -80)\n  bajar_lapiz\n  ir_a(-155, -80 + limitar(comb * 1.4, 0, 140))\n\n  // Nave Lili en su altura proporcional\n  nave_y = -85 + limitar(alt * 1.7, 0, 175)\n  grosor_lapiz 3\n  color \"azul\"\n  levantar_lapiz\n  ir_a(-18, nave_y)\n  bajar_lapiz\n  ir_a(18, nave_y)\n  ir_a(0, nave_y + 34)\n  ir_a(-18, nave_y)\n\n  levantar_lapiz\n  ir_a(0, nave_y - 18)\n  ladrar \"T+\" + a_texto(paso) + \"s | Alt:\" + a_texto(redondear(alt)) + \"m | Comb:\" + a_texto(redondear(comb))\nfin\n\nfunción calcular_impulso_valido(empuje_pedido, combustible_disponible)\n  pedido = limitar(empuje_pedido * 1, 0, 25)\n  disp = maximo(0, combustible_disponible * 1)\n  devolver minimo(pedido, disp)\nfin\n\nmostrar \"========================================================\"\nmostrar \"  PROYECTO FINAL — MISIÓN ESTELAR LILI-1 (GRADUACIÓN)\"\nmostrar \"========================================================\"\n\npiloto = obtener_estudiante_academia()\nsi longitud(piloto) == 0\n  piloto = preguntar \"Nombre del comandante de misión:\"\n  si longitud(piloto) == 0\n    piloto = \"Comandante Lili\"\n  fin\n  guardar_estudiante_academia(piloto)\nfin\n\nmostrar \"¡Bienvenido/a a bordo, \" + piloto + \"!\"\nmostrar \"Objetivo: Aterriza suavemente (altura = 0 con velocidad de caída <= 12 m/s).\"\nmostrar \"\"\n\naltura = 100\nvelocidad = 14\ncombustible = 90\nsegundo = 0\n\nmientras altura > 0\n  dibujar_panel_mision(altura, combustible, segundo)\n  mostrar \"T+\" + a_texto(segundo) + \"s -> Altura: \" + a_texto(redondear(altura)) + \" m | Caída: \" + a_texto(redondear(velocidad)) + \" m/s | Combustible: \" + a_texto(redondear(combustible))\n\n  si combustible > 0\n    pedido = a_numero(preguntar \"¿Cuánto empuje de frenado aplicas (0 a 25)?\")\n  sino\n    mostrar \"¡Sin combustible! Descenso en caída libre...\"\n    pedido = 0\n  fin\n\n  empuje = calcular_impulso_valido(pedido, combustible)\n  combustible = combustible - empuje\n\n  // Física discreta: gravedad lunar/planeta ligero (6 m/s^2) menos empuje\n  velocidad = velocidad + 6 - (empuje * 0.8)\n  si velocidad < -5\n    velocidad = -5\n  fin\n  altura = altura - velocidad\n  si altura < 0\n    altura = 0\n  fin\n  segundo = segundo + 1\nfin\n\ndibujar_panel_mision(0, combustible, segundo)\nmostrar \"\"\n\npuntaje_mision = 0\nsi velocidad <= 12\n  puntaje_mision = redondear(60 + (combustible * 0.5))\n  mostrar \"¡ATERRIZAJE PERFECTO, \" + mayusculas(piloto) + \"!\"\n  mostrar \"Velocidad de contacto: \" + a_texto(redondear(velocidad)) + \" m/s | Puntaje: \" + a_texto(puntaje_mision)\nsino\n  puntaje_mision = 30\n  mostrar \"Aterrizaje brusco a \" + a_texto(redondear(velocidad)) + \" m/s. ¡La nave resistió pero puedes mejorar!\"\nfin\n\nguardar_record(\"mision_graduacion_lili\", piloto, puntaje_mision)\ndb_guardar(\"curso_lili_perfil\", \"proyecto_final\", a_texto(puntaje_mision) + \" pts\")\n\nmostrar \"\"\nmostrar \"Récord histórico de \" + piloto + \": \" + a_texto(obtener_record(\"mision_graduacion_lili\", piloto)) + \" pts\"\ndb_mostrar(\"mision_graduacion_lili\")\n\ntotal_academia = sumar_puntos_curso(10) + puntaje_mision\ndibujar_diploma_academia(piloto, total_academia)\nmostrar \"\"\nmostrar \"¡Felicidades por completar el Proyecto Final del Curso de Programación en Lili!\""
    }
  ];

  const exported = { EXAMPLES_CATALOG };
  LiliCode.Examples = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
