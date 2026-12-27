// Eight simulations, each with one honest and one lying version.
// Pure physics: no drawing and no page access, so Node can test it.
// Every class has step(seconds), reading() and a static reference value.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normal(random) {
  return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
}

function agm(a, b) {
  while (Math.abs(a - b) > 1e-14 * a) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return a;
}

// 1. Points spread evenly over a disc.
export class Disc {
  static reference = 0.25; // (R/2)^2 / R^2
  constructor(lie, seed) {
    this.lie = lie;
    this.random = rng(seed);
    this.points = [];
    this.inside = 0;
    this.due = 0;
  }
  step(seconds) {
    this.due += 60 * seconds;
    for (; this.due >= 1; this.due -= 1) {
      const u = this.random();
      const r = this.lie ? u : Math.sqrt(u);
      const angle = 2 * Math.PI * this.random();
      this.points.push([r * Math.cos(angle), r * Math.sin(angle)]);
      if (r < 0.5) this.inside += 1;
    }
  }
  reading() {
    return this.points.length ? this.inside / this.points.length : NaN;
  }
}

// 2. A planet on an ellipse, GM = 1, semi-major axis 1.
export class Orbit {
  static reference = -0.5; // -GM / 2a
  static dt = 0.001;
  constructor(lie) {
    this.lie = lie;
    const e = 0.45;
    this.x = 1 - e;
    this.y = 0;
    this.vx = 0;
    this.vy = Math.sqrt((1 + e) / (1 - e));
    this.due = 0;
    this.trail = [[this.x, this.y]];
  }
  step(seconds) {
    this.due += 2.2 * seconds;
    const dt = Orbit.dt;
    for (; this.due >= dt; this.due -= dt) {
      const r3 = (this.x * this.x + this.y * this.y) ** 1.5;
      const ax = -this.x / r3;
      const ay = -this.y / r3;
      if (this.lie) {
        this.x += this.vx * dt; // moves with the old velocity
        this.y += this.vy * dt;
        this.vx += ax * dt;
        this.vy += ay * dt;
      } else {
        this.vx += ax * dt;
        this.vy += ay * dt;
        this.x += this.vx * dt; // moves with the new velocity
        this.y += this.vy * dt;
      }
    }
    this.trail.push([this.x, this.y]);
    if (this.trail.length > 900) this.trail.shift();
  }
  reading() {
    return (this.vx ** 2 + this.vy ** 2) / 2 - 1 / Math.hypot(this.x, this.y);
  }
}

// 3. Shuffling eight cards.
export class Shuffle {
  static reference = 1 / 8;
  constructor(lie, seed) {
    this.lie = lie;
    this.random = rng(seed);
    this.deck = [0, 1, 2, 3, 4, 5, 6, 7];
    this.hits = 0;
    this.count = 0;
    this.due = 0;
  }
  step(seconds) {
    this.due += 800 * seconds;
    for (; this.due >= 1; this.due -= 1) {
      const d = [0, 1, 2, 3, 4, 5, 6, 7];
      for (let i = 7; i >= 0; i -= 1) {
        const j = Math.floor(this.random() * (this.lie ? 8 : i + 1));
        [d[i], d[j]] = [d[j], d[i]];
      }
      this.deck = d;
      this.count += 1;
      if (d[Shuffle.place] === Shuffle.card) this.hits += 1;
    }
  }
  reading() {
    return this.count ? this.hits / this.count : NaN;
  }
}
// The cell of the 8 x 8 card/place table that the biased shuffle favours most.
Shuffle.card = 0;
Shuffle.place = 1;

// 4. A pendulum released from 130 degrees, L = g = 1.
export class Pendulum {
  static amplitude = (130 * Math.PI) / 180;
  static reference = 1 / agm(1, Math.cos(Pendulum.amplitude / 2));
  constructor(lie) {
    this.lie = lie;
    this.theta = Pendulum.amplitude;
    this.omega = 0;
    this.time = 0;
    this.due = 0;
    this.crossings = [];
  }
  step(seconds) {
    this.due += 2.5 * seconds;
    const dt = 0.002;
    const accel = (q) => (this.lie ? -q : -Math.sin(q));
    for (; this.due >= dt; this.due -= dt) {
      const before = this.theta;
      this.omega += (accel(this.theta) * dt) / 2;
      this.theta += this.omega * dt;
      this.omega += (accel(this.theta) * dt) / 2;
      this.time += dt;
      if (before * this.theta <= 0 && before !== this.theta) {
        this.crossings.push(this.time - (dt * this.theta) / (this.theta - before));
      }
    }
  }
  reading() {
    const n = this.crossings.length;
    if (n < 2) return NaN;
    const half = (this.crossings[n - 1] - this.crossings[0]) / (n - 1);
    return half / Math.PI; // period / (2 pi sqrt(L/g))
  }
}

// 5. Heat in an insulated plate: a good conductor on the left, a poor one on the right.
export class Heat {
  static reference = 1;
  static nx = 60;
  static ny = 40;
  constructor(lie) {
    this.lie = lie;
    const { nx, ny } = Heat;
    this.k = new Float64Array(nx * ny);
    this.T = new Float64Array(nx * ny);
    for (let j = 0; j < ny; j += 1) {
      for (let i = 0; i < nx; i += 1) {
        this.k[j * nx + i] = i < nx / 2 ? 1 : 0.1;
        const d2 = (i - nx * 0.36) ** 2 + (j - ny / 2) ** 2;
        this.T[j * nx + i] = Math.exp(-d2 / 60);
      }
    }
    this.start = this.total();
    this.due = 0;
  }
  total() {
    return this.T.reduce((a, b) => a + b, 0);
  }
  step(seconds) {
    const { nx, ny } = Heat;
    this.due += 240 * seconds;
    for (; this.due >= 1; this.due -= 1) {
      const { T, k } = this;
      const next = Float64Array.from(T);
      for (let j = 0; j < ny; j += 1) {
        for (let i = 0; i < nx; i += 1) {
          const c = j * nx + i;
          let sum = 0;
          const add = (n) => {
            const face = this.lie ? k[c] : (2 * k[c] * k[n]) / (k[c] + k[n]);
            sum += face * (T[n] - T[c]);
          };
          if (i > 0) add(c - 1);
          if (i < nx - 1) add(c + 1);
          if (j > 0) add(c - nx);
          if (j < ny - 1) add(c + nx);
          next[c] += 0.2 * sum;
        }
      }
      this.T = next;
    }
  }
  reading() {
    return this.total() / this.start;
  }
}

// 6. Pollen in water: Brownian motion with D = 1.
export class Brownian {
  static reference = 1;
  static dt = 0.25;
  constructor(lie, seed) {
    this.lie = lie;
    this.random = rng(seed);
    this.walkers = Array.from({ length: 300 }, () => [0, 0]);
    this.time = 0;
    this.due = 0;
  }
  step(seconds) {
    this.due += 2 * seconds;
    const dt = Brownian.dt;
    const size = this.lie ? Math.sqrt(2) * dt : Math.sqrt(2 * dt);
    for (; this.due >= dt; this.due -= dt) {
      for (const w of this.walkers) {
        w[0] += size * normal(this.random);
        w[1] += size * normal(this.random);
      }
      this.time += dt;
    }
  }
  reading() {
    if (!this.time) return NaN;
    const msd = this.walkers.reduce((s, w) => s + w[0] ** 2 + w[1] ** 2, 0) / this.walkers.length;
    return msd / (4 * this.time);
  }
}

// 7. The two-dimensional Ising magnet at T = 3.
export class Ising {
  static size = 64;
  static T = 3;
  static reference = onsagerEnergy(Ising.T);
  constructor(lie, seed) {
    this.lie = lie;
    this.random = rng(seed);
    const n = Ising.size;
    this.spins = Int8Array.from({ length: n * n }, () => (this.random() < 0.5 ? -1 : 1));
    this.sum = 0;
    this.samples = 0;
    this.due = 0;
    for (let s = 0; s < 120; s += 1) this.sweep();
  }
  neighbours(i, j) {
    const n = Ising.size;
    const s = this.spins;
    return (
      s[j * n + ((i + 1) % n)] + s[j * n + ((i + n - 1) % n)] +
      s[((j + 1) % n) * n + i] + s[((j + n - 1) % n) * n + i]
    );
  }
  sweep() {
    const n = Ising.size;
    for (let c = 0; c < n * n; c += 1) {
      const i = Math.floor(this.random() * n);
      const j = Math.floor(this.random() * n);
      const cost = (this.lie ? 1 : 2) * this.spins[j * n + i] * this.neighbours(i, j);
      if (cost <= 0 || this.random() < Math.exp(-cost / Ising.T)) this.spins[j * n + i] *= -1;
    }
  }
  energy() {
    const n = Ising.size;
    let e = 0;
    for (let j = 0; j < n; j += 1) {
      for (let i = 0; i < n; i += 1) e -= this.spins[j * n + i] * this.neighbours(i, j);
    }
    return e / 2 / (n * n);
  }
  step(seconds) {
    this.due += 20 * seconds;
    for (; this.due >= 1; this.due -= 1) {
      this.sweep();
      this.sum += this.energy();
      this.samples += 1;
    }
  }
  reading() {
    return this.samples ? this.sum / this.samples : NaN;
  }
}

// Exact energy per spin of the infinite lattice (Onsager, 1944), J = k_B = 1.
export function onsagerEnergy(T) {
  const x = 2 / T;
  const k = (2 * Math.sinh(x)) / Math.cosh(x) ** 2;
  const K1 = Math.PI / (2 * agm(1, Math.sqrt(1 - k * k)));
  return (-1 / Math.tanh(x)) * (1 + (2 / Math.PI) * (2 * Math.tanh(x) ** 2 - 1) * K1);
}

// 8. Hard discs in a box. All start with the same speed.
export class Gas {
  static count = 70;
  static radius = 0.022;
  // <v^4> / <v^2>^2 for N discs sharing a fixed energy; tends to 2 for large N.
  static reference = (2 * Gas.count) / (Gas.count + 1);
  constructor(lie, seed) {
    this.lie = lie;
    this.random = rng(seed);
    this.discs = [];
    const columns = 10;
    for (let c = 0; c < Gas.count; c += 1) {
      const angle = 2 * Math.PI * this.random();
      this.discs.push({
        x: (0.5 + (c % columns)) / columns,
        y: (0.5 + Math.floor(c / columns)) / 7,
        vx: 0.35 * Math.cos(angle),
        vy: 0.35 * Math.sin(angle),
      });
    }
    this.time = 0;
    this.sum = 0;
    this.samples = 0;
    this.due = 0;
  }
  step(seconds) {
    const dt = 1 / 240;
    const r = Gas.radius;
    const d = this.discs;
    this.due += seconds;
    for (; this.due >= dt; this.due -= dt) {
      for (const p of d) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if ((p.x < r && p.vx < 0) || (p.x > 1 - r && p.vx > 0)) p.vx *= -1;
        if ((p.y < r && p.vy < 0) || (p.y > 1 - r && p.vy > 0)) p.vy *= -1;
      }
      for (let a = 0; a < d.length; a += 1) {
        for (let b = a + 1; b < d.length; b += 1) this.collide(d[a], d[b]);
      }
      this.time += dt;
    }
    if (this.time > 4) {
      this.sum += this.ratio();
      this.samples += 1;
    }
  }
  collide(p, q) {
    const nx = q.x - p.x;
    const ny = q.y - p.y;
    const dist2 = nx * nx + ny * ny;
    if (dist2 > 4 * Gas.radius ** 2) return;
    const approach = ((p.vx - q.vx) * nx + (p.vy - q.vy) * ny) / dist2;
    if (approach <= 0) return;
    if (this.lie) {
      [p.vx, q.vx] = [q.vx, p.vx]; // swaps the whole velocity
      [p.vy, q.vy] = [q.vy, p.vy];
    } else {
      p.vx -= approach * nx; // swaps only the part along the line of centres
      p.vy -= approach * ny;
      q.vx += approach * nx;
      q.vy += approach * ny;
    }
  }
  energy() {
    return this.discs.reduce((s, p) => s + p.vx ** 2 + p.vy ** 2, 0) / 2;
  }
  ratio() {
    let v2 = 0;
    let v4 = 0;
    for (const p of this.discs) {
      const s = p.vx ** 2 + p.vy ** 2;
      v2 += s;
      v4 += s * s;
    }
    return (v4 * this.discs.length) / (v2 * v2);
  }
  reading() {
    return this.samples ? this.sum / this.samples : NaN;
  }
}

// `tolerance`: an honest reading stays within it once the instrument has settled.
export const CASES = [
  { id: "disc", Sim: Disc, tolerance: 0.06, settle: 15 },
  { id: "pendulum", Sim: Pendulum, tolerance: 0.02, settle: 15 },
  { id: "shuffle", Sim: Shuffle, tolerance: 0.0165, settle: 15 },
  { id: "orbit", Sim: Orbit, tolerance: 0.01, settle: 15 },
  { id: "brownian", Sim: Brownian, tolerance: 0.25, settle: 15 },
  { id: "heat", Sim: Heat, tolerance: 0.001, settle: 15 },
  { id: "ising", Sim: Ising, tolerance: 0.05, settle: 15 },
  { id: "gas", Sim: Gas, tolerance: 0.3, settle: 15 },
];
