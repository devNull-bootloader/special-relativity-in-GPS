async function init() {
  try {
    const base = "https://cdn." + "jsdelivr.net/pyodide/v314.0.8/full/";
    const { loadPyodide } = await import(base + "pyodide.mjs");
    const pyodide = await loadPyodide({ indexURL: base });
    await pyodide.loadPackage(["numpy"]);

    const csv = await (await fetch("data/gnss_orbital_parameters.csv")).text();
    pyodide.FS.mkdir("/data");
    pyodide.FS.writeFile("/data/gnss_orbital_parameters.csv", csv);

    for (const name of ["bounded_utilities", "error_model", "error_table"]) {
      const response = await fetch(`py/${name}.py`);
      if (!response.ok) throw new Error(`Failed to fetch py/${name}.py`);
      pyodide.FS.writeFile(`/home/pyodide/${name}.py`, await response.text());
    }
    pyodide.runPython("import sys; sys.path.append('/home/pyodide')");

    const mod = pyodide.pyimport("error_table");
    const data = mod.make_table();
    mod.destroy();
    postMessage({ type: "table", data });
  } catch (e) {
    postMessage({ type: "error", message: String(e) });
  }
}

init();
