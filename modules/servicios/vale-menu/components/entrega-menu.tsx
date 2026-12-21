"use client";

import * as React from "react";
import { HiOutlineCheckBadge, HiOutlineTrash } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Confirmar, Entrada, Kpi, Tabla, Tarjeta, cop, type Columna } from "@/components/perseo";
import { cancelarEntregaMenuServerAction, categoriaMenuServerAction, entregarMenuServerAction } from "@/app/[locale]/(protected)/servicios/vale-menu/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { BuscadorEmpleado } from "./buscador-empleado";
import type { ICategoriaMenu, IEmpleadoMenu, IValeMenu } from "../models/vale-menu.interface";

/**
 * Entrega en el restaurante (entregarVale / cruzarValeMenu del PHP): el funcionario debe tener exactamente un vale
 * autorizado para el día (hoy o la fecha especial); se cobra el valor de su categoría.
 */
export function EntregaMenu({ empleados, inicial }: { empleados: IEmpleadoMenu[]; inicial: IValeMenu[] }) {
  const [entregas, setEntregas] = React.useState(inicial);
  const [empleado, setEmpleado] = React.useState<IEmpleadoMenu | null>(null);
  const [categoria, setCategoria] = React.useState<ICategoriaMenu | null>(null);
  const [fechaEspecial, setFechaEspecial] = React.useState("");
  const [cancelar, setCancelar] = React.useState<IValeMenu | null>(null);
  const [clave, setClave] = React.useState(0);
  const nombres = new Map(empleados.map((e) => [e.id, e.nombre]));

  const elegir = async (e: IEmpleadoMenu | null) => {
    setEmpleado(e);
    setCategoria(e ? await ejecutarAccion(() => categoriaMenuServerAction(e.id)) : null);
  };

  const entregar = async () => {
    if (!empleado) return;
    const r = await ejecutarAccion(() => entregarMenuServerAction(empleado.id, fechaEspecial || null), "Cruce vale menú exitoso.");
    if (r) {
      setEntregas(r);
      setEmpleado(null);
      setCategoria(null);
      setClave((k) => k + 1);
    }
  };

  const confirmarCancelar = async () => {
    const v = cancelar;
    setCancelar(null);
    if (!v) return;
    const r = await ejecutarAccion(() => cancelarEntregaMenuServerAction(v.id), "Entrega anulada.");
    if (r) setEntregas(r);
  };

  const columnas: Columna<IValeMenu>[] = [
    { id: "hora", titulo: "Hora", valor: (v) => v.entregadoEn.slice(11, 16) },
    { id: "ced", titulo: "Cédula", valor: (v) => v.cedula },
    { id: "nom", titulo: "Funcionario", valor: (v) => nombres.get(v.empleadoId) ?? "—" },
    { id: "cen", titulo: "Centro", valor: (v) => `${v.centro} - ${v.subcentro}` },
    { id: "usr", titulo: "Entregó", valor: (v) => v.entregadoPor },
    { id: "val", titulo: "Valor", valor: (v) => v.valor, celda: (v) => cop(v.valor), alinear: "der" },
    { id: "acc", titulo: "", alinear: "der", celda: (v) => <BotonIcono icono={HiOutlineTrash} etiqueta='Anular entrega' tono='peligro' onClick={() => setCancelar(v)} /> },
  ];
  const total = entregas.reduce((s, v) => s + v.valor, 0);

  return (
    <div className='grid gap-4 xl:grid-cols-[22rem_1fr]'>
      <Tarjeta titulo='Registrar entrega'>
        <div className='flex flex-col gap-3'>
          <Campo etiqueta='Funcionario' htmlFor='vm-entrega'>
            <BuscadorEmpleado key={clave} id='vm-entrega' empleados={empleados} alElegir={(e) => void elegir(e)} />
          </Campo>
          <Campo etiqueta='Fecha especial' ayuda='Solo si la entrega corresponde a otro día; vacío es hoy.' htmlFor='vm-fecha'>
            <Entrada id='vm-fecha' type='date' value={fechaEspecial} onChange={(e) => setFechaEspecial(e.target.value)} />
          </Campo>
          {categoria && <Kpi etiqueta='Valor a cobrar' valor={cop(categoria.valor)} detalle={`${categoria.salariosMinimos.toLocaleString("es-CO")} SMLV`} />}
          <Boton variante='primario' icono={HiOutlineCheckBadge} disabled={!empleado} onClick={entregar}>
            Entregar vale
          </Boton>
        </div>
      </Tarjeta>
      <Tarjeta titulo='Entregas de hoy' acciones={<span className='text-sm text-muted-foreground'>{entregas.length} vales · {cop(total)}</span>}>
        <Tabla columnas={columnas} filas={entregas} clave={(v) => v.id} buscar exportar='vale-menu-entregas-hoy' densa vacio='Aún no hay entregas hoy.' />
      </Tarjeta>
      <Confirmar
        abierto={!!cancelar}
        alCambiar={(v) => !v && setCancelar(null)}
        titulo='Anular entrega'
        mensaje='El vale queda anulado y no se causará ni se descontará.'
        textoAccion='Anular'
        variante='peligro'
        alConfirmar={confirmarCancelar}
      />
    </div>
  );
}
