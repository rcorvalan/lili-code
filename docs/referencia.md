# Referencia del Lenguaje 🐾

[← Volver al inicio](../README.md)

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
