"""A magnet at T = 3.

Spins of +1 or -1 on a square grid. Each neighbouring pair has energy -s1 * s2.

Symptom: a perfectly ordinary magnet, at the wrong temperature.
What theory knows: Onsager's exact energy per spin.

This is the repaired version.
"""

def flip_cost(spin, neighbours):
    """Energy change when a spin flips; neighbours is the sum of its four neighbours."""
    return 2 * spin * neighbours
