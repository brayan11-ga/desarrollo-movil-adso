const { readFileSync } = require("node:fs");
const path = require("node:path");
const { compileFunction } = require("node:vm");
const ts = require("typescript");

module.exports = function loadModule(relativePath, mocks = {}) {
  const filename = path.join(__dirname, "..", relativePath);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
  });
  const localModule = { exports: {} };
  compileFunction(compiled.outputText, ["require", "module", "exports"], { filename })(
    (name) => Object.hasOwn(mocks, name) ? mocks[name] : require(name),
    localModule,
    localModule.exports,
  );
  return localModule.exports;
};
