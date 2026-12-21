"use client";

import * as React from "react";
import { HiOutlineCalculator, HiOutlineCheck } from "react-icons/hi2";
import { Aviso, Boton, Campo, Entrada, Selector, Tarjeta, cop, notificar } from "@/components/perseo";
import { crearCreditoServerAction, planCreditoServerAction } from "@/app/[locale]/(protected)/nomina/creditos-estudio/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { CuotasManuales } from "./cuotas-manuales";
import { PlanCredito } from "./plan-credito";
import type { BeneficiarioCredito, ICuotaManual, IEstadoCreditoEmpleado, IParametrosPlanCredito, IPlanCredito, ITipoCreditoEstudio, ModalidadCredito, TipoCuotaCredito } from "../models/credito.interface";

export const MODALIDADES = [
  { valor: "S", texto: "Salario" },
  { valor: "P", texto: "Prima" },
  { valor: "M", texto: "Mixto (salario y prima)" },
];
export const BENEFICIARIOS = [
  { valor: "H", texto: "Hijo" },
  { valor: "C", texto: "Cónyuge" },
  { valor: "F", texto: "Funcionario" },
];
export const TIPOS_CUOTA = [
  { valor: "F", texto: "Fija" },
  { valor: "V", texto: "Variable" },
];

interface Formulario {
  tipo: string;
  modalidad: ModalidadCredito | "";
  valor: string;
  fechaSolicitud: string;
  beneficiario: BeneficiarioCredito | "";
  cuotasSalario: string;
  cuotasPrima: string;
  tipoCuota: TipoCuotaCredito | "";
  prima1: string;
  prima2: string;
}

const VACIO: Formulario = { tipo: "", modalidad: "", valor: "", fechaSolicitud: "", beneficiario: "", cuotasSalario: "", cuotasPrima: "", tipoCuota: "", prima1: "", prima2: "" };
const ent = (v: string) => Math.trunc(Number(v || 0));

/**
 * Validaciones del botón "Liquidar" del PHP (CreditoEstudio.js), en el mismo orden y con los mismos mensajes.
 * Devuelve el error que bloquea o, aparte, las advertencias que el PHP muestra sin detener la liquidación.
 */
export function validarCredito(f: Formulario, e: IEstadoCreditoEmpleado): { error: string | null; advertencias: string[] } {
  const adv: string[] = [];
  const valor = ent(f.valor);
  const cs = ent(f.cuotasSalario);
  const cp = ent(f.cuotasPrima);
  const p1 = ent(f.prima1);
  const p2 = ent(f.prima2);
  const m = f.modalidad;
  const err = (error: string) => ({ error, advertencias: adv });
  if (!f.tipo) return err("Seleccione el tipo de crédito");
  if (!m) return err("Seleccione la modalidad de crédito");
  if (valor === 0) return err("Debe ingresar el valor del crédito");
  if (valor > e.salarioMinimo * 5) return err("El valor solicitado no puede superar 5 salarios mínimos");
  if (e.salario < e.salarioMinimo * 2 && valor > e.salario) adv.push("El valor solicitado no puede ser superior al salario del funcionario");
  if (!f.fechaSolicitud) return err("Debe ingresar la fecha de solicitud");
  if (!f.beneficiario) return err("Seleccione el tipo de beneficiario del crédito");
  if (m !== "P" && !f.cuotasSalario) return err("Seleccione la cantidad de cuotas a pagar con salario");
  if (m !== "P" && e.frecuenciaPago !== 1 && cs > 12) adv.push("El número de cuotas a pagar con salario no puede ser mayor a 12");
  if (m !== "S" && !f.cuotasPrima) return err("Seleccione la cantidad de cuotas a pagar con prima");
  if (!f.tipoCuota) return err("Seleccione el tipo de cuota del crédito");
  if (m !== "S" && p1 === 0) return err("Debe ingresar el valor de la cuota #1 con prima");
  if (m !== "S" && cp === 2 && p2 === 0) return err("Debe ingresar el valor de la cuota #2 con prima");
  if (m === "P" && cp === 1 && p1 !== valor) return err("El valor de la cuota #1 con prima debe ser igual al valor del crédito");
  if (m === "P" && cp === 2 && p1 + p2 !== valor) return err("La suma de las cuotas con prima debe ser igual al valor del crédito");
  if (m === "M" && cp === 1 && p1 >= valor) return err("El valor de la cuota #1 con prima debe ser menor al valor del crédito");
  if (m === "M" && cp === 2 && p1 + p2 >= valor) return err("El valor de las cuotas con prima debe ser menor al valor del crédito");
  if (m === "S" && valor / cs > e.capacidadPago) return err("El valor de las cuotas supera la capacidad de pago");
  if (m !== "S" && cs > 0 && cp === 1 && (valor - p1) / cs > e.capacidadPago) return err("El valor de las cuotas supera la capacidad de pago");
  if (m !== "S" && cs > 0 && cp === 2 && (valor - p1 - p2) / cs > e.capacidadPago) return err("El valor de las cuotas supera la capacidad de pago");
  return { error: null, advertencias: adv };
}

const aParametros = (f: Formulario, cuotasManuales: ICuotaManual[]): IParametrosPlanCredito => ({
  modalidad: f.modalidad as ModalidadCredito,
  valor: ent(f.valor),
  cuotasSalario: f.modalidad === "P" ? 0 : ent(f.cuotasSalario),
  cuotasPrima: f.modalidad === "S" ? 0 : ent(f.cuotasPrima),
  prima1: f.modalidad === "S" ? 0 : ent(f.prima1),
  prima2: f.modalidad === "S" || ent(f.cuotasPrima) < 2 ? 0 : ent(f.prima2),
  tipoCuota: f.tipoCuota as TipoCuotaCredito,
  cuotasManuales,
});

/** Solicitud de un crédito de estudio: datos, liquidación y guardado (CreditoEstudio_view.php). */
export function NuevoCredito({ estado, tipos, alGuardar }: { estado: IEstadoCreditoEmpleado; tipos: ITipoCreditoEstudio[]; alGuardar: () => void }) {
  const [f, setF] = React.useState<Formulario>(VACIO);
  const [plan, setPlan] = React.useState<IPlanCredito | null>(null);
  const [manuales, setManuales] = React.useState<ICuotaManual[]>([]);
  const [manualAbierto, setManualAbierto] = React.useState(false);
  const [advertencias, setAdvertencias] = React.useState<string[]>([]);
  const [ocupado, setOcupado] = React.useState(false);

  const cambiar = <K extends keyof Formulario>(k: K, v: Formulario[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    setPlan(null);
    setManualAbierto(false);
    setManuales([]);
  };

  // Cuotas de salario permitidas: 1–24 (el PHP advierte sobre más de 12 cuando la frecuencia no es mensual).
  const opcionesCuotas = Array.from({ length: 24 }, (_, i) => String(i + 1));
  const sinSalario = f.modalidad === "P";
  const sinPrima = f.modalidad === "S" || f.modalidad === "";
  const variable = f.tipoCuota === "V" && f.modalidad !== "P";

  const liquidar = async () => {
    const v = validarCredito(f, estado);
    setAdvertencias(v.advertencias);
    if (v.error) {
      notificar(v.error, "error");
      return;
    }
    // Cuota variable: el PHP abre el registro manual de cuotas antes de liquidar.
    if (variable && manuales.length === 0) {
      setManualAbierto(true);
      return;
    }
    setOcupado(true);
    const r = await ejecutarAccion(() => planCreditoServerAction(estado.empleadoId, aParametros(f, variable ? manuales : [])));
    setOcupado(false);
    setPlan(r);
  };

  const guardar = async () => {
    if (!plan) return;
    setOcupado(true);
    const r = await ejecutarAccion(
      () =>
        crearCreditoServerAction({
          empleadoId: estado.empleadoId,
          tipo: f.tipo,
          beneficiario: f.beneficiario as BeneficiarioCredito,
          fechaSolicitud: f.fechaSolicitud,
          plan: aParametros(f, variable ? manuales : []),
        }),
      "Crédito Guardado Correctamente",
    );
    setOcupado(false);
    if (r) {
      setF(VACIO);
      setPlan(null);
      setManuales([]);
      setManualAbierto(false);
      setAdvertencias([]);
      alGuardar();
    }
  };

  return (
    <Tarjeta titulo='Nuevo crédito de estudio' descripcion='Liquide el crédito para revisar el plan de cuotas antes de guardarlo.'>
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-5'>
        <Campo etiqueta='Tipo de crédito' requerido htmlFor='cr-tipo'>
          <Selector id='cr-tipo' vacio='Seleccione' value={f.tipo} onChange={(e) => cambiar("tipo", e.target.value)} opciones={tipos.map((t) => ({ valor: t.codigo, texto: t.descripcion }))} />
        </Campo>
        <Campo etiqueta='Modalidad' requerido htmlFor='cr-mod'>
          <Selector id='cr-mod' vacio='Seleccione' value={f.modalidad} onChange={(e) => cambiar("modalidad", e.target.value as Formulario["modalidad"])} opciones={MODALIDADES} />
        </Campo>
        <Campo etiqueta='Valor' requerido htmlFor='cr-valor' ayuda={`Máximo ${cop(estado.salarioMinimo * 5)}`}>
          <Entrada id='cr-valor' type='number' min={0} value={f.valor} onChange={(e) => cambiar("valor", e.target.value)} />
        </Campo>
        <Campo etiqueta='Fecha de solicitud' requerido htmlFor='cr-fecha'>
          <Entrada id='cr-fecha' type='date' value={f.fechaSolicitud} onChange={(e) => cambiar("fechaSolicitud", e.target.value)} />
        </Campo>
        <Campo etiqueta='Beneficiario' requerido htmlFor='cr-ben'>
          <Selector id='cr-ben' vacio='Seleccione' value={f.beneficiario} onChange={(e) => cambiar("beneficiario", e.target.value as Formulario["beneficiario"])} opciones={BENEFICIARIOS} />
        </Campo>
        <Campo etiqueta='Cuotas con salario' requerido={!sinSalario} htmlFor='cr-cs'>
          <Selector id='cr-cs' vacio='Seleccione' disabled={sinSalario} value={sinSalario ? "" : f.cuotasSalario} onChange={(e) => cambiar("cuotasSalario", e.target.value)} opciones={opcionesCuotas} />
        </Campo>
        <Campo etiqueta='Cuotas con prima' requerido={!sinPrima} htmlFor='cr-cp'>
          <Selector id='cr-cp' vacio='Seleccione' disabled={sinPrima} value={sinPrima ? "" : f.cuotasPrima} onChange={(e) => cambiar("cuotasPrima", e.target.value)} opciones={["1", "2"]} />
        </Campo>
        <Campo etiqueta='Tipo de cuota' requerido htmlFor='cr-tc'>
          <Selector id='cr-tc' vacio='Seleccione' value={f.tipoCuota} onChange={(e) => cambiar("tipoCuota", e.target.value as Formulario["tipoCuota"])} opciones={TIPOS_CUOTA} />
        </Campo>
        {!sinPrima && f.cuotasPrima ? (
          <Campo etiqueta='Valor cuota prima #1' requerido htmlFor='cr-p1'>
            <Entrada id='cr-p1' type='number' min={0} value={f.prima1} onChange={(e) => cambiar("prima1", e.target.value)} />
          </Campo>
        ) : null}
        {!sinPrima && f.cuotasPrima === "2" ? (
          <Campo etiqueta='Valor cuota prima #2' requerido htmlFor='cr-p2'>
            <Entrada id='cr-p2' type='number' min={0} value={f.prima2} onChange={(e) => cambiar("prima2", e.target.value)} />
          </Campo>
        ) : null}
      </div>

      {advertencias.length > 0 ? (
        <Aviso tono='advertencia' titulo='Revise antes de continuar' className='mt-4'>
          <ul className='list-disc pl-5'>
            {advertencias.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Aviso>
      ) : null}

      {manualAbierto ? (
        <div className='mt-4 rounded-lg border p-4'>
          <p className='mb-3 text-sm font-medium'>Cuotas del crédito de cuota variable</p>
          <CuotasManuales
            valor={ent(f.valor)}
            cuotasSalario={sinSalario ? 0 : ent(f.cuotasSalario)}
            cuotasPrima={sinPrima ? 0 : ent(f.cuotasPrima)}
            cuotas={manuales}
            alCambiar={(c) => {
              setManuales(c);
              setPlan(null);
            }}
          />
        </div>
      ) : null}

      <div className='mt-4 flex flex-wrap justify-end gap-2'>
        <Boton variante='secundario' icono={HiOutlineCalculator} onClick={liquidar} disabled={ocupado}>
          Liquidar
        </Boton>
        <Boton variante='primario' icono={HiOutlineCheck} onClick={guardar} disabled={!plan || ocupado}>
          Guardar crédito
        </Boton>
      </div>

      {plan ? (
        <div className='mt-6 border-t pt-4'>
          <PlanCredito plan={plan} />
        </div>
      ) : null}
    </Tarjeta>
  );
}
