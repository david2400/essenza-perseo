import assert from "node:assert/strict";
import { test } from "node:test";
import { aNovedad, aPrestamo, esPrestamo, numeroCuotas } from "@/server/domains/nomina/prestamos/reglas";

type Novedad = Parameters<typeof aPrestamo>[0];
const novedad = { id: 1, clase: "DDN", valor: 100, porcentaje: 0, cuota: 30, cuotas: 4, saldo: 40, estado: "Activa" } as Novedad;

test("solo son préstamos los descuentos con total y número de cuotas", () => {
  assert.equal(esPrestamo(novedad), true);
  for (const otra of [{ clase: "EMB" }, { porcentaje: 5, valor: 0 }, { cuotas: -999 }, { cuotas: null }, { estado: "Anulada" }]) assert.equal(esPrestamo({ ...novedad, ...otra } as Novedad), false, JSON.stringify(otra));
});

test("un préstamo terminado con saldo no aparece como saldado", () => {
  assert.equal(aPrestamo(novedad).estado, "Activo");
  assert.equal(aPrestamo({ ...novedad, estado: "Terminada" }).estado, "Terminado");
  assert.equal(aPrestamo({ ...novedad, estado: "Terminada", saldo: 0 }).estado, "Saldado");
});

test("el número de cuotas redondea hacia arriba, como en el PHP", () => {
  assert.equal(numeroCuotas(100, 30), 4);
  assert.equal(numeroCuotas(100, 0), 0);
  assert.equal(aNovedad({ empleadoId: 1, conceptoId: 2, total: 100, cuota: 30, inicio: "2026-12-01", afectaEn: "N", documento: " a ", observacion: "" }).cuotas, 4);
});
