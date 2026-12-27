"""A planet around its star.

A planet moves under gravity alone (GM = 1).

Symptom: the orbit looks like an ellipse, but it slowly opens.
What theory knows: the total energy never changes.

This is the repaired version.
"""

import numpy as np


def gravity(x):
    return -x / np.linalg.norm(x) ** 3


def step(x, v, dt):
    """Advance position x and velocity v by one time step."""
    v = v + gravity(x) * dt
    x = x + v * dt
    return x, v
