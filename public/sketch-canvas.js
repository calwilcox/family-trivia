// Sketchbook drawing surface, shared by the TV and the drawer's phone.
// Strokes use coordinates 0–1000 on a square board, so every screen draws the same picture.
//   ['b', color, size, x, y]  begin a stroke     ['m', x, y, x, y, …]  extend it
//   ['u']                      undo last stroke  ['c']                  clear

const SKETCH_COLORS = ['#17161a', '#d0312d', '#ee8a1d', '#f2c12e', '#2f9e4f', '#2a62c9', '#8e3fa8', '#8a5a2b', '#ffffff'];
const SKETCH_ERASER = 8; // the last "color" paints white
const SKETCH_SIZES = [6, 15, 34];
const sketchWidth = st => SKETCH_SIZES[st.w] * (st.c === SKETCH_ERASER ? 2.4 : 1);

class Painter {
  constructor(canvas, strokes = []) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.strokes = strokes.map(st => ({ c: st.c, w: st.w, p: [...st.p] }));
    this.resize();
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const px = Math.max(1, Math.round(r.width * dpr));
    if (this.canvas.width !== px) { this.canvas.width = px; this.canvas.height = px; }
    this.k = px / 1000;
    this.redraw();
  }

  load(strokes) {
    this.strokes = strokes.map(st => ({ c: st.c, w: st.w, p: [...st.p] }));
    this.redraw();
  }

  redraw() {
    const { ctx, canvas } = this;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const st of this.strokes) this.paint(st, 0);
  }

  // Paint a stroke from point `from` on (each point is an x, y pair).
  paint(st, from) {
    const { ctx, k } = this, p = st.p;
    ctx.strokeStyle = ctx.fillStyle = SKETCH_COLORS[st.c];
    ctx.lineWidth = sketchWidth(st) * k;
    ctx.lineCap = ctx.lineJoin = 'round';
    if (p.length === 2) { // a dot
      ctx.beginPath();
      ctx.arc(p[0] * k, p[1] * k, (sketchWidth(st) * k) / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const start = Math.max(0, from - 1);
    ctx.beginPath();
    ctx.moveTo(p[start * 2] * k, p[start * 2 + 1] * k);
    for (let i = start + 1; i < p.length / 2; i++) ctx.lineTo(p[i * 2] * k, p[i * 2 + 1] * k);
    ctx.stroke();
  }

  apply(ops) {
    for (const op of ops) {
      if (op[0] === 'b') {
        const st = { c: op[1], w: op[2], p: [op[3], op[4]] };
        this.strokes.push(st);
        this.paint(st, 0);
      } else if (op[0] === 'm') {
        const st = this.strokes[this.strokes.length - 1];
        if (!st) continue;
        const from = st.p.length / 2;
        st.p.push(...op.slice(1));
        this.paint(st, from);
      } else if (op[0] === 'u') {
        this.strokes.pop();
        this.redraw();
      } else if (op[0] === 'c') {
        this.strokes = [];
        this.redraw();
      }
    }
  }
}
