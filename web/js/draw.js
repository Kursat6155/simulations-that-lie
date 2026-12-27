import { Brownian, Gas, Heat, Ising, Pendulum, Shuffle } from "./physics.js";

const INK = "#1c1a16";
const BLUE = "#2d4fc4";
const CARDS = ["#1d2f7a", "#2d4fc4", "#5d86dc", "#a9c0ea", "#efc9a4", "#e2955c", "#c4532d", "#7c2d14"];

function heatColour(t) {
  const stops = [[246, 241, 231], [244, 200, 130], [214, 96, 45], [92, 22, 20]];
  const x = Math.min(0.9999, Math.max(0, t)) * 3;
  const i = Math.floor(x);
  return stops[i].map((c, n) => c + (stops[i + 1][n] - c) * (x - i));
}

function dashedCircle(ctx, x, y, r) {
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.setLineDash([]);
}

const buffer = typeof document === "undefined" ? null : document.createElement("canvas");
function pixels(ctx, s, nx, ny, fill) {
  buffer.width = nx;
  buffer.height = ny;
  const b = buffer.getContext("2d");
  const image = b.createImageData(nx, ny);
  for (let c = 0; c < nx * ny; c += 1) {
    const [r, g, bl] = fill(c);
    image.data.set([r, g, bl, 255], 4 * c);
  }
  b.putImageData(image, 0, 0);
  const scale = Math.min(s / nx, s / ny);
  const [w, h] = [nx * scale, ny * scale];
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(buffer, (s - w) / 2, (s - h) / 2, w, h);
  return { x: (s - w) / 2, y: (s - h) / 2, w, h };
}

// Each function draws into an s x s square.
export const DRAW = {
  disc(ctx, s, sim) {
    const R = s * 0.46;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, R, 0, 2 * Math.PI);
    ctx.stroke();
    dashedCircle(ctx, s / 2, s / 2, R / 2);
    ctx.fillStyle = BLUE;
    for (const [x, y] of sim.points.slice(-1800)) {
      ctx.fillRect(s / 2 + R * x - 1.2, s / 2 + R * y - 1.2, 2.4, 2.4);
    }
  },
  pendulum(ctx, s, sim) {
    const L = s * 0.38;
    const x = s / 2 + L * Math.sin(sim.theta);
    const y = s / 2 + L * Math.cos(sim.theta);
    ctx.strokeStyle = "#b9b09c";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, L, Math.PI / 2 - Pendulum.amplitude, Math.PI / 2 + Pendulum.amplitude);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s / 2, s / 2);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.fillRect(s / 2 - 4, s / 2 - 4, 8, 8);
    ctx.fillStyle = BLUE;
    ctx.beginPath();
    ctx.arc(x, y, s * 0.05, 0, 2 * Math.PI);
    ctx.fill();
  },
  shuffle(ctx, s, sim) {
    const w = (s * 0.92) / 8;
    const h = s * 0.42;
    const top = (s - h) / 2;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 ${Math.round(w * 0.5)}px system-ui, sans-serif`;
    sim.deck.forEach((card, place) => {
      const x = s * 0.04 + place * w;
      ctx.fillStyle = CARDS[card];
      ctx.fillRect(x + 2, top, w - 4, h);
      ctx.fillStyle = card >= 3 && card <= 5 ? INK : "#fff";
      ctx.fillText(card + 1, x + w / 2, s / 2);
    });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(s * 0.04 + Shuffle.place * w - 1, top - 5, w + 2, h + 10);
  },
  orbit(ctx, s, sim) {
    const scale = s * 0.27;
    const px = (x) => s * 0.63 + scale * x;
    const py = (y) => s / 2 - scale * y;
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    sim.trail.forEach(([x, y], i) => (i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y))));
    ctx.stroke();
    ctx.fillStyle = "#d98a1f";
    ctx.beginPath();
    ctx.arc(px(0), py(0), s * 0.035, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(px(sim.x), py(sim.y), s * 0.018, 0, 2 * Math.PI);
    ctx.fill();
  },
  brownian(ctx, s, sim, measured) {
    const spread = Math.sqrt(4 * Math.max(sim.time, Brownian.dt));
    const scale = (s * 0.46) / 26;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    if (measured) dashedCircle(ctx, s / 2, s / 2, spread * scale);
    ctx.fillStyle = BLUE;
    for (const [x, y] of sim.walkers) {
      ctx.fillRect(s / 2 + scale * x - 1.5, s / 2 + scale * y - 1.5, 3, 3);
    }
  },
  heat(ctx, s, sim) {
    const box = pixels(ctx, s, Heat.nx, Heat.ny, (c) => heatColour(Math.sqrt(sim.T[c])));
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(box.x, box.y, box.w, box.h);
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(s / 2, box.y);
    ctx.lineTo(s / 2, box.y + box.h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = "14px system-ui, sans-serif";
    const word = s > 240 ? " conductor" : "";
    ctx.fillText(`good${word}`, s / 4, box.y + box.h + 8);
    ctx.fillText(`poor${word}`, (3 * s) / 4, box.y + box.h + 8);
  },
  ising(ctx, s, sim) {
    pixels(ctx, s, Ising.size, Ising.size, (c) => (sim.spins[c] > 0 ? [45, 79, 196] : [240, 214, 178]));
  },
  gas(ctx, s, sim) {
    const m = s * 0.03;
    const w = s - 2 * m;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(m, m, w, w);
    ctx.fillStyle = BLUE;
    for (const p of sim.discs) {
      ctx.beginPath();
      ctx.arc(m + w * p.x, m + w * p.y, w * Gas.radius, 0, 2 * Math.PI);
      ctx.fill();
    }
  },
};

export function drawChart(ctx, w, h, history, range, reference, format) {
  const left = 8;
  const right = w - 8;
  const y = (v) => {
    const t = (v - range[0]) / (range[1] - range[0]);
    return h - 8 - Math.min(1, Math.max(0, t)) * (h - 16);
  };
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(left, y(reference));
  ctx.lineTo(right, y(reference));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = INK;
  ctx.font = "13px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = y(reference) < 26 ? "top" : "bottom";
  ctx.fillText(`theory ${format(reference)}`, right, y(reference) + (y(reference) < 26 ? 4 : -4));
  ctx.strokeStyle = "#c4532d";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  let started = false;
  history.forEach((v, i) => {
    if (!Number.isFinite(v)) return;
    const x = left + ((right - left) * i) / Math.max(120, history.length - 1);
    if (started) ctx.lineTo(x, y(v));
    else ctx.moveTo(x, y(v));
    started = true;
  });
  ctx.stroke();
}
