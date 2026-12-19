const base = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
let runtime,
  ready = false;
onmessage = async ({ data }) => {
  let output = "";
  try {
    if (!runtime) {
      importScripts(base + "pyodide.js");
      runtime = await loadPyodide({ indexURL: base });
    }
    runtime.setStdout({
      batched: (s) => {
        if (output.length < 30000) output += s + "\n";
      },
    });
    if (!ready && data.includes("fastapi")) {
      await runtime.loadPackage(["micropip", "ssl"]);
      await runtime.runPythonAsync(`import micropip
await micropip.install(["typing_extensions","anyio==3.7.1","starlette==0.27.0"])
await micropip.install(["pydantic==1.10.21","fastapi==0.103.2"], deps=False)
`);
      ready = true;
      output = "";
    }
    await runtime.runPythonAsync(data);
    postMessage(output || "Finished without output.");
  } catch (e) {
    postMessage(output + e.message);
  }
};
