# Changelog

This file records every notable change to `hea-bench`. Numbering follows
[Semantic Versioning](https://semver.org/). Each release section pairs
the version label with the date and links to the corresponding Zenodo
DOI for the archived snapshot.

The format loosely follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [2.10.3] - 2026-12-18

### Fixed

- A shared permalink (a `?comp=` link) now opens with the Properties and
  predictions panel and the Omega pair-table check filled in. Before, the
  link calculated before those panels were listening, so they stayed
  hidden until Calculate was pressed. The app smoke test now opens a
  permalink and checks every alloy panel.

## [2.10.2] - 2026-12-18

### Changed

- The calculator's panels now follow how often they are likely to be used:
  Results, Saved results, the phase-prediction rules, properties and
  predictions, the phase-selection maps, the Miedema enthalpies and the
  Omega pair-table check. Cite this result moves to the end, below the
  oxide and ceramic results as well, since it covers every number above it.

## [2.10.1] - 2026-12-15

### Changed

- The calculator's Saved results panel now sits directly under Results,
  so saving a result and downloading the CSV no longer means scrolling
  past the rule cards, the maps and the citation panel.

## [2.10.0] - 2026-12-10

### Added

- A tenth phase rule, `lattice_weights`, the first that hea-bench fitted
  itself instead of taking from the literature. Each of 15 elements (Al,
  Co, Cr, Cu, Fe, Hf, Mn, Mo, Nb, Ni, Ta, Ti, V, W and Zr) carries a
  weight. The lattice score S of an alloy sums its mole fractions times
  those weights, and S > 0 predicts FCC, otherwise BCC. The weights come
  from a logistic regression of FCC versus BCC on the 3,235 single-phase
  FCC and BCC alloys of dataset v0.1.0 made only of these elements. Like
  Guo's VEC rule, it says which lattice a single-phase alloy takes, not
  whether one phase forms. Any other element makes it not applicable.
- The rule works in every part of hea-bench. The package has
  `hea_bench.rules.lattice_weights`, the MCP tools `alloy_rules` and
  `design_search` report it, and the web and desktop calculator show its
  score on a card. The alloy search can filter by its verdict.
- `tests/test_lattice_weights.py` refits the weights from the dataset and
  fails if the table drifts. CI runs it beside the frozen split digests.

## [2.9.5] - 2026-11-25

### Changed

- The code now sits in layers, so a new feature lands in one obvious
  place. The MCP server and the app's engine call the same function for
  each operation. Those functions live in the new internal
  `hea_bench.service` package, so the two surfaces cannot drift apart.
  No result, tool or parameter changed. A snapshot of 132 responses from
  every MCP tool, engine method and CLI command, taken before the
  change, still matches exactly.
- `ARCHITECTURE.md` describes the layers and which way imports may
  point. `tests/test_architecture.py` enforces those rules in CI.
- The web page's calculator code and base styles moved out of
  `index.html` into `hea-calculator-ui.js` and `hea-app.css`. The page
  looks and works the same.

## [2.9.4] - 2026-11-08

### Changed

- Keep the benchmark score labels naming both splits, and decode test output safely
- Cut jargon and parentheses from the four tabs
- Rewrite the Dataset, Design, Benchmark and Element data instructions simply
- Correct three factual errors in the dataset cards and abstracts
- Document the public-text rule for agents

## [2.9.3] - 2026-11-07

### Changed

- Public text in every part of hea-bench is now free of em dashes and
  semicolons. The sweep covered the documents, the dataset cards and the
  text of the web and desktop app. It also covered the program's own
  text: MCP tool descriptions, docstrings, warnings and error messages.
  Only wording changed. Every number, citation and result is the same.
- Release notes can no longer carry either mark. The release tooling
  writes What's-new entries as sentences and changelog headings with a
  plain hyphen. The commit-msg hook and the preflight refuse both marks
  in commit messages. `tests/test_public_text_style.py` fails CI on any
  em dash or semicolon in public text.
- The Cantor example notebook runs again. Its spaced formula now uses
  the Borg style the parser accepts (`Co1 Cr1 Fe1 Mn1 Ni1`). Its rules
  heading now says it applies six of the nine rules.

## [2.9.2] - 2026-11-07

### Changed

- Drop five unused verdict thresholds from the browser core

## [2.9.1] - 2026-11-07

### Changed

- Cut duplicated bridge code and archive shipped plan docs

## [2.9.0] - 2026-10-08

### Changed

- The Peivaste phase dataset, the corpus's largest source, ships with
  every part of hea-bench: the package, the MCP server, the web site and
  the desktop exe. Its authors licensed it CC BY 4.0 on 2026-10-08
  (Iman-Peivaste/ML_HEAs_Phase_Dataset#2), so the corpus now builds with
  no download and the desktop exe runs fully offline from the first
  start. The shipped bytes are the ones every published number was
  computed from, and the loader refuses any others (pinned SHA-256).

### Removed

- The Peivaste download path: `hea_bench.corpus.install_peivaste`, the
  `peivaste_csv` and `download` arguments of
  `hea_bench.corpus.build_corpus`, the `peivaste_csv` argument of the MCP
  tool `corpus_build`, the app engine's `fetchPeivaste` call and its
  `peivaste_source` and `peivaste_install` bridge methods, and
  `data/raw/peivaste/fetch.py`.

## [2.8.0] - 2026-10-08

### Changed

- Phase prediction sets calibrate by five-fold cross-validation over
  whole alloy systems, so every alloy both trains the model and
  calibrates it. Alloys with fewer than four elements calibrate apart
  from those with four or more. On unseen alloy systems the 90 percent
  sets now cover 0.900 of alloys on the single-phase task and 0.884 on
  the phase-structure task, against 0.882 and 0.839 before. Alloys with
  four or more elements reach 0.898 and 0.881, against 0.871 and
  0.822. `docs/uncertainty-coverage.md` reports every group
  with its alloy-system count, fold-to-fold standard error and set
  size, and the app's coverage table shows the system counts.
- The hardness model trains on all 384 alloys, and its 90 percent
  interval comes from the same cross-validation over whole systems.
  Nested cross-validation of that procedure measures coverage 0.956,
  and 0.932 for alloys of 750 HV or harder, with a mean absolute error
  of 97 HV. The model card states that processing states pool.
- Campaign suggestions carry a 90 percent conformal interval set from
  the forest's out-of-bag errors, in place of the spread of the trees.
  `docs/campaign-replay.md` adds a replay against random selection on
  the 384 Borg hardness alloys. After 50 measurements the loop's
  hardest alloy averages 1,030 HV, against 942 HV for random picks. The
  loop reaches one of the ten hardest alloys in 25 of 25 runs, against
  16 for random picks, and its intervals hold 0.903 of the revealed
  values.
- `docs/design-recovery.md` adds a front searched with a hardness model
  that never saw the palette's four- and five-element alloys.

### Added

- `calibrate_scores(scores, groups=None)` on `ConformalClassifier` and
  `ConformalRegressor`, a `groups` argument on `fit_calibrate`,
  `predict_set` and `predict_interval` for per-group thresholds, and
  `hea_bench.uncertainty.conformal.cross_val_scores`.

### Removed

- `hea_bench.uncertainty.coverage.CALIBRATION_FRACTION` and
  `family_grouped_calibration_split`, which belonged to the old
  split-calibration coverage study.

## [2.7.3] - 2026-10-06

### Fixed

- The ceramic report cited Sangiovanni et al. (2021) as Mater. Des.
  204, 109932. The article is in volume 209 (Crossref). A citation
  audit found the wrong volume.
- The Windows exe ships again. 2.7.1 and 2.7.2 have none, because the
  exe smoke test could not open WebView2's DevTools port on GitHub's
  runners: they run elevated, and WebView2 ignores
  `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` for an elevated app. The test
  now also sets the machine-wide policy that WebView2 honors there. The
  release preflight refuses a releasing push whose desktop files
  changed until a `Desktop smoke` run on GitHub passes.

## [2.7.2] - 2026-10-06

### Fixed

- The landing page said the Dataset tab holds 7,783 alloys, the size of
  corpus v0.1.0. The tab has opened on v0.2.0, 10,290 alloys, since
  2.7.0. A test now ties that number to the corpus the tab opens.
- Documentation that still called corpus v0.2.0 opt-in, or called the
  Chizhevskiy rows in group notation unparseable, now matches 2.7.1.
  Those rows parse, and the loader keeps them out because v0.2.0 is
  frozen.

## [2.7.1] - 2026-10-06

2.7.1 is the first published 2.7 release. GitHub refused the v2.7.0 tag
push, so 2.7.0 reached only the web site. 2.7.1 contains everything
listed under 2.7.0 plus the changes below, which answer an outside
review of the app and the library.

### Added

- **Every function that takes a composition also takes a formula
  string.** `hb.smix("CoCrFeMnNi")` raised `AttributeError` before and
  now equals `hb.smix(hb.parse_formula("CoCrFeMnNi"))`. A test fails for
  any public composition function that does not accept a formula.
- **Group notation**, in all four parts. `(CoCrFeNi)95Al5` is 95 parts
  equimolar CoCrFeNi plus 5 parts Al, the usual HEA convention, and
  groups nest. Repeated elements add up, so `CoCrFeNiNi` is Ni at
  40 at.%. The app now uses the library's parser, and a shared case list
  keeps the Python and browser parsers identical.
- **Rule notes.** Guo VEC flags a VEC within 0.2 of its 8.0 or 6.87
  cutoff (`guo_vec.boundary_note`), where the published data scatter.
  The verdict itself is unchanged, because the benchmark measures it.
  Senkov κ names the pair it takes ΔH_IM from (`im_pair`) and adds a
  note when that pair has an element under 10 at.%, because κ does not
  weight the pair by amount.
- **Composition search shows each candidate's predicted phase**, the
  four-class prediction set, in the library, the MCP `design_search`
  tool and the app. The app's example search now caps Al at 20 at.% and
  uses 4 or 5 elements, so it no longer opens on alloys of 40 to 70%
  Al.
- `predict_phase_set` reports the coverage the coverage study measured
  for corpus v0.1.0 at the chosen confidence, inside and outside the
  dataset's range (`measured_coverage`).

### Changed

- **Sheikh ductility returns `not_applicable` for any alloy with an
  element outside Ti, Zr, Hf, V, Nb, Ta, Cr, Mo and W**, the refractory
  alloys the screen was built on. It used to give a verdict for alloys
  such as CoCrFeMnNi.
- The domain flag reads "Inside the dataset's range?" instead of
  "Resembles the dataset?". Inside the range it gives the measured
  coverage of the 90% sets on unseen alloy systems (87.5% for single
  versus multi-phase, 82.9% for the structure), so no one mistakes a yes
  for a promise of accuracy.
- **The desktop app starts its engine by itself.** The engine has always
  been inside the exe. The app now also fetches the Peivaste source file
  by itself the first time it is online, checks it and keeps it, so the
  whole app works offline after that. That file cannot ship inside the
  exe until its authors license it for redistribution. The hardness
  prediction works even before the app first goes online, because it
  needs only data inside the app. Until then, the phase and dataset
  cards say what they are waiting for. The website's Start button
  behaves the same way.
- The Benchmark tab leads with each model's two scores and the gap.
- The app's footer says "Runs on this device" instead of "Offline",
  which read like a warning.

### Fixed

- A permalink always opens in alloy mode, even when the page was last
  in Oxides mode.
- A formula that fails to parse clears the previous results instead of
  leaving them up beside the error.
- The app merges repeated elements (`CoCrFeNiNi`) instead of rejecting
  them as duplicates.
- Amounts with more than two decimals reach the result, its result ID
  and the permalink unrounded. The table's 0.01 at.% display rounding
  used to change them.
- The calculator shows one melting-temperature card, in K and °C,
  instead of two.
- The release bot retries the tag push, which GitHub refused once for
  v2.7.0.

The experimental corpus is unchanged. The Chizhevskiy loader keeps rows
written in group notation out, so corpus v0.2.0 stays byte-identical.
A future corpus version can add them.

## [2.7.0] - 2026-10-06

### Added

- **Every feature is now in all four parts**: the Python package, the
  MCP server, the website and the desktop app. A person only needs to
  pick one of them. Parity is a standing project rule from now on, and
  CI enforces it (see the last item below).
- **The MCP server has every feature of the package: 24 tools, up from
  13.** New tools: `ceramic_report`, `element_data`, `corpus_build`,
  `corpus_export`, `measured_properties`, `predict_phase_set`,
  `benchmark_summary`, `benchmark_run`, `benchmark_folds`,
  `benchmark_score` and `coverage_study`. `alloy_descriptors` now
  returns the Miedema formation enthalpies, and `alloy_descriptors`,
  `alloy_rules` and `omega_sensitivity` accept custom elements and pair
  enthalpies. `campaign_suggest` also accepts a campaign inline. The
  server moves to the official MCP Python SDK 2.x (`mcp>=2.3,<3`). The
  `mcp` extra now includes scikit-learn, so hardness, phase sets and
  campaigns work from a registry install.
- **The dataset works from a plain pip install.** The wheel ships the
  openly licensed source datasets. `hea_bench.corpus.build_corpus()`
  downloads the one file that declares no license (Peivaste), checks its
  SHA-256 and builds every corpus version in a per-user folder. The MCP
  `corpus_build` tool does the same.
- **Library functions for what only the apps had:**
  `hea_bench.custom_data()` (your own elements and pair enthalpies, for
  any descriptor or rule), `hea_bench.omega_sensitivity()`,
  `hea_bench.descriptors.miedema_decomposition` and
  `hea_bench.descriptors.elements.element_data()`.
- `pip install "hea-bench[all]"` installs everything. Python 3.13 and
  3.14 are now tested and declared.
- New checks that keep the four parts equal.
  `tests/test_feature_parity.py` (formerly `test_app_parity.py`) fails CI
  unless every feature has its library function, its MCP tool, a working
  app surface and tests. The CI `package` job builds the wheel, installs
  it fresh and calls every MCP tool over stdio
  (`tests/test_installed_package.py`, also run by the pre-push
  preflight). The release `desktop-build` job uses every tab inside the
  built exe before attaching it (`tests/test_desktop_smoke.py`). The
  preflight also checks that the MCP container image receives every file
  the wheel bundles.

### Changed

- **The app is much smoother.** It keeps its fitted models (hardness,
  phase sets, the dataset check) in the browser between visits. A
  returning visitor gets predictions about a second after the engine
  starts instead of waiting about 18 seconds for refits. The engine
  prepares models in the background while the page is idle, starts by
  itself for returning visitors, and long tables no longer stall tab
  switches.
- **The dataset opens on corpus v0.2.0, the largest (10,290 alloys)**,
  in `load_corpus()`, the app's Dataset tab and the MCP corpus tools.
  The benchmark, the phase predictions and the domain flag stay on the
  reference corpus v0.1.0, so every published number is unchanged.
- The in-app engine runs Pyodide 0.29.5 (was 0.29.3), the desktop app
  uses Tauri 2.12.1 (was 2.11.2) without the unused logging plugin, the
  MCP container image uses Python 3.13, and every GitHub Action is on
  its current major version.

### Fixed

- The data-file fingerprints the app shows now match the ones the
  library reports on every platform. They came from a Windows
  checkout's line endings and now come from the bytes git stores. The
  data itself is unchanged.

## [2.6.2] - 2026-10-06

### Added

- A browser test, `tests/test_app_smoke.py`, opens the built site in
  headless Chrome or Edge and uses every tab the way a person does: the
  calculator in its three modes, the predictions panel, the dataset, the
  benchmark (including an uploaded predictions file scored with the gap)
  and the design tab. It runs in the CI `web-engine` job, so a broken tab
  now blocks a release. `tests/test_app_parity.py` fails when a feature
  that uses the engine has no step in the browser test.

### Fixed

- A returning visitor no longer sees numbers for a different alloy. The
  calculator restored the last inputs but showed leftover example
  results beside them until the user pressed Calculate. It now shows
  the welcome screen until then.

### Changed

- The site and the desktop app are lighter. `index.html` drops about
  150 KB of styles left over from a saved copy of the page, and none of
  them matched anything on it. `web/mathjax/` drops 14 MB of bundles the
  page never loads. Equations, the MathJax menu, its SVG renderer and its
  accessibility tools work as before.

## [2.6.1] - 2026-10-06

### Fixed

- The `interop` extra now pins HEACalculator to the 2.0 series
  (`~=2.0.1`), the series behind the comparison in
  `docs/backend-agreement.md`. HEACalculator 2.1.0 and 2.2.0 changed the
  reference data. The looser pin let them into the release checks,
  which stopped 2.6.0 before it reached PyPI, the MCP registry and
  GitHub Releases. 2.6.1 is
  the first 2.6 release there, and it contains everything listed under
  2.6.0.

## [2.6.0] - 2026-10-06

### Added

- **Every library feature now works in the app**, on the website and in
  the desktop exe, for people who never write code. New tabs:
  - **Dataset**: the consolidated corpus with every source's label and
    paper, filters, paging, CSV download, and the measured hardness and
    density records.
  - **Design**: composition search with property limits, rule filters
    and the Pareto front, and experiment planning from your own
    measurements with save and reopen.
  - **Benchmark**: the frozen random and family-grouped splits with
    their digests, live baseline reruns, scoring of uploaded
    predictions with the gap, an example predictions file, and the
    coverage study.

  The Calculator gains a Properties and predictions panel, a check of
  how far Ω moves under the spread between published pair tables, and a
  Ceramics mode for carbides, nitrides and diborides. The panel shows
  density and raw-material cost instantly, hardness with its conformal
  interval, the conformal phase prediction sets and the domain flag.
- The app runs the `hea_bench` package itself, unchanged, inside the
  page (Pyodide 0.29.3 in a Web Worker, `web/hea-engine-worker.js`),
  with the built corpus kept in browser storage.
  `tools/build_web_engine.py` assembles the engine bundle at deploy time
  and pins every file's SHA-256. `tests/test_web_engine.py` runs the
  shipped bundle under Node and checks that it returns what CPython
  returns.
  The new `hea_bench.webapp` module is the JSON bridge it calls.
- App parity is enforced: `tests/test_app_parity.py` maps every public
  name, MCP tool, phase rule and CLI command to its app surface in
  `tests/data/app_parity.json` and fails CI, with the exact fix, when
  one has none. The HEACalculator bridge is the one owner-deferred
  exception.
- `score_predictions` scores labels predicted outside the package on the
  frozen folds. `predict_property_batch` and `predict_hardness_batch`
  predict many compositions in one call. The benchmark baselines,
  frozen digest table, coverage study and phase prediction sets moved
  from `tools/` scripts into `hea_bench.benchmark.baselines`,
  `hea_bench.benchmark.frozen`, `hea_bench.uncertainty.coverage` and
  `hea_bench.uncertainty.phase`, so the app, the tests and CI share one
  implementation. The published numbers reproduce exactly.
- CI gains a `web-engine` job that builds the corpus and the engine
  bundle and runs the engine, bridge and parity suites with skips
  turned into failures. The site deploy and the desktop build assemble
  the engine. The release check now also requires the live engine to
  report the released version.

### Changed

- The calculator stacks its input panel above the results on phones and
  narrow windows instead of squeezing the results into a sliver.
- The landing page lists what each tab does and no longer claims the
  app has no fitted model or that the exe is 14 MB (the exe now carries
  the engine).

### Fixed

- Experiment-planning campaigns ignored `PropertyConstraint` limits.
  They now apply them to the candidate pool exactly as `search()` does.

## [2.5.6] - 2026-08-25

### Changed

- The landing hero now leads with the claim that distinguishes the tool
  rather than an abstract. The headline is now sized to fit on two lines
  instead of three, and the 88-word opening paragraph is cut to one
  sentence. The sections below the hero already cover everything the
  paragraph said about descriptors, phase rules, oxide screens and
  receipts, in more detail, so cutting it rather than moving it lost
  nothing.

## [2.5.5] - 2026-08-24

### Changed

- Document every MCP tool parameter, and add the container and Glama manifests

## [2.5.4] - 2026-08-23

### Fixed

- `hea-bench-mcp` could not start. The `mcp` extra declared an
  unbounded `mcp>=1.2`, so a fresh `uvx --from hea-bench[mcp]
  hea-bench-mcp` resolved the MCP SDK to 2.0.0. SDK 2.0.0 removed the
  `mcp.server.fastmcp` module the server is built on, and the server
  exited claiming the `mcp` package was not installed. The extra now
  requires `mcp>=1.9.4,<2`. The floor also clears CVE-2025-53366 (HIGH)
  in SDKs older than 1.9.4. The failure path now names the installed
  SDK version and the exact command that fixes it, instead of telling
  the reader to install a package they already have.
- Registering the tools raised `TypeError: issubclass() arg 1 must be a
  class` on MCP SDKs that inspect parameter annotations directly, so no
  tool was ever served. `mcp_server.py` no longer uses
  `from __future__ import annotations`, which had stringized every tool
  signature. Two tests now build the real server and assert all
  thirteen tools register.

### Added

- Every MCP tool now carries `ToolAnnotations` (`readOnlyHint`,
  `destructiveHint`, `idempotentHint`, `openWorldHint`, and a title), so
  an agent can see from the manifest that these tools only read curated
  tables and never touch the network.

### Changed

- `verify-release` no longer waits for the desktop exe. It goes green
  once the `pypi`, `mcp` and `release` jobs succeed, so the `Auto
  release` run finishes in minutes rather than after a 15-20 minute
  Rust build. A new `desktop-failed` job in `release.yml` opens an
  issue labelled `desktop-build` when `desktop-build` or
  `desktop-attach` fails. The issue mentions and assigns the owner, so
  GitHub delivers it by email. If such an issue is already open, the
  job comments on it instead of opening another.

## [2.5.3] - 2026-08-23

### Added

- README graphics: a banner and a screenshot of the browser calculator
  computing the Cantor alloy, each in a light and a dark cut served
  through `<picture>` so GitHub matches the reader's theme. PyPI strips
  `<source>` but keeps the `<img>`, so the light cut is the fallback
  there. A mermaid diagram of the path from composition to report now
  shows what the README used to state only in words: that nothing is
  fitted.
- `tools/make_screenshots.py` re-captures those screenshots from the
  current `web/` sources with Playwright, so refreshing them is a
  command rather than a manual capture that nobody repeats.
- `tools/preflight.py` checks the README graphics exist and that every
  image URL in the README is absolute. `pyproject` uses this README as
  the PyPI long description, where a relative path renders broken.

### Changed

- The README's `tests: passing` badge was hard-coded and could not go
  red. It now points at the CI workflow. Added PyPI version and
  supported-Python badges.
- Questions and ideas now route to GitHub Discussions instead of the
  issue tracker, via a `.github/ISSUE_TEMPLATE/config.yml` that offers
  the Q&A, Ideas and Show-and-tell categories on the New Issue chooser.
  README and CONTRIBUTING follow the same split: issues for bugs and
  feature requests, Discussions for everything else.
- The maintainer contact in CONTRIBUTING is now the academic address
  already used in the Code of Conduct, so the two public contact points
  agree.
- Landing page design pass. The hero crystallite is drawn in the
  brand's own tones (ink, terracotta, oxblood, warm grey, and a ringed
  fifth species) instead of five categorical primaries. It now reads as
  the mark grown large rather than a chart dropped onto a document. The
  worked example is composed as one band. The composition is set as a
  label in display size. From 1120px, Table 1 and Table 2 sit side by
  side and start on the same line whatever their captions' length. The
  Guo-Liu screen is set on two lines on purpose. Figures (the
  crystallite and the worked example) may extend up to 120px into the
  right margin on wide screens. Text never does.

### Fixed

- On Android Chrome the landing rendered at 733px on a 390px phone,
  with the title running off the right edge and the nav off-screen.
  The calculator underneath the overlay still lays out, and its
  saved-results table escapes its scroll wrapper and widens the body.
  Mobile Chrome then grows the layout viewport to fit and drags the
  fixed overlay with it. The hidden app is now clipped while the
  landing shows, and the clipping rule stops applying the moment the
  app opens.
- The rules table on a phone now keeps one line per row and scrolls
  sideways instead of crushing the first column into three lines.
- The crystallite's growth entrance now plays when the figure is first
  scrolled into view, rather than silently at load while off-screen.

## [2.5.2] - 2026-08-18

### Added

- A crawlable favicon set for the web app: `favicon.ico` (16/32/48),
  `favicon.svg`, `apple-touch-icon.png`, PWA icons and a web manifest.
  The site previously declared its icon as a `data:` URI, which browsers
  render but Google cannot crawl, so search results carried no favicon.
  The 16 px frame drops the lattice's ring bonds and fattens the spokes,
  because the full mark averages to a smudge at that size.
- An Open Graph social card (`web/og-image.png`, 1200x630), so a link to
  the site renders with the mark, the tagline and the citation instead of
  bare text. Twitter card upgraded to `summary_large_image`.
- `tools/preflight.py` now checks the web assets the `<head>` promises:
  every icon exists at its declared size, the card is exactly 1200x630,
  the manifest and JSON-LD parse, and no icon is a `data:` URI or a
  root-absolute path. Without the check, these assets fail silently in
  production.

## [2.5.1] - 2026-08-16

### Changed

- Shorten the MCP registry description to the 100-character limit

## [2.5.0] - 2026-08-16

### Added

- `hea_bench.ceramics`: the calculator extends to high-entropy
  rock-salt carbides and nitrides and AlB2-type diborides, following
  the oxides module's API shape. Reports carry the metal-sublattice
  configurational entropy in every published normalization convention
  (per mole cation, per formula unit, per mole atoms), because the
  ceramics literature switches between them without warning. For the
  rock-salt classes they also carry VEC per formula unit with annotated
  literature reference points instead of a verdict, because no single
  published window exists. The reference points are the 8.4 hardness
  maximum and the roughly 9.4 fracture resistance and 9.5 plasticity
  marks. Three things are deliberately absent, with reasons in
  `docs/ceramics.md`:
  - A size-mismatch descriptor. The field derives it from DFT
    binary-cell bond lengths, and adopting a cited composition-only
    table is future curation work.
  - Entropy-forming ability and DEED. Both are DFT-ensemble
    quantities, and no parity is claimed anywhere.
  - A ceramics corpus or benchmark task. The available outcome data is
    too small to support one. A license audit of every candidate
    dataset is recorded for the future consolidation.
- The MCP surface grows from seven to thirteen tools and covers the
  whole workflow:
  - `corpus_query` and `corpus_describe`: filtered slices of the
    provenance-tracked corpus, with the sample hard-capped at 50 rows.
  - `predict_properties`: every property entry carries interval, tier,
    domain flag, novelty, and warnings at the top level of its payload.
  - `check_applicability`: the novelty components.
  - `design_search`: hard caps of 10 palette elements, a step of at
    least 0.05, 20 candidates and a fixed 50,000-point budget. The tool
    refuses an oversized request and names the cap it exceeds.
  - `campaign_suggest`: batch capped at 10. The tool operates on a
    campaign file the user supplies and never writes it.

  Missing optional extras or missing local corpus data produce a clear
  message naming the exact fix rather than a traceback. `about()` now
  reports per-capability availability for the running environment.
- `hea_bench.design.campaign`: the active-learning loop. A `Campaign`
  holds an objective, palette, and constraints and accepts the user's
  own measurements (`observe`). It ranks the unexplored lattice by
  expected improvement or UCB over a seeded random-forest ensemble. The
  ensemble's uncertainty is tree disagreement, documented as a
  model-disagreement band, not a coverage guarantee. Batches use the
  believer heuristic. Hardness campaigns warm start from the Borg
  records matching the palette. State round-trips through versioned
  plain JSON on the user's disk, with no accounts and no telemetry.
  Below 10 informative rows, `suggest` raises `ColdStartError`, because
  a near-random loop should refuse rather than pretend.
  `docs/campaign-replay.md` reports a publication-year replay on the
  Al-Co-Cr-Fe-Ni hardness record, honest outcome included.
- `hea_bench.design`: constrained composition search. `search()` walks
  a deterministic simplex lattice over a palette (element subsets times
  fixed-step compositions). It filters by rule verdicts, property
  bounds (point or conservative interval end), per-element composition
  bounds, and a domain-of-applicability constraint that is ON by
  default. It then returns a Pareto front where every candidate carries
  its complete receipt: descriptors, all nine rule verdicts, property
  predictions with intervals, novelty components, and the domain flag.
  `optimize_bound="lower"` ranks fitted objectives by the conservative
  interval end, the standard mitigation for optimizers that exploit
  model error. The lattice is exhaustive within a hard
  `max_evaluations` budget and refuses loudly rather than sampling
  silently. Results record seed and settings and serialize to JSON. A
  retrospective recovery study over the Al-Co-Cr-Fe-Ni and
  Mo-Nb-Ta-V-W palettes (`docs/design-recovery.md`) reports where
  measured alloys sit relative to recovered fronts, including the
  misses. The documentation states the limitation throughout: the
  search is a screening and prioritization aid, and its fronts are only
  as good as the tier B surrogates under them.
- `hea_bench.properties`: property predictions in explicit tiers.
  - Tier A closed forms (stdlib). `density` applies the rule of
    mixtures over a new cited IUPAC standard-atomic-weight table and
    the vendored molar volumes. It is validated against the 49
    experimentally measured densities in the Borg deposit (mean
    absolute error 0.20 g/cm3, documented in
    `docs/property-tier-a.md`). `melting_temperature` is re-exposed.
    `cost_per_kg` is an explicitly indicative raw-material screening
    number, mass-weighted over a date-stamped element price table.
    Every row of that table carries its own basis, as-of date, and
    source (USGS MCS 2026, LME, bullion spot, named minor-metal
    relays). `cost_breakdown()` exposes per-element contributions so
    the bases are never hidden.
  - Tier B (`hardness`, with a new `properties` extra pinning
    scikit-learn 1.7.2): a seeded random forest over the package's own
    descriptors on the 417 near-room-temperature Borg HV alloys. It
    always returns a family-grouped split conformal interval and a
    domain-of-applicability flag fitted on its own training data.
    `processing=` conditions on one processing route and refuses below
    a 50-alloy floor. The model card (`docs/property-hardness.md`)
    records the family-grouped CV error (mean absolute error 115 HV,
    empirical interval coverage 0.909 at nominal 90 percent, mean width
    658 HV). The card states plainly that this accuracy supports coarse
    screening, not ranking close candidates.
  - Yield strength, moduli, ductility, and corrosion are deliberately
    not shipped, because a confidently wrong number would be worse than
    an absent one. The card documents why: test-temperature and
    processing confounds, and thin licensed data.
- `hea_bench.uncertainty`: the trust layer. Standard-library split
  conformal prediction (`ConformalClassifier`, `ConformalRegressor`)
  wraps any fitted sklearn-style model with prediction sets or
  intervals that carry the distribution-free finite-sample coverage
  guarantee. The edge behavior is honest: sets may be empty, and both
  wrappers go maximal (full class set, unbounded interval) when the
  calibration size cannot support the requested level. A
  domain-of-applicability model (`fit_domain`, `DomainModel.novelty`)
  reports orthogonal novelty signals (family seen, nearest-family
  Jaccard distance, descriptor-cloud distance, element coverage) plus a
  conservative combined `in_domain` flag. The model round-trips through
  JSON for caching. `docs/uncertainty-coverage.md` measures empirical
  coverage at nominal 80/90/95 on the frozen grouped folds, split by
  domain flag. The limitation is stated where it matters: the conformal
  guarantee assumes calibration/test exchangeability, which novel
  chemistries violate, and the domain flag exists for exactly that
  case. These tools describe this package's confidence only.
- The consolidated experimental corpus is now a standalone product.
  `hea_bench.corpus.load_corpus()` returns every corpus row, including
  conflict-quarantined ones, with the full per-source provenance the
  build already records: per-source canonical and verbatim phase
  labels, Borg processing and primary-literature DOI, and upstream row
  identifiers. The corpus offers chainable `query()` filters,
  `describe()` statistics with a multi-source agreement rate, and
  `to_csv()` export of any slice. A generated dataset card
  (`docs/corpus-card.md`) documents provenance chains, per-source
  license status, harmonization rules, and known limitations.
  `load_benchmark()` is now a thin wrapper over this API with
  byte-identical output. All frozen split digests, row counts, and
  baseline numbers are unchanged. The corpus build now refuses loudly,
  naming the missing source and its fetch command, rather than ever
  building a partial corpus. The corpus API is standard-library only
  and, like the benchmark, works from a repository checkout or
  `HEA_BENCH_BENCHMARK_DIR`.
- Descriptor computation is now backend-pluggable. The default
  (`native`) backend is the package's own stdlib implementation and is
  unchanged. `pip install "hea-bench[interop]"` adds an adapter over an
  installed HEACalculator (Sariturk et al., GPLv3) that exposes the
  same interface, and `descriptor_matrix(..., backend=...)` accepts
  either. A new CLI subcommand, `hea-bench describe FORMULA [--backend ...]`,
  prints a strict-JSON descriptor report. Same-named values can differ
  between backends because each vendors its own reference data, and
  radius conventions differ most. `docs/backend-agreement.md` records
  the measured comparison. Structurally different quantities are
  deliberately left unmapped, and every published baseline number still
  comes from the native backend. Limitations: the adapter targets
  HEACalculator's 2.0 `get_dict` schema, and compositions outside its
  element database come back as typed None values rather than numbers.

### Changed

- The web app's Miedema solid-solution / amorphous / compound
  decomposition moved from hand-maintained page script into the
  parity-tested core. `tests/data/_sync_js_tables.py` now generates the
  decomposition's per-element parameter table from the vendored
  matminer `Miedema.csv`,
  the same file the Python mechanics table reads, and a Node regression
  suite pins the decomposition's values. Reconciling the old hand table
  against the CSV corrects several displayed numbers. The most visible:
  - The Ti and Ru surface areas V^(2/3). The hand table carried 4.12
    and 4.60 where the CSV volumes give 4.82 and 4.07, which shifts Ti-
    and Ru-pair chemical terms by roughly ten percent.
  - Silicon's metallic molar volume, 12.06 -> 8.6 cm3/mol. The change
    shrinks Ni-Si elastic mismatch terms severalfold and makes the
    volume consistent with the V^(2/3) the page already used.
  - Manganese and chromium bulk moduli, 120 -> 59.67 and 160 -> 190.3
    GPa.
  - Yttrium's volume-correction constant, 0.04 -> 0.07.

  Bulk and shear moduli and molar volumes for all 37 covered elements
  now match the vendored table exactly (Fe 170 -> 168.3 GPa, and
  similar rounding-level shifts elsewhere).
- Internal consolidation across surfaces with no API change: one JSON
  non-finite sanitizer, one 14-descriptor feature-row builder, one
  scorable-element set, and one rules registry shared by the design
  search, campaigns, and the MCP surface. The shared registry also
  accepts `yeh_entropy` as an alias of `yeh_smix` in rule
  constraints. Caching the pair-table coverage set makes a full native
  descriptor profile about eight times faster.

## [2.4.0] - 2026-08-11

### Changed

- The benchmark's framing is revised. The random-versus-grouped gap is
  now described as the difference between interpolative (random-split)
  and extrapolative (family-grouped) evaluation, rather than as leakage
  or inflation, following the established reading of grouped evaluation
  in the literature (Li et al., Commun. Mater. 6:9, 2025,
  doi:10.1038/s43246-024-00731-w, and Meredig et al. 2018 LOCO-CV). The
  `EvaluationReport.inflation` field is renamed `gap`, and
  `leakage_profile` is renamed `family_overlap_profile`. All split
  digests, fold assignments, corpus builds, and baseline numbers are
  unchanged. Only the wording and the two names changed.

## [2.3.2] - 2026-08-10

### Changed

- Settle the corpus roles: v0.1.0 is the reference, v0.2.0 the extended option
- Style the download-window notice as a proper callout

## [2.3.1] - 2026-08-10

### Changed

- Handle the release window on the Windows-app download link

## [2.3.0] - 2026-08-10

### Added

- Benchmark corpus v0.2.0, adding the Chizhevskiy et al. LLM-extracted
  HEA database (Sci. Data 13, 612), which became usable when its
  repository gained a CC-BY-4.0 license on 2026-08-10. The labelled
  corpus grows from 7,683 to 10,064 alloys with its own frozen,
  digest-pinned splits. `load_benchmark(version="0.2.0")` opts in. The
  default stays v0.1.0 because the new source's LLM-extracted labels
  agree with the established consensus on only about 70% of overlapping
  alloys. Every such disagreement is quarantined as a conflict rather
  than resolved by voting. The named-intermetallic raw labels
  (B2, L12, Laves, sigma) are preserved verbatim as side-channel
  columns.

## [2.2.1] - 2026-08-10

### Added

- `hea_bench.benchmark`: frozen, leakage-controlled train/test splits for
  HEA phase prediction plus a paired evaluation API. `load_benchmark()`
  returns the consolidated corpus with two frozen five-fold splits over
  the same rows: one grouped by alloy family (the set of elements
  present, so no alloy system straddles a train/test boundary) and one
  random. `evaluate(model)` scores a model under both and reports the
  gap, which measures how much of a random-split score is interpolation
  between stoichiometric variants rather than prediction. Each split
  carries a SHA-256 digest of its fold assignment, pinned in the test
  suite. The grouped split uses no random number generator and no
  float arithmetic in fold assignment, so the same corpus produces
  byte-identical folds on every platform. A CI job rebuilds the corpus
  and verifies the digests on each push.
  On corpus v0.1.0 a stock random forest over this package's descriptors
  scores 0.941 balanced accuracy under the random split and 0.734 under
  the grouped one. `docs/benchmark-baselines.md` holds the baseline
  results and their provenance.
- The benchmark corpus is built locally, not shipped. Its largest source
  dataset (Peivaste) declares no license, so the repo carries loaders,
  pinned SHA-256 hashes, and a fetch script instead of that data. The
  derived corpus inherits the restriction. The two CC-BY sources
  (Borg 2020, Pei 2020) are mirrored. See `data/raw/README.md` for the
  per-source licensing audit.
- New optional extra `benchmark` pinning the scikit-learn version used
  by the baseline table. The benchmark subpackage itself, like the core,
  needs only the standard library.

(These notes were first staged for a v2.2.0 that was tagged but never
published. The new benchmark CI gate itself correctly blocked its
release run, because it caught the corpus build producing different
composition keys on Python 3.12 than on 3.10. Builtin `sum` switched
to compensated summation in 3.12, and that last-bit difference in
normalization totals moved a few mole fractions across the 4-decimal
rounding boundary. Composition normalization now uses exactly rounded
`math.fsum`, and fold assignment uses exact integer arithmetic. The
frozen digests were re-pinned once corpus builds proved byte-identical
on Python 3.10, 3.12, and 3.13 across Windows and Linux. No published
result was affected, because nothing had been published.)

## [2.1.7] - 2026-08-09

### Changed

- Writing pass over the web app's prose. Em dashes are gone from page
  text, footer labels, drawer notes, and the title tag, while value
  placeholders, cited paper titles, and TeX are untouched. Several
  passive constructions on the landing page and Data view are now
  active, and the version badge uses consistent separators. No
  functional or numerical change.

## [2.1.6] - 2026-08-09

### Fixed

- Composition parsing now rejects non-whitespace input that the documented
  element-and-amount grammar does not consume, instead of silently calculating a
  composition from only the matched tokens. Existing compact, percent-style
  proportional, and space-separated forms are unchanged. Reported by Yen-Ming Horng in
  [#1](https://github.com/dfieser/hea-bench/issues/1).
- The browser and desktop apps apply the same full-consumption contract
  in their own formula parser. A malformed `?comp=` permalink now shows
  a parse error instead of silently computing a composition built from
  only the recognizable tokens, and a rejected permalink no longer
  renders results or a citable record at all. Same report, [#1].

## [2.1.5] - 2026-08-08

### Added

- Acknowledgements section in the README crediting Yen-Ming Horng for
  the external reproducibility and documentation review behind the
  v2.1.4 fix, at his request and in the form he asked for.
- Attribution policy: the project credits named humans only. A
  `commit-msg` hook in `tools/git-hooks/` rejects AI and agent
  attribution trailers, enabled per clone with
  `git config core.hooksPath tools/git-hooks`.
- Yen-Ming Horng recorded in `.zenodo.json` as a contributor, so the
  acknowledgement carries into the archived DOI metadata of the next
  release. The `creators` list is unchanged.

## [2.1.4] - 2026-07-29

### Fixed

- Documentation of `delta_g_max` corrected in the two places that still
  described a composition-weighted form. The AGENTS.md API table and the
  result-card tooltip in the web app now state the raw definition: the
  most negative raw Miedema pair enthalpy, with no 4*c_i*c_j scaling.
  The runtime, the docstring, the README, llms.txt, the provenance
  drawer, the paper, and the pinned regression test all already used
  that definition. Both stale strings were leftovers from the composition
  weighted draft removed during the 1.1.0 phi-family work. Reported by
  Yen-Ming Horng (external reproducibility and documentation review).
  No calculated value changes on any surface.
- `tests/test_phi.py` named the wrong pair in a docstring. The Cantor
  argmin is Mn-Ni at -8.0 kJ/mol, not Cr-Ni, which is -7.0. The
  asserted value was already correct.

### Changed

- README prose no longer uses em dashes.

## [2.1.3] - 2026-07-24

### Changed

- The desktop app gets its own icon: the HEA-Bench hexagon mark with a
  cream crystal lattice on brand terracotta, replacing the default
  Tauri icon across every size (generated reproducibly by
  tools/make_icons.py). The browser favicon now matches.

## [2.1.2] - 2026-07-23

### Fixed

- The "copied" badge moved to the bottom-left of the card as a small
  chip. At the top right it collided with long card titles.

## [2.1.1] - 2026-07-23

### Fixed

- The "copied" badge no longer overlaps the provenance info button on
  result cards.
- Links in the provenance drawer and Data view now use the accent color
  instead of low-contrast default blue on dark surfaces.
- The cite panel's citation and BibTeX list all three authors, and the
  article BibTeX is a real entry with journal, volume, number, and pages
  fields, as is the Zenodo software entry. The bibliography generator
  now emits field-level BibTeX for every reference.
- The pair-enthalpy source tag now names the actual source, Miedema /
  de Boer et al. (1988), instead of "hea-bench".
- Drawer equations containing "<" (like the ΔH mix sum over i<j) render
  as math instead of being eaten by the HTML parser.

## [2.1.0] - 2026-07-23

### Fixed

- Composition permalinks (`?comp=...`) now open the calculator directly.
  Previously the landing overlay stayed on top of the computed result,
  which made shared and cited links look broken.
- Alloys outside the Miedema decomposition's parameter set now get one
  summary warning instead of a warning per element pair.

### Added

- Element coverage 37 → 55 across all surfaces: the full experimentally
  active rare-earth HEA palette (Pr, Nd, Sm, Tb, Dy, Ho, Er, Tm, Yb, Lu),
  Ga, Ge, U, Th, Sr, Sb, Bi, Pb. The radius authority is Teatum,
  Gschneidner & Waber LA-4003 (1968), with every value read from the
  Table I scan. Melting points are CRC values, VEC follows the Guo
  convention (lanthanides 3, divalent Yb 2, Zachariasen U 6), and
  electronegativities are Pauling values. 1484 of 1485 Miedema pairs
  are covered, and the lone Th–U gap is reported, never zeroed.
- Six new criteria on all surfaces, parity-tested: Singh Λ, Wang
  solid-angle γ, Andreoli elastic-strain energy ΔH_el (with a new
  per-element mechanics loader), the temperature-explicit Senkov–Miracle
  κ criterion, the Tsai σ-phase VEC window, and the Sheikh refractory
  ductility screen.
- Phase-selection maps in the calculator: the Zhang δ–ΔH_mix map, the
  Yang–Zhang Ω–δ map, and a VEC band strip (Guo bands + σ window +
  ductility line) with the current alloy plotted and cited captions.
- Provenance drawer: an info button on every result card opens the
  defining equation, the exact per-element inputs the number consumed
  (with source links and user-edit flags), the interpretation window
  with primary citations, and per-descriptor BibTeX. The drawer
  cross-links into Theory, Equations, References, and the new Data view.
- Cite-this-result panel: content-derived result IDs
  (`hea-<sha256/12>` over version + canonical inputs), permalinks,
  formatted citation and BibTeX, and a downloadable JSON receipt with
  inputs, outputs, data-file SHA-256 pins, and the full reference list.
  The oxide copy-JSON button emits the same envelope.
- Data view (fifth tab): the 55-element table with per-value sources,
  Miracle & Senkov 2017 Table 3 cross-checks (including their Pr/Nd/Tm
  misprints, flagged), per-element convention flags, a pair-enthalpy
  lookup, data-file integrity pins, and a per-element feature-coverage
  matrix.
- Theory sections for Λ/γ (tangent-cone derivation), κ (Gibbs
  derivation), and ΔH_el, plus four new equation cards. Every
  bibliography entry gains an anchor, a new "Element data sources"
  reference group appears, and the previously uncited King 2016 and Ye
  2015 rules now carry full entries.

### Changed

- MCP: `alloy_descriptors` gains `lambda_singh`, `gamma_wang` and
  `h_elastic`. `alloy_rules` gains `senkov_kappa` (shares
  `king_temperature`), `tsai_sigma` and `sheikh_ductility`. New source
  keys cover the new criteria and the element-data authorities.
- The LA-4003 attribution replaces the imprecise "Teatum & Waber 1967"
  in the data-layer documentation.
- Landing page, JSON-LD (`variableMeasured`), status bar, and READMEs
  reflect the 55-element / 1484-pair coverage. The version badge now
  carries the data-table fingerprint.
- The auxiliary Miedema decomposition panel deliberately stays on its
  original 37-element parameter set (no invented f-block Miedema
  classes). The coverage matrix in the Data view makes that limit
  explicit.

## [2.0.10] - 2026-07-19

### Changed

- SEO: sitemap discovery hint in the page head
- Zenodo metadata: link the live web app as a related identifier

## [2.0.9] - 2026-07-19

### Changed

- Add the Google Search Console ownership verification tag
- SEO: canonical, Open Graph, and JSON-LD software metadata on the web app, plus a deploy-time sitemap.xml

## [2.0.8] - 2026-07-17

### Changed

- Cite the published Materials article everywhere

## [2.0.7] - 2026-07-09

### Changed

- Landing page: the top bar, stats strip, and footer now respect the page side padding
- Auto-release: re-dispatch a cancelled downstream run once instead of only going red

## [2.0.6] - 2026-07-09

### Changed

- Landing page: side padding now scales with the window so the top bar no longer crowds the edges
- Make releases autonomous: any shippable push to main cuts a full patch release
- Add tools/autorelease.py: one-shot release preparation (version, stamps, changelog, history)

## [2.0.5] - 2026-07-08

### Changed

- Landing page. Widened the shared side padding on the landing page so the top
  navigation bar and page sections are no longer crowded against the edges, with
  a narrower fallback on small phones. Presentation only, with no functional
  or numerical change to any descriptor, rule, or API.

## [2.0.4] - 2026-07-06

### Changed

- Build tooling. Bumped the pinned GitHub Actions (checkout, setup-python,
  setup-node, upload/download-artifact, the Pages actions, and the GitHub
  Release action) to their current majors, so CI and the release pipeline no
  longer run on the deprecated Node 20 runtime. No functional or numerical
  change to any descriptor or rule.

## [2.0.3] - 2026-07-06

### Fixed

- Release tooling. `tools/version.py --set` now refuses a missing version or an
  unknown flag and re-verifies the whole tree after stamping, so a drifted
  pattern fails loudly instead of leaving a silent partial bump. The Rust
  lockfile (`src-tauri/Cargo.lock`) is now version-synced and drift-checked
  like the other surfaces, and the drift-check also verifies that the
  two release-date fields agree and that the `.zenodo.json` author list matches
  `CITATION.cff`.
- Release pipeline. The GitHub Release, and therefore the Zenodo DOI, now
  depends only on the PyPI publish, so a transient MCP-registry failure can no
  longer strand a published version without its archival DOI. The desktop
  executable now builds in parallel rather than behind the other jobs. A manual
  run from a branch ref fails fast instead of deriving a bogus version, and an
  empty changelog section can no longer publish a release with empty notes.

No functional or numerical change to any descriptor or rule.

## [2.0.2] - 2026-07-06

### Changed

- Release engineering: the version now lives in a single place
  (`__version__` in `hea_bench/__init__.py`). Every other surface either
  derives from it (`pyproject.toml` via hatchling, the desktop bundle via
  `Cargo.toml`, the CLI/MCP/tests via import) or is stamped from it by the
  new `tools/version.py`. That tool's `--check` mode runs in CI and fails
  the build on any drift.
- Releases are now a single hands-off, tag-driven pipeline: a `vX.Y.Z` tag
  runs the tests, publishes to PyPI over OIDC trusted publishing (no token),
  publishes to the MCP registry, creates the GitHub Release that archives to
  Zenodo, and builds the desktop executable. See `RELEASING.md`.
- Citation metadata now records only the concept DOI, which always resolves
  to the latest release, and a `.zenodo.json` pins the complete author list
  for every archived version.

## [2.0.1] - 2026-06-14

### Changed

- Web front end consolidated into a single file: the landing page and the
  calculator now live in `web/index.html` and switch by URL hash, so the
  hosted site and the desktop app load the same one file.
- The desktop app ships as a single portable `HEA-Bench.exe` with no
  installer. CI rebuilds it on every page change and attaches it to the
  latest release.

### Added

- Legal and accessibility information on the landing page (disclaimer,
  privacy, a WCAG 2.1 AA accessibility statement, license) and a
  keyboard-accessible home control.
- Model Context Protocol registry metadata: a `server.json` and an
  `mcp-name` marker in the README for listing as
  `io.github.dfieser/hea-bench`.

## [2.0.0] - 2026-06-12 - first full public release

First full public release. Consolidates the alloy and oxide descriptors,
the six empirical rules, the four delivery surfaces (Python library and
command line, zero-install browser app, offline desktop app, and the
`hea-bench-mcp` agent server), the dual-implementation parity lock, and
the literature anchors into one citable version. No API breaks relative
to 1.8.0. The major bump marks the v1-to-v2 line and the first archived
public release of the full feature set.

### Fixed

- **MCP server emitted invalid JSON when King Phi diverges.** The King
  Phi proxy is `+inf` for a composition with no competing binary
  intermetallic, where every Miedema pair enthalpy is non-negative (the
  refractory HEA HfNbTaTiZr, for example). `alloy_rules` /
  `alloy_descriptors` serialized it as the bare `Infinity` token, which
  strict MCP clients reject. The magnitude is now reported as `null`
  with a warning, and the verdict (which does not depend on the finite
  magnitude) is unchanged. The Python `phi_king` API still returns
  `math.inf`. Only the JSON boundary is sanitized
  (`tests/test_mcp_server.py`).

### Added

- **Yang-Zhang (2012) Table 1 literature anchors** pinned as regression
  tests (`tests/test_yang_zhang_anchors.py`): the Miedema mixing
  enthalpies reproduce the published values to their printed precision.

## [1.8.0] - 2026-06-11 - agent surface (MCP server)

### Added

- **`hea-bench-mcp`, a Model Context Protocol server** (`hea_bench.mcp_server`,
  optional extra `pip install hea-bench[mcp]`), exposing the calculator to
  LLM agents as seven deterministic tools: `parse_composition`,
  `alloy_descriptors` and `alloy_rules` (batch over composition lists),
  `omega_sensitivity` (per-pair Miedema contributions and the Omega range
  under a pair-table perturbation, pinned against the near-ideal alloy
  Co20Cu20Fe5Mn35Ni20), `oxide_report` (all four families),
  `element_coverage`, and `about`. Every response carries units, the
  citation key of each parametrization, and the library version, so agent
  reasoning traces contain auditable receipts rather than bare floats.
  The tool bodies are plain functions tested in CI without the optional
  dependency (`tests/test_mcp_server.py`, 15 tests). The calculator core
  remains dependency-free.

## [1.7.0] - 2026-06-11 - landing page, named pages, redesigned docs

### Added

- **Project landing page.** `web/index.html` is now a real product page,
  and GitHub Pages serves it at the site root. It holds a hero, the three
  surfaces, what the tool computes, the reproducibility pillars, and a
  citation block. It launches the calculator and honors the calculator's
  saved theme.
- **View deep links.** `calculator.html#theory`, `#equations`, `#refs`
  (and any theory section id such as `#sec-perovskite`) open the matching
  view directly, so the landing page and external docs can link straight
  into the app.

### Changed

- **The calculator has a name.** The app moved from `web/index.html` to
  `web/calculator.html`, and the desktop app loads it directly through the
  window `url` in `tauri.conf.json`. Both pages gain proper page titles
  and a vector favicon, and the stale "saved from" artifact comment is
  gone.
- **References view redesigned.** The flat footer-styled list is now a
  grouped bibliography in the same documentation shell as the Theory
  view. Its groups are foundations of the field, descriptors and rules,
  the Miedema model, high-entropy oxides, and methods and applications.
  The view has a sticky section nav, scroll-spy, hanging-indent entries,
  and DOI links. The license,
  third-party, and privacy notices became an "About this software"
  section.
- **Equation reference grouped.** The card grid is split into alloy
  descriptors, Miedema formation enthalpies, and oxide descriptors, each
  with a numbered section header. The filter hides empty groups. The view
  header matches the docs shell.
- **Versions.** Library, browser page, desktop bundle, and CITATION.cff
  all move to 1.7.0 together. PyPI metadata updated (oxides in the
  description and keywords, status Production/Stable, homepage now the
  hosted landing page).

## [1.6.1] - 2026-06-10 - usability and onboarding pass

### Added

- **Welcome quick-start.** The calculator's empty state is now a proper
  landing view: a one-line description of the tool and one-click starts
  (load the alloy example, load the (MgCoNiCuZn)O oxide example, open the
  Theory tab), plus a shortcut hint. The Oxides mode empty state gains its
  own one-click literature example.
- **Manual theme toggle** in the title bar cycling auto → light → dark
  (persisted, with auto following the OS preference as before).
- **What's-new panel.** The version badge now opens a popover listing the
  release history.
- **Click-to-copy result cards.** Clicking any numeric descriptor, rule,
  Miedema, or oxide card copies its value, with a brief "copied" mark.
- **Plain-language tooltips** on every descriptor, rule, Miedema, and oxide
  card explaining what the quantity is and the threshold that applies.
- **Ctrl+Enter (Cmd+Enter)** calculates from anywhere in the page, in
  whichever mode is active.
- **Oxide theory, equations, and references.** The Theory tab gains four
  sections covering the oxide module (sublattice configurational entropy,
  oxidation-state assignment and Shannon radii, the Goldschmidt/Bartel
  perovskite factors, and the fluorite/pyrochlore criteria). The Equation
  reference gains the corresponding eight closed-form cards, and the
  References tab gains the nine oxide primary sources.

### Changed

- **One version number across all surfaces.** The desktop bundle
  (`tauri.conf.json`, `src-tauri/Cargo.toml`) and `CITATION.cff` now carry
  the library version instead of an independent 0.1.0. The Python
  package, the browser page, the desktop executable, and the citation
  metadata all report the same release.
- Examples refreshed: the Cantor walkthrough no longer dates itself by
  internal version numbers and now includes the electronegativity
  descriptors. A new `02_oxides_walkthrough` notebook covers the oxide
  module on its literature anchors (J14, Jiang 2018 perovskites, the
  Spiridigliozzi fluorite samples with their published SDs, the pyrochlore
  window, and oxidation-state overrides).

## [1.6.0] - 2026-06-10 - high-entropy-oxide support on every surface

### Added

- **Oxides mode in the browser/desktop calculator.** A mode switch in the
  input rail toggles between Alloys and Oxides. The Oxides mode covers the
  same four structure families as the Python module. Its inputs are a
  family selector, free-text per-site cation inputs (formula syntax, any
  amount scale), an oxygen-content field for fluorites, a high/low-spin
  toggle, and five literature example presets (Rost J14, Jiang 2018, the
  two Spiridigliozzi F-ESO samples, a rare-earth zirconate pyrochlore).
  Results show the
  solved oxidation states and Shannon radii per site, the descriptor
  cards, the formability screens with their windows, and a copy-as-JSON
  button. The JS core port (`describeRockSalt`, `describePerovskite`,
  `describeFluorite`, `describePyrochlore` + the oxidation-state solver
  and Shannon lookup) is parity-tested against the Python implementation
  on 16 curated fixtures, including exact warning-string agreement
  (`tests/test_web_oxides_parity.py`). `tests/data/_sync_js_oxide_tables.py`
  generates the 94-element oxide table into the core.
- **Enter-to-calculate** in the alloy composition table, the King
  temperature field, and all oxide inputs.
- **High-entropy-oxide descriptor module (`hea_bench.oxides`), Python surface.**
  First increment of the oxide expansion: closed-form HEO descriptors and
  empirical formability screens for four structure families via
  `describe_rock_salt`, `describe_perovskite`, `describe_fluorite`, and
  `describe_pyrochlore` (spinel deferred). The module computes:
  - per-sublattice configurational entropy (formula / per-cation /
    per-site conventions)
  - Shannon-radius size disorder per sublattice
  - Goldschmidt `t`, octahedral factor `mu` and Bartel `tau` (< 4.18 rule)
  - the Spiridigliozzi fluorite radius-dispersion criterion
    (sigma > 0.095 Å, eight-fold radii, sample SD, which reproduces the
    published SDs of the F-ESO samples exactly)
  - the Subramanian pyrochlore radius-ratio window
  - cation electronegativity statistics

  A deterministic charge-neutrality solver assigns oxidation
  states (common states first, charge-uniform sublattices preferred,
  explicit override supported). Shannon radii resolve by oxidation state,
  coordination number, and spin (high-spin default, low-spin toggle), with
  documented nearest-CN fallback warnings. The radius data is vendored
  from pymatgen's digitization of Shannon 1976 (MIT, 94 elements, provenance + SHA pinned
  in `src/hea_bench/oxides/data/README.md`). 19 new tests pin literature
  anchors (Rost J14, Jiang 2018 perovskites, Spiridigliozzi F-ESO,
  zirconate pyrochlore). The alloy surface and the browser/desktop apps are
  untouched. The JS port and calculator Oxides mode are the next increment.

## [1.5.0] - 2026-06-10 - electronegativity descriptors and full-coverage Miedema panel

### Added

- **Electronegativity descriptors on every surface.** `delta_chi` (Pauling
  electronegativity mismatch) and `mean_electronegativity` have been in the
  Python library since v1.3 but were never exported at the top level or
  ported to the calculator. They are now top-level Python exports, computed
  by the JS core (`deltaChi`, `meanElectronegativity`), shown as result
  cards, and included in the saved-results table and CSV export. The
  Equations view documents them, and the Python↔JS parity test covers them
  on all 676 fixtures. The synced
  element table now carries the Pauling values. Custom elements accept an
  optional electronegativity and degrade with a warning when it is absent.
- **Miedema formation-enthalpy panel extended 24 → 37 elements.** The
  page-side `MIEDEMA_PARAMS` and `ELEMENT_EXTENDED` tables now cover every
  element the calculator supports, adding Au, Be, Ca, Ce, Gd, In, La, Li,
  Mg, Re, Sc, Sn and Zn. The values come from the vendored matminer Miedema
  parameter table (the de Boer 1988 parametrization, BSD-3). The compound,
  solid-solution, and amorphous decompositions now compute for all 666
  binary pairs instead of skipping alloys containing the 13 missing
  elements.

### Changed

- **Per-element hybridization factors aligned with the source table.** The
  R correction in the formation-enthalpy panel previously used factor 1.0
  for every element except Al and Si. It now uses the per-element factors
  from the vendored parameter table (Cu/Ag/Au 0.3, Sc/Y/La/Ce/Gd 0.7,
  Zn 1.4, In 1.9, Sn 2.1, Be/Mg/Ca 0.4, Li 0.0). The change slightly
  shifts the panel's decomposition values for alloys pairing Cu, Ag, or Y
  with Al or Si. The parity-tested descriptors and rules are unaffected.

## [1.4.0] - 2026-06-10 - 37-element coverage on every surface

### Added

- **Calculator coverage 30 → 37 elements everywhere.**
  `tests/data/_sync_js_tables.py` now generates the JS core's element and
  pair tables from the Python library. Be, Ca, Ce, Gd, In, La and Sc join
  the browser/desktop surfaces, and the pair table grows 435 → 666 entries.
  The parity fixture regenerated to 676 cases (666 exhaustive binaries +
  10 curated multis), and the Python↔JS parity test passes.
- **Ω near-zero-enthalpy warning** in the calculator page: when
  |ΔH_mix| < 2 kJ/mol the result panel warns that Ω diverges and its
  magnitude is pair-table-sensitive. The Ω > 1.1 verdict holds across
  pair tables.

### Fixed

- **Stale 24-element page table.** `web/index.html` carried its own
  pre-v1.2 24-element copy of `ELEMENT_DATA` and passed it into the core,
  silently limiting the live calculator to 24 elements (Au, Li, Mg, Re,
  Sn, Zn never reached the UI). The page now derives its table from the
  parity-tested core export, so the dropdowns, formula parser, and
  calculations always match the core. Elements without page-side Miedema
  decomposition parameters degrade gracefully (warning + panel skip), as
  before.

## [Unreleased] - V2: descriptor-calculator repackaging

Refocused the project from a phase-prediction *benchmark* to an open,
interpretable **descriptor calculator** (the research-software direction). The
calculation core is unchanged, and the Python↔JS parity test still passes.

### Added

- **Native desktop app** (`src-tauri/`): a Tauri wrapper that bundles the
  browser calculator into a single offline executable.
- **Redesigned calculator UI** (`web/index.html`): a desktop app shell.
  A title bar holds Calculator / Theory / Equations / References tabs
  over a two-pane workspace (input rail + results) with a draggable rail
  divider and a results empty state. The Theory view is
  documentation-style with a sticky section nav, and the equation
  reference is filterable.

### Changed

- Corrected the stale "Implementation note" in the theory section that
  claimed a non-existent factor-of-4 bug in ΔH_mix. The multi-component
  sum applies the factor of 4 exactly once over equiatomic pair values.
  An accurate provenance + Ω-singularity note replaces it: Ω is
  parametrization-sensitive as ΔH_mix → 0, and sources disagree most on
  Mn.
- Package description, README, AGENTS.md, llms.txt, and CITATION refocused
  on the descriptor-calculator tool and its three surfaces.

### Removed

- **Phase-prediction benchmark subsystem moved out of the public repo**
  (recoverable, and archived for later reintegration): the `benchmark/`,
  `classifiers/`, and `evaluation/` packages, `evaluate.py`, the
  consolidated/raw datasets under `data/`, the benchmark loader/evaluation
  tests, the benchmark example notebook, and `docs/v1.1-phi-spec.md`. The
  descriptor + rule library and the parity-tested calculator are unchanged.
- Dropped the now-unused `[data]` (pandas) and `[plot]` (matplotlib)
  optional-dependency extras. The calculator core remains dependency-free.

## [1.3.0] - browser parity at 30 elements (prior benchmark line)

`v1.3-baseline` branch, stacked on `v1.2-coverage`. Targets tag `v1.3.0`.

### Added

- **Browser calculator extended to 30 elements** to match the v1.2
  Python table (`ELEMENTAL_DATA`). The JS core (`web/hea-calculator-
  core.js`) and Python source-of-truth (`hea_bench.descriptors.
  browser_compat`) now both carry Au, Li, Mg, Re, Sn, and Zn in the
  Miedema parameter set, the volume-mismatch coefficient table, and
  the vendored binary pair-enthalpy table (159 new pairs). The parity
  fixture expanded from 286 to 445 cases (every C(30, 2) binary plus
  the 10 curated multi-element compositions), and the byte-for-byte
  Python/JS parity test continues to pass at `rtol=5e-4`.
- **Pauling electronegativity** added to `ElementProperties`
  (`electronegativity` field) for all 37 covered elements, sourced from
  the WebElements consistent set (Pauling 1960, as reproduced in the CRC
  Handbook, Haynes 2016). New `hea_bench.descriptors.electronegativity`
  module exports `delta_chi` (electronegativity mismatch, the
  composition-weighted standard deviation) and `mean_electronegativity`,
  available as general HEA descriptors.

### Changed

- **Unified the calculator's `Hmix` / `Omega` on the vendored
  pair-enthalpy table.** The browser calculator and `tests/
  test_web_parity.py` previously displayed a separate live-Miedema
  estimate for `Hmix` / `Omega` while the phi-family rules used the
  vendored pair table. Both now derive from the single pair-table
  path (`hea_bench.mixing_enthalpy` / `hea_bench.omega`), so every
  descriptor on the page is internally consistent and matches the
  Python library.

### Removed

- **Legacy live-Miedema descriptor path.** Removed the
  `hea_bench.descriptors.browser_compat` module (and its
  `browser_mixing_enthalpy` / `browser_omega` exports), the
  `browser*` helpers and `BROWSER_MIEDEMA_*` tables in
  `web/hea-calculator-core.js`, and the corresponding dead code in
  `web/index.html`. The extended Miedema formation-enthalpy panel
  (compound / solid-solution / amorphous decompositions) is unchanged.

## [1.2.0] - elemental coverage 24 → 30 (complete, release on hold)

`v1.2-coverage` branch, stacked on `v1.1-phi`.

### Changed

- **Elemental coverage expanded 24 → 30 elements.** Added Mg, Zn, Sn,
  Re, Au, Li to `ELEMENTAL_DATA` with cross-verified Goldschmidt
  12-coordinate metallic radii, CRC melting points, and s+d /
  group-number valences. Scorable coverage of the consolidated
  benchmark rose from 86.7% (6,750 alloys) to 90.2% (7,021 alloys),
  and the binary scored set grew 6,651 → 6,922. The consolidated CSV is
  unchanged. Only `coverage_report.json`, `rule_baselines.json`, and
  `rule_baselines_v1.1.json` were regenerated.
- **Boron and carbon deliberately excluded.** Boron is a metalloid
  with no metallic radius. Carbon has no 1-atm melting point (it
  sublimes) and no metallic radius. Adding either would mix radius
  conventions in the δ calculation and, for carbon, require inventing
  a rule-of-mixtures melting temperature. Even adding both would only
  reach ~91.5% coverage.
- **All headline numbers re-pinned** to the 30-element table: Zhang δ
  accuracy 57.1% (Youden's J 0.094), Yang Ω 54.2% (J 0.036), Guo–Liu
  VEC 67.4% on 3,556 single-phase alloys, King Φ 48.9%, Ye φ 49.1%.
  Held-out CV and sub-benchmark numbers re-pinned to match. The
  qualitative findings are unchanged.
- **Intermetallic sub-benchmark strengthened**: Ye φ Youden's J rose
  to +0.19 (from +0.17) on the wider scorable set (5,685 scorable, up
  from 5,481).
- Package `__version__` → `1.2.0`.

### Added

- Per-element pinned-value tests for the six v1.2 additions
  (`test_table_has_30_elements`, `test_v12_additions_present_bc_absent`,
  `test_v12_added_element_values_pinned`). Test count 234 → 236, ruff
  clean.

## [1.1.0] - phi family (unreleased)

`v1.1-phi` branch, the phi-family + held-out increment that v1.2.0
builds on.

### Added

- **Phi-family descriptors**: `s_excess` (Mansoori hard-sphere excess
  entropy), `delta_g_ss` (Gibbs energy of the disordered solid
  solution at a chosen temperature), `delta_g_max` (most-negative
  Miedema pair enthalpy across binaries), `phi_king` (King 2016
  capital Φ), and `phi_ye` (Ye 2015 lowercase φ).
- **Phi-family rules**: `rules.king_phi` (Φ > 1.0 → solid_solution)
  and `rules.ye_phi` (φ > 20.0 → solid_solution). Both return native
  `solid_solution` / `intermetallic` strings. The evaluator collapses
  `intermetallic` to `multi-phase` when scoring against the main
  benchmark's coarse four-class taxonomy.
- **Held-out cross-validation protocol** in `hea_bench.evaluation`:
  stratified 5-fold CV by phase × source, with per-fold thresholds
  tuned by argmax Youden's J on the training portion of each fold and
  scored on the held-out portion. Includes a documented 70/30 single-
  split mode for quick reproduction.
- **Conflict-row double scoring** (`any-match` and `all-match`) on the
  ~100 cross-source disagreement rows, so the gap between the most-
  optimistic and most-pessimistic conflict-handling interpretations
  is reportable.
- **Intermetallic-aware sub-benchmark** that projects Peivaste's
  12-class side-channel label to `solid_solution` /
  `intermetallic`, excluding amorphous-containing labels. 5,930
  compositions with usable ground truth, 5,481 scorable.
- **JS calculator parity** infrastructure: `web/hea-calculator-core.js`
  extracted as a UMD module, regression-checked against Python by
  `tests/test_web_parity.py` over 286 fixture compositions covering
  every binary pair in the 24-element table.
- **AI-agent jumpstart** in `AGENTS.md` and a top-level `llms.txt`
  for AI discoverability.
- New tests: 234 total (up from 157 at v0.1.0), ruff clean.

### Changed

- `delta_g_max` now uses the raw most-negative Miedema pair enthalpy,
  documented as an approximation of King 2016's per-binary
  intermetallic Gibbs energy. The earlier draft used a composition-
  weighted contribution and produced Φ values an order of magnitude
  too large.
- King Φ default temperature is the rule-of-mixtures melting
  temperature, matching King 2016 page 174. A `temperature_policy=`
  keyword exposes the override.
- King and Ye rule comparators are strict `>` to match the published
  inequalities and the existing `yang_omega.predict` style.
- The Cantor sanity values that ship with the regression suite were
  updated to reflect the corrections above. The 4-decimal canonical
  values are now `delta_g_max = -8.000`, `phi_king = 3.533`,
  `phi_ye = 34.822`.

### Fixed

- The supplementary information no longer frames King Φ as a future
  descriptor. Section S10 (King Φ) is now a shipped-descriptor
  specification rather than a planned-feature placeholder.

## [0.1.0] - 2026-05-22

Initial release.
[Zenodo](https://doi.org/10.5281/zenodo.20346288).

### Added

- **Six descriptors** for the four textbook screening rules:
  `smix`, `delta`, `vec`, `melting_temperature`, `mixing_enthalpy`,
  `omega`. All composition-only, dependency-free.
- **Four textbook rules** wrapped as binary or multiclass classifiers:
  Yeh ΔS_mix (HEA / MEA / dilute), Zhang δ < 6.5%, Guo–Liu VEC, and
  Yang–Zhang Ω > 1.1.
- **Consolidated benchmark** v0.1.0 with 7,784 unique compositions,
  merged from Borg 2020, Pei 2020, and Peivaste, with per-row source
  provenance and an explicit cross-source-conflict flag for 100
  disagreement rows.
- **Diagnostic-statistics framework** (accuracy, sensitivity,
  specificity, Wilson 95% CI, Youden's J, confusion matrix) and a
  threshold-sweep ROC routine.
- **Self-contained HTML calculator** at
  <https://dfieser.github.io/hea-bench/> implementing the same
  descriptors and rules in client-side JavaScript.
- **CLI** (`python -m hea_bench.evaluate`, `python -m
  hea_bench.benchmark.coverage`) and PyPI distribution.
- 157 tests, all passing on Python 3.10–3.12.
