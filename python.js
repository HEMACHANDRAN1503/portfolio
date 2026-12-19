const base = new URL("./py/", self.location.href).href;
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
      await runtime.loadPackage([
        "ssl",
        "typing-extensions",
        "idna",
        "sniffio",
        base + "anyio-3.7.1-py3-none-any.whl",
        base + "starlette-0.27.0-py3-none-any.whl",
        base + "pydantic-1.10.21-py3-none-any.whl",
        base + "fastapi-0.103.2-py3-none-any.whl",
      ]);
      ready = true;
      output = "";
    }
    await runtime.runPythonAsync(data);
    postMessage(output || "Finished without output.");
  } catch (e) {
    postMessage(output + e.message);
  }
};
