"""Lattice weights rule, fitted by hea-bench on its own dataset.

The other rules in this package come from the literature. This one does
not. Each of 15 elements carries a weight, and the lattice score of an
alloy is

    S = sum over its elements of x_e * w_e

with x_e the mole fractions, normalized to sum to 1. The rule predicts
FCC when S > 0 and BCC otherwise. An alloy with any element outside the
15 gets ``not_applicable``.

hea-bench fitted the weights as an L2-regularized logistic regression
of FCC versus BCC on mole fractions, with no intercept: scikit-learn
``LogisticRegression`` with C=1.0, max_iter=5000, fit_intercept=False
and otherwise default settings. Each weight is an element's coefficient,
rounded to 2 decimals. Without an intercept, the penalty shrinks each
weight toward zero, which means no lattice preference. The fit used
the 3,235 single-phase FCC and BCC alloys of dataset v0.1.0 that are
descriptor-ready and made only of these 15 elements. The 15
are the elements present in at least 40 of the dataset's
descriptor-ready single-phase FCC and BCC alloys. S is the log-odds that
a single-phase alloy is FCC rather than BCC. A positive weight marks an
FCC former, and a negative one a BCC former.

Like Guo's VEC rule, the rule predicts the lattice of an alloy that
forms a single phase. It does not predict whether one phase forms.
Dataset v0.1.0 is its training data, so scoring it there measures fit,
not prediction. ``tests/test_lattice_weights.py`` refits the table from
the dataset and fails if it drifts.
"""

from __future__ import annotations

import math

from ..composition import Composition, accepts_formula, normalize

DESCRIPTION = (
    "hea-bench lattice weights: S = sum x_i w_i > 0 -> FCC, else BCC "
    "(Al, Co, Cr, Cu, Fe, Hf, Mn, Mo, Nb, Ni, Ta, Ti, V, W, Zr only)"
)

#: Element weight w_e. Positive favors FCC, negative favors BCC.
WEIGHTS = {
    "Al": -11.06,
    "Co": 3.48,
    "Cr": -6.07,
    "Cu": 0.96,
    "Fe": -5.08,
    "Hf": -1.28,
    "Mn": -0.17,
    "Mo": -2.49,
    "Nb": -2.81,
    "Ni": 13.07,
    "Ta": -2.12,
    "Ti": -3.06,
    "V": -2.61,
    "W": -1.47,
    "Zr": -2.61,
}


@accepts_formula
def score(composition: Composition) -> float | None:
    """The lattice score S, rounded to 6 decimals, or None outside the 15 elements.

    Rounding makes the sign test give the same verdict here and in
    ``web/hea-calculator-core.js``, as for Guo's VEC rule.

    >>> score("CoCrFeMnNi")
    1.046
    >>> score("CoCrFeNiPd") is None
    True
    """
    fractions = normalize(composition)
    if not fractions.keys() <= WEIGHTS.keys():
        return None
    return round(math.fsum(x * WEIGHTS[el] for el, x in fractions.items()), 6)


@accepts_formula
def predict(composition: Composition) -> str:
    """Return one of ``"FCC"``, ``"BCC"``, ``"not_applicable"``.

    >>> predict({"Co": 0.2, "Cr": 0.2, "Fe": 0.2, "Mn": 0.2, "Ni": 0.2})
    'FCC'
    >>> predict("HfNbTaTiZr")
    'BCC'
    """
    s = score(composition)
    if s is None:
        return "not_applicable"
    return "FCC" if s > 0 else "BCC"
