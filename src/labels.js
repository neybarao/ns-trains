// Callouts for the exploded view, drawn the same way on screen and in the PNG.
// Names go in rows above and below the model, with a line to each part.
export function drawLabels(x, { list, top, bottom }, w, h) {
  const s = Math.min(1, Math.max(.74, w / 760)), size = 13 * s, high = 24 * s, pad = 10 * s, gap = 6 * s; x.font = `600 ${size}px "Hanken Grotesk Variable", system-ui, sans-serif`; x.textBaseline = 'middle'; x.textAlign = 'center';
  // The model often runs diagonally, so above and below are measured from its own slope.
  const mean = i => list.reduce((q, g) => q + g.at[i], 0) / (list.length || 1), mx = mean(0), my = mean(1), spread = list.reduce((q, g) => q + (g.at[0] - mx) ** 2, 0), slope = spread ? list.reduce((q, g) => q + (g.at[0] - mx) * (g.at[1] - my), 0) / spread : 0, height = g => g.at[1] - my - slope * (g.at[0] - mx);
  const sorted = list.slice().sort((a, b) => height(a) - height(b)), half = Math.ceil(sorted.length / 2), placed = [];
  for (const [side, group] of [[-1, sorted.slice(0, half)], [1, sorted.slice(half)]]) {
    group.sort((a, b) => a.at[0] - b.at[0]); for (const g of group) g.w = x.measureText(g.name).width + 2 * pad;
    const total = group.reduce((q, g) => q + g.w + gap, 0), n = Math.max(1, Math.ceil(total / (w * .86))), rows = Array.from({ length: n }, () => []); group.forEach((g, i) => rows[i % n].push(g));
    rows.forEach((row, r) => {
      // Neighbours that would touch form a group centred on their parts.
      const runs = []; for (const g of row) {
        runs.push({ items: [g], w: g.w, mid: g.at[0] }); const start = q => Math.min(w - gap - q.w, Math.max(gap, q.mid - q.w / 2));
        for (let a, b; runs.length > 1 && (b = runs.at(-1), a = runs.at(-2), start(a) + a.w + gap > start(b));) { const items = [...a.items, ...b.items], wide = a.w + gap + b.w; runs.splice(-2, 2, { items, w: wide, mid: items.reduce((q, i) => q + i.at[0], 0) / items.length }); }
      }
      for (const q of runs) { let edge = Math.min(w - gap - q.w, Math.max(gap, q.mid - q.w / 2)); for (const g of q.items) { g.x = edge; edge += g.w + gap; } }
      const from = side < 0 ? top - gap - high : bottom + gap, y = Math.min(h - high - 2, Math.max(2, from + side * r * (high + gap))); for (const g of row) placed.push({ ...g, y, side });
    });
  }
  for (const [width, colour] of [[3, 'rgba(255,255,255,.55)'], [1, '#0c0c0c']]) { x.lineWidth = width * s; x.strokeStyle = colour; for (const g of placed) { x.beginPath(); x.moveTo(g.x + g.w / 2, g.side < 0 ? g.y + high : g.y); x.lineTo(...g.at); x.stroke(); } }
  for (const g of placed) { x.beginPath(); x.arc(...g.at, 3.5 * s, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 1.5 * s; x.strokeStyle = '#0c0c0c'; x.stroke(); }
  for (const g of placed) { x.beginPath(); x.roundRect(g.x, g.y, g.w, high, high / 2); x.fillStyle = '#fff'; x.fill(); x.lineWidth = s; x.strokeStyle = 'rgba(12,12,12,.28)'; x.stroke(); x.fillStyle = '#0c0c0c'; x.fillText(g.name, g.x + g.w / 2, g.y + high / 2 + s * .5); }
}
