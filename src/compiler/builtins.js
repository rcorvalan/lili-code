/**
 * ============================================================================
 * LILI CODE — Catálogo de Funciones y Procedimientos Preestablecidos (builtins.js)
 * ============================================================================
 * Centraliza toda la biblioteca estándar de Lili Code:
 *  - Dibujo tipo tortuga (avanzar, girar_derecha, color, ir_a, etc.)
 *  - Funciones matemáticas y de azar (azar, raiz, potencia, redondear, etc.)
 *  - Funciones de texto y conversión (a_numero, a_texto, longitud, mayusculas...)
 *  - Motor de Base de Datos LiliDB (db_guardar, db_obtener, db_mostrar, etc.)
 *  - Control del entorno (limpiar_consola, esperar)
 *
 * Cada entrada define sus tipos de argumentos y retorno para:
 *  1. Dar mensajes de error claros si faltan o sobran datos.
 *  2. Permitir la inferencia estricta de tipos para el generador en C.
 *  3. Servir como documentación viva en la interfaz educativa.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { normalizarClave } = LiliCode.Errors || require('./errors.js');

  /**
   * Tipos internos del sistema de tipos de Lili Code.
   */
  const LiliType = Object.freeze({
    NUMERO: 'numero',
    TEXTO: 'texto',
    LOGICO: 'logico',
    CUALQUIERA: 'cualquiera',
    VACIO: 'vacio'
  });

  /**
   * Mapa de colores en español hacia códigos hexadecimales estándar,
   * compartido por los 4 generadores (JS, Python, PHP y C) para que el
   * dibujo se vea consistente en cualquier plataforma.
   */
  const COLORES_ESPANOL = Object.freeze({
    rojo: '#e11d48',
    azul: '#2563eb',
    verde: '#16a34a',
    amarillo: '#eab308',
    naranja: '#ea580c',
    morado: '#9333ea',
    violeta: '#7c3aed',
    rosa: '#ec4899',
    negro: '#1e293b',
    blanco: '#ffffff',
    gris: '#64748b',
    celeste: '#06b6d4',
    turquesa: '#14b8a6',
    cafe: '#78350f',
    marron: '#78350f',
    dorado: '#ca8a04'
  });

  /**
   * Definición completa de procedimientos y funciones preestablecidos.
   * `kind`:
   *   - 'tortuga': procedimiento gráfico (acepta llamada con o sin paréntesis)
   *   - 'procedimiento': acción sin valor de retorno (en C es `void`)
   *   - 'funcion': calcula y devuelve un valor tipado
   */
  const BUILTINS_RAW = [
    // --- LIENZO INTERACTIVO DE LILI ( ESTILO TORTUGA ) ---
    {
      name: 'avanzar',
      displayName: 'avanzar',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'avanzar 100',
      description: 'Mueve a Lili hacia adelante la cantidad de pasos indicada.'
    },
    {
      name: 'retroceder',
      displayName: 'retroceder',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'retroceder 50',
      description: 'Mueve a Lili hacia atrás la cantidad de pasos indicada.'
    },
    {
      name: 'girar_derecha',
      displayName: 'girar_derecha',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'girar_derecha 90',
      description: 'Gira a Lili hacia la derecha los grados indicados (90 es una esquina recta).'
    },
    {
      name: 'girar_izquierda',
      displayName: 'girar_izquierda',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'girar_izquierda 60',
      description: 'Gira a Lili hacia la izquierda los grados indicados.'
    },
    {
      name: 'saltar',
      displayName: 'saltar',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'saltar 80',
      description: 'Lili da un salto hacia adelante sin dibujar línea y deja su huella al aterrizar.'
    },
    {
      name: 'ladrar',
      displayName: 'ladrar',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 0,
      maxArgs: 1,
      paramTypes: [LiliType.CUALQUIERA],
      returnType: LiliType.VACIO,
      example: 'ladrar "¡Hola!"',
      description: 'Muestra un globo de diálogo sobre Lili en el lienzo con el mensaje indicado (o "¡Guau!").'
    },
    {
      name: 'color',
      displayName: 'color',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.VACIO,
      example: 'color "rojo"',
      description: 'Cambia el color del trazo de Lili (ej. "rojo", "azul", "verde" o "#ff6600").'
    },
    {
      name: 'grosor_lapiz',
      displayName: 'grosor_lápiz',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'grosor_lapiz 3',
      description: 'Cambia el grosor del trazo que dibuja Lili.'
    },
    {
      name: 'levantar_lapiz',
      displayName: 'levantar_lápiz',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 0,
      maxArgs: 0,
      paramTypes: [],
      returnType: LiliType.VACIO,
      example: 'levantar_lapiz',
      description: 'Levanta el lápiz para que Lili camine sin dejar línea.'
    },
    {
      name: 'bajar_lapiz',
      displayName: 'bajar_lápiz',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 0,
      maxArgs: 0,
      paramTypes: [],
      returnType: LiliType.VACIO,
      example: 'bajar_lapiz',
      description: 'Baja el lápiz para que Lili vuelva a dibujar al caminar.'
    },
    {
      name: 'ir_a',
      displayName: 'ir_a',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.NUMERO, LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'ir_a(0, 0)',
      description: 'Lleva a Lili a las coordenadas (x, y), donde (0, 0) es el centro del lienzo.'
    },
    {
      name: 'limpiar_lienzo',
      displayName: 'limpiar_lienzo',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 0,
      maxArgs: 0,
      paramTypes: [],
      returnType: LiliType.VACIO,
      example: 'limpiar_lienzo',
      description: 'Borra el dibujo actual y devuelve a Lili al centro mirando a la derecha.'
    },

    // --- PROCEDIMIENTOS DE ENTORNO ---
    {
      name: 'limpiar_consola',
      displayName: 'limpiar_consola',
      category: 'Entorno',
      kind: 'procedimiento',
      allowBareArgs: true,
      minArgs: 0,
      maxArgs: 0,
      paramTypes: [],
      returnType: LiliType.VACIO,
      example: 'limpiar_consola()',
      description: 'Borra los mensajes anteriores de la consola.'
    },
    {
      name: 'esperar',
      displayName: 'esperar',
      category: 'Entorno',
      kind: 'procedimiento',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'esperar(0.5)',
      description: 'Hace una pausa de la cantidad de segundos indicada.'
    },

    // --- FUNCIONES DE CONVERSIÓN ---
    {
      name: 'a_numero',
      displayName: 'a_numero',
      category: 'Conversión',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.CUALQUIERA],
      returnType: LiliType.NUMERO,
      example: 'edad = a_numero(preguntar "¿Tu edad?")',
      description: 'Convierte un texto en número para poder hacer cálculos matemáticos.'
    },
    {
      name: 'a_texto',
      displayName: 'a_texto',
      category: 'Conversión',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.CUALQUIERA],
      returnType: LiliType.TEXTO,
      example: 'mensaje = a_texto(120)',
      description: 'Convierte un número o valor lógico en texto.'
    },

    // --- FUNCIONES MATEMÁTICAS Y AZAR ---
    {
      name: 'azar',
      displayName: 'azar',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 2,
      paramTypes: [LiliType.NUMERO, LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'dado = azar(1, 6)',
      description: 'Elige un número entero al azar entre el mínimo y el máximo (incluidos).'
    },
    {
      name: 'redondear',
      displayName: 'redondear',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'nota = redondear(6.7)',
      description: 'Redondea un número decimal al entero más cercano.'
    },
    {
      name: 'raiz',
      displayName: 'raíz',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'r = raiz(25)',
      description: 'Calcula la raíz cuadrada de un número.'
    },
    {
      name: 'potencia',
      displayName: 'potencia',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.NUMERO, LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'area = potencia(lado, 2)',
      description: 'Eleva el primer número (base) al segundo número (exponente).'
    },
    {
      name: 'absoluto',
      displayName: 'absoluto',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'distancia = absoluto(-15)',
      description: 'Devuelve el valor positivo (sin signo menos) de un número.'
    },
    {
      name: 'minimo',
      displayName: 'mínimo',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.NUMERO, LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'menor = minimo(10, 25)',
      description: 'Devuelve el menor entre dos números.'
    },
    {
      name: 'maximo',
      displayName: 'máximo',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.NUMERO, LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'mayor = maximo(10, 25)',
      description: 'Devuelve el mayor entre dos números.'
    },

    // --- FUNCIONES DE TEXTO ---
    {
      name: 'longitud',
      displayName: 'longitud',
      category: 'Texto',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.NUMERO,
      example: 'letras = longitud("Hola")',
      description: 'Cuenta cuántos caracteres (letras, espacios, símbolos) tiene un texto.'
    },
    {
      name: 'mayusculas',
      displayName: 'mayúsculas',
      category: 'Texto',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.TEXTO,
      example: 'grito = mayusculas("hola")',
      description: 'Convierte todas las letras de un texto a MAYÚSCULAS.'
    },
    {
      name: 'minusculas',
      displayName: 'minúsculas',
      category: 'Texto',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.TEXTO,
      example: 'respuesta = minusculas("SÍ")',
      description: 'Convierte todas las letras de un texto a minúsculas.'
    },
    {
      name: 'unir',
      displayName: 'unir',
      category: 'Texto',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.CUALQUIERA, LiliType.CUALQUIERA],
      returnType: LiliType.TEXTO,
      example: 'saludo = unir("Hola ", nombre)',
      description: 'Une dos textos o valores en una sola frase.'
    },
    {
      name: 'contiene',
      displayName: 'contiene',
      category: 'Texto',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.TEXTO, LiliType.TEXTO],
      returnType: LiliType.LOGICO,
      example: 'si contiene(correo, "@")',
      description: 'Devuelve verdadero si el segundo texto aparece dentro del primero.'
    },

    // --- MOTOR DE BASE DE DATOS (LiliDB) ---
    {
      name: 'db_guardar',
      displayName: 'db_guardar',
      category: 'Base de Datos',
      kind: 'procedimiento',
      allowBareArgs: false,
      minArgs: 3,
      maxArgs: 3,
      paramTypes: [LiliType.TEXTO, LiliType.TEXTO, LiliType.CUALQUIERA],
      returnType: LiliType.VACIO,
      example: 'db_guardar("puntajes", "Ana", 150)',
      description: 'Guarda o actualiza un dato (clave y valor) dentro de una tabla de la base de datos.'
    },
    {
      name: 'db_obtener',
      displayName: 'db_obtener',
      category: 'Base de Datos',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.TEXTO, LiliType.TEXTO],
      returnType: LiliType.TEXTO,
      example: 'puntos = db_obtener("puntajes", "Ana")',
      description: 'Recupera el valor guardado bajo una clave en la tabla (o "" si no existe).'
    },
    {
      name: 'db_existe',
      displayName: 'db_existe',
      category: 'Base de Datos',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.TEXTO, LiliType.TEXTO],
      returnType: LiliType.LOGICO,
      example: 'si db_existe("puntajes", "Ana")',
      description: 'Devuelve verdadero si esa clave está registrada en la tabla.'
    },
    {
      name: 'db_contar',
      displayName: 'db_contar',
      category: 'Base de Datos',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.NUMERO,
      example: 'total = db_contar("puntajes")',
      description: 'Devuelve cuántos registros tiene guardados la tabla.'
    },
    {
      name: 'db_borrar',
      displayName: 'db_borrar',
      category: 'Base de Datos',
      kind: 'procedimiento',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.TEXTO, LiliType.TEXTO],
      returnType: LiliType.VACIO,
      example: 'db_borrar("puntajes", "Ana")',
      description: 'Elimina un registro de la tabla según su clave.'
    },
    {
      name: 'db_limpiar',
      displayName: 'db_limpiar',
      category: 'Base de Datos',
      kind: 'procedimiento',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.VACIO,
      example: 'db_limpiar("puntajes")',
      description: 'Vacía todos los registros de una tabla.'
    },
    {
      name: 'db_mostrar',
      displayName: 'db_mostrar',
      category: 'Base de Datos',
      kind: 'procedimiento',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.VACIO,
      example: 'db_mostrar("puntajes")',
      description: 'Muestra en la consola todos los registros de la tabla ordenados.'
    }
  ];

  const BUILTINS_MAP = new Map();
  for (const item of BUILTINS_RAW) {
    BUILTINS_MAP.set(normalizarClave(item.name), item);
  }

  /**
   * Busca una función o procedimiento preestablecido (tolerante a tildes).
   * @param {string} name
   * @returns {Object|null}
   */
  function obtenerBuiltin(name) {
    return BUILTINS_MAP.get(normalizarClave(name)) || null;
  }

  /**
   * Resuelve un nombre de color en español o código hexadecimal a un color válido.
   * @param {string} raw
   * @returns {string}
   */
  function resolverColor(raw) {
    if (typeof raw !== 'string') return '#1e293b';
    const key = normalizarClave(raw.trim());
    return COLORES_ESPANOL[key] || raw.trim();
  }

  const exported = {
    LiliType,
    COLORES_ESPANOL,
    BUILTINS_RAW,
    BUILTINS_MAP,
    obtenerBuiltin,
    resolverColor
  };

  LiliCode.Builtins = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
