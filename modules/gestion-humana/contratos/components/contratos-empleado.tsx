"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { HiOutlineDocumentPlus, HiOutlineExclamationTriangle, HiOutlinePencilSquare, HiOutlineUserMinus } from "react-icons/hi2";
import {
  Aviso,
  Boton,
  Campo,
  Datos,
  Entrada,
  AreaTexto,
  Formulario,
  Pill,
  PanelLateral,
  Selector,
  Tabla,
  Tarjeta,
  cop,
  fecha,
  type Columna,
} from "@/components/perseo";
import { actualizarContratoServerAction, generarOtroSiServerAction } from "@/app/[locale]/(protected)/gestion-humana/contratos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ICatalogos } from "@/server/domains/catalogos/types";
import type { IEmpleado } from "../../empleados/models/empleado.interface";
import { ESTADO_CONTRATO, type IContrato, type IOtroSi } from "../models/contrato.interface";
import { RetiroDialogo } from "./retiro-dialogo";

const TONO_ESTADO = { A: "exito", X: "advertencia", R: "peligro", I: "neutro" } as const;
/** Divisor de valor hora del ejemplo (jornada de 46 h semanales ≈ 230 h/mes). */
const HORAS_MES = 230;

/**
 * Contratos del empleado. Reglas del PHP (Contrato_controller):
 * - "Generar otro sí" crea un contrato NUEVO y deja el actual inactivo (estado I).
 * - "Editar" sin otro sí actualiza el registro en sitio.
 * - Retirar exige que no exista nómina aprobada desde el inicio del contrato activo.
 */
export function ContratosEmpleado({
  empleado,
  contratos: iniciales,
  catalogos,
  liquidacionEnProceso = false,
}: {
  empleado: IEmpleado;
  contratos: IContrato[];
  catalogos: ICatalogos;
  liquidacionEnProceso?: boolean;
}) {
  const router = useRouter();
  const [contratos, setContratos] = React.useState(iniciales);
  React.useEffect(() => setContratos(iniciales), [iniciales]);
  const [panel, setPanel] = React.useState<"otrosi" | "editar" | null>(null);
  const [retiro, setRetiro] = React.useState(false);
  const [guardando, setGuardando] = React.useState(false);
  const activo = contratos.find((c) => c.estado === "A" || c.estado === "X");
  const [form, setForm] = React.useState<Partial<IContrato>>({});

  const abrir = (modo: "otrosi" | "editar") => {
    setForm(activo ? { ...activo, observacion: "" } : {});
    setPanel(modo);
  };

  const guardar = async () => {
    if (!activo) return;
    const p: IOtroSi = {
      contratoId: activo.id,
      fechaInicio: form.fechaInicio ?? activo.fechaInicio,
      fechaFin: form.fechaFin ?? null,
      tipo: form.tipo ?? activo.tipo,
      jornada: form.jornada ?? activo.jornada,
      salario: Number(form.salario ?? activo.salario),
      unidad: form.unidad ?? activo.unidad,
      area: form.area ?? activo.area,
      cargo: form.cargo ?? activo.cargo,
      observacion: form.observacion ?? "",
    };
    setGuardando(true);
    const r =
      panel === "otrosi"
        ? await ejecutarAccion(() => generarOtroSiServerAction(p), "Se generó el otro sí. El contrato anterior quedó inactivo.")
        : await ejecutarAccion(() => actualizarContratoServerAction(p), "Se actualizó el contrato.");
    setGuardando(false);
    if (!r) return;
    setContratos((cs) =>
      panel === "otrosi"
        ? [r, ...cs.map((c) => (c.id === activo.id ? { ...c, estado: "I" as const, motivoRetiro: "Otro sí" } : c))]
        : cs.map((c) => (c.id === r.id ? r : c)),
    );
    setPanel(null);
    router.refresh();
  };

  const columnas: Columna<IContrato>[] = [
    { id: "nro", titulo: "Nro.", valor: (c) => c.nro * 100 + c.otroSi, celda: (c) => <span className='font-medium'>{c.nro}</span> },
    { id: "otroSi", titulo: "Otro sí", valor: (c) => c.otroSi, alinear: "centro" },
    { id: "ini", titulo: "Inicio", valor: (c) => c.fechaInicio, celda: (c) => fecha(c.fechaInicio) },
    { id: "fin", titulo: "Fin", valor: (c) => c.fechaFin ?? "", celda: (c) => fecha(c.fechaFin) },
    { id: "tipo", titulo: "Tipo de contrato", valor: (c) => c.tipo },
    { id: "jornada", titulo: "Jornada", valor: (c) => c.jornada },
    { id: "cargo", titulo: "Cargo", valor: (c) => c.cargo },
    { id: "salario", titulo: "Salario", valor: (c) => c.salario, celda: (c) => cop(c.salario), alinear: "der" },
    { id: "creado", titulo: "Creado por", valor: (c) => c.creadoPor, celda: (c) => <span className='text-muted-foreground'>{`${c.creadoPor} · ${fecha(c.fechaCreacion)}`}</span> },
    { id: "retiro", titulo: "Retiro", valor: (c) => c.fechaRetiro ?? "", celda: (c) => (c.fechaRetiro ? `${fecha(c.fechaRetiro)} · ${c.usuarioRetiro}` : "—") },
    { id: "motivo", titulo: "Motivo / observación", valor: (c) => c.motivoRetiro ?? c.observacion, celda: (c) => <span className='text-muted-foreground'>{c.motivoRetiro ?? (c.observacion || "—")}</span> },
    { id: "estado", titulo: "Estado", valor: (c) => c.estado, celda: (c) => <Pill tono={TONO_ESTADO[c.estado]}>{ESTADO_CONTRATO[c.estado]}</Pill> },
  ];

  const set = (k: keyof IContrato) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: k === "salario" ? Number(e.target.value) : e.target.value }));

  return (
    <div className='flex flex-col gap-4'>
      {liquidacionEnProceso ? (
        <Aviso tono='advertencia' icono={HiOutlineExclamationTriangle} titulo='En el momento hay una liquidación en proceso'>
          Los cambios de contrato afectan la liquidación en curso. Revísela antes de modificar salario o fechas.
        </Aviso>
      ) : null}

      {activo ? (
        <Tarjeta
          titulo={`Contrato vigente · Nro. ${activo.nro}${activo.otroSi ? ` · Otro sí ${activo.otroSi}` : ""}`}
          descripcion={`${activo.tipo} · desde ${fecha(activo.fechaInicio)}`}
          acciones={
            <>
              <Boton icono={HiOutlinePencilSquare} tamano='sm' onClick={() => abrir("editar")}>
                Editar
              </Boton>
              <Boton icono={HiOutlineDocumentPlus} tamano='sm' onClick={() => abrir("otrosi")}>
                Generar otro sí
              </Boton>
              <Boton icono={HiOutlineUserMinus} tamano='sm' variante='peligro' onClick={() => setRetiro(true)}>
                Retirar empleado
              </Boton>
            </>
          }>
          <Datos
            columnas={4}
            items={[
              { etiqueta: "Tipo de contrato", valor: activo.tipo },
              { etiqueta: "Jornada", valor: activo.jornada },
              { etiqueta: "Salario", valor: cop(activo.salario) },
              { etiqueta: "Valor hora", valor: cop(activo.valorHora) },
              { etiqueta: "Fecha inicio", valor: fecha(activo.fechaInicio) },
              { etiqueta: "Fecha fin", valor: fecha(activo.fechaFin) },
              { etiqueta: "Cargo", valor: activo.cargo },
              { etiqueta: "Unidad · Área", valor: `${activo.unidad} · ${activo.area}` },
            ]}
          />
        </Tarjeta>
      ) : (
        <Aviso tono='neutro' titulo='El empleado no tiene un contrato activo.' />
      )}

      <Tarjeta titulo='Historial de contratos y otro sí'>
        <Tabla columnas={columnas} filas={contratos} clave={(c) => c.id} densa porPagina={8} />
      </Tarjeta>

      <PanelLateral
        abierto={panel !== null}
        alCambiar={(v) => !v && setPanel(null)}
        titulo={panel === "otrosi" ? "Generar otro sí" : "Editar contrato"}
        descripcion={panel === "otrosi" ? "Se creará un nuevo contrato y el actual quedará inactivo." : "Actualiza el contrato vigente sin crear otro sí."}
        ancho='lg'
        pie={
          <>
            <Boton onClick={() => setPanel(null)}>Cancelar</Boton>
            <Boton variante='primario' disabled={guardando} onClick={guardar}>
              {guardando ? "Guardando…" : panel === "otrosi" ? "Generar otro sí" : "Guardar cambios"}
            </Boton>
          </>
        }>
        <Formulario columnas={2}>
          <Campo etiqueta='Fecha inicio' requerido>
            <Entrada type='date' value={form.fechaInicio ?? ""} onChange={set("fechaInicio")} />
          </Campo>
          <Campo etiqueta='Fecha fin' ayuda='Sólo para término fijo u obra o labor.'>
            <Entrada type='date' value={form.fechaFin ?? ""} onChange={set("fechaFin")} />
          </Campo>
          <Campo etiqueta='Tipo de contrato' requerido>
            <Selector opciones={catalogos.tiposContrato} value={form.tipo ?? ""} onChange={set("tipo")} />
          </Campo>
          <Campo etiqueta='Jornada' requerido>
            <Selector opciones={catalogos.jornadas} value={form.jornada ?? ""} onChange={set("jornada")} />
          </Campo>
          <Campo etiqueta='Salario' requerido>
            <Entrada type='number' min={0} value={form.salario ?? ""} onChange={set("salario")} />
          </Campo>
          <Campo etiqueta='Valor hora' ayuda='Se recalcula con la jornada.'>
            <Entrada readOnly value={cop(Math.round(Number(form.salario ?? 0) / HORAS_MES))} />
          </Campo>
          <Campo etiqueta='Unidad'>
            <Selector opciones={catalogos.unidades} value={form.unidad ?? ""} onChange={set("unidad")} />
          </Campo>
          <Campo etiqueta='Área'>
            <Selector opciones={catalogos.areas} value={form.area ?? ""} onChange={set("area")} />
          </Campo>
          <Campo etiqueta='Cargo'>
            <Selector opciones={catalogos.cargos} value={form.cargo ?? ""} onChange={set("cargo")} />
          </Campo>
          <Campo etiqueta='Motivo de la vacante'>
            <Selector opciones={["Vacante nueva", "Reemplazo por retiro", "Reemplazo por licencia"]} vacio='Seleccione…' />
          </Campo>
          <Campo etiqueta='Observación' className='sm:col-span-2'>
            <AreaTexto value={form.observacion ?? ""} onChange={set("observacion")} placeholder='Describe el cambio (queda en el historial).' />
          </Campo>
        </Formulario>
      </PanelLateral>

      <RetiroDialogo
        abierto={retiro}
        alCambiar={setRetiro}
        empleado={empleado}
        contrato={activo ?? null}
        motivos={catalogos.motivosRetiro}
        alRetirar={(r) => {
          setContratos((cs) => cs.map((c) => (c.id === r.id ? r : c)));
          router.refresh();
        }}
      />
    </div>
  );
}
