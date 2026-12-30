"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { HiOutlineExclamationCircle, HiXMark } from "react-icons/hi2";
import { Aviso, Boton, Campo, Entrada, AreaTexto, Selector, fecha } from "@/components/perseo";
import { retirarEmpleadoServerAction, vacacionesPendientesServerAction, validarRetiroServerAction } from "@/app/[locale]/(protected)/gestion-humana/contratos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEmpleado } from "../../empleados/models/empleado.interface";
import type { IContrato } from "../models/contrato.interface";
import { hoyColombia } from "@/components/perseo/formato";

/** Hoy en Colombia (AAAA-MM-DD); toISOString daría la fecha UTC, un día adelantada en la noche. */

/**
 * Retiro del empleado. Regla del PHP (validarRetiroEmpleado): no se puede retirar si existe
 * nómina en estado Aprobada desde la fecha de inicio del contrato activo. La validación la hace
 * el servidor al abrir el diálogo y otra vez al confirmar.
 */
export function RetiroDialogo({
  abierto,
  alCambiar,
  empleado,
  contrato,
  motivos,
  alRetirar,
}: {
  abierto: boolean;
  alCambiar: (v: boolean) => void;
  empleado: IEmpleado;
  contrato: IContrato | null;
  motivos: string[];
  alRetirar: (c: IContrato) => void;
}) {
  const [motivo, setMotivo] = React.useState("");
  const [fechaRetiro, setFechaRetiro] = React.useState("");
  const [obs, setObs] = React.useState("");
  const [bloqueo, setBloqueo] = React.useState<string | null>(null);
  const [cargando, setCargando] = React.useState(false);

  React.useEffect(() => {
    if (!abierto || !contrato) return;
    setBloqueo(null);
    void ejecutarAccion(() => validarRetiroServerAction(contrato.id)).then((b) => setBloqueo(b ?? null));
  }, [abierto, contrato]);

  // Periodos de vacaciones pendientes a la fecha de retiro elegida (o a hoy). undefined = consultando, null = no disponible.
  const [vacaciones, setVacaciones] = React.useState<number | null | undefined>(undefined);
  const corte = fechaRetiro >= "2000-01-01" ? fechaRetiro : hoyColombia();
  React.useEffect(() => {
    if (!abierto) return;
    let vigente = true;
    setVacaciones(undefined);
    vacacionesPendientesServerAction(empleado.id, corte)
      .then((r) => vigente && setVacaciones(r.success ? (r.data ?? null) : null))
      .catch(() => vigente && setVacaciones(null));
    return () => {
      vigente = false;
    };
  }, [abierto, empleado.id, corte]);

  const confirmar = async () => {
    if (!contrato) return;
    setCargando(true);
    const r = await ejecutarAccion(() => retirarEmpleadoServerAction({ contratoId: contrato.id, motivo, fechaRetiro, observacion: obs }), "Empleado retirado.");
    setCargando(false);
    if (r) {
      alRetirar(r);
      alCambiar(false);
    }
  };

  const valido = !bloqueo && motivo && fechaRetiro && contrato && !cargando;

  return (
    <DialogPrimitive.Root open={abierto} onOpenChange={alCambiar}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-foreground/30 data-[state=open]:animate-in data-[state=open]:fade-in-0' />
        <DialogPrimitive.Content className='fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border border-border bg-card shadow-[var(--shadow-md)] outline-none data-[state=open]:animate-in data-[state=open]:zoom-in-95'>
          <header className='flex items-start justify-between gap-4 border-b border-border px-5 py-4'>
            <div>
              <DialogPrimitive.Title className='text-base font-semibold text-foreground'>Retirar empleado</DialogPrimitive.Title>
              <DialogPrimitive.Description className='mt-0.5 text-sm text-muted-foreground'>{empleado.nombre}</DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close aria-label='Cerrar' className='focus-ring grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-muted'>
              <HiXMark className='h-5 w-5' aria-hidden='true' />
            </DialogPrimitive.Close>
          </header>
          <div className='scrollbar-thin flex flex-col gap-4 overflow-y-auto px-5 py-5'>
            {bloqueo ? (
              <Aviso tono='peligro' icono={HiOutlineExclamationCircle} titulo='No es posible retirar'>
                {bloqueo}
              </Aviso>
            ) : null}
            <dl className='grid grid-cols-2 gap-3 rounded-lg bg-muted/60 p-3 text-xs'>
              <div>
                <dt className='text-muted-foreground'>Contrato activo</dt>
                <dd className='mt-0.5 font-medium text-foreground'>{contrato ? `Nro. ${contrato.nro}` : "—"}</dd>
              </div>
              <div>
                <dt className='text-muted-foreground'>Periodos de vacaciones pendientes al {fecha(corte)}</dt>
                <dd className='mt-0.5 font-medium text-foreground'>
                  {vacaciones === undefined ? "Consultando…" : vacaciones === null ? "No disponible" : vacaciones.toLocaleString("es-CO")}
                </dd>
              </div>
            </dl>
            <Campo etiqueta='Motivo de retiro' requerido htmlFor='ret-motivo'>
              <Selector id='ret-motivo' opciones={motivos} vacio='Seleccione…' value={motivo} onChange={(e) => setMotivo(e.target.value)} />
            </Campo>
            <Campo etiqueta='Fecha en que aplica el retiro' requerido htmlFor='ret-fecha'>
              <Entrada id='ret-fecha' type='date' value={fechaRetiro} onChange={(e) => setFechaRetiro(e.target.value)} />
            </Campo>
            <Campo etiqueta='Observación de retiro' htmlFor='ret-obs'>
              <AreaTexto id='ret-obs' value={obs} onChange={(e) => setObs(e.target.value)} />
            </Campo>
          </div>
          <footer className='flex justify-end gap-2 border-t border-border px-5 py-3'>
            <Boton onClick={() => alCambiar(false)}>Cancelar</Boton>
            <Boton variante='peligro' disabled={!valido} onClick={confirmar}>
              {cargando ? "Retirando…" : "Confirmar retiro"}
            </Boton>
          </footer>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
