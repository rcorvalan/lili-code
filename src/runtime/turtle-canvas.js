/**
 * ============================================================================
 * LILI CODE — Renderizador Gráfico de Tortuga en HTML5 Canvas (turtle-canvas.js)
 * ============================================================================
 * Sistema de coordenadas cartesiano educativo:
 *  - (0, 0) es el centro exacto del lienzo.
 *  - +X apunta a la derecha; +Y apunta hacia arriba (igual que en clase de
 *    matemáticas y que el módulo `turtle` estándar de Python).
 *  - Ángulo inicial: 0° (mirando hacia la derecha).
 *  - `girar_derecha(grados)` rota en sentido horario; `girar_izquierda` antihorario.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { resolverColor } = LiliCode.Builtins || { resolverColor: c => c };

  class TurtleCanvas {
    /**
     * @param {HTMLCanvasElement} canvas
     */
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.showGrid = true;
      this.showTurtle = true;
      this.logicalWidth = 500;
      this.logicalHeight = 380;
      this.segments = []; // Array<{x1, y1, x2, y2, color, width}>
      this.paws = [];     // Array<{x, y, angleDeg, color}>
      this.bubbles = [];  // Array<{x, y, text}>
      this.reset();
    }

    reset() {
      this.x = 0;
      this.y = 0;
      this.angleDeg = 0; // 0° = derecha (+X), crece en sentido antihorario matemático
      this.penDown = true;
      this.penColor = '#2563eb';
      this.penWidth = 2.5;
      this.segments = [];
      this.paws = [];
      this.bubbles = [];
      this.render();
    }

    setGrid(enabled) {
      this.showGrid = Boolean(enabled);
      this.render();
    }

    resizeToContainer() {
      if (!this.canvas || !this.canvas.parentElement) return;
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;

      this.logicalWidth = w;
      this.logicalHeight = h;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.render();
    }

    _toScreen(x, y) {
      return {
        sx: this.logicalWidth / 2 + x,
        sy: this.logicalHeight / 2 - y
      };
    }

    applyCommand(cmd, args) {
      switch (cmd) {
        case 'avanzar':
          this._move(Number(args[0]) || 0);
          break;
        case 'retroceder':
          this._move(-(Number(args[0]) || 0));
          break;
        case 'girar_derecha':
          this.angleDeg -= Number(args[0]) || 0;
          break;
        case 'girar_izquierda':
          this.angleDeg += Number(args[0]) || 0;
          break;
        case 'saltar': {
          const steps = Number(args[0]) || 0;
          const rad = (this.angleDeg * Math.PI) / 180;
          this.x += Math.cos(rad) * steps;
          this.y += Math.sin(rad) * steps;
          this.paws.push({ x: this.x, y: this.y, angleDeg: this.angleDeg, color: this.penColor });
          if (this.paws.length > 40) this.paws.shift();
          break;
        }
        case 'ladrar': {
          const raw = (args && args.length > 0 && String(args[0]).trim().length > 0)
            ? String(args[0])
            : '¡Guau!';
          this.bubbles.push({ x: this.x, y: this.y, text: raw.slice(0, 60) });
          if (this.bubbles.length > 10) this.bubbles.shift();
          break;
        }
        case 'color':
          this.penColor = resolverColor(String(args[0] || 'negro'));
          break;
        case 'grosor_lapiz':
          this.penWidth = Math.max(0.5, Math.min(40, Number(args[0]) || 2));
          break;
        case 'levantar_lapiz':
          this.penDown = false;
          break;
        case 'bajar_lapiz':
          this.penDown = true;
          break;
        case 'ir_a': {
          const nx = Number(args[0]) || 0;
          const ny = Number(args[1]) || 0;
          if (this.penDown) {
            this.segments.push({
              x1: this.x,
              y1: this.y,
              x2: nx,
              y2: ny,
              color: this.penColor,
              width: this.penWidth
            });
          }
          this.x = nx;
          this.y = ny;
          break;
        }
        case 'limpiar_lienzo':
          this.x = 0;
          this.y = 0;
          this.angleDeg = 0;
          this.segments = [];
          this.paws = [];
          this.bubbles = [];
          break;
      }
    }

    _move(steps) {
      const rad = (this.angleDeg * Math.PI) / 180;
      const nx = this.x + Math.cos(rad) * steps;
      const ny = this.y + Math.sin(rad) * steps;
      if (this.penDown) {
        this.segments.push({
          x1: this.x,
          y1: this.y,
          x2: nx,
          y2: ny,
          color: this.penColor,
          width: this.penWidth
        });
      }
      this.x = nx;
      this.y = ny;
    }

    render() {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.logicalHeight;

      ctx.clearRect(0, 0, w, h);

      // Fondo blanco limpio
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      // Cuadrícula cartesiana didáctica opcional
      if (this.showGrid) {
        const cx = w / 2;
        const cy = h / 2;
        const step = 50;

        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = cx % step; x < w; x += step) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
        }
        for (let y = cy % step; y < h; y += step) {
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
        }
        ctx.stroke();

        // Ejes X e Y suaves
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(w, cy);
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, h);
        ctx.stroke();
      }

      // Dibujar todos los trazos acumulados
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const seg of this.segments) {
        const p1 = this._toScreen(seg.x1, seg.y1);
        const p2 = this._toScreen(seg.x2, seg.y2);
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = seg.width;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }

      // Huellas sutiles dejadas al usar `saltar`
      for (const paw of this.paws) {
        const pt = this._toScreen(paw.x, paw.y);
        const rad = (-paw.angleDeg * Math.PI) / 180;
        ctx.save();
        ctx.translate(pt.sx, pt.sy);
        ctx.rotate(rad);
        ctx.fillStyle = 'rgba(180, 83, 9, 0.25)';
        ctx.beginPath();
        ctx.arc(-2, 0, 2.6, 0, Math.PI * 2);
        ctx.arc(2.2, -2.5, 1.3, 0, Math.PI * 2);
        ctx.arc(3.0, 0, 1.3, 0, Math.PI * 2);
        ctx.arc(2.2, 2.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Dibujar a Lili en su posición y orientación actual (0° apunta a +X)
      if (this.showTurtle) {
        const pos = this._toScreen(this.x, this.y);
        const screenRad = (-this.angleDeg * Math.PI) / 180;

        ctx.save();
        ctx.translate(pos.sx, pos.sy);
        ctx.rotate(screenRad);

        // Anillo indicador del lápiz / collar (sólido si dibuja, punteado si lápiz arriba)
        ctx.beginPath();
        ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
        if (this.penDown) {
          ctx.strokeStyle = this.penColor;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        } else {
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Orejas caídas de Lili (a izquierda y derecha respecto al avance +X)
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.ellipse(-2.5, -7.8, 4.4, 2.7, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-2.5, 7.8, 4.4, 2.7, 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Cabeza dorada y hocico apuntando hacia adelante (+X)
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(-0.5, 0, 7.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.ellipse(5.2, 0, 4.6, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Ojos mirando al frente
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(2.2, -3.0, 1.3, 0, Math.PI * 2);
        ctx.arc(2.2, 3.0, 1.3, 0, Math.PI * 2);
        ctx.fill();

        // Nariz en la punta exacta (+10, 0) para marcar dirección matemática precisa
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(9.4, 0, 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // Globos de diálogo emitidos con `ladrar`
      if (this.bubbles.length > 0) {
        ctx.save();
        ctx.font = '600 12px system-ui, -apple-system, "Segoe UI", sans-serif';
        for (const b of this.bubbles) {
          const pos = this._toScreen(b.x, b.y);
          const label = `🐾 ${b.text}`;
          const padX = 8;
          const boxH = 22;
          const textW = ctx.measureText(label).width;
          const boxW = textW + padX * 2;
          const bx = Math.max(4, Math.min(w - boxW - 4, pos.sx - boxW / 2));
          const by = Math.max(4, pos.sy - 18 - boxH);

          ctx.fillStyle = '#fffbeb';
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(bx, by, boxW, boxH, 8);
          } else {
            ctx.rect(bx, by, boxW, boxH);
          }
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#78350f';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, bx + padX, by + boxH / 2 + 0.5);
        }
        ctx.restore();
      }
    }
  }

  const exported = { TurtleCanvas };
  LiliCode.TurtleCanvas = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
