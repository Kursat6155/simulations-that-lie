"""A pendulum from 130 degrees.

A frictionless pendulum with g / L = 1 is released from rest at 130 degrees.

Symptom: it swings smoothly and conserves its own energy, at the wrong pace.
What theory knows: the exact period, from an elliptic integral.

This is the repaired version.
"""

import numpy as np


def acceleration(theta):
    """Angular acceleration at angle theta (radians), with g / L = 1."""
    return -np.sin(theta)
