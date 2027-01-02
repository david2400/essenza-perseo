"use client";

import * as React from "react";
import { Aviso, Boton, Campo, Entrada, Formulario, Tarjeta } from "@/components/perseo";
import { guardarPerfilEmpresaServerAction } from "@/app/[locale]/(protected)/configuracion/salidas/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IPerfilEmpresa, IPerfilSalidas } from "../models/salidas.interface";

type Dato = { clave: keyof IPerfilEmpresa; texto: string; largo: number; ayuda?: string; numero?: boolean };
const GRUPOS: { titulo: string; campos: Dato[] }[] = [
  {
    titulo: "Identificación",
    campos: [
      { clave: "nit", texto: "NIT", largo: 15, ayuda: "Sin puntos ni dígito de verificación.", numero: true },
      { clave: "digito", texto: "Dígito de verificación", largo: 1, numero: true },
      { clave: "razonSocial", texto: "Razón social", largo: 200 },
      { clave: "primerNombre", texto: "Primer nombre en los archivos", largo: 20 },
      { clave: "segundoNombre", texto: "Segundo nombre en los archivos", largo: 20 },
    ],
  },
  {
    titulo: "Banco, PILA y nómina electrónica",
    campos: [
      { clave: "banco", texto: "Código del banco", largo: 6, ayuda: "Banco desde el que se paga la nómina.", numero: true },
      { clave: "departamento", texto: "Código del departamento", largo: 2, ayuda: "Código DANE.", numero: true },
      { clave: "municipio", texto: "Código del municipio", largo: 5, ayuda: "Código DANE con el departamento.", numero: true },
      { clave: "arl", texto: "Código de la ARL", largo: 6 },
      { clave: "prefijoNomina", texto: "Prefijo de la nómina electrónica", largo: 10 },
    ],
  },
  {
    titulo: "Contabilidad",
    campos: [
      { clave: "centroContable", texto: "Centro contable", largo: 3 },
      { clave: "documentoContable", texto: "Código del documento contable", largo: 3 },
    ],
  },
];
const CAMPOS = GRUPOS.flatMap((g) => g.campos);
const VACIO = Object.fromEntries(CAMPOS.map((c) => [c.clave, ""])) as unknown as IPerfilEmpresa;

export function PerfilEmpresa({ perfil, alGuardar }: { perfil: IPerfilEmpresa | null; alGuardar: (p: IPerfilSalidas) => void }) {
  const [borrador, setBorrador] = React.useState(perfil ?? VACIO);
  const [ocupado, setOcupado] = React.useState(false);
  const cambia = CAMPOS.some((c) => borrador[c.clave].trim() !== (perfil ?? VACIO)[c.clave]);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setOcupado(true);
    const r = await ejecutarAccion(() => guardarPerfilEmpresaServerAction(borrador), "Datos de la empresa guardados.");
    setOcupado(false);
    if (!r) return;
    alGuardar(r);
    setBorrador(r.empresa ?? VACIO);
  };

  return (
    <form onSubmit={guardar} className='space-y-4'>
      {perfil ? null : (
        <Aviso tono='advertencia' titulo='Faltan los datos de la empresa'>
          Complételos para poder generar los archivos.
        </Aviso>
      )}
      {GRUPOS.map((g) => (
        <Tarjeta key={g.titulo} titulo={g.titulo}>
          <Formulario columnas={3}>
            {g.campos.map((c) => (
              <Campo key={c.clave} etiqueta={c.texto} ayuda={c.ayuda} requerido>
                <Entrada
                  required
                  maxLength={c.largo}
                  inputMode={c.numero ? "numeric" : undefined}
                  pattern={c.numero ? "[0-9]+" : undefined}
                  title={c.numero ? "Solo números" : undefined}
                  disabled={ocupado}
                  value={borrador[c.clave]}
                  onChange={(e) => setBorrador((b) => ({ ...b, [c.clave]: e.target.value }))}
                />
              </Campo>
            ))}
          </Formulario>
        </Tarjeta>
      ))}
      <div className='flex justify-end gap-2'>
        {cambia ? (
          <Boton type='button' disabled={ocupado} onClick={() => setBorrador(perfil ?? VACIO)}>
            Descartar
          </Boton>
        ) : null}
        <Boton type='submit' variante='primario' disabled={ocupado || !cambia}>
          Guardar cambios
        </Boton>
      </div>
    </form>
  );
}
