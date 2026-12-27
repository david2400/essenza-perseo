import { nextJsConfig } from "@repo/eslint-config/next-js";

/**
 * Reglas compartidas del monorepo (next/core-web-vitals, next/typescript y react-hooks).
 * Antes este archivo estaba comentado y ESLint corría sin reglas (ESLintEmptyConfigWarning).
 * @type {import("eslint").Linter.Config[]}
 */
export default nextJsConfig;
