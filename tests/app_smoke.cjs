// Uses the built app the way a person does, in a headless Chromium driven
// over the DevTools protocol, and prints a JSON report. Run by
// tests/test_app_smoke.py, which starts the browser and a static server,
// and by tests/test_desktop_smoke.py, which starts the desktop exe with
// WebView2's DevTools port open and passes "attach" as the app URL: the
// steps then drive the page the exe already shows.
//
// Usage: node app_smoke.cjs <devtools-port> <app-url | attach> <version>
//
// Uncaught errors, console errors and failed loads anywhere in the page or
// its worker are reported as problems.

"use strict";

const [port, appUrl, version] = process.argv.slice(2);

function report(value) {
  console.log(JSON.stringify(value));
  process.exit(0);
}

if (typeof WebSocket !== "function") report({ skip: "Node 22 or newer is needed (global WebSocket)" });

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const pending = new Map();
    const listeners = [];
    let next = 0;
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id !== undefined && pending.has(msg.id)) {
        const call = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) call.reject(new Error(msg.error.message));
        else call.resolve(msg.result);
      } else {
        listeners.forEach((listener) => listener(msg));
      }
    };
    ws.onerror = () => reject(new Error("could not connect to " + url));
    ws.onopen = () =>
      resolve({
        send(method, params, sessionId) {
          const id = ++next;
          ws.send(JSON.stringify({ id, method, params: params || {}, sessionId }));
          return new Promise((res, rej) => pending.set(id, { resolve: res, reject: rej }));
        },
        on(listener) {
          listeners.push(listener);
        },
        close() {
          ws.close();
        },
      });
  });
}

// Installed once in the page. Downloads are captured instead of saved.
function HELPERS() {
  if (window.__smoke) return true;
  const blobs = [];
  const createObjectURL = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return createObjectURL(blob);
  };
  const anchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!this.hasAttribute("download")) anchorClick.call(this);
  };
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const $ = (id) => document.getElementById(id);
  const errorsIn = (el) =>
    Array.from(el.querySelectorAll(".feature-error, .engine-gate.is-error"))
      .map((e) => e.textContent.trim())
      .filter(Boolean);
  async function waitFor(label, check, ms, scope) {
    const until = Date.now() + ms;
    for (;;) {
      if (scope && errorsIn(scope).length) throw new Error("while waiting for " + label + ": " + errorsIn(scope)[0]);
      let value = null;
      try {
        value = check();
      } catch (e) {
        value = null;
      }
      if (value) return value;
      if (Date.now() > until) throw new Error("timed out waiting for " + label);
      await sleep(100);
    }
  }
  function clean(el, label) {
    const errors = errorsIn(el);
    if (errors.length) throw new Error(label + " shows an error: " + errors[0]);
  }
  function view(name) {
    location.hash = name;
    return waitFor("the " + name + " view", () => document.querySelector('.view[data-view-panel="' + name + '"].view--active'), 10000);
  }
  async function download(trigger, label) {
    const before = blobs.length;
    trigger();
    await waitFor(label + " download", () => blobs.length > before, 300000);
    return blobs[blobs.length - 1].text();
  }
  function rows(tbodyId) {
    return $(tbodyId).querySelectorAll("tr").length;
  }
  window.__smoke = { $, waitFor, clean, view, download, rows };
  return true;
}

// Each step runs in the page and returns a short description of what it saw.
const STEPS = [
  [
    "landing page",
    async (version) => {
      const S = window.__smoke;
      await S.waitFor("the landing page and version badge", () => !document.body.classList.contains("show-app") && S.$("version-badge").textContent.includes(version), 10000);
      if (!Array.from(document.querySelectorAll("h2")).some((h) => /What you can do here/.test(h.textContent))) throw new Error("no 'What you can do here' section");
      return S.$("version-badge").textContent.trim();
    },
  ],
  [
    "calculator (alloys)",
    async () => {
      const S = window.__smoke;
      const view = await S.view("calc");
      document.querySelector('.mode-btn[data-mode="alloy"]').click();
      S.$("formula-input").value = "CoCrFeMnNi";
      S.$("parse-formula").click();
      S.$("calculate").click();
      await S.waitFor("the Cantor descriptors", () => /Mixing entropy/.test(S.$("results").textContent) && /13\.38/.test(S.$("results").textContent), 30000, view);
      await S.waitFor("the phase-rule verdicts", () => S.$("rule-predictions").textContent.trim().length > 20, 30000, view);
      await S.waitFor("the Omega pair-table check", () => /Ω/.test(S.$("omega-sensitivity").textContent), 30000, view);
      await S.waitFor("density and cost", () => /Density/.test(S.$("predict-tier-a").textContent) && /USD\/kg/.test(S.$("predict-tier-a").textContent), 30000, view);
      const cards = S.$("results").querySelectorAll(".result-card").length;
      const meltingCards = Array.from(S.$("results").querySelectorAll("h3")).filter((h) => /Mean melting temperature/.test(h.textContent)).length;
      if (meltingCards !== 1) throw new Error(meltingCards + " mean-melting-temperature cards, expected one");
      if (!/not applicable/.test(S.$("rule-predictions").textContent)) throw new Error("the Sheikh screen gave a verdict for a non-refractory alloy");
      if (!/within 0\.2 of Guo/.test(S.$("rule-predictions").textContent)) throw new Error("no near-cutoff note on the Guo card at VEC 8.0");
      if (!/Lattice weights rule[\s\S]*?S = 1\.046/.test(S.$("rule-predictions").textContent)) throw new Error("no lattice weights card with S = 1.046 for CoCrFeMnNi");
      // A parse error clears the old results instead of leaving them up.
      S.$("formula-input").value = "CoCrFeMnNi?";
      S.$("parse-formula").click();
      if (S.$("error").classList.contains("hidden")) throw new Error("no error shown for a bad formula");
      if (S.$("rule-predictions").textContent.trim()) throw new Error("old results stayed up after a parse error");
      // Group notation and repeated elements parse as in the library, and
      // typed amounts reach the result and the permalink unrounded.
      S.$("formula-input").value = "(CoCrFeNi)95Al5";
      S.$("parse-formula").click();
      S.$("calculate").click();
      await S.waitFor("the (CoCrFeNi)95Al5 permalink", () => /comp=(%28|\()CoCrFeNi(%29|\))95Al5/.test(S.$("cite-permalink").textContent), 30000, view);
      S.$("formula-input").value = "Al0.3CoCrFeNi";
      S.$("parse-formula").click();
      S.$("calculate").click();
      await S.waitFor(
        "the dilute-pair note and the exact permalink",
        () => /strongest pair, Al-Ni/.test(S.$("rule-predictions").textContent) && /comp=Al0\.3CoCrFeNi/.test(S.$("cite-permalink").textContent),
        30000,
        view
      );
      S.$("formula-input").value = "CoCrFeNiNi";
      S.$("parse-formula").click();
      if (S.$("ratio-table").querySelectorAll("select[data-element-index]").length !== 4) throw new Error("CoCrFeNiNi did not merge to four elements");
      S.$("formula-input").value = "CoCrFeMnNi";
      S.$("parse-formula").click();
      S.$("calculate").click();
      await S.waitFor("the Cantor descriptors again", () => /13\.38/.test(S.$("results").textContent), 30000, view);
      S.clean(view, "the calculator");
      return cards + " descriptor cards for CoCrFeMnNi; group notation, repeats, exact permalinks and rule notes checked";
    },
  ],
  [
    "calculator (oxides)",
    async () => {
      const S = window.__smoke;
      await S.view("calc");
      document.querySelector('.mode-btn[data-mode="oxide"]').click();
      const example = S.$("oxide-example");
      example.value = Array.from(example.options).find((o) => o.value).value;
      example.dispatchEvent(new Event("change", { bubbles: true }));
      S.$("oxide-calculate").click();
      await S.waitFor("the oxide descriptors", () => S.$("oxide-results").textContent.trim().length > 40, 30000, S.$("oxide-panel"));
      S.clean(S.$("oxide-panel"), "the oxide calculator");
      return "example " + S.$("oxide-a-site").value + " " + S.$("oxide-b-site").value;
    },
  ],
  [
    "calculator (ceramics)",
    async () => {
      const S = window.__smoke;
      await S.view("calc");
      document.querySelector('.mode-btn[data-mode="ceramic"]').click();
      const example = S.$("ceramic-example");
      example.value = Array.from(example.options).find((o) => o.value).value;
      example.dispatchEvent(new Event("change", { bubbles: true }));
      S.$("ceramic-calculate").click();
      await S.waitFor("the ceramic descriptors", () => S.$("ceramic-results").textContent.trim().length > 40, 30000, S.$("ceramic-panel"));
      S.clean(S.$("ceramic-panel"), "the ceramic calculator");
      document.querySelector('.mode-btn[data-mode="alloy"]').click();
      return "example " + S.$("ceramic-metals").value;
    },
  ],
  [
    "permalink (?comp= link opens with every alloy panel filled in)",
    async () => {
      const S = window.__smoke;
      // A ?comp= link calculates while the page loads, before the later
      // scripts listen. Every panel that listens must still get the result.
      const frame = document.createElement("iframe");
      frame.style.cssText = "position:fixed;left:-20000px;top:0;width:1280px;height:900px";
      const loaded = new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
      frame.src = new URL("?comp=CoCrFeMnNi#calculator", location.href).href;
      document.body.appendChild(frame);
      try {
        await Promise.race([loaded, new Promise((resolve, reject) => setTimeout(() => reject(new Error("the permalink page never loaded")), 30000))]);
        const d = frame.contentDocument;
        const $ = (id) => d.getElementById(id);
        await S.waitFor("the permalink descriptors", () => /13\.38/.test($("results").textContent), 30000);
        const shown = (id) => !$(id).classList.contains("hidden");
        await S.waitFor("the permalink panels", () => ["predict-panel", "omega-panel", "maps-panel", "cite-panel"].every(shown), 10000).catch(() => {
          throw new Error("hidden after a permalink: " + ["predict-panel", "omega-panel", "maps-panel", "cite-panel"].filter((id) => !shown(id)).join(", "));
        });
        if (!/Density/.test($("predict-tier-a").textContent)) throw new Error("no density card after a permalink");
        if (!/Ω/.test($("omega-sensitivity").textContent)) throw new Error("no Omega pair-table check after a permalink");
        return "CoCrFeMnNi permalink shows predictions, the Omega check, maps and the citation";
      } finally {
        frame.remove();
      }
    },
  ],
  [
    "predictions panel (engine start, dataset build, hardness, phase sets, domain)",
    async (version) => {
      const S = window.__smoke;
      await S.view("calc");
      // The website asks once; the desktop app starts the engine by itself.
      const start = await S.waitFor(
        "the engine to start or offer Start",
        () => S.$("predict-gate").querySelector('[data-gate="start"]') || (window.HEAEngine.status().state !== "idle" && "auto"),
        10000
      );
      if (start !== "auto") {
        // First as if offline before the dataset was ever built, like a
        // desktop that has never been online: hardness needs only data
        // inside the app, so it still comes, and the dataset cards say why
        // they are empty. Then the real build.
        const ensureCorpus = window.HEAEngine.ensureCorpus;
        window.HEAEngine.ensureCorpus = () => Promise.reject(new Error("simulated offline"));
        try {
          start.click();
          await S.waitFor(
            "hardness without the dataset",
            () => /\d\s*HV/.test(S.$("predict-cards").textContent) && /simulated offline/.test(S.$("predict-cards").textContent),
            300000
          );
        } finally {
          window.HEAEngine.ensureCorpus = ensureCorpus;
        }
        S.$("predict-cards").innerHTML = "";
        S.$("calculate").click();
        await S.waitFor("the dataset build to start", () => !S.$("predict-gate").classList.contains("is-error"), 30000);
      }
      const panel = S.$("predict-panel");
      await S.waitFor(
        "hardness, the phase prediction set and the domain check",
        () =>
          S.$("predict-gate").classList.contains("is-ready") &&
          /HV/.test(S.$("predict-engine").textContent) &&
          /single-phase|multi-phase/.test(S.$("predict-engine").textContent) &&
          /Inside the dataset's range\?\s*(yes|no)/.test(S.$("predict-engine").textContent),
        600000,
        panel
      );
      S.clean(panel, "the predictions panel");
      if (!S.$("predict-gate").textContent.includes("hea-bench " + version)) throw new Error("engine reports: " + S.$("predict-gate").textContent.trim());
      return (start === "auto" ? "" : "hardness checked without the dataset; ") + S.$("predict-gate").textContent.trim();
    },
  ],
  [
    "dataset tab (table, CSV, measured records)",
    async () => {
      const S = window.__smoke;
      const view = await S.view("dataset");
      await S.waitFor("dataset rows", () => S.rows("dataset-tbody") > 5, 300000, view);
      await S.waitFor("measured records", () => S.rows("measured-tbody") > 5, 120000, view);
      const csv = await S.download(() => S.$("dataset-download").click(), "the dataset CSV");
      if (!/composition/.test(csv.split("\n")[0])) throw new Error("unexpected dataset CSV header: " + csv.split("\n")[0]);
      S.clean(view, "the dataset tab");
      return S.rows("dataset-tbody") + " rows shown, " + S.rows("measured-tbody") + " measured records, CSV " + csv.length + " bytes";
    },
  ],
  [
    "benchmark tab (frozen digests, baseline rerun, example upload with the gap, coverage)",
    async () => {
      const S = window.__smoke;
      const view = await S.view("benchmark");
      await S.waitFor("the frozen split digests", () => (view.textContent.match(/matches the frozen split/g) || []).length >= 2, 300000, view);
      if (/differs from the frozen split/.test(view.textContent)) throw new Error("a split differs from its frozen digest");
      const run = await S.waitFor("a rule baseline", () => S.$("benchmark-baselines-body").querySelector('[data-run^="rule:"]'), 60000, view);
      if (!/random split: interpolation/.test(S.$("benchmark-baselines-body").textContent)) throw new Error("the baselines do not lead with both scores");
      const model = run.getAttribute("data-run");
      run.click();
      await S.waitFor(model + " rerun", () => /reproduced here/.test(S.$("benchmark-baselines-body").querySelector('[data-run="' + model + '"]').closest("tr").textContent), 300000, view);
      const example = await S.download(() => S.$("benchmark-example").click(), "the example predictions file");
      const input = S.$("benchmark-upload-file");
      const files = new DataTransfer();
      files.items.add(new File([example], "example-predictions.csv", { type: "text/csv" }));
      input.files = files.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
      await S.waitFor("the score with its gap", () => /Gap/.test(S.$("benchmark-score-body").textContent) && S.$("benchmark-score-body").querySelectorAll("tbody tr").length === 4, 300000, view);
      S.$("benchmark-coverage-run").click();
      await S.waitFor("the coverage study", () => S.$("benchmark-coverage-body").querySelectorAll("tbody tr").length > 0, 900000, view);
      S.clean(view, "the benchmark tab");
      return model + " reproduced, example file scored, " + S.$("benchmark-coverage-body").querySelectorAll("tbody tr").length + " coverage rows";
    },
  ],
  [
    "design tab (search, experiment planning, campaign file)",
    async () => {
      const S = window.__smoke;
      const view = await S.view("design");
      if (S.$("search-element-limits").querySelector('[data-k="element"]').value !== "Al") throw new Error("the example search lost its Al cap");
      S.$("search-form").requestSubmit();
      await S.waitFor("search results", () => S.$("search-results").querySelectorAll("tbody tr").length > 0, 300000, view);
      if (!/Predicted phase/.test(S.$("search-results").textContent) || !/BCC|FCC|HCP|multi-phase/.test(S.$("search-results").querySelector("tbody").textContent)) {
        throw new Error("the search results do not show each candidate's predicted phase");
      }
      const row = S.$("campaign-obs-tbody").querySelector("tr");
      row.querySelector('[data-k="composition"]').value = "AlCoCrFe";
      row.querySelector('[data-k="value"]').value = "480";
      S.$("campaign-suggest").click();
      await S.waitFor("the campaign suggestions", () => S.$("campaign-results").querySelectorAll("tbody tr").length > 0, 300000, view);
      const saved = JSON.parse(await S.download(() => S.$("campaign-save").click(), "the campaign file"));
      if (!saved.observations || saved.observations.length !== 1) throw new Error("the saved campaign lost its observation");
      S.clean(view, "the design tab");
      return S.$("search-results").querySelectorAll("tbody tr").length + " search results, " + S.$("campaign-results").querySelectorAll("tbody tr").length + " suggestions";
    },
  ],
  [
    "equations (MathJax)",
    async () => {
      const S = window.__smoke;
      await S.view("theory");
      await S.waitFor("typeset equations", () => document.querySelector('.view[data-view-panel="theory"] mjx-container'), 60000);
      // What the MathJax menu loads on demand: the other renderer and the
      // accessibility tools. A pruned web/mathjax/ must keep all of them.
      const parts = ["output/svg", "a11y/assistive-mml", "a11y/explorer", "a11y/complexity", "a11y/semantic-enrich", "ui/safe"];
      for (const part of parts) await MathJax.loader.load(part);
      return document.querySelectorAll("mjx-container").length + " equations typeset, menu components load";
    },
  ],
];

(async () => {
  const meta = await (await fetch("http://127.0.0.1:" + port + "/json/version")).json();
  const cdp = await connect(meta.webSocketDebuggerUrl);
  const problems = [];

  // Every page and worker session: report errors, and attach to the
  // workers it starts.
  function instrument(sessionId) {
    return Promise.all([
      cdp.send("Runtime.enable", {}, sessionId),
      cdp.send("Log.enable", {}, sessionId).catch(() => {}),
      cdp.send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, sessionId).catch(() => {}),
    ]);
  }

  cdp.on((msg) => {
    const p = msg.params || {};
    if (msg.method === "Target.attachedToTarget") {
      // A target can close before it is instrumented, such as the engine
      // worker of the permalink step's iframe. Only that case is ignored.
      instrument(p.sessionId)
        .catch((e) => {
          if (!/Session with given id not found/.test(e.message)) problems.push("could not instrument a new target: " + e.message);
        })
        .finally(() => cdp.send("Runtime.runIfWaitingForDebugger", {}, p.sessionId).catch(() => {}));
    } else if (msg.method === "Runtime.exceptionThrown") {
      const d = p.exceptionDetails || {};
      problems.push("uncaught: " + ((d.exception && d.exception.description) || d.text));
    } else if (msg.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) {
      problems.push("console error: " + p.args.map((a) => (a.value !== undefined ? a.value : a.description)).join(" "));
    } else if (msg.method === "Log.entryAdded" && p.entry.level === "error") {
      problems.push("log error: " + p.entry.text + (p.entry.url ? " (" + p.entry.url + ")" : ""));
    }
  });

  let targetId;
  if (appUrl === "attach") {
    // The desktop exe opens one window; Tauri serves web/ from
    // http://tauri.localhost/ inside it. Wait until it shows the app.
    const until = Date.now() + 60000;
    while (!targetId) {
      const { targetInfos } = await cdp.send("Target.getTargets");
      const page = targetInfos.find((info) => info.type === "page" && /^https?:\/\/tauri\.localhost\//.test(info.url));
      if (page) targetId = page.targetId;
      else if (Date.now() > until) report({ fatal: "the desktop app never showed its page at http://tauri.localhost/: " + JSON.stringify(targetInfos) });
      else await new Promise((resolve) => setTimeout(resolve, 250));
    }
  } else {
    ({ targetId } = await cdp.send("Target.createTarget", { url: "about:blank" }));
  }
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  await instrument(sessionId);
  await cdp.send("Page.enable", {}, sessionId);
  const loaded = new Promise((resolve) => cdp.on((msg) => msg.sessionId === sessionId && msg.method === "Page.loadEventFired" && resolve()));
  // A reload in attach mode, so the error listeners are in place before
  // the page's first script runs.
  if (appUrl === "attach") await cdp.send("Page.reload", { ignoreCache: true }, sessionId);
  else await cdp.send("Page.navigate", { url: appUrl }, sessionId);
  await loaded;

  async function evaluate(source) {
    const r = await cdp.send("Runtime.evaluate", { expression: source, awaitPromise: true, returnByValue: true }, sessionId);
    if (r.exceptionDetails) {
      const d = r.exceptionDetails;
      throw new Error(((d.exception && d.exception.description) || d.text).split("\n")[0]);
    }
    return r.result.value;
  }

  await evaluate("(" + HELPERS.toString() + ")()");
  const steps = [];
  for (const [name, step] of STEPS) {
    const started = Date.now();
    let ok = true;
    let detail;
    try {
      detail = await evaluate("(" + step.toString() + ")(" + JSON.stringify(version) + ")");
    } catch (e) {
      ok = false;
      detail = e.message;
    }
    steps.push({ name, ok, detail, seconds: Math.round((Date.now() - started) / 100) / 10 });
  }
  cdp.close();
  report({ steps, problems });
})().catch((e) => report({ fatal: String((e && e.stack) || e) }));
