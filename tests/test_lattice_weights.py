"""Tests for the lattice weights rule, which hea-bench fitted on its dataset.

The refit test needs the built corpus v0.1.0 and scikit-learn, so it
skips without them. The CI benchmark-freeze job builds the corpus and
installs scikit-learn, so it runs there.
"""

import pathlib

import pytest

from hea_bench.rules import lattice_weights

CORPUS_CSV = pathlib.Path(__file__).resolve().parents[1] / "data" / "consolidated" / "v0.1.0" / "consolidated.csv"


def test_cantor_scores_1_046_and_is_fcc() -> None:
    assert lattice_weights.score("CoCrFeMnNi") == 1.046
    assert lattice_weights.predict({"Co": 1, "Cr": 1, "Fe": 1, "Mn": 1, "Ni": 1}) == "FCC"
    assert lattice_weights.predict("HfNbTaTiZr") == "BCC"


def test_an_element_outside_the_15_is_not_applicable() -> None:
    assert lattice_weights.score("CoCrFeNiPd") is None
    assert lattice_weights.predict("CoCrFeNiPd") == "not_applicable"


def test_a_score_of_exactly_zero_is_bcc() -> None:
    # Al -11.06 and Ni 13.07 cancel at x_Al = 13.07 / 24.13.
    comp = {"Al": 13.07, "Ni": 11.06}
    assert lattice_weights.score(comp) == 0
    assert lattice_weights.predict(comp) == "BCC"


@pytest.mark.skipif(
    not CORPUS_CSV.exists(),
    reason="corpus v0.1.0 not built. Run python -m hea_bench.benchmark.consolidate",
)
def test_weights_refit_from_dataset_v0_1_0() -> None:
    """Refit the published table with its documented recipe.

    A failure means the dataset, the descriptor-ready filter or
    scikit-learn moved the fit. Do not edit WEIGHTS to match: work out
    what moved first, since the table is what users already rely on.
    """
    pytest.importorskip("sklearn")
    from collections import Counter

    from sklearn.linear_model import LogisticRegression

    from hea_bench.benchmark import finite_descriptor_indices, load_benchmark

    elements = sorted(lattice_weights.WEIGHTS)
    bench = load_benchmark(task="phase4", version="0.1.0")
    single = [
        bench.rows[i] for i in finite_descriptor_indices(bench) if bench.rows[i].label in ("FCC", "BCC")
    ]
    presence = Counter(el for row in single for el in row.composition)
    assert sorted(el for el, n in presence.items() if n >= 40) == elements

    rows = [row for row in single if set(row.composition) <= set(elements)]
    assert len(rows) == 3235
    features = [[row.composition.get(el, 0.0) for el in elements] for row in rows]
    labels = [row.label == "FCC" for row in rows]
    model = LogisticRegression(C=1.0, max_iter=5000, fit_intercept=False).fit(features, labels)
    fitted = dict(zip(elements, model.coef_[0]))
    off = {el: round(fitted[el], 4) for el in elements if abs(fitted[el] - lattice_weights.WEIGHTS[el]) > 0.006}
    assert not off, f"refit weights differ from lattice_weights.WEIGHTS by more than 0.006: {off}"
