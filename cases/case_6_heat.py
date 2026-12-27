"""A hot spot in an insulated plate.

Heat spreads through a plate whose conductivity k changes from place to place.
The edges are insulated.

Symptom: the picture is smooth and stable, but heat goes missing at the seam.
What theory knows: with insulated edges the total heat stays constant.
"""

import numpy as np


def heating_rate(T, k):
    """Return dT/dt on a unit grid with insulated edges."""
    padded = np.pad(T, 1, mode="edge")
    laplacian = (
        padded[1:-1, 2:] + padded[1:-1, :-2] + padded[2:, 1:-1] + padded[:-2, 1:-1] - 4 * T
    )
    return k * laplacian
