"""Pollen in water.

Brownian motion in two dimensions with diffusion coefficient D.

Symptom: the cloud spreads, but its size depends on the time step you choose.
What theory knows: the mean squared distance is 4 D t for any time step.

This is the repaired version.
"""

import numpy as np


def kick(rng, shape, D, dt):
    """Random displacement of every particle during one time step."""
    return np.sqrt(2 * D * dt) * rng.standard_normal(shape)
