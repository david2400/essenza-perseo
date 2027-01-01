"use client";

import * as React from "react";
import { HiOutlineAcademicCap, HiOutlineBanknotes, HiOutlineCalendarDays, HiOutlineScale } from "react-icons/hi2";
import { Aviso, Datos, Entrada, GrillaKpi, Kpi, Pagina, Pill, Tabla, Tarjeta, cop, fecha, type Columna } from "@/components/perseo";
import { estadoCreditoEmpleadoServerAction } from "@/app/[locale]/(protected)/nomina/creditos-estudio/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { DetalleCredito } from "./detalle-credito";
import { MODALIDADES, NuevoCredito } from "./nuevo-credito";
import type { ICreditoActivo, IEmpleadoCredito, IEstadoCreditoEmpleado, ITipoCreditoEstudio } from "../models/credito.interface";

const etiqueta = (e: IEmpleadoCredito) => `${e.cedula} · ${e.nombre}`;

/**
 * Créditos de estudio (CreditoEstudio_view.php): se busca el funcionario, se revisa su contrato y capacidad de pago,
 * sus créditos vigentes (con abonos y anulación) y se liquida y guarda un crédito nuevo.
 */
export function CreditosManager({ demo = true, tipos, empleados }: { demo?: boolean; tipos: ITipoCreditoEstudio[]; empleados: IEmpleadoCredito[] }) {
  const [texto, setTexto] = React.useState("");
  const [empleado, setEmpleado] = React.useState<IEmpleadoCredito | null>(null);
  const [estado, setEstado] = React.useState<IEstadoCreditoEmpleado | null>(null);
  const [cargando, setCargando] = React.useState(false);
  const [sel, setSel] = React.useState<ICreditoActivo | null>(null);

  const cargar = React.useCallback(async (e: IEmpleadoCredito | null) => {
    setEstado(null);
    setSel(null);
    if (!e) return;
    setCargando(true);
    setEstado(await ejecutarAccion(() => estadoCreditoEmpleadoServerAction(e.id)));
    setCargando(false);
  }, []);

  const elegir = (v: string) => {
    setTexto(v);
    const e = empleados.find((x) => etiqueta(x) === v || x.cedula === v.trim()) ?? null;
    if (e?.id !== empleado?.id) {
      setEmpleado(e);
      void cargar(e);
    }
  };

  const columnas: Columna<ICreditoActivo>[] = [
    { id: "id", titulo: "Crédito", valor: (c) => c.creditoId, celda: (c) => <span className='font-medium'>#{c.creditoId}</span> },
    { id: "tipo", titulo: "Tipo", valor: (c) => c.tipo },
    { id: "fecha", titulo: "Solicitud", valor: (c) => c.fechaSolicitud, celda: (c) => fecha(c.fechaSolicitud) },
    { id: "mod", titulo: "Modalidad", valor: (c) => MODALIDADES.find((m) => m.valor === c.modalidad)?.texto ?? c.modalidad },
    { id: "cuotas", titulo: "Cuotas salario", valor: (c) => `${c.cuotasSalarioPagadas}/${c.cuotasSalario ?? 0}`, alinear: "centro" },
    { id: "nomina", titulo: "Descontado", valor: (c) => c.descontadoNomina, celda: (c) => cop(c.descontadoNomina), alinear: "der" },
    { id: "abonos", titulo: "Abonos", valor: (c) => c.abonosTesoreria, celda: (c) => cop(c.abonosTesoreria), alinear: "der" },
    { id: "saldo", titulo: "Saldo", valor: (c) => c.saldo, celda: (c) => <span className='font-semibold'>{cop(c.saldo)}</span>, alinear: "der" },
    { id: "anulable", titulo: "", tituloOculto: "Anulable", valor: (c) => (c.cancelable ? "Anulable" : ""), celda: (c) => (c.cancelable ? <Pill tono='info'>Anulable</Pill> : null) },
  ];

  return (
    <Pagina eyebrow='Nómina' titulo='Créditos de estudio' descripcion='Solicitud, liquidación, abonos y anulación de créditos de estudio de los funcionarios.' demo={demo}>
      <Tarjeta titulo='Funcionario'>
        <Entrada list='creditos-empleados' placeholder='Cédula o nombre' value={texto} onChange={(e) => elegir(e.target.value)} className='max-w-xl' aria-label='Buscar funcionario' />
        <datalist id='creditos-empleados'>
          {empleados.map((e) => (
            <option key={e.id} value={etiqueta(e)} />
          ))}
        </datalist>
        {cargando ? <p className='mt-3 text-sm text-muted-foreground'>Consultando el funcionario…</p> : null}
      </Tarjeta>

      {!empleado && !cargando ? (
        <Aviso tono='info' icono={HiOutlineAcademicCap} titulo='Seleccione un funcionario'>
          Busque por cédula o nombre para ver su capacidad de pago y sus créditos vigentes.
        </Aviso>
      ) : null}

      {estado ? (
        <>
          <GrillaKpi columnas={4}>
            <Kpi etiqueta='Salario' valor={cop(estado.salario)} icono={HiOutlineBanknotes} />
            <Kpi etiqueta='Capacidad de pago' valor={cop(estado.capacidadPago)} icono={HiOutlineScale} tono={estado.capacidadPago > 0 ? "exito" : "peligro"} detalle='Por cuota de salario' />
            <Kpi etiqueta='Tope del crédito' valor={cop(estado.salarioMinimo * 5)} detalle={`5 SMMLV (${cop(estado.salarioMinimo)})`} icono={HiOutlineAcademicCap} />
            <Kpi etiqueta='Próxima nómina' valor={fecha(estado.proximaNomina)} detalle={`Última: ${fecha(estado.ultimaNomina)}`} icono={HiOutlineCalendarDays} />
          </GrillaKpi>

          <Tarjeta titulo={estado.nombre} descripcion={`C.C. ${estado.cedula}`}>
            <Datos
              columnas={4}
              items={[
                { etiqueta: "Tipo de contrato", valor: estado.tipoContrato || "—" },
                { etiqueta: "Jornada", valor: estado.jornada || "—" },
                { etiqueta: "Inicio del contrato", valor: fecha(estado.inicioContrato) },
                { etiqueta: "Fin del contrato", valor: fecha(estado.finContrato) },
              ]}
            />
          </Tarjeta>

          <Tarjeta titulo='Créditos vigentes' descripcion='Seleccione un crédito para ver sus cuotas, registrar un abono o anularlo.' sinPadding>
            <Tabla columnas={columnas} filas={estado.creditos} clave={(c) => c.creditoId} alSeleccionar={setSel} seleccionada={sel?.creditoId ?? null} vacio='El funcionario no tiene créditos vigentes.' />
          </Tarjeta>

          <NuevoCredito key={estado.empleadoId} estado={estado} tipos={tipos} alGuardar={() => void cargar(empleado)} />
        </>
      ) : null}

      <DetalleCredito credito={sel} alCerrar={() => setSel(null)} alCambiar={() => void cargar(empleado)} />
    </Pagina>
  );
}
