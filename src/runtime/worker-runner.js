/**
 * ============================================================================
 * LILI CODE — Ejecutor Aislado en Web Worker (runtime/worker-runner.js)
 * ============================================================================
 * Ejecuta el código JavaScript generado por Lili Code dentro de un Web Worker
 * aislado creado desde un `Blob` en memoria:
 *  - Funciona 100% sin servidor al abrir `index.html` directamente (`file://`).
 *  - Protege al navegador contra bucles infinitos mediante un contador de pasos
 *    (`MAX_STEPS`) y mediante cancelación inmediata con `worker.terminate()`.
 *  - Permite preguntas interactivas (`preguntar`) sin bloquear la pantalla.
 *  - Sincroniza comandos de Tortuga y cambios de Base de Datos (`LiliDB`).
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const DEFAULT_MAX_STEPS = 150000;

  class WorkerRunner {
    constructor() {
      this.worker = null;
      this.blobUrl = null;
      this.running = false;
    }

    /**
     * Detiene inmediatamente la ejecución activa en el Web Worker.
     */
    stop() {
      if (this.worker) {
        this.worker.terminate();
        this.worker = null;
      }
      if (this.blobUrl) {
        URL.revokeObjectURL(this.blobUrl);
        this.blobUrl = null;
      }
      this.running = false;
    }

    /**
     * Envía al Worker la respuesta escrita por el estudiante en `preguntar`.
     * @param {string} answer
     */
    sendAnswer(answer) {
      if (this.worker && this.running) {
        this.worker.postMessage({ type: 'answer', value: String(answer) });
      }
    }

    /**
     * Ejecuta el código instrumentado dentro de un Web Worker nuevo.
     * @param {Object} opts
     * @param {string} opts.workerCode - Código JS generado en modo `worker`
     * @param {Object} opts.dbSnapshot - Estado inicial de las tablas de LiliDB
     * @param {number} [opts.maxSteps] - Límite de pasos contra bucles infinitos
     * @param {Function} opts.onPrint - `(text) => void`
     * @param {Function} opts.onClearConsole - `() => void`
     * @param {Function} opts.onTurtleBatch - `(commands) => void`
     * @param {Function} opts.onDbMutation - `(mutation) => void`
     * @param {Function} opts.onAsk - `(promptText, line) => void`
     * @param {Function} opts.onError - `(errObj) => void`
     * @param {Function} opts.onDone - `(stats) => void`
     */
    run(opts) {
      this.stop();
      this.running = true;

      const maxSteps = opts.maxSteps || DEFAULT_MAX_STEPS;
      const initialDbJson = JSON.stringify(opts.dbSnapshot || {})
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');

      const workerSource = `
"use strict";

let __steps = 0;
const __MAX_STEPS = ${Number(maxSteps)};
let __pendingAskResolve = null;
let __turtleBuffer = [];
let __lastFlush = Date.now();
const __tablas = ${initialDbJson};

function __flushTurtle() {
  if (__turtleBuffer.length > 0) {
    self.postMessage({ type: "turtle_batch", commands: __turtleBuffer });
    __turtleBuffer = [];
    __lastFlush = Date.now();
  }
}

self.onmessage = function(ev) {
  const msg = ev.data;
  if (msg && msg.type === "answer" && __pendingAskResolve) {
    const resolve = __pendingAskResolve;
    __pendingAskResolve = null;
    resolve(msg.value);
  }
};

const __rt = {
  step(line) {
    __steps++;
    if (__steps > __MAX_STEPS) {
      __flushTurtle();
      const err = new Error("BUCLE_INFINITO");
      err.__isInfiniteLoop = true;
      err.__line = line || 1;
      throw err;
    }
    if (__turtleBuffer.length >= 250 || (Date.now() - __lastFlush > 24 && __turtleBuffer.length > 0)) {
      __flushTurtle();
    }
  },

  texto(v) {
    if (typeof v === "boolean") return v ? "verdadero" : "falso";
    if (typeof v === "number") {
      if (!Number.isFinite(v)) return "0";
      return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(6)));
    }
    return v === null || v === undefined ? "" : String(v);
  },

  sumar(a, b) {
    if (typeof a === "string" || typeof b === "string") {
      return __rt.texto(a) + __rt.texto(b);
    }
    return Number(a) + Number(b);
  },

  a_numero(v) {
    if (typeof v === "number") return Number.isFinite(v) ? v : 0;
    if (typeof v === "boolean") return v ? 1 : 0;
    const n = Number(String(v).trim().replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  },

  azar(a, b) {
    let min = Math.ceil(Number(a));
    let max = Math.floor(Number(b));
    if (min > max) { const tmp = min; min = max; max = tmp; }
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  mostrar(v) {
    __flushTurtle();
    self.postMessage({ type: "print", text: __rt.texto(v) });
  },

  preguntar(promptVal, line) {
    __flushTurtle();
    return new Promise((resolve) => {
      __pendingAskResolve = resolve;
      self.postMessage({ type: "ask", prompt: __rt.texto(promptVal), line: line || 1 });
    });
  },

  esperar(seg) {
    __flushTurtle();
    const ms = Math.max(0, Math.min(30000, (Number(seg) || 0) * 1000));
    return new Promise((resolve) => setTimeout(resolve, ms));
  },

  db_obtener(t, k) {
    t = __rt.texto(t); k = __rt.texto(k);
    return (__tablas[t] && Object.prototype.hasOwnProperty.call(__tablas[t], k)) ? __tablas[t][k] : "";
  },

  db_existe(t, k) {
    t = __rt.texto(t); k = __rt.texto(k);
    return Boolean(__tablas[t] && Object.prototype.hasOwnProperty.call(__tablas[t], k));
  },

  db_contar(t) {
    t = __rt.texto(t);
    return __tablas[t] ? Object.keys(__tablas[t]).length : 0;
  },

  cmd(name, args, line) {
    // Comandos del Lienzo de Lili
    if (
      name === "avanzar" || name === "retroceder" ||
      name === "girar_derecha" || name === "girar_izquierda" ||
      name === "saltar" || name === "ladrar" ||
      name === "color" || name === "grosor_lapiz" ||
      name === "levantar_lapiz" || name === "bajar_lapiz" ||
      name === "ir_a" || name === "limpiar_lienzo"
    ) {
      const normArgs = name === "ladrar"
        ? [args.length > 0 ? __rt.texto(args[0]) : "¡Guau!"]
        : args;
      __turtleBuffer.push({ cmd: name, args: normArgs });
      return;
    }

    if (name === "limpiar_consola") {
      self.postMessage({ type: "clear_console" });
      return;
    }

    // Procedimientos de Base de Datos LiliDB
    if (name === "db_guardar") {
      const t = __rt.texto(args[0]);
      const k = __rt.texto(args[1]);
      const v = __rt.texto(args[2]);
      if (!__tablas[t]) __tablas[t] = {};
      __tablas[t][k] = v;
      self.postMessage({ type: "db_mutation", op: "guardar", tabla: t, clave: k, valor: v });
      return;
    }
    if (name === "db_borrar") {
      const t = __rt.texto(args[0]);
      const k = __rt.texto(args[1]);
      if (__tablas[t]) delete __tablas[t][k];
      self.postMessage({ type: "db_mutation", op: "borrar", tabla: t, clave: k });
      return;
    }
    if (name === "db_limpiar") {
      const t = __rt.texto(args[0]);
      __tablas[t] = {};
      self.postMessage({ type: "db_mutation", op: "limpiar", tabla: t });
      return;
    }
    if (name === "db_mostrar") {
      const t = __rt.texto(args[0]);
      const claves = __tablas[t] ? Object.keys(__tablas[t]).sort() : [];
      __rt.mostrar("=== Tabla: " + t + " (" + claves.length + " registros) ===");
      if (claves.length === 0) {
        __rt.mostrar("(tabla vacía)");
      } else {
        for (const k of claves) {
          __rt.mostrar("- " + k + ": " + __tablas[t][k]);
        }
      }
      return;
    }
  }
};

(async () => {
  const __t0 = Date.now();
  let __currentLine = 1;
  const __origStep = __rt.step;
  __rt.step = function(line) {
    if (line) __currentLine = line;
    __origStep(line);
  };

  try {
${opts.workerCode}
    __flushTurtle();
    self.postMessage({ type: "done", steps: __steps, ms: Date.now() - __t0 });
  } catch (err) {
    __flushTurtle();
    if (err && err.__isInfiniteLoop) {
      self.postMessage({
        type: "error",
        error: {
          stage: "ejecucion",
          line: err.__line || __currentLine,
          title: "Se detectó un bucle que no termina nunca",
          detail: "Tu programa ejecutó más de " + __MAX_STEPS.toLocaleString("es-ES") + " pasos seguidos sin detenerse (cerca de la línea " + (err.__line || __currentLine) + "). Lili Code lo detuvo automáticamente para que la pantalla no se congele.",
          suggestion: "Si usaste 'mientras', asegúrate de modificar dentro del bucle la variable de la condición para que en algún momento deje de cumplirse."
        }
      });
    } else {
      let rawMsg = err && err.message ? err.message : String(err);
      let title = "Problema mientras corría el programa";
      let detail = rawMsg;
      let suggestion = "Revisa los valores de las variables usadas en la línea " + __currentLine + ".";

      if (/is not defined/i.test(rawMsg)) {
        const match = rawMsg.match(/^([a-zA-Z0-9_]+)\\s+is not defined/);
        const vName = match ? match[1] : "una variable";
        title = "Usaste la variable \\"" + vName + "\\" antes de darle un valor";
        detail = "En la línea " + __currentLine + " intentaste leer \\"" + vName + "\\", pero todavía no habías guardado nada en ella.";
        suggestion = "Antes de usar \\"" + vName + "\\", créala con un valor inicial, por ejemplo: " + vName + " = 0";
      } else if (/Maximum call stack size exceeded/i.test(rawMsg)) {
        title = "Una función se llamó a sí misma demasiadas veces";
        detail = "Tu función o procedimiento entró en una cadena infinita de llamadas sin condición de salida.";
        suggestion = "Agrega un 'si' que detenga las llamadas cuando llegues al caso base.";
      }

      self.postMessage({
        type: "error",
        error: {
          stage: "ejecucion",
          line: __currentLine,
          title,
          detail,
          suggestion
        }
      });
    }
  }
})();
`;

      const blob = new Blob([workerSource], { type: 'application/javascript' });
      this.blobUrl = URL.createObjectURL(blob);
      this.worker = new Worker(this.blobUrl);

      this.worker.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg) return;
        switch (msg.type) {
          case 'print':
            if (opts.onPrint) opts.onPrint(msg.text);
            break;
          case 'clear_console':
            if (opts.onClearConsole) opts.onClearConsole();
            break;
          case 'turtle_batch':
            if (opts.onTurtleBatch) opts.onTurtleBatch(msg.commands);
            break;
          case 'db_mutation':
            if (opts.onDbMutation) opts.onDbMutation(msg);
            break;
          case 'ask':
            if (opts.onAsk) opts.onAsk(msg.prompt, msg.line);
            break;
          case 'error':
            this.stop();
            if (opts.onError) opts.onError(msg.error);
            break;
          case 'done':
            this.stop();
            if (opts.onDone) opts.onDone({ steps: msg.steps, ms: msg.ms });
            break;
        }
      };

      this.worker.onerror = (ev) => {
        this.stop();
        if (opts.onError) {
          opts.onError({
            stage: 'ejecucion',
            line: 1,
            title: 'Error de ejecución en el entorno aislado',
            detail: ev.message || 'Ocurrió un problema inesperado al ejecutar.',
            suggestion: 'Revisa la sintaxis de tus instrucciones e intenta nuevamente.'
          });
        }
      };
    }
  }

  const exported = { WorkerRunner, DEFAULT_MAX_STEPS };
  LiliCode.WorkerRunner = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
