# Simulations That Lie: Find the Bug in the Physics

A browser game with pairs of simulations, one right and one wrong, plus eight physics bugs to find and fix in Python.

### [▶ Play in your browser](https://kursat6155.github.io/simulations-that-lie/)

[![Two pendulums swing side by side. An instrument is switched on and shows that B has the wrong period.](docs/img/game.gif)](https://kursat6155.github.io/simulations-that-lie/)

[![CI](https://github.com/Kursat6155/simulations-that-lie/actions/workflows/ci.yml/badge.svg)](https://github.com/Kursat6155/simulations-that-lie/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Python 3.10+](https://img.shields.io/badge/python-3.10%2B-blue.svg)](https://www.python.org/)

Two simulations run side by side. Both look right. **One has a bug in its physics. Can you tell which?**

A wrong simulation rarely crashes. It draws smooth, convincing pictures. This project collects eight bugs of that kind, each one or two lines long, and shows the one number that exposes each of them.

1. **Spot it.** Play eight rounds, by eye or with an instrument that compares both sides with theory.
2. **Fix it.** The same eight bugs wait in short Python files. Repair them until the checker calls them honest.
3. **Learn the habit.** The [field guide](docs/FIELD_GUIDE.md) shows which test catches which kind of bug.

## Fix it in Python

You need Python 3.10 or newer and NumPy.

```bash
git clone https://github.com/Kursat6155/simulations-that-lie
cd simulations-that-lie
pip install numpy
python check.py 1
```

```text
LYING   case_1_disc
        share of darts inside half the radius: 0.4998, theory 0.2500

1 still lying.
```

Open [`cases/case_1_disc.py`](cases/case_1_disc.py), find the wrong line and run the check again. `python check.py` measures all eight cases in a few seconds.

| Case | What looks fine | What theory knows |
| --- | --- | --- |
| [1. Darts on a disc](cases/case_1_disc.py) | Random points in a circle | Area ratio |
| [2. Pendulum](cases/case_2_pendulum.py) | A smooth, energy-conserving swing | Exact period |
| [3. Card shuffler](cases/case_3_shuffle.py) | Every shuffle looks random | Uniform permutations |
| [4. Planet](cases/case_4_orbit.py) | An elliptical orbit | Conservation of energy |
| [5. Brownian motion](cases/case_5_brownian.py) | A spreading cloud | Einstein's 4Dt |
| [6. Heat in a plate](cases/case_6_heat.py) | A stable temperature map | Conservation of heat |
| [7. Ising magnet](cases/case_7_ising.py) | An ordinary magnet | Onsager's exact energy |
| [8. Colliding discs](cases/case_8_gas.py) | Energy and momentum conserved | Maxwell–Boltzmann speeds |

Stuck? The repaired files are in [`solutions/`](solutions). Spoilers start there and in the field guide.

## Explore the honest science

This project is a companion to [**Eigenarium**](https://eigenarium.com/en/), my free site with 48 live science simulations in English, Turkish and Chinese. There you can change the parameters, read the equations and see what each model is checked against. Every round of the game links to a related simulation, such as [Orbits](https://eigenarium.com/en/sim/orbits/), [Ising Model](https://eigenarium.com/en/sim/ising-model/) or [Heat Equation](https://eigenarium.com/en/sim/heat-equation/).

## For teachers

One round fits in five minutes of a lecture: show both sides, let the class vote, then switch on the instrument. Add `?case=4` to the address to open a round directly, and `&liar=a` or `&liar=b` to fix the side. No accounts, no tracking.

## Limits

- Each simulation is a small teaching model with settings chosen so that its bug shows within about 15 seconds. The size of each error applies to these settings only.
- Passing one check does not prove a simulation right. The pendulum conserves its own energy perfectly and is still wrong. The field guide returns to this point.
- The browser version (JavaScript) and the challenge (Python) are separate programs with the same bugs; both are tested.

## Add your own liar

Has a simulation ever fooled you? [Propose it](https://github.com/Kursat6155/simulations-that-lie/issues/new?template=new_liar.md). A good liar runs without errors, looks right and is caught by one number that theory knows. See [CONTRIBUTING](CONTRIBUTING.md).

## Related projects

- [balance-the-shortest-pole](https://github.com/Kursat6155/balance-the-shortest-pole): balance a shrinking pole and compare with the proven limit for your reaction time
- [draw-a-wind-tunnel](https://github.com/Kursat6155/draw-a-wind-tunnel): draw a shape, measure its drag and beat the record; the flow solver is compared with a published benchmark
- [lightest-bridge](https://github.com/Kursat6155/lightest-bridge): draw a truss and compare it with the proven lightest design
- [grid-operator-sim](https://github.com/Kursat6155/grid-operator-sim): keep a power grid alive in a browser game on real grid physics
- [pde-lab](https://github.com/Kursat6155/pde-lab): tested solvers for the wave and heat equations, checked against measurements
- [problem-of-the-week](https://github.com/Kursat6155/problem-of-the-week): one short engineering problem every week
- [outguess-the-machine](https://github.com/Kursat6155/outguess-the-machine): guard three gates against an attacker that learns your habits

## Related simulations

- [Ising Model](https://eigenarium.com/en/sim/ising-model/): magnetic spins and a phase transition.
- [Heat Equation](https://eigenarium.com/en/sim/heat-equation/): heat flow on a plate.
- [Orbits](https://eigenarium.com/en/sim/orbits/): motion under gravity.

[Eigenarium](https://eigenarium.com/en/) is my free, open collection of interactive science simulations.

## Citation and author

Citation data is in [`CITATION.cff`](CITATION.cff). Written by [Kürşat Deniz](https://github.com/Kursat6155) ([kursatdeniz.me](https://kursatdeniz.me)). MIT licence.
