"""The shipped cases must lie, the solutions must not, and by a clear margin."""

import math

import pytest

from check import CASES, load, measure, onsager_energy


@pytest.mark.parametrize("number", CASES)
@pytest.mark.parametrize("seed", [0, 1, 2])
def test_solution_is_honest(number, seed):
    assert measure(number, "solutions", seed).honest


@pytest.mark.parametrize("number", CASES)
@pytest.mark.parametrize("seed", [0, 1, 2])
def test_case_lies_clearly(number, seed):
    r = measure(number, "cases", seed)
    assert abs(r.measured - r.theory) > 2 * r.tolerance


@pytest.mark.parametrize("folder", ["cases", "solutions"])
def test_gas_conserves_energy_and_momentum(folder):
    import numpy as np

    collide = load(folder, "case_8_gas").collide
    v1, v2 = np.array([1.0, 0.3]), np.array([-0.4, 0.8])
    n = np.array([0.6, 0.8])
    w1, w2 = collide(v1, v2, n)
    assert np.allclose(w1 + w2, v1 + v2)
    assert math.isclose(w1 @ w1 + w2 @ w2, v1 @ v1 + v2 @ v2)


def test_onsager_energy_known_values():
    critical = 2 / math.log(1 + math.sqrt(2))
    assert math.isclose(onsager_energy(critical + 1e-9), -math.sqrt(2), abs_tol=1e-6)
    assert math.isclose(onsager_energy(0.5), -2, abs_tol=1e-5)
    # High temperature: u = -2 tanh(1/T) - ... , leading term -2/T.
    assert math.isclose(onsager_energy(100), -0.02, rel_tol=1e-3)
