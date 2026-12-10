const fs = require("fs");
const path = require("path");

const repoRoot = path.resolve(__dirname, "..");
const corePath = path.join(repoRoot, "web", "hea-calculator-core.js");
const casesPath = path.join(__dirname, "data", "web_parity_cases.json");
const formulasPath = path.join(__dirname, "data", "formula_parity_cases.json");
const calculatorCore = require(corePath);
const parityCases = JSON.parse(fs.readFileSync(casesPath, "utf8"));
const formulaCases = JSON.parse(fs.readFileSync(formulasPath, "utf8"));

const snapshot = {};

for (const parityCase of parityCases) {
  const sharedOptions = {};
  if (parityCase.king_temperature !== undefined) {
    sharedOptions.kingTemperature = Number(parityCase.king_temperature);
  }
  const coreResult = calculatorCore.calculateDescriptors(parityCase.composition, sharedOptions);
  const descriptors = { ...coreResult.descriptors };
  const warnings = [...new Set(coreResult.warnings || [])];
  snapshot[parityCase.name] = {
    descriptors,
    rules: calculatorCore.rulePredictionsFromDescriptors(descriptors, {
      kingThreshold: calculatorCore.KING_PHI_THRESHOLD,
      yeThreshold: calculatorCore.YE_PHI_THRESHOLD,
    }),
    warnings,
  };
}

// Formula text -> [[symbol, fraction], ...] in parse order, or null when
// the parser refuses it.
const formulas = {};
for (const text of formulaCases.parses.concat(formulaCases.rejects)) {
  try {
    formulas[text] = Object.entries(calculatorCore.parseFormula(text));
  } catch (error) {
    formulas[text] = null;
  }
}

process.stdout.write(
  JSON.stringify({ cases: snapshot, formulas, latticeWeights: calculatorCore.LATTICE_WEIGHTS }, (key, value) => {
    if (typeof value === "number" && !Number.isFinite(value)) {
      return value > 0 ? "__Infinity__" : "__-Infinity__";
    }
    return value;
  })
);
