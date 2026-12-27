"""A hot spot in an insulated plate.

Heat spreads through a plate whose conductivity k changes from place to place.
The edges are insulated.

Symptom: the picture is smooth and stable, but heat goes missing at the seam.
What theory knows: with insulated edges the total heat stays constant.

This is the repaired version.
"""

import numpy as np


def heating_rate(T, k):
    """Return dT/dt on a unit grid with insulated edges."""
    rate = np.zeros_like(T)
    # One flux per face, taken from one cell and given to the other.
    face = 2 * k[:, 1:] * k[:, :-1] / (k[:, 1:] + k[:, :-1])
    flux = face * (T[:, 1:] - T[:, :-1])
    rate[:, :-1] += flux
    rate[:, 1:] -= flux
    face = 2 * k[1:] * k[:-1] / (k[1:] + k[:-1])
    flux = face * (T[1:] - T[:-1])
    rate[:-1] += flux
    rate[1:] -= flux
    return rate
