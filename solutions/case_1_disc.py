"""Darts on a round board.

Every point of a disc of radius 1 should be equally likely.

Symptom: the plot looks random, but too many darts land near the centre.
What theory knows: half the radius is a quarter of the area.

This is the repaired version.
"""

import numpy as np


def throw(rng, n):
    """Return n points (x, y) spread evenly over the unit disc."""
    angle = 2 * np.pi * rng.random(n)
    r = np.sqrt(rng.random(n))
    return r * np.cos(angle), r * np.sin(angle)
