/**
 * ============================================================================
 * LILI CODE — Catálogo de Librerías Estándar en `.lili` (examples/libraries.js)
 * ============================================================================
 * Librerías educativas listas para usar con `importar "geometria"`,
 * `importar "matematicas"` o `importar "juegos"`, o adjuntándolas desde el
 * Gestor de Librerías del traductor.
 *
 * Están disponibles tanto en archivos físicos (`libs/*.lili`) para carga HTTP
 * como pre-registradas en memoria para funcionar 100% sin servidor (`file://`).
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const STANDARD_LIBRARIES = [
    {
      id: 'geometria',
      name: 'geometria.lili',
      title: 'Geometría y Figuras',
      description: 'Procedimientos para dibujar con Lili: poligono, cuadrado, triangulo, rectangulo, estrella y circulo.',
      exportsSummary: 'poligono(lados, largo), cuadrado(lado), triangulo(lado), rectangulo(ancho, alto), estrella(largo), circulo(radio)',
      code: [
        '// Librería Estándar: geometria.lili',
        'procedimiento poligono(lados, largo)',
        '  angulo = 360 / lados',
        '  repetir lados veces',
        '    avanzar largo',
        '    girar_derecha angulo',
        '  fin',
        'fin',
        '',
        'procedimiento cuadrado(lado)',
        '  repetir 4 veces',
        '    avanzar lado',
        '    girar_derecha 90',
        '  fin',
        'fin',
        '',
        'procedimiento triangulo(lado)',
        '  repetir 3 veces',
        '    avanzar lado',
        '    girar_derecha 120',
        '  fin',
        'fin',
        '',
        'procedimiento rectangulo(ancho, alto)',
        '  repetir 2 veces',
        '    avanzar ancho',
        '    girar_derecha 90',
        '    avanzar alto',
        '    girar_derecha 90',
        '  fin',
        'fin',
        '',
        'procedimiento estrella(largo)',
        '  repetir 5 veces',
        '    avanzar largo',
        '    girar_derecha 144',
        '  fin',
        'fin',
        '',
        'procedimiento circulo(radio)',
        '  paso = (2 * 3.141593 * radio) / 36',
        '  repetir 36 veces',
        '    avanzar paso',
        '    girar_derecha 10',
        '  fin',
        'fin'
      ].join('\n')
    },
    {
      id: 'matematicas',
      name: 'matematicas.lili',
      title: 'Matemáticas Escolares',
      description: 'Funciones útiles de cálculo: promedio, es_par, es_impar, limitar, hipotenusa y porcentaje.',
      exportsSummary: 'promedio(a, b), es_par(n), es_impar(n), limitar(val, min, max), hipotenusa(a, b), porcentaje(parte, total)',
      code: [
        '// Librería Estándar: matematicas.lili',
        'función promedio(a, b)',
        '  devolver (a * 1 + b * 1) / 2',
        'fin',
        '',
        'función es_par(numero)',
        '  devolver (numero % 2) == 0',
        'fin',
        '',
        'función es_impar(numero)',
        '  devolver (numero % 2) != 0',
        'fin',
        '',
        'función limitar(valor, min_val, max_val)',
        '  devolver minimo(maximo(valor, min_val), max_val)',
        'fin',
        '',
        'función hipotenusa(cateto_a, cateto_b)',
        '  devolver raiz(potencia(cateto_a, 2) + potencia(cateto_b, 2))',
        'fin',
        '',
        'función porcentaje(parte, total)',
        '  devolver (parte * 100) / total',
        'fin'
      ].join('\n')
    },
    {
      id: 'juegos',
      name: 'juegos.lili',
      title: 'Juegos y Récords',
      description: 'Dados, lanzamiento de moneda y sistema automático de récords máximos en LiliDB.',
      exportsSummary: 'lanzar_dado(caras), lanzar_moneda(), guardar_record(juego, jugador, puntos), obtener_record(juego, jugador)',
      code: [
        '// Librería Estándar: juegos.lili',
        'función lanzar_dado(caras)',
        '  devolver azar(1, caras)',
        'fin',
        '',
        'función lanzar_moneda()',
        '  si azar(1, 2) == 1',
        '    devolver "cara"',
        '  sino',
        '    devolver "sello"',
        '  fin',
        'fin',
        '',
        'procedimiento guardar_record(tabla_juego, jugador, puntos)',
        '  anterior = a_numero(db_obtener(tabla_juego, jugador))',
        '  si (puntos * 1) > anterior',
        '    db_guardar(tabla_juego, jugador, a_texto(puntos * 1))',
        '  fin',
        'fin',
        '',
        'función obtener_record(tabla_juego, jugador)',
        '  devolver a_numero(db_obtener(tabla_juego, jugador))',
        'fin'
      ].join('\n')
    }
  ];

  const exported = { STANDARD_LIBRARIES };
  LiliCode.Libraries = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
