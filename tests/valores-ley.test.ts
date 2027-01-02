import assert from "node:assert/strict";
import { test } from "node:test";
import { aFraccion, aPorcentaje } from "../server/domains/configuracion/valores-ley/unidades";

test("los porcentajes guardados como fracción van y vuelven sin perder decimales", () => {
  assert.equal(aPorcentaje("0.12"), "12");
  assert.equal(aPorcentaje("0.07"), "7");
  assert.equal(aPorcentaje("0.005"), "0.5");
  for (const p of ["12", "7", "0.5", "33.33", "0", "100"]) assert.equal(aPorcentaje(aFraccion(p)), p);
  assert.equal(aFraccion(""), "");
});
