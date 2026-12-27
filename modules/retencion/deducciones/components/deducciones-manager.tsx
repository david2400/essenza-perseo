"use client";

import * as React from "react";
import { HiOutlineCalculator, HiOutlineCheck } from "react-icons/hi2";
import { Aviso, Boton, Campo, Casilla, Datos, Entrada, Pagina, Pill, Selector, Tarjeta, cop, notificar } from "@/components/perseo";
import { calcularPorcentajeFijoServerAction, guardarPerfilRetencionServerAction, perfilRetencionServerAction } from "@/app/[locale]/(protected)/retencion/deducciones/actions";
import { BuscadorEmpleado } from "@/modules/shared/components/buscador-empleado";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEmpleadoRetencion, IPerfilRetencion } from "../models/deducciones.interface";

const hoy = new Date();
const ANIOS = Array.from({ length: 3 }, (_, i) => String(hoy.getFullYear() - i));
const semestreActual = hoy.getMonth() + 1 >= 7 ? "2" : "1";
const textoSemestre = (p: number, a: number) => `${p === 1 ? "Enero - Junio" : "Julio - Diciembre"} ${a}`;
const numero = (v: string) => Number(v.replace(/\D/g, "") || 0);
const miles = (v: number) => (v ? new Intl.NumberFormat("es-CO").format(v) : "");

/**
 * Ingreso de deducciones y rentas exentas del funcionario (Retencion::deduccionRentas del PHP): procedimiento 1 o 2,
 * deducción por vivienda, dependientes y salud; en el procedimiento 2, cálculo del porcentaje fijo del semestre.
 */
export function DeduccionesManager({ demo = true, empleados }: { demo?: boolean; empleados: IEmpleadoRetencion[] }) {
  const [empleado, setEmpleado] = React.useState<IEmpleadoRetencion | null>(null);
  const [perfil, setPerfil] = React.useState<IPerfilRetencion | null>(null);
  const [cargado, setCargado] = React.useState(false);
  const [procedimiento, setProcedimiento] = React.useState("");
  const [vivienda, setVivienda] = React.useState("");
  const [dependientes, setDependientes] = React.useState(false);
  const [salud, setSalud] = React.useState("0");
  const [anio2, setAnio2] = React.useState(String(hoy.getFullYear()));
  const [periodo2, setPeriodo2] = React.useState(semestreActual);
  const [ocupado, setOcupado] = React.useState(false);

  const aplicar = (p: IPerfilRetencion | null) => {
    setPerfil(p);
    setProcedimiento(p ? String(p.procedimiento) : "");
    setVivienda(miles(p?.vivienda ?? 0));
    setDependientes(p?.dependientes ?? false);
    setSalud(miles(p?.salud ?? 0) || "0");
    if (p?.procedimiento === 2) {
      setAnio2(String(p.anio));
      setPeriodo2(String(p.periodo));
    }
  };

  const elegir = async (e: IEmpleadoRetencion | null) => {
    setEmpleado(e);
    setCargado(false);
    aplicar(null);
    if (!e) return;
    const r = await perfilRetencionServerAction(e.id);
    if (!r.success) return notificar(r.error, "error");
    aplicar(r.data);
    setCargado(true);
  };

  const calcular = async () => {
    if (!empleado) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => calcularPorcentajeFijoServerAction(empleado.id, Number(anio2), Number(periodo2)), "Porcentaje fijo calculado.");
    setOcupado(false);
    if (r) aplicar(r);
  };

  const guardar = async () => {
    if (!empleado) return;
    if (!procedimiento) return notificar("Seleccione el procedimiento", "error");
    setOcupado(true);
    const r = await ejecutarAccion(
      () => guardarPerfilRetencionServerAction({ empleadoId: empleado.id, procedimiento: procedimiento === "2" ? 2 : 1, periodo: procedimiento === "2" ? (periodo2 === "2" ? 2 : 1) : null, vivienda: numero(vivienda), dependientes, salud: numero(salud) }),
      perfil ? "Registro Actualizado" : "Registro Insertado",
    );
    setOcupado(false);
    if (r !== null) aplicar(r ?? perfil);
  };

  const p2 = procedimiento === "2";

  return (
    <Pagina eyebrow='Retención en la fuente' titulo='Deducciones y rentas exentas' descripcion='Procedimiento, deducciones declaradas y porcentaje fijo del funcionario.' demo={demo}>
      <div className='grid gap-4 lg:grid-cols-[22rem_1fr]'>
        <Tarjeta titulo='Funcionario'>
          <Campo etiqueta='Buscar' htmlFor='rt-emp'>
            <BuscadorEmpleado id='rt-emp' empleados={empleados} alElegir={(e) => void elegir(e)} />
          </Campo>
          {empleado ? <p className='mt-3 text-sm font-medium'>{`${empleado.cedula} - ${empleado.nombre}`}</p> : <p className='mt-3 text-sm text-muted-foreground'>Busque un funcionario por cédula o nombre.</p>}
        </Tarjeta>

        {empleado && cargado ? (
          <div className='space-y-4'>
            <Tarjeta
              titulo='Ingreso deducciones y rentas exentas'
              descripcion={perfil ? `Año ${perfil.anio} · semestre ${perfil.periodo}` : "Sin registro de retención en el año: se creará al guardar."}
              acciones={perfil ? <Pill tono='info'>Procedimiento {perfil.procedimiento}</Pill> : null}>
              <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end'>
                <Campo etiqueta='Procedimiento' htmlFor='rt-proc' requerido>
                  <Selector id='rt-proc' value={procedimiento} vacio=' ' onChange={(e) => setProcedimiento(e.target.value)} opciones={[{ valor: "1", texto: "1" }, { valor: "2", texto: "2" }]} />
                </Campo>
                <Campo etiqueta='Vivienda' htmlFor='rt-viv'>
                  <Entrada id='rt-viv' inputMode='numeric' value={vivienda} onChange={(e) => setVivienda(miles(numero(e.target.value)))} />
                </Campo>
                <Campo etiqueta='Dependientes' htmlFor='rt-dep'>
                  <div className='flex h-9 items-center'>
                    <Casilla id='rt-dep' etiqueta='Tiene dependientes' checked={dependientes} onChange={(e) => setDependientes(e.target.checked)} />
                  </div>
                </Campo>
                <Campo etiqueta='Salud' htmlFor='rt-sal'>
                  <Entrada id='rt-sal' inputMode='numeric' value={salud} onChange={(e) => setSalud(miles(numero(e.target.value)) || "0")} />
                </Campo>
              </div>
              <div className='mt-4 flex justify-end'>
                <Boton variante='primario' icono={HiOutlineCheck} onClick={guardar} disabled={ocupado}>
                  Guardar
                </Boton>
              </div>
            </Tarjeta>

            {p2 ? (
              <Tarjeta titulo='Procedimiento 2' descripcion={perfil?.procedimiento === 2 ? textoSemestre(perfil.periodo, perfil.anio) : "Porcentaje fijo de retención del semestre."}>
                <div className='flex flex-wrap items-end gap-3'>
                  <Campo etiqueta='Año' htmlFor='rt-a2' className='w-28'>
                    <Selector id='rt-a2' value={anio2} onChange={(e) => setAnio2(e.target.value)} opciones={ANIOS} />
                  </Campo>
                  <Campo etiqueta='Periodo' htmlFor='rt-p2' className='w-28'>
                    <Selector id='rt-p2' value={periodo2} onChange={(e) => setPeriodo2(e.target.value)} opciones={["1", "2"]} />
                  </Campo>
                  <Boton variante='secundario' icono={HiOutlineCalculator} onClick={calcular} disabled={ocupado}>
                    Calcular porcentaje fijo
                  </Boton>
                </div>
                {perfil?.procedimiento === 2 ? (
                  <div className='mt-4'>
                    <Datos
                      columnas={4}
                      items={[
                        { etiqueta: "Ingresos", valor: cop(perfil.ingresos) },
                        { etiqueta: "No constitutivos de renta", valor: cop(perfil.noConstitutivos) },
                        { etiqueta: "Rentas exentas y deducciones", valor: cop(perfil.exenta + perfil.exentaTrabajo + perfil.deduccion) },
                        { etiqueta: "Porcentaje fijo", valor: <span className='text-lg font-semibold'>{`${Math.round(perfil.porcentajeFijo * 10000) / 100}%`}</span> },
                        { etiqueta: "Gravado en UVT", valor: String(perfil.gravadoUvt) },
                        { etiqueta: "Pagos desde", valor: perfil.desde ?? "—" },
                        { etiqueta: "Pagos hasta", valor: perfil.hasta ?? "—" },
                      ]}
                    />
                  </div>
                ) : (
                  <Aviso tono='info' className='mt-4'>Guarde el procedimiento 2 y calcule el porcentaje fijo del semestre.</Aviso>
                )}
              </Tarjeta>
            ) : null}
          </div>
        ) : null}
      </div>
    </Pagina>
  );
}
