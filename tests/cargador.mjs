import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const RAIZ = new URL("../", import.meta.url);

export async function resolve(especificador, contexto, siguiente) {
  if (especificador === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
  const base = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ) : /^\.\.?\//.test(especificador) ? new URL(especificador, contexto.parentURL) : null;
  if (base) {
    for (const sufijo of ["", ".ts", ".tsx", "/index.ts"]) {
      if (/\.tsx?$/.test(base.href + sufijo) && existsSync(fileURLToPath(base.href + sufijo))) return { url: base.href + sufijo, shortCircuit: true };
    }
  }
  return siguiente(especificador, contexto);
}

export async function load(url, contexto, siguiente) {
  if (!/\.tsx?$/.test(url)) return siguiente(url, contexto);
  const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
    fileName: fileURLToPath(url),
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, inlineSourceMap: true },
  });
  return { format: "module", source: outputText, shortCircuit: true };
}
