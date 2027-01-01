import assert from "node:assert/strict";
import { test } from "node:test";
import { mensajeDeCampo } from "@/server/lib/campos-perseo";
import { rutaRetornoSegura } from "@/server/lib/ruta-retorno";

test("después de iniciar sesión solo se vuelve a páginas del sistema", () => {
  assert.equal(rutaRetornoSegura("/nomina/periodos?anio=2026"), "/nomina/periodos?anio=2026");
  for (const mala of ["//otro.com", "/\\otro.com", "https://otro.com", "/x?u=https://otro.com", "/es/auth/login", "", null]) assert.equal(rutaRetornoSegura(mala), "/", String(mala));
});

test("un error estándar de perseo dice de qué campo habla", () => {
  assert.equal(mensajeDeCampo("month", "debe tener un valor valido"), "Mes: debe tener un valor valido");
  assert.equal(mensajeDeCampo("items[1].amount", "no debe ser nulo"), "Valor (fila 2): no debe ser nulo");
  assert.equal(mensajeDeCampo("name", "El nombre es obligatorio"), "El nombre es obligatorio");
});
