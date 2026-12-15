// command -> { file: module in py/, fn: function to call, kind: "png" | "text" | "json" }
const MODULES = {
  altitude: { file: "altitude_curve", fn: "make_plot", kind: "png" },
  comparison: { file: "gnss_comparison", fn: "make_plot", kind: "png" },
  timeseries: { file: "bounded_effects_timeseries", fn: "make_plot", kind: "png" },
  derivation: { file: "gps_derivation_printout", fn: "make_text", kind: "text" },
  position: { file: "position_error", fn: "make_data", kind: "json" },
  multi: { file: "multi_orbit_time_dilation", fn: "make_data", kind: "json"},
  bounded: { file: "bounded_effects_animation", fn: "make_data", kind: "json"}
};
const FILES = ["bounded_utilities", ...Object.values(MODULES).map((m) => m.file)];

let pyodide;

async function init() {
  try {
    const base = "https://cdn." + "jsdelivr.net/pyodide/v314.0.8/full/";
    const { loadPyodide } = await import(base + "pyodide.mjs");
    pyodide = await loadPyodide({ indexURL: base });
    await pyodide.loadPackage(["numpy", "matplotlib"]);

    for (const name of FILES) {
      const response = await fetch(`py/${name}.py`);
      if (!response.ok) throw new Error(`Failed to fetch py/${name}.py`);
      const text = await response.text();
      pyodide.FS.writeFile(`/home/pyodide/${name}.py`, text);
    }

    pyodide.runPython("import sys; sys.path.append('/home/pyodide')");
    postMessage({ type: "ready" });
  } catch (e) {
    postMessage({ type: "error", message: String(e) });
  }
}

const ready = init();

self.onmessage = async (ev) => {
  await ready;
  const { cmd, csv } = ev.data;
  const job = MODULES[cmd];

  if (!job) {
    postMessage({ type: "error", message: `Unbekannter Befehl: ${cmd}` });
    return;
  }

  try {
    const mod = pyodide.pyimport(job.file);
    const result = mod[job.fn](csv);

    if (job.kind === "png") {
      const png = result.toJs();
      result.destroy();
      postMessage({ type: "plot", cmd, png });
    } else if (job.kind === "json") {
      postMessage({ type: "json", cmd, data: result });
    } else {
      postMessage({ type: "text", cmd, text: result });
    }
    mod.destroy();
  } catch (e) {
    postMessage({ type: "error", message: String(e) });
  }
};
