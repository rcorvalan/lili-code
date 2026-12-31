/**
 * ============================================================================
 * LILI CODE — Catálogo Pedagógico de Ejemplos y Proyectos (examples/catalog.js)
 * ============================================================================
 * Organizado en dos niveles para acompañar una secuencia didáctica real:
 *  1. Ejemplos paso a paso (conceptos individuales).
 *  2. Proyectos completos de aula (integran funciones, procedimientos,
 *     tortuga gráfica y el motor de base de datos LiliDB).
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
    }
  ];

  const exported = { EXAMPLES_CATALOG };
  LiliCode.Examples = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
