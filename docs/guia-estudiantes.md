# Guía para Estudiantes 🐾

[← Volver al inicio](../README.md)

## De los bloques al texto, sin miedo a equivocarse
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

## Variables (¡aceptan `ñ` y tildes!)
Una variable es una cajita con nombre donde guardas un dato:
```text
nombre = "Valentina"
año = 2026
edad = 12
mostrar "Hola " + nombre + ", tienes " + edad + " años."
```

## Guardar (`=`) vs Comparar (`==`)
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

## ¿Cuál es la diferencia entre `procedimiento` y `función`?
*(Nota: puedes escribir `funcion` o `función`, ambas funcionan igual).*

- Un **`procedimiento`** **hace algo** (dibuja una figura, muestra un cartel, guarda un dato), pero no devuelve un valor:
  ```text
  procedimiento cuadrado(lado)
    repetir 4 veces
      avanzar lado
      girar_derecha 90
    fin
  fin

  cuadrado(80)
  ```
- Una **`función`** **devuelve** un valor (número, texto o verdadero/falso) usando `devolver`:
  ```text
  función area_rectangulo(base, altura)
    devolver base * altura
  fin

  mostrar "El área es: " + area_rectangulo(10, 5)
  ```

## Dibujar en el Lienzo con Lili
**Lili** (nuestra perrita guía, inspirada en la clásica tortuga de Logo) empieza en el centro del lienzo `(x: 0, y: 0)` mirando hacia la derecha (`0°`):
- `avanzar 100` / `retroceder 50`
- `girar_derecha 90` / `girar_izquierda 60`
- `saltar 80` *(salta hacia adelante sin trazar línea y deja su huella `🐾`)*
- `ladrar "¡Hola!"` *(o simplemente `ladrar`, muestra un globo de diálogo sobre Lili)*
- `color "rojo"` *(acepta `"rojo"`, `"azul"`, `"verde"`, `"amarillo"`, `"naranja"`, `"morado"`, `"rosa"`, `"celeste"`, `"dorado"`, `"negro"`, `"gris"` o códigos como `"#ff6600"`)*
- `grosor_lapiz 3`
- `levantar_lapiz` y `bajar_lapiz`
- `ir_a(-100, 50)` y `limpiar_lienzo`

## Guardar datos permanentes en la Base de Datos (`LiliDB`)
¿Quieres que los récords de tu juego no se borren al terminar? Usa `LiliDB` y observa la pestaña **Base de Datos** (se activa en **`Más ▾ → 🗄️ Base de Datos (LiliDB)`**):
```text
db_guardar("puntajes", "Camila", 250)
si db_existe("puntajes", "Camila")
  mostrar "Puntaje de Camila: " + db_obtener("puntajes", "Camila")
fin
db_mostrar("puntajes")
```

## Si aparece un cartel rojo de aviso... ¡tranquilidad!
Equivocarse al escribir código le pasa todos los días incluso a quienes programan cohetes espaciales. Lili Code te dirá:
1. **En qué línea está el detalle** (haz clic en el botón para saltar directo ahí).
2. **Qué ocurrió** explicado en palabras simples.
3. **Una sugerencia concreta** para resolverlo.
