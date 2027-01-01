"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { HiOutlineFlag, HiOutlineNoSymbol, HiOutlinePencilSquare } from "react-icons/hi2";
import { Aviso, BotonIcono, Confirmar, GrillaKpi, Kpi, Pagina, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, cop, fecha, type Columna } from "@/components/perseo";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { CampoNovedad } from "@/server/domains/gestion-humana/empleados/lista";
import { anularNovedadServerAction, detalleNovedadServerAction, terminarNovedadServerAction } from "@/app/[locale]/(protected)/nomina/novedades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { FormNovedad } from "../scenes/form-novedad";
import { PlanoDdn } from "./plano-ddn";
import type { IConceptoNovedad, IFrecuencia, INovedadDetalle, INovedadNomina } from "../models/novedad.interface";

/** Tope del listado en perseo_java. */
const TOPE = 2000;

const textoCuotas = (n: INovedadNomina) => (n.cuotas === null ? "" : n.cuotas === -999 ? "Indefinidas" : String(n.cuotas));

/** Registro de novedades de nómina, consulta de las vigentes y cargue de planos de descuento. */
export function NovedadesManager({
  demo = true,
  novedades,
  empleados,
  conceptos,
  frecuencias,
  tab,
}: {
  demo?: boolean;
  novedades: INovedadNomina[];
  empleados: Pick<IEmpleado, CampoNovedad>[];
  conceptos: IConceptoNovedad[];
  frecuencias: IFrecuencia[];
  tab?: string;
}) {
  const router = useRouter();
  const [pestana, setPestana] = React.useState(tab ?? "ingresar");
  const [tipo, setTipo] = React.useState("");
  const [estado, setEstado] = React.useState("");
  const [edicion, setEdicion] = React.useState<INovedadDetalle | null>(null);
  const [cierre, setCierre] = React.useState<{ novedad: INovedadNomina; accion: "anular" | "terminar" } | null>(null);

  const editar = async (n: INovedadNomina) => {
    const d = await ejecutarAccion(() => detalleNovedadServerAction(n.id));
    if (d) {
      setEdicion(d);
      setPestana("ingresar");
    }
  };

  const columnas: Columna<INovedadNomina>[] = [
    { id: "id", titulo: "No.", valor: (n) => n.id, alinear: "der" },
    { id: "f", titulo: "Desde", valor: (n) => n.fechaInicial, celda: (n) => fecha(n.fechaInicial) },
    { id: "ff", titulo: "Hasta", valor: (n) => n.fechaFinal ?? "", celda: (n) => (n.fechaFinal ? fecha(n.fechaFinal) : "") },
    { id: "e", titulo: "Empleado", valor: (n) => `${n.nombre} ${n.cedula}`, celda: (n) => <span className='font-medium text-foreground'>{n.nombre || n.cedula}</span>, fija: true },
    { id: "c", titulo: "Cédula", valor: (n) => n.cedula },
    { id: "co", titulo: "Concepto", valor: (n) => n.concepto },
    { id: "t", titulo: "Tipo", valor: (n) => n.tipo, celda: (n) => <Pill tono={n.tipo === "Devengo" ? "exito" : "peligro"}>{n.tipo}</Pill> },
    { id: "v", titulo: "Valor", valor: (n) => (n.porcentaje ? `${n.porcentaje} %` : (n.valor ?? "")), celda: (n) => (n.porcentaje ? `${n.porcentaje} %` : n.valor === null ? "" : cop(n.valor)), alinear: "der" },
    { id: "cu", titulo: "Cuotas", valor: textoCuotas, alinear: "der" },
    { id: "s", titulo: "Saldo", valor: (n) => n.saldo ?? "", celda: (n) => (n.saldo === null ? "" : cop(n.saldo)), alinear: "der" },
    { id: "d", titulo: "Documento", valor: (n) => n.documento },
    { id: "u", titulo: "Usuario", valor: (n) => n.usuario },
    { id: "es", titulo: "Estado", valor: (n) => n.estado, celda: (n) => <Pill tono={n.estado === "Pendiente" ? "advertencia" : "exito"}>{n.estado}</Pill> },
    {
      id: "a",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (n) => (
        <div className='flex justify-end'>
          {n.editable ? <BotonIcono icono={HiOutlinePencilSquare} etiqueta={`Editar novedad ${n.id}`} onClick={() => void editar(n)} /> : null}
          {n.terminable ? <BotonIcono icono={HiOutlineFlag} etiqueta={`Terminar novedad ${n.id}`} onClick={() => setCierre({ novedad: n, accion: "terminar" })} /> : null}
          {n.anulable ? <BotonIcono icono={HiOutlineNoSymbol} etiqueta={`Anular novedad ${n.id}`} tono='peligro' onClick={() => setCierre({ novedad: n, accion: "anular" })} /> : null}
        </div>
      ),
    },
  ];
  const visibles = novedades.filter((n) => (!tipo || n.tipo === tipo) && (!estado || n.estado === estado));
  const anulando = cierre?.accion === "anular";

  return (
    <Pagina eyebrow='Movimientos de nómina' titulo='Novedades de nómina' descripcion='Incapacidades, licencias, embargos, descuentos y otros devengos que Prenómina toma al generarse.' demo={demo}>
      <GrillaKpi>
        <Kpi etiqueta='Novedades pendientes' valor={novedades.filter((n) => n.estado === "Pendiente").length} tono='advertencia' />
        <Kpi etiqueta='Novedades activas' valor={novedades.filter((n) => n.estado === "Activa").length} tono='exito' />
        <Kpi etiqueta='Empleados con novedad' valor={new Set(novedades.map((n) => n.empleadoId)).size} tono='info' />
      </GrillaKpi>
      {conceptos.length === 0 ? (
        <Aviso tono='advertencia' titulo='No hay conceptos para registrar novedades'>
          Faltan las reglas de los conceptos de nómina (origen usuario, activos y con tipo). Se cargan con la migración de los datos del sistema anterior.
        </Aviso>
      ) : null}
      <Pestanas
        valor={pestana}
        alCambiar={setPestana}
        items={[
          { valor: "ingresar", texto: edicion ? `Editar novedad ${edicion.novedad.id}` : "Ingresar novedad" },
          { valor: "periodo", texto: "Novedades vigentes", conteo: novedades.length },
          { valor: "plano", texto: "Planos DDN" },
        ]}>
        <PestanaContenido valor='ingresar'>
          <FormNovedad
            key={edicion?.novedad.id ?? "nueva"}
            empleados={empleados}
            conceptos={conceptos}
            frecuencias={frecuencias}
            edicion={edicion}
            alTerminar={(guardada) => {
              if (edicion) setPestana("periodo");
              setEdicion(null);
              if (guardada) router.refresh();
            }}
          />
        </PestanaContenido>
        <PestanaContenido valor='periodo'>
          <Tarjeta>
            {novedades.length >= TOPE ? (
              <Aviso tono='advertencia' className='mb-4'>
                Se muestran las {TOPE.toLocaleString("es-CO")} novedades más recientes.
              </Aviso>
            ) : null}
            <Tabla
              columnas={columnas}
              filas={visibles}
              clave={(n) => n.id}
              buscar='Buscar empleado o concepto'
              exportar='novedades'
              barra={
                <>
                  <Selector aria-label='Tipo' className='w-36' value={tipo} onChange={(e) => setTipo(e.target.value)} opciones={["Devengo", "Deducción"]} vacio='Todos' />
                  <Selector aria-label='Estado' className='w-36' value={estado} onChange={(e) => setEstado(e.target.value)} opciones={["Pendiente", "Activa"]} vacio='Todos' />
                </>
              }
            />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='plano'>
          <PlanoDdn
            conceptos={conceptos}
            alCargar={() => {
              setPestana("periodo");
              router.refresh();
            }}
          />
        </PestanaContenido>
      </Pestanas>
      <Confirmar
        abierto={cierre !== null}
        alCambiar={(v) => !v && setCierre(null)}
        titulo={anulando ? "Anular novedad" : "Terminar novedad"}
        mensaje={
          anulando
            ? `Se anulará la novedad ${cierre?.novedad.concepto ?? ""} de ${cierre?.novedad.nombre ?? ""}. Los turnos que se quitaron y las vacaciones que se movieron al registrarla no vuelven a su estado anterior.`
            : `La novedad ${cierre?.novedad.concepto ?? ""} de ${cierre?.novedad.nombre ?? ""} dejará de aplicarse en las próximas nóminas.`
        }
        textoAccion={anulando ? "Anular" : "Terminar"}
        variante='peligro'
        alConfirmar={async () => {
          if (!cierre) return;
          const { id } = cierre.novedad;
          const r = await ejecutarAccion(() => (anulando ? anularNovedadServerAction(id) : terminarNovedadServerAction(id)), anulando ? "Novedad anulada." : "Novedad terminada.");
          if (r) router.refresh();
        }}
      />
    </Pagina>
  );
}
