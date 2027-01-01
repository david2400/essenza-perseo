"use client";

import * as React from "react";
import { HiOutlineArrowUturnLeft, HiOutlineCalculator, HiOutlineCheckCircle, HiOutlineDocumentMagnifyingGlass, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, CeldaPie, Confirmar, Datos, Entrada, Formulario, GrillaKpi, Kpi, MESES, Pagina, PanelLateral, Persona, Pill, Segmentos, Selector, Tabla, Tarjeta, cop, num, notificar, type Columna } from "@/components/perseo";
import {
  asentarPrenominaServerAction,
  consultarPrenominaServerAction,
  desasentarPrenominaServerAction,
  detalleNominaServerAction,
  generarPrenominaServerAction,
} from "@/app/[locale]/(protected)/nomina/prenomina/actions";
import { BuscadorEmpleado, type IEmpleadoBusqueda } from "@/modules/shared/components/buscador-empleado";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IDetalleNomina, IExcluidoPrenomina, IFiltroPrenomina, IPrenominaFila } from "../models/prenomina.interface";

const etiquetaPeriodo = (f: IFiltroPrenomina) => `${MESES[f.mes - 1]} ${f.anio}, periodo ${f.quincena}`;

type Confirmacion = { tipo: "generar" } | { tipo: "asentar" | "desasentar"; fila: IPrenominaFila };

/**
 * Prenómina (Prenomina_view.php): genera la del periodo para una unidad, área, cargo o empleado, la consulta, y asienta
 * o desasienta por persona. `filtro` es lo que se está escogiendo; `consultado`, lo que muestra la tabla.
 */
export function PrenominaManager({
  demo = true,
  initialData,
  filtroInicial,
  unidades,
  areas,
  cargos,
  frecuencias,
  empleados,
}: {
  demo?: boolean;
  initialData: IPrenominaFila[];
  filtroInicial: IFiltroPrenomina;
  unidades: string[];
  areas: string[];
  cargos: string[];
  frecuencias: string[];
  empleados: IEmpleadoBusqueda[];
}) {
  const [filas, setFilas] = React.useState(initialData);
  const [filtro, setFiltro] = React.useState(filtroInicial);
  const [consultado, setConsultado] = React.useState(filtroInicial);
  const [textoEmpleado, setTextoEmpleado] = React.useState("");
  const [ocupado, setOcupado] = React.useState<"" | "consultar" | "generar" | "asentar">("");
  const [confirmar, setConfirmar] = React.useState<Confirmacion | null>(null);
  const [excluidos, setExcluidos] = React.useState<IExcluidoPrenomina[]>([]);
  const [sel, setSel] = React.useState<IPrenominaFila | null>(null);
  const [detalle, setDetalle] = React.useState<IDetalleNomina[] | null>(null);
  const asentada = consultado.origen === "asentada";
  const suma = (k: "devengado" | "deducido" | "neto") => filas.reduce((s, f) => s + f[k], 0);
  const cambiar = (c: Partial<IFiltroPrenomina>) => setFiltro((v) => ({ ...v, ...c }));

  /** Evita consultar o generar para todos cuando se escribió un empleado que no existe, o con un año incompleto. */
  const valido = () => {
    if (textoEmpleado.trim() && !filtro.empleadoId) return notificar("Ese empleado no está en la lista. Elíjalo por cédula o nombre.", "error"), false;
    if (!Number.isInteger(filtro.anio) || filtro.anio < 2000 || filtro.anio > 2100) return notificar("Escriba un año válido.", "error"), false;
    return true;
  };

  const consultar = async (f: IFiltroPrenomina = filtro) => {
    if (!valido()) return;
    setOcupado("consultar");
    const r = await ejecutarAccion(() => consultarPrenominaServerAction(f));
    setOcupado("");
    if (!r) return;
    setFiltro(f);
    setConsultado(f);
    setFilas(r);
    setExcluidos([]);
  };
  const pedirGenerar = () => {
    if (!valido()) return;
    if (!filtro.empleadoId && !filtro.unidad && !filtro.area && !filtro.cargo) return notificar("Debe elegir una unidad, un área, un cargo o un empleado.", "error");
    setConfirmar({ tipo: "generar" });
  };
  const generar = async () => {
    const f: IFiltroPrenomina = { ...filtro, origen: "prenomina" };
    setOcupado("generar");
    const r = await ejecutarAccion(() => generarPrenominaServerAction(f));
    setOcupado("");
    if (!r) return;
    setFiltro(f);
    setConsultado(f);
    setFilas(r.filas);
    setExcluidos(r.excluidos);
    notificar(r.procesados ? `Prenómina generada para ${num(r.procesados)} ${r.procesados === 1 ? "empleado" : "empleados"}.` : "No se generó prenómina para nadie con esos filtros.", r.procesados ? "exito" : "aviso");
  };
  const mover = async (tipo: "asentar" | "desasentar", fila: IPrenominaFila) => {
    setOcupado("asentar");
    const r = await ejecutarAccion(
      () => (tipo === "asentar" ? asentarPrenominaServerAction(consultado, fila.empleadoId) : desasentarPrenominaServerAction(consultado, fila.empleadoId, fila.contratoId)),
      tipo === "asentar" ? `Nómina de ${fila.nombre} asentada.` : `Nómina de ${fila.nombre} desasentada.`,
    );
    setOcupado("");
    if (r) setFilas(r);
  };
  const alConfirmar = () => {
    const c = confirmar;
    setConfirmar(null);
    if (!c) return;
    void (c.tipo === "generar" ? generar() : mover(c.tipo, c.fila));
  };
  const ver = async (f: IPrenominaFila) => {
    setSel(f);
    setDetalle(null);
    const r = await ejecutarAccion(() => detalleNominaServerAction(consultado, f.empleadoId, f.contratoId));
    setDetalle(r ?? []);
  };

  const columnas: Columna<IPrenominaFila>[] = [
    { id: "n", titulo: "Empleado", valor: (f) => `${f.nombre} ${f.cedula}`, celda: (f) => <Persona nombre={f.nombre} detalle={f.cargo} />, fija: true },
    { id: "c", titulo: "Cédula", valor: (f) => f.cedula },
    { id: "a", titulo: "Área", valor: (f) => f.area },
    { id: "s", titulo: "Salario", valor: (f) => f.salario, celda: (f) => cop(f.salario), alinear: "der" },
    { id: "tc", titulo: "Tipo de contrato", valor: (f) => f.tipoContrato },
    { id: "nov", titulo: "Novedades", valor: (f) => f.novedades, celda: (f) => (f.novedades ? <Pill tono='info'>{f.novedades}</Pill> : "—"), alinear: "der" },
    { id: "dev", titulo: "Devengado", valor: (f) => f.devengado, celda: (f) => cop(f.devengado), alinear: "der" },
    { id: "ded", titulo: "Deducido", valor: (f) => f.deducido, celda: (f) => cop(f.deducido), alinear: "der" },
    { id: "neto", titulo: "Neto", valor: (f) => f.neto, celda: (f) => <span className='font-semibold'>{cop(f.neto)}</span>, alinear: "der" },
    { id: "x", titulo: <span className='sr-only'>Acciones</span>, alinear: "der", celda: (f) => (
        <span className='inline-flex gap-1'>
          <BotonIcono icono={HiOutlineDocumentMagnifyingGlass} etiqueta={`Ver detalle de ${f.nombre}`} onClick={() => ver(f)} />
          {asentada ? (
            <BotonIcono icono={HiOutlineArrowUturnLeft} etiqueta={`Desasentar a ${f.nombre}`} disabled={ocupado !== ""} onClick={() => setConfirmar({ tipo: "desasentar", fila: f })} />
          ) : (
            <BotonIcono icono={HiOutlineCheckCircle} etiqueta={`Asentar a ${f.nombre}`} disabled={ocupado !== ""} onClick={() => setConfirmar({ tipo: "asentar", fila: f })} />
          )}
        </span>
      ),
    },
  ];

  const det = detalle ?? [];
  const tDev = det.reduce((s, d) => s + d.devengado, 0);
  const tDed = det.reduce((s, d) => s + d.deducido, 0);

  return (
    <Pagina
      eyebrow='Movimientos de nómina'
      titulo='Prenómina'
      descripcion={`${asentada ? "Nómina asentada" : "Prenómina"} de ${etiquetaPeriodo(consultado)}`}
      demo={demo}
      acciones={
        <Boton variante='primario' icono={HiOutlineCalculator} disabled={ocupado !== ""} onClick={pedirGenerar}>
          {ocupado === "generar" ? "Generando…" : "Generar prenómina"}
        </Boton>
      }>
      <Tarjeta>
        <div className='flex flex-col gap-4 p-4'>
          <Segmentos
            etiqueta='Qué consultar'
            items={[
              { valor: "prenomina", texto: "Prenómina" },
              { valor: "asentada", texto: "Nómina asentada" },
            ]}
            valor={filtro.origen}
            alCambiar={(v) => ocupado === "" && void consultar({ ...filtro, origen: v as IFiltroPrenomina["origen"] })}
          />
          <Formulario columnas={4}>
            <Campo etiqueta='Año' htmlFor='pn-anio' requerido>
              <Entrada id='pn-anio' type='number' min={2000} max={2100} value={filtro.anio || ""} onChange={(e) => cambiar({ anio: Number(e.target.value) })} />
            </Campo>
            <Campo etiqueta='Mes' htmlFor='pn-mes' requerido>
              <Selector id='pn-mes' value={String(filtro.mes)} onChange={(e) => cambiar({ mes: Number(e.target.value) })} opciones={MESES.map((x, i) => ({ valor: String(i + 1), texto: x }))} />
            </Campo>
            <Campo etiqueta='Periodo' htmlFor='pn-periodo' requerido>
              <Selector id='pn-periodo' value={String(filtro.quincena)} onChange={(e) => cambiar({ quincena: e.target.value === "2" ? 2 : 1 })} opciones={["1", "2"]} />
            </Campo>
            <Campo etiqueta='Empleado' htmlFor='pn-empleado'>
              <BuscadorEmpleado id='pn-empleado' empleados={empleados} alElegir={(e) => cambiar({ empleadoId: e?.id ?? null })} alEscribir={setTextoEmpleado} />
            </Campo>
            <Campo etiqueta='Unidad' htmlFor='pn-unidad'>
              <Selector id='pn-unidad' value={filtro.unidad} onChange={(e) => cambiar({ unidad: e.target.value })} opciones={unidades} vacio='Todas' />
            </Campo>
            <Campo etiqueta='Área' htmlFor='pn-area'>
              <Selector id='pn-area' value={filtro.area} onChange={(e) => cambiar({ area: e.target.value })} opciones={areas} vacio='Todas' />
            </Campo>
            <Campo etiqueta='Cargo' htmlFor='pn-cargo'>
              <Selector id='pn-cargo' value={filtro.cargo} onChange={(e) => cambiar({ cargo: e.target.value })} opciones={cargos} vacio='Todos' />
            </Campo>
            <Campo etiqueta='Frecuencia de pago' htmlFor='pn-frecuencia'>
              <Selector id='pn-frecuencia' value={filtro.frecuencia} onChange={(e) => cambiar({ frecuencia: e.target.value })} opciones={frecuencias} vacio='Todas' />
            </Campo>
          </Formulario>
          <div className='flex justify-end'>
            <Boton icono={HiOutlineMagnifyingGlass} disabled={ocupado !== ""} onClick={() => void consultar()}>
              {ocupado === "consultar" ? "Consultando…" : "Consultar"}
            </Boton>
          </div>
        </div>
      </Tarjeta>
      {excluidos.length ? (
        <Aviso tono='advertencia' titulo={`${num(excluidos.length)} ${excluidos.length === 1 ? "empleado quedó" : "empleados quedaron"} por fuera`}>
          <ul className='max-h-40 list-disc overflow-y-auto pl-5'>
            {excluidos.map((x, i) => (
              <li key={i}>
                {x.nombre}: {x.motivo}
              </li>
            ))}
          </ul>
        </Aviso>
      ) : null}
      <GrillaKpi>
        <Kpi etiqueta='Empleados' valor={num(filas.length)} />
        <Kpi etiqueta='Devengado' valor={cop(suma("devengado"))} tono='exito' />
        <Kpi etiqueta='Deducido' valor={cop(suma("deducido"))} tono='peligro' />
        <Kpi etiqueta='Neto a pagar' valor={cop(suma("neto"))} tono='info' />
      </GrillaKpi>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={filas}
          clave={(f) => `${f.empleadoId}-${f.contratoId}`}
          buscar='Buscar por cédula o nombre'
          exportar={`${consultado.origen}-${consultado.anio}-${consultado.mes}-${consultado.quincena}`}
          densa
          pie={
            <tr>
              <CeldaPie colSpan={6}>Totales</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("devengado"))}</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("deducido"))}</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("neto"))}</CeldaPie>
              <CeldaPie />
            </tr>
          }
        />
      </Tarjeta>
      <PanelLateral
        abierto={sel !== null}
        alCambiar={(v) => !v && setSel(null)}
        titulo={`Detalle de nómina · ${sel?.nombre ?? ""}`}
        descripcion={etiquetaPeriodo(consultado)}
        ancho='xl'
        pie={<Boton onClick={() => notificar("El volante se descargará cuando perseo_java exponga el reporte.")}>Volante de pago</Boton>}>
        {sel ? (
          <div className='flex flex-col gap-5'>
            <Datos
              columnas={4}
              items={[
                { etiqueta: "Salario base", valor: cop(sel.salario) },
                { etiqueta: "Tipo de contrato", valor: sel.tipoContrato || "—" },
                { etiqueta: "Cargo", valor: sel.cargo },
                { etiqueta: "Área", valor: sel.area },
              ]}
            />
            {detalle === null ? (
              <p className='py-8 text-center text-sm text-muted-foreground'>Cargando detalle…</p>
            ) : (
              <Tabla
                densa
                filas={det}
                clave={(d) => String(det.indexOf(d))}
                porPagina={50}
                columnas={[
                  { id: "c", titulo: "Concepto", valor: (d) => d.concepto },
                  { id: "h", titulo: "Horas liquida", valor: (d) => d.horas, alinear: "der" },
                  { id: "ca", titulo: "Cant.", valor: (d) => d.cantidad, alinear: "der" },
                  { id: "cu", titulo: "Cuota", valor: (d) => d.cuota },
                  { id: "dv", titulo: "Devengado", valor: (d) => d.devengado, celda: (d) => (d.devengado ? cop(d.devengado) : ""), alinear: "der" },
                  { id: "dd", titulo: "Deducido", valor: (d) => d.deducido, celda: (d) => (d.deducido ? cop(d.deducido) : ""), alinear: "der" },
                  { id: "n", titulo: "Id novedad", valor: (d) => d.idNovedad ?? "" },
                  { id: "cc", titulo: "C. costo", valor: (d) => d.centroCosto },
                ]}
                pie={
                  <tr>
                    <CeldaPie colSpan={4}>Neto {cop(tDev - tDed)}</CeldaPie>
                    <CeldaPie alinear='der'>{cop(tDev)}</CeldaPie>
                    <CeldaPie alinear='der'>{cop(tDed)}</CeldaPie>
                    <CeldaPie colSpan={2} />
                  </tr>
                }
              />
            )}
          </div>
        ) : null}
      </PanelLateral>
      <Confirmar
        abierto={confirmar !== null}
        alCambiar={(v) => !v && setConfirmar(null)}
        titulo={confirmar?.tipo === "asentar" ? "Asentar nómina" : confirmar?.tipo === "desasentar" ? "Desasentar nómina" : "Generar prenómina"}
        mensaje={
          confirmar?.tipo === "generar" || !confirmar
            ? `¿Desea generar la prenómina de ${etiquetaPeriodo(filtro)}? Si ya se había generado para esas personas, se reemplaza.`
            : confirmar.tipo === "asentar"
              ? `Se asienta la nómina de ${confirmar.fila.nombre} de ${etiquetaPeriodo(consultado)}, por ${cop(confirmar.fila.neto)}.`
              : `Se reversa la última nómina asentada de ${confirmar.fila.nombre} y sus novedades vuelven al estado anterior.`
        }
        textoAccion={confirmar?.tipo === "asentar" ? "Asentar" : confirmar?.tipo === "desasentar" ? "Desasentar" : "Generar"}
        variante={confirmar?.tipo === "desasentar" ? "peligro" : "primario"}
        alConfirmar={alConfirmar}
      />
    </Pagina>
  );
}
