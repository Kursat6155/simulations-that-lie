"""Colliding discs.

Two smooth, equal discs collide elastically. n is the unit vector between centres.

Symptom: energy and momentum are conserved exactly, yet the gas never relaxes.
What theory knows: smooth discs can push only along n, and the speeds of a
mixed gas follow the Maxwell-Boltzmann distribution.
"""

def collide(v1, v2, n):
    """Velocities of the two discs after the collision."""
    return v2.copy(), v1.copy()
