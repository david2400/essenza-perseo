import assert from "node:assert/strict";
import { test } from "node:test";
import { cop, fecha, hoyColombia, iniciales, normalizar, num, pct } from "@/components/perseo/formato";
import { sumarDias } from "@/modules/nomina/shared/utils/fechas";

test("una fecha se muestra sin correrse de día", () => {
  assert.equal(fecha("2026-01-01"), "01/01/2026");
  assert.equal(fecha("2026-12-31T23:59:59Z"), "31/12/2026");
  assert.equal(fecha(null), "—");
});

test("sumar días cruza meses, años y febrero bisiesto", () => {
  assert.equal(sumarDias("2026-12-31", 1), "2027-01-01");
  assert.equal(sumarDias("2028-02-28", 1), "2028-02-29");
  assert.equal(sumarDias("2026-03-01", -1), "2026-02-28");
});

test("hoy es la fecha de Colombia aunque en UTC ya sea el día siguiente", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2027-01-01T02:00:00Z") });
  assert.equal(hoyColombia(), "2026-12-31");
});

test("cero es un valor y un dato ausente se muestra con raya", () => {
  assert.match(cop(0), /0/);
  assert.match(cop(2687095), /2\.687\.095/);
  assert.equal(num(1234.5), "1.234,5");
  assert.equal(pct(0.522, 3), "0,522%");
  for (const f of [cop, num, pct]) assert.equal(f(null), "—");
});

test("la búsqueda ignora tildes y mayúsculas", () => {
  assert.equal(normalizar("Muñoz GÓMEZ"), "munoz gomez");
  assert.equal(iniciales("  ana maría pérez "), "AM");
});
