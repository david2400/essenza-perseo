import assert from "node:assert/strict";
import { test } from "node:test";
import { ServerApiError } from "@/server/lib/types";
import { parte } from "@/server/domains/prestaciones/saldos/reglas";

const falla = (status: number) => async () => {
  throw new ServerApiError({ message: `error ${status}`, status });
};

test("un rechazo del backend se vuelve aviso y no esconde los demás saldos", async () => {
  assert.deepEqual(await parte(async () => 5, "vacío"), { datos: 5, aviso: "" });
  assert.deepEqual(await parte(async () => null, "vacío"), { datos: null, aviso: "vacío" });
  for (const s of [400, 403, 404, 409, 422]) assert.deepEqual(await parte(falla(s), ""), { datos: null, aviso: `error ${s}` });
});

test("una falla del servicio no se disfraza de saldo vacío", async () => {
  await assert.rejects(parte(falla(500), ""));
  await assert.rejects(parte(async () => { throw new Error("NEXT_REDIRECT"); }, ""));
});
