# Arquitectura del Compilador y Pruebas 🐾

[← Volver al inicio](../README.md)

Lili Code implementa un compilador multi-destino clásico (sin traducciones por búsqueda y reemplazo):

```text
Código fuente (.lili)
  └── src/compiler/lexer.js        → Tokens Unicode con línea y columna
       └── src/compiler/parser.js  → Descenso recursivo → AST + Validación semántica
            ├── src/compiler/typechecker.js     → Inferencia y verificación estática de tipos (C)
            ├── src/compiler/generators/js.js   → JavaScript (Display/Node + Web Worker) + SourceMap
            ├── src/compiler/generators/python.js → Python 3 (turtle + sqlite3) + SourceMap
            ├── src/compiler/generators/php.js  → PHP 8+ (PDO SQLite + SVG) + SourceMap
            └── src/compiler/generators/c.js    → ISO C99/C11 (Pool memoria + TSV + SVG) + SourceMap
```

## Ejecutar pruebas automáticas
Si tienes Node.js (y opcionalmente Python 3, PHP y un compilador C como GCC, Clang o MSVC) instalados, puedes correr la batería completa de pruebas desde la terminal:

```bash
npm test
```

O ejecutar cada suite por separado:
- `npm run build`: genera el intérprete web autónomo `lili.js` para usar desde cualquier HTML externo o CDN.
- `node tests/compiler.test.js`: valida el analizador léxico, tildes y `ñ`, sangría opcional, librerías `.lili` e `importar`, mensajes de error pedagógicos con sugerencias, mapa de líneas, verificación estática de tipos para C y el paquete `lili.js`.
- `node tests/cross-lang.test.js`: compila y ejecuta **los mismos programas** en **JavaScript, Python, PHP y C**, comprobando que la salida en consola coincida exactamente en los cuatro lenguajes y que los archivos gráficos `dibujo.svg` se generen correctamente.
