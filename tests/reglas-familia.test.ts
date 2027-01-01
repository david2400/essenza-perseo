import assert from "node:assert/strict";
import { test } from "node:test";
import { erroresConyuge, erroresEstudio, erroresPersonaACargo } from "@/modules/gestion-humana/empleados/utils/reglas-familia";

type Estudio = Parameters<typeof erroresEstudio>[0];
type Persona = Parameters<typeof erroresPersonaACargo>[0];
type Conyuge = Parameters<typeof erroresConyuge>[0];

const estudio = { tipo: "1", titulo: "Contaduría", institucion: "Universidad", tipoPeriodo: "1", periodos: "10", finalizado: "N", anio: "", departamento: "5", ciudad: "1" } as Estudio;
const persona = { nombre1: "Ana", sexo: "F", fechaNacimiento: "2015-01-01", parentesco: "1", documento: "", tipoDocumento: "", apellido1: "" } as Persona;
const conyuge = { tipoDocumento: "CC", documento: "1", nombre1: "A", nombre2: "B", apellido1: "C", apellido2: "D", sexo: "F", salario: "" } as Conyuge;

test("un estudio terminado exige un año válido", () => {
  assert.deepEqual(erroresEstudio(estudio), {});
  for (const anio of ["", "1959", "26", "9999"]) assert.ok(erroresEstudio({ ...estudio, finalizado: "S", anio }).anio, anio);
  assert.deepEqual(erroresEstudio({ ...estudio, finalizado: "S", anio: "2020" }), {});
});

test("un estudio conserva la ciudad que el catálogo no reconoce", () => {
  const sinCiudad = { ...estudio, ciudad: "", departamento: "" };
  assert.ok(erroresEstudio(sinCiudad).ciudad);
  assert.equal(erroresEstudio(sinCiudad, true).ciudad, undefined);
});

test("una persona a cargo con documento también exige tipo de documento y apellido", () => {
  assert.deepEqual(erroresPersonaACargo(persona), {});
  assert.deepEqual(Object.keys(erroresPersonaACargo({ ...persona, documento: "123" })).sort(), ["apellido1", "tipoDocumento"]);
});

test("el salario del cónyuge no admite puntos de miles", () => {
  assert.deepEqual(erroresConyuge({ ...conyuge, salario: "1500000" }), {});
  assert.ok(erroresConyuge({ ...conyuge, salario: "1.500.000" }).salario);
});
