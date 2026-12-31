# Despliegue, Librerías y uso desde HTML 🐾

[← Volver al inicio](../README.md)

## A. Sitio Publicado en GitHub Pages (o tu propio Hosting Web)
Lili Code es 100 % estático (no requiere base de datos en el servidor ni backend) y está publicado oficialmente en **`https://rcorvalan.github.io/lili-code/`** (también puedes subir todo el contenido del proyecto a cualquier carpeta pública de tu propio hosting; el archivo `.htaccess` incluido habilita automáticamente UTF-8 y cabeceras CORS para `.lili` y `lili.js` en servidores Apache).

Tienes disponibles tres puntos de acceso públicos:
- **`https://rcorvalan.github.io/lili-code/`** (`index.html`) → **Traductor, Playground Online y PWA Instalable**: vista inicial simple (editor, lienzo y consola) con barra enfocada en el estudiante (`▶ Ejecutar`, `★ Ejemplos`, `Abrir`, `Guardar` y menú `Más ▾`), editor con **resaltado de sintaxis en vivo y autocompletado pedagógico**, enlaces compartibles locales (`#lili=...` comprimido sin servidor), traducciones y base de datos bajo demanda, e instalación como app sin conexión (**PWA** desde el navegador o `Más ▾ → 📲 Instalar aplicación`).
- **`https://rcorvalan.github.io/lili-code/ejecutar.html`** → **Reproductor limpio**: pantalla de ejecución sin paneles técnicos donde los estudiantes pueden abrir o arrastrar sus archivos `.lili` y librerías (o abrir enlaces directos como `ejecutar.html?src=programa.lili` o `ejecutar.html#lili=...`).
- **`https://rcorvalan.github.io/lili-code/lili.js`** → **Intérprete JS vía Internet (CDN)** para llamar desde cualquier página HTML.

## B. Sistema de Librerías (`.lili`)
Puedes reutilizar `procedimiento` y `función` entre proyectos de dos maneras:
1. **Con la instrucción `importar` al inicio de tu archivo `.lili`:**
   ```text
   importar "geometria"
   importar "matematicas"
   importar "mi_libreria.lili"

   mostrar "Promedio: " + promedio(60, 70)
   estrella(100)
   ```
   *(Librerías estándar ya incluidas: `geometria`, `matematicas`, `juegos`, `academia`, `arte`, `texto`, `unidades`, `fisica`, `numeros` y `datos`, disponibles en la carpeta `libs/` y documentadas en detalle en **[`libs/README.md`](../libs/README.md)**).*
2. **Adjuntando archivos `.lili`** desde **`Más ▾ → 📦 Librerías`** en el traductor, o con el atributo `data-libs="lib1.lili, lib2.lili"` en HTML.

## C. Plantilla HTML Mínima (3 líneas) para que el estudiante solo edite `.lili`
En la carpeta `plantilla-estudiante/` encontrarás una plantilla lista para entregar en clases:
- `index.html` (plantilla fija que el estudiante **no necesita abrir ni tocar**):
  ```html
  <!DOCTYPE html>
  <meta charset="UTF-8">
  <script src="../lili.js" data-src="programa.lili"></script>
  ```
- `programa.lili` (único archivo que el estudiante abre y edita con código 100 % Lili).

> **Si vas a entregar solo esta carpeta**, la ruta `../lili.js` dejará de existir. Elige una opción:
> - **Sin internet:** copia `lili.js` dentro de la carpeta y usa `src="lili.js"`.
> - **Con internet:** usa `src="https://rcorvalan.github.io/lili-code/lili.js"`.

`lili.js` construye automáticamente el lienzo gráfico, la consola interactiva para `mostrar`/`preguntar` y los avisos pedagógicos de error. Si el alumno abre `index.html` en un servidor o hosting, ejecuta `programa.lili` al instante; si lo abre con **doble clic local (`file://`)**, ofrece elegir o arrastrar `programa.lili` y habilita el botón **↻ Recargar archivo** para actualizar cambios en un clic mientras edita en Bloc de notas o VS Code.

## D. Incrustar código Lili directo dentro de un HTML personalizado
También puedes escribir bloques `<script type="text/lili">` (con lienzo y consola propios o automáticos):
```html
<canvas id="mi-lienzo" width="400" height="300"></canvas>
<pre id="mi-consola"></pre>

<script src="https://rcorvalan.github.io/lili-code/lili.js"></script>
<script type="text/lili" src="mi_libreria.lili" data-library></script>
<script type="text/lili" data-canvas="#mi-lienzo" data-console="#mi-consola">
  importar "geometria"
  mostrar "¡Ejecutando Lili directo desde HTML!"
  color "azul"
  cuadrado(90)
</script>
```
