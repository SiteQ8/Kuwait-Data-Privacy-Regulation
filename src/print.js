// The fingerprint: twelve ridges cut into 38 pieces, one for each clause, from the first contact at the core to a breach
// at the edge. Three ridges hold articles 2 and 3, five hold article 4, three hold article 5 and the last holds article 6.
const CUTS = [1, 2, 3, 2, 3, 3, 4, 4, 4, 4, 4, 4];
export const BOX = '0 0 420 520';
const X = 204; const Y = 232; const OUT = 190; const GAP = 17;
const n = (v) => Math.round(v * 10) / 10;

function ridge(k) {
  const r = 14 + k * 16; const pts = [];
  const low = Y + 268 * Math.sqrt(1 - (r / (OUT * 1.13)) ** 2);
  const lean = (y) => (y > Y ? ((y - Y) / 268) ** 2 * 26 : 0);
  for (let y = low; y > Y; y -= 3) pts.push([X - r + lean(y), y]);
  for (let a = Math.PI; a >= 0; a -= 3 / r) pts.push([X + r * Math.cos(a), Y - r * 1.12 * Math.sin(a)]);
  for (let y = Y; y < low; y += 3) pts.push([X + r + lean(y), y]);
  return pts;
}

export function pieces(list) {
  const out = []; let at = 0;
  CUTS.forEach((cuts, k) => {
    const pts = ridge(k); const size = pts.length;
    // Uneven lengths, so that the breaks do not line up from one ridge to the next.
    const w = Array.from({ length: cuts }, (_, i) => 1 + 0.34 * Math.sin(k * 2.4 + i * 1.9)); const sum = w.reduce((a, b) => a + b, 0);
    let from = 0;
    for (let i = 0; i < cuts; i++) {
      const to = from + (w[i] / sum) * size;
      const a = Math.round(i ? from + GAP / 6 : from); const b = Math.round(i < cuts - 1 ? to - GAP / 6 : to);
      const part = pts.slice(a, b).filter((_, j, all) => k < 3 || j % 3 === 0 || j === all.length - 1);
      out.push({ id: list[at], d: `M${part.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}` });
      at += 1; from = to;
    }
  });
  return out;
}
