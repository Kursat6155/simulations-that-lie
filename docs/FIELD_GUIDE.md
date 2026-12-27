# Field guide to lying simulations

**Spoilers: this page explains all eight bugs.** [Play first](https://kursat6155.github.io/simulations-that-lie/).

## Start here: three questions

Before you trust a simulation, ask:

1. **What must stay constant?** Energy, heat, momentum, the number of cards.
2. **What is known exactly?** A period, an average, a special case with a formula.
3. **What must not matter?** The time step, the grid, the random seed.

A small example. You throw 1,000 random darts at a round board. Half the radius covers a quarter of the area, so about 250 darts should land inside it. If you count 500, the program is wrong, however random the picture looks. You needed no second program, only one number.

## Four kinds of lie

| Kind | Cases | What catches it |
| --- | --- | --- |
| Wrong sampling: random, but from the wrong distribution | 1, 3 | Count, and compare with the exact probability |
| Wrong arithmetic: right equation, poor method | 4, 5 | Conservation, or changing the time step |
| Wrong equation: solved accurately, but not your problem | 2, 6, 7 | An exact solution of the right problem |
| Wrong interaction rule | 8 | A statistical law, because the usual conservation checks pass |

## The eight cases

### 1. Darts on a disc

The number of points between $r$ and $r + dr$ must grow with the circumference, so $p(r) = 2r/R^2$ and the cumulative probability is $(r/R)^2$. Setting that equal to a uniform number $u$ gives $r = R\sqrt{u}$. With $r = Ru$, half of the points land inside half the radius instead of a quarter.

### 2. Pendulum from 130 degrees

The equation is $\ddot\theta = -(g/L)\sin\theta$. Its period is

$$T = \frac{2\pi\sqrt{L/g}}{\mathrm{agm}(1, \cos(\theta_0/2))}$$

where agm is the arithmetic-geometric mean. At 130 degrees this is 1.470 times the small-swing period. The version with $\theta$ in place of $\sin\theta$ always gives exactly 1. Its integrator is excellent and its own energy is conserved, so only a comparison with the right equation exposes it.

### 3. Card shuffler

Swapping each of $n$ cards with any of $n$ places gives $n^n$ equally likely routes to $n!$ orders. For $n = 8$ the prime 7 divides $8!$ but not $8^8$, so the orders cannot be equally likely. In the exact table of cards and places, card 1 lands in place 2 with probability 15.8% instead of 12.5%. Choosing only among the cards not yet placed (Fisher–Yates) is fair.

### 4. Planet around a star

Explicit Euler updates position and velocity from the old state. Every step leaves the curve along the tangent, so the energy grows step after step. Updating the velocity first and then using it for the position is the semi-implicit Euler method. It is also only first-order accurate, but it is symplectic: its energy error oscillates and stays bounded. A better method here costs nothing.

### 5. Brownian motion

Independent kicks add in squares. After $t/\Delta t$ kicks of variance $\sigma^2$ per axis, the mean squared distance in two dimensions is $2\sigma^2 t/\Delta t$. For this to equal $4Dt$ at every $\Delta t$, the kick needs $\sigma = \sqrt{2D\Delta t}$. With $\sigma = \sqrt{2D}\thinspace\Delta t$ the result is $4Dt\cdot\Delta t$: it depends on the step, and refining the step makes it worse.

### 6. Heat in a plate with two materials

Conservation of heat gives $\partial T/\partial t = \nabla\cdot(k\nabla T)$, which expands to $k\nabla^2 T + \nabla k\cdot\nabla T$. Dropping the second term is harmless while $k$ is constant and wrong at a seam. On a grid, compute one flux per cell face and subtract from one neighbour exactly what you add to the other. The sum then cancels to rounding error, whatever $k$ does. The harmonic mean of the two conductivities is the right face value because the half-cells act as resistances in series.

### 7. Ising magnet

With energy $-\sum s_i s_j$, flipping a spin changes each of its bonds by 2, so the cost is $2 s_i \sum_j s_j$. Without the 2, the Metropolis rule accepts with $e^{-\Delta E/2T}$. That is a flawless simulation at temperature $2T$. Onsager's 1944 solution gives the energy per spin of the infinite lattice, $-0.817$ at $T = 3$. The lying version measures about $-0.35$.

### 8. Colliding discs

Smooth discs exchange momentum only along the unit vector $n$ between their centres. Swapping the full velocities conserves energy and momentum, which is why the usual checks pass. But the set of speeds never changes; it is only handed around. A real gas relaxes to the Maxwell–Boltzmann distribution, where $\langle v^4\rangle/\langle v^2\rangle^2 = 2$ in two dimensions. For $N$ discs with a fixed total energy the exact value is $2N/(N+1)$. The lying gas stays at its starting value of 1.

## Advanced: how much proof is enough?

Checks differ in strength. In rough order:

1. **It runs, and the picture looks right.** All eight liars pass.
2. **Conserved quantities hold.** Catches cases 4 and 6. Cases 2 and 8 pass.
3. **The result stops changing as the step shrinks, at the expected rate.** Catches case 5. Case 2 converges cleanly to the wrong answer.
4. **An exact or independently published result is reproduced.** Catches all eight, in the regime where the result is known.
5. **Measurements agree.** This also tests whether the equation suits the real problem, which no comparison with theory can do.

Engineers call levels 3 and 4 *verification* (solving the equations right) and level 5 *validation* (solving the right equations). All checks here are at level 4 or below.

Random results need one more step: a tolerance based on the sampling noise. The checker for the shuffler compares the scatter of its table with the scatter that pure chance would give, and calls the ratio 1.

## Sources

- L. Onsager, "Crystal Statistics. I. A Two-Dimensional Model with an Order-Disorder Transition", *Physical Review* 65, 117–149 (1944).
- N. Metropolis et al., "Equation of State Calculations by Fast Computing Machines", *Journal of Chemical Physics* 21, 1087–1092 (1953).
- D. E. Knuth, *The Art of Computer Programming*, vol. 2, section 3.4.2 (shuffling).
- E. Hairer, C. Lubich, G. Wanner, *Geometric Numerical Integration*, Springer (symplectic methods).
- S. V. Patankar, *Numerical Heat Transfer and Fluid Flow* (conductivity at a cell face).
