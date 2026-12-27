"""Measure the eight simulations against theory.

    python check.py              all cases
    python check.py 3            one case
    python check.py --solutions  the repaired versions
"""

import argparse
import importlib.util
import math
import sys
from pathlib import Path
from typing import NamedTuple

import numpy as np

ROOT = Path(__file__).parent


class Reading(NamedTuple):
    quantity: str
    measured: float
    theory: float
    tolerance: float

    @property
    def honest(self):
        return abs(self.measured - self.theory) <= self.tolerance


def agm(a, b):
    """Arithmetic-geometric mean, which gives complete elliptic integrals."""
    while abs(a - b) > 1e-14 * a:
        a, b = (a + b) / 2, math.sqrt(a * b)
    return a


def disc(case, seed=0):
    x, y = case.throw(np.random.default_rng(seed), 200_000)
    share = np.mean(np.hypot(x, y) < 0.5)
    return Reading("share of darts inside half the radius", share, 0.25, 0.005)


def pendulum(case, seed=0):
    amplitude, dt = math.radians(130), 0.001
    theta, omega, time, crossings = amplitude, 0.0, 0.0, []
    while len(crossings) < 3:
        before = theta
        omega += case.acceleration(theta) * dt / 2
        theta += omega * dt
        omega += case.acceleration(theta) * dt / 2
        time += dt
        if before * theta <= 0:
            crossings.append(time - dt * theta / (theta - before))
        if time > 100:
            return Reading("period / small-swing period", math.nan, math.nan, 0)
    period = crossings[2] - crossings[0]
    exact = 1 / agm(1, math.cos(amplitude / 2))
    return Reading("period / small-swing period", period / (2 * math.pi), exact, 0.001)


def shuffle(case, seed=0):
    rng = np.random.default_rng(seed)
    n, trials = 8, 40_000
    table = np.zeros((n, n))
    for _ in range(trials):
        order = case.shuffle(rng, range(n))
        if sorted(order) != list(range(n)):
            raise ValueError("the shuffler lost or copied a card")
        table[order, np.arange(n)] += 1
    # Root-mean-square deviation from 1/8, in units of pure sampling noise.
    expected = trials / n
    noise = math.sqrt(expected * (1 - 1 / n))
    spread = math.sqrt(np.mean(((table - expected) / noise) ** 2))
    return Reading("unevenness of the card/place table (1 = noise)", spread, 1.0, 0.4)


def orbit(case, seed=0):
    e = 0.45
    x = np.array([1 - e, 0.0])
    v = np.array([0.0, math.sqrt((1 + e) / (1 - e))])
    for _ in range(int(5 * 2 * math.pi / 0.002)):
        x, v = case.step(x, v, 0.002)
    energy = v @ v / 2 - 1 / np.linalg.norm(x)
    return Reading("energy after 5 orbits", energy, -0.5, 0.005)


def brownian(case, seed=0):
    rng = np.random.default_rng(seed)
    D, dt, steps = 0.7, 0.1, 100
    position = sum(case.kick(rng, (20_000, 2), D, dt) for _ in range(steps))
    msd = np.mean(np.sum(position**2, axis=1))
    return Reading("mean squared distance / 4Dt", msd / (4 * D * dt * steps), 1.0, 0.04)


def heat(case, seed=0):
    ny, nx = 40, 60
    j, i = np.mgrid[:ny, :nx]
    k = np.where(i < nx / 2, 1.0, 0.1)
    T = np.exp(-((i - 0.36 * nx) ** 2 + (j - ny / 2) ** 2) / 60)
    start = T.sum()
    for _ in range(2000):
        T = T + 0.2 * case.heating_rate(T, k)
    if T.max() - T.min() > 0.5:
        return Reading("heat has not spread; temperature range", T.max() - T.min(), 0.0, 0.0)
    return Reading("total heat / heat at the start", T.sum() / start, 1.0, 1e-9)


def onsager_energy(T):
    """Exact energy per spin of the infinite lattice (Onsager, 1944)."""
    x = 2 / T
    k = 2 * math.sinh(x) / math.cosh(x) ** 2
    K = math.pi / (2 * agm(1, math.sqrt(1 - k * k)))
    return -1 / math.tanh(x) * (1 + 2 / math.pi * (2 * math.tanh(x) ** 2 - 1) * K)


def ising(case, seed=0):
    rng = np.random.default_rng(seed)
    n, T = 64, 3.0
    spins = rng.choice([-1, 1], (n, n))
    black = np.indices((n, n)).sum(axis=0) % 2 == 0

    def neighbours():
        return sum(np.roll(spins, shift, axis) for shift in (-1, 1) for axis in (0, 1))

    energies = []
    for sweep in range(1500):
        for colour in (black, ~black):
            cost = case.flip_cost(spins, neighbours())
            accept = rng.random((n, n)) < np.exp(-np.maximum(cost, 0) / T)
            spins[colour & accept] *= -1
        if sweep >= 200:
            energies.append(-np.mean(spins * neighbours()) / 2)
    return Reading("energy per spin at T = 3", np.mean(energies), onsager_energy(T), 0.01)


def gas(case, seed=0):
    """Random collisions between random pairs: the same collision rule, without the box."""
    rng = np.random.default_rng(seed)
    n = 400
    angle = 2 * np.pi * rng.random(n)
    v = np.column_stack([np.cos(angle), np.sin(angle)])
    ratios = []
    for collision in range(40 * n):
        a, b = rng.choice(n, 2, replace=False)
        phi = 2 * np.pi * rng.random()
        direction = np.array([math.cos(phi), math.sin(phi)])
        v[a], v[b] = case.collide(v[a], v[b], direction)
        if collision >= 10 * n and collision % n == 0:
            speed2 = np.sum(v**2, axis=1)
            ratios.append(np.mean(speed2**2) / np.mean(speed2) ** 2)
    return Reading("spread of speeds <v^4> / <v^2>^2", np.mean(ratios), 2 * n / (n + 1), 0.2)


CASES = {
    1: ("case_1_disc", disc),
    2: ("case_2_pendulum", pendulum),
    3: ("case_3_shuffle", shuffle),
    4: ("case_4_orbit", orbit),
    5: ("case_5_brownian", brownian),
    6: ("case_6_heat", heat),
    7: ("case_7_ising", ising),
    8: ("case_8_gas", gas),
}


def load(folder, name):
    spec = importlib.util.spec_from_file_location(f"{folder}.{name}", ROOT / folder / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def measure(number, folder="cases", seed=0):
    name, instrument = CASES[number]
    return instrument(load(folder, name), seed)


def main():
    parser = argparse.ArgumentParser(description="Measure the simulations against theory.")
    parser.add_argument("case", nargs="*", type=int, metavar="N", help="case number, 1 to 8")
    parser.add_argument("--solutions", action="store_true", help="check the repaired versions")
    args = parser.parse_args()
    unknown = [n for n in args.case if n not in CASES]
    if unknown:
        parser.error(f"no case {unknown[0]}; choose 1 to 8")
    folder = "solutions" if args.solutions else "cases"
    lying = 0
    for number in args.case or CASES:
        r = measure(number, folder)
        lying += not r.honest
        print(f"{'honest' if r.honest else 'LYING '}  {CASES[number][0]}")
        print(f"        {r.quantity}: {r.measured:.4f}, theory {r.theory:.4f}")
    print(f"\n{lying} still lying." if lying else "\nAll honest.")
    return 1 if lying else 0


if __name__ == "__main__":
    sys.exit(main())
