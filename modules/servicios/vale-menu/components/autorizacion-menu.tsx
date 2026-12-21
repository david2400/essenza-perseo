"use client";

import * as React from "react";
import { HiOutlineChevronLeft, HiOutlineChevronRight, HiOutlineXMark } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Entrada, Kpi, MESES, Selector, Tarjeta, cop } from "@/components/perseo";
import { anularValeMenuServerAction, autorizarMenuServerAction, calendarioMenuServerAction } from "@/app/[locale]/(protected)/servicios/vale-menu/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { cn } from "@repo/ui/utils";
import { BuscadorEmpleado } from "./buscador-empleado";
import type { ICategoriaMenu, ICentroMenu, IEmpleadoMenu, IValeMenu } from "../models/vale-menu.interface";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const iso = (a: number, m: number, d: number) => `${a}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/**
 * Autorización por días (Valemenu del PHP): calendario del mes con los vales autorizados (naranja) y entregados (verde);
 * se marcan los días nuevos, el centro y subcentro de costo y se graba un vale por día.
 */
export function AutorizacionMenu({ empleados, centros }: { empleados: IEmpleadoMenu[]; centros: ICentroMenu[] }) {
  const ahora = new Date();
  const [empleado, setEmpleado] = React.useState<IEmpleadoMenu | null>(null);
  const [anio, setAnio] = React.useState(ahora.getFullYear());
  const [mes, setMes] = React.useState(ahora.getMonth() + 1);
  const [vales, setVales] = React.useState<IValeMenu[]>([]);
  const [categoria, setCategoria] = React.useState<ICategoriaMenu | null>(null);
  const [marcados, setMarcados] = React.useState<string[]>([]);
  const [centro, setCentro] = React.useState("");
  const [subcentro, setSubcentro] = React.useState("");
  const [observacion, setObservacion] = React.useState("");
  const [ocupado, setOcupado] = React.useState(false);

  const cargar = async (e: IEmpleadoMenu | null, a: number, m: number) => {
    setMarcados([]);
    if (!e) return (setVales([]), setCategoria(null));
    const r = await ejecutarAccion(() => calendarioMenuServerAction(e.id, a, m));
    if (r) {
      setVales(r.vales);
      setCategoria(r.categoria);
      // Como en el PHP, el centro y subcentro se precargan con los del último vale del funcionario.
      const ultimo = r.vales.at(-1);
      if (ultimo && !centro) {
        setCentro(ultimo.centro);
        setSubcentro(ultimo.subcentro);
      }
    }
  };

  const mover = (delta: number) => {
    const d = new Date(anio, mes - 1 + delta, 1);
    setAnio(d.getFullYear());
    setMes(d.getMonth() + 1);
    void cargar(empleado, d.getFullYear(), d.getMonth() + 1);
  };

  const porDia = new Map(vales.map((v) => [v.fecha, v]));
  const diasMes = new Date(anio, mes, 0).getDate();
  const desfase = (new Date(anio, mes - 1, 1).getDay() + 6) % 7;
  const celdas: (number | null)[] = [...Array<null>(desfase).fill(null), ...Array.from({ length: diasMes }, (_, i) => i + 1)];

  const alternar = (f: string) => setMarcados((xs) => (xs.includes(f) ? xs.filter((x) => x !== f) : [...xs, f].sort()));

  const autorizar = async () => {
    if (!empleado) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => autorizarMenuServerAction(empleado.id, marcados, centro, subcentro, observacion, anio, mes), `${marcados.length} vale(s) autorizado(s).`);
    setOcupado(false);
    if (r) {
      setVales(r.vales);
      setMarcados([]);
      setObservacion("");
    }
  };

  const anular = async (v: IValeMenu) => {
    if (!empleado) return;
    const r = await ejecutarAccion(() => anularValeMenuServerAction(v.id, empleado.id, anio, mes), "Autorización anulada.");
    if (r) setVales(r.vales);
  };

  const subcentros = centros.find((c) => c.codigo === centro)?.subcentros ?? [];

  return (
    <div className='grid gap-4 xl:grid-cols-[1fr_22rem]'>
      <Tarjeta
        titulo={`${MESES[mes - 1]} ${anio}`}
        acciones={
          <div className='flex gap-1'>
            <BotonIcono icono={HiOutlineChevronLeft} etiqueta='Mes anterior' onClick={() => mover(-1)} />
            <BotonIcono icono={HiOutlineChevronRight} etiqueta='Mes siguiente' onClick={() => mover(1)} />
          </div>
        }>
        {!empleado ? (
          <p className='py-16 text-center text-sm text-muted-foreground'>Busque un funcionario para ver y programar sus vales del mes.</p>
        ) : (
          <>
            <div className='grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-muted-foreground'>
              {DIAS.map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className='mt-1.5 grid grid-cols-7 gap-1.5'>
              {celdas.map((d, i) => {
                if (d === null) return <div key={`v${i}`} />;
                const f = iso(anio, mes, d);
                const v = porDia.get(f);
                const marcado = marcados.includes(f);
                return (
                  <div
                    key={f}
                    className={cn(
                      "relative flex h-20 flex-col rounded-lg border p-1.5 text-left text-xs transition-colors",
                      v?.estado === "E" && "border-[hsl(var(--success))]/40 bg-[hsl(var(--success))]/10",
                      v?.estado === "A" && "border-orange-300 bg-orange-50 dark:bg-orange-500/10",
                      !v && "cursor-pointer hover:bg-muted",
                      marcado && "border-primary bg-primary/10 ring-1 ring-primary",
                    )}
                    role={v ? undefined : "button"}
                    tabIndex={v ? undefined : 0}
                    aria-pressed={v ? undefined : marcado}
                    onClick={() => !v && alternar(f)}
                    onKeyDown={(e) => !v && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), alternar(f))}>
                    <span className='font-semibold tabular-nums'>{d}</span>
                    {v && (
                      <span className='mt-auto truncate' title={`${v.centro} - ${v.subcentro}${v.observacion ? ` · ${v.observacion}` : ""} · ${v.creadoPor}`}>
                        {v.estado === "E" ? `Entregado ${v.valor ? cop(v.valor) : ""}` : "Autorizado"}
                      </span>
                    )}
                    {marcado && <span className='mt-auto text-primary'>Nuevo</span>}
                    {v?.estado === "A" && (
                      <button type='button' aria-label='Anular autorización' title='Anular autorización' className='absolute right-1 top-1 rounded p-0.5 hover:bg-orange-200/60' onClick={() => void anular(v)}>
                        <HiOutlineXMark className='h-3.5 w-3.5' />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <div className='mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground'>
              <span className='flex items-center gap-1.5'><i className='h-2.5 w-2.5 rounded-sm bg-orange-300' />Autorizado</span>
              <span className='flex items-center gap-1.5'><i className='h-2.5 w-2.5 rounded-sm bg-[hsl(var(--success))]' />Entregado</span>
              <span className='flex items-center gap-1.5'><i className='h-2.5 w-2.5 rounded-sm bg-primary' />Por autorizar</span>
            </div>
          </>
        )}
      </Tarjeta>
      <div className='flex flex-col gap-4'>
        <Tarjeta titulo='Funcionario'>
          <div className='flex flex-col gap-3'>
            <Campo etiqueta='Buscar' htmlFor='vm-empleado'>
              <BuscadorEmpleado id='vm-empleado' empleados={empleados} alElegir={(e) => (setEmpleado(e), void cargar(e, anio, mes))} />
            </Campo>
            {categoria && (
              <div className='grid grid-cols-2 gap-2'>
                <Kpi etiqueta='Valor del menú' valor={cop(categoria.valor)} detalle={`${categoria.salariosMinimos.toLocaleString("es-CO")} SMLV`} />
                <Kpi etiqueta='Almuerzo' valor={cop(categoria.valorAlmuerzo)} tono='neutro' />
              </div>
            )}
          </div>
        </Tarjeta>
        <Tarjeta titulo='Autorizar días'>
          <div className='flex flex-col gap-3'>
            <Campo etiqueta='Centro de costo' requerido>
              <Selector value={centro} onChange={(e) => (setCentro(e.target.value), setSubcentro(""))} opciones={[{ valor: "", texto: "Seleccione" }, ...centros.map((c) => ({ valor: c.codigo, texto: `${c.codigo} · ${c.nombre}` }))]} />
            </Campo>
            <Campo etiqueta='Subcentro' requerido>
              <Selector value={subcentro} onChange={(e) => setSubcentro(e.target.value)} opciones={[{ valor: "", texto: "Seleccione" }, ...subcentros.map((s) => ({ valor: s.codigo, texto: `${s.codigo} · ${s.nombre}` }))]} />
            </Campo>
            <Campo etiqueta='Observación' htmlFor='vm-obs'>
              <Entrada id='vm-obs' maxLength={200} value={observacion} onChange={(e) => setObservacion(e.target.value)} />
            </Campo>
            {!!marcados.length && <p className='text-xs text-muted-foreground'>{marcados.map((f) => f.slice(8)).join(", ")}</p>}
            <Boton variante='primario' disabled={!empleado || !marcados.length || !centro || !subcentro || ocupado} onClick={autorizar}>
              Autorizar {marcados.length ? `${marcados.length} día(s)` : ""}
            </Boton>
            <Aviso tono='info'>Un funcionario no puede autorizarse su propio vale y no se permiten dos vales el mismo día.</Aviso>
          </div>
        </Tarjeta>
      </div>
    </div>
  );
}
