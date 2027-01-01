"use client";

import * as React from "react";
import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, CeldaPie, Entrada, Formulario, GrillaKpi, Kpi, PanelLateral, Pagina, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, cop, fecha, hoyColombia, notificar, num, usePanel, type Columna } from "@/components/perseo";
import { ingresarInventarioServerAction, movimientosKardexServerAction, saldosDotacionServerAction } from "@/app/[locale]/(protected)/dotacion/inventario/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ILineaIngreso, IMovimientoKardex, ISaldoArticulo } from "../models/inventario.interface";

type Articulo = { articulo: string; tipo: string; tallas: string[]; valor: number };
const LINEA: ILineaIngreso = { articulo: "", talla: "", cantidad: 1, valor: 0, iva: 19 };
const BAJO = 5;

/** Ingreso de inventario de dotación por compra y kardex por artículo y talla. */
export function InventarioDotacionManager({ demo = true, saldos: s0, articulos, proveedores }: { demo?: boolean; saldos: ISaldoArticulo[]; articulos: Articulo[]; proveedores: string[] }) {
  const [saldos, setSaldos] = React.useState(s0);
  const [tab, setTab] = React.useState("ingreso");
  const [cab, setCab] = React.useState(() => ({ proveedor: "", factura: "", fecha: hoyColombia() }));
  const [lineas, setLineas] = React.useState<ILineaIngreso[]>([{ ...LINEA }]);
  const [guardando, setGuardando] = React.useState(false);
  const kardex = usePanel<ISaldoArticulo>();
  const [movs, setMovs] = React.useState<IMovimientoKardex[]>([]);

  const subtotal = (l: ILineaIngreso) => l.cantidad * l.valor;
  const totalIva = lineas.reduce((s, l) => s + (subtotal(l) * l.iva) / 100, 0);
  const total = lineas.reduce((s, l) => s + subtotal(l), 0) + totalIva;
  const setL = (i: number, p: Partial<ILineaIngreso>) => setLineas((ls) => ls.map((l, j) => (j === i ? { ...l, ...p } : l)));
  const valido = cab.proveedor && cab.factura.trim() && lineas.some((l) => l.articulo && l.talla && l.cantidad > 0);

  const ingresar = async () => {
    setGuardando(true);
    const n = await ejecutarAccion(() => ingresarInventarioServerAction({ ...cab, lineas: lineas.filter((l) => l.articulo && l.talla) }));
    setGuardando(false);
    if (n === null) return;
    notificar(`${num(n)} unidades ingresadas al inventario.`);
    setLineas([{ ...LINEA }]);
    setCab((c) => ({ ...c, factura: "" }));
    const s = await ejecutarAccion(() => saldosDotacionServerAction());
    if (s) setSaldos(s);
  };
  const verKardex = async (s: ISaldoArticulo) => {
    kardex.abrir(s);
    setMovs([]);
    const r = await ejecutarAccion(() => movimientosKardexServerAction(s.articulo, s.talla));
    if (r) setMovs(r);
  };

  const colSaldo: Columna<ISaldoArticulo>[] = [
    { id: "a", titulo: "Artículo", valor: (s) => s.articulo, celda: (s) => <span className='font-medium text-foreground'>{s.articulo}</span> },
    { id: "t", titulo: "Talla", valor: (s) => s.talla, alinear: "centro" },
    { id: "e", titulo: "Entradas", valor: (s) => s.entradas, celda: (s) => num(s.entradas), alinear: "der" },
    { id: "s", titulo: "Salidas", valor: (s) => s.salidas, celda: (s) => num(s.salidas), alinear: "der" },
    { id: "sa", titulo: "Saldo", valor: (s) => s.saldo, celda: (s) => (s.saldo < BAJO ? <Pill tono='peligro'>{num(s.saldo)}</Pill> : <span className='font-medium tabular-nums'>{num(s.saldo)}</span>), alinear: "der" },
    { id: "v", titulo: "Valor unitario", valor: (s) => s.valorUnitario, celda: (s) => cop(s.valorUnitario), alinear: "der" },
    { id: "vt", titulo: "Valor inventario", valor: (s) => s.saldo * s.valorUnitario, celda: (s) => cop(s.saldo * s.valorUnitario), alinear: "der" },
  ];
  let corrido = 0;
  const filasKardex = movs.map((m) => {
    corrido += m.tipo === "Entrada" ? m.cantidad : -m.cantidad;
    return { ...m, saldo: corrido };
  });

  return (
    <Pagina eyebrow='Dotación' titulo='Inventario de dotación' descripcion='Ingrese las compras de dotación por factura y consulte el kardex por artículo y talla.' demo={demo}>
      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Referencias (artículo · talla)' valor={num(saldos.length)} />
        <Kpi etiqueta='Unidades en inventario' valor={num(saldos.reduce((s, x) => s + x.saldo, 0))} />
        <Kpi etiqueta='Valor del inventario' valor={cop(saldos.reduce((s, x) => s + x.saldo * x.valorUnitario, 0))} />
        <Kpi etiqueta={`Referencias con saldo < ${BAJO}`} valor={saldos.filter((s) => s.saldo < BAJO).length} tono='advertencia' />
      </GrillaKpi>
      <Pestanas valor={tab} alCambiar={setTab} items={[{ valor: "ingreso", texto: "Ingreso de inventario" }, { valor: "kardex", texto: "Kardex" }]}>
        <PestanaContenido valor='ingreso'>
          <Tarjeta titulo='Compra de dotación'>
            <Formulario columnas={3}>
              <Campo etiqueta='Proveedor (tercero)' requerido>
                <Selector value={cab.proveedor} onChange={(e) => setCab({ ...cab, proveedor: e.target.value })} vacio='Seleccione' opciones={proveedores} />
              </Campo>
              <Campo etiqueta='N.º factura' requerido>
                <Entrada value={cab.factura} onChange={(e) => setCab({ ...cab, factura: e.target.value })} />
              </Campo>
              <Campo etiqueta='Fecha'>
                <Entrada type='date' value={cab.fecha} onChange={(e) => setCab({ ...cab, fecha: e.target.value })} />
              </Campo>
            </Formulario>
            <div className='mt-5 overflow-x-auto rounded-lg border border-border'>
              <table className='w-full text-sm'>
                <thead className='bg-muted/50 text-left text-xs text-muted-foreground'>
                  <tr>
                    <th className='px-3 py-2 font-medium'>Artículo</th>
                    <th className='px-3 py-2 font-medium'>Talla</th>
                    <th className='px-3 py-2 text-right font-medium'>Cantidad</th>
                    <th className='px-3 py-2 text-right font-medium'>Valor unitario</th>
                    <th className='px-3 py-2 text-right font-medium'>IVA %</th>
                    <th className='px-3 py-2 text-right font-medium'>Valor total</th>
                    <th className='w-10'>
                      <span className='sr-only'>Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-border'>
                  {lineas.map((l, i) => {
                    const art = articulos.find((a) => a.articulo === l.articulo);
                    return (
                      <tr key={i}>
                        <td className='px-3 py-1.5'>
                          <Selector aria-label='Artículo' className='h-8 min-w-48' value={l.articulo} onChange={(e) => { const a = articulos.find((x) => x.articulo === e.target.value); setL(i, { articulo: e.target.value, talla: "", valor: a?.valor ?? 0 }); }} vacio='Seleccione' opciones={articulos.map((a) => a.articulo)} />
                        </td>
                        <td className='px-3 py-1.5'>
                          <Selector aria-label='Talla' className='h-8 w-24' value={l.talla} disabled={!art} onChange={(e) => setL(i, { talla: e.target.value })} vacio='—' opciones={art?.tallas ?? []} />
                        </td>
                        <td className='px-3 py-1.5'>
                          <Entrada aria-label='Cantidad' type='number' min={1} className='ml-auto h-8 w-20 text-right' value={l.cantidad} onChange={(e) => setL(i, { cantidad: Number(e.target.value) || 0 })} />
                        </td>
                        <td className='px-3 py-1.5'>
                          <Entrada aria-label='Valor unitario' type='number' min={0} step={1000} className='ml-auto h-8 w-28 text-right' value={l.valor} onChange={(e) => setL(i, { valor: Number(e.target.value) || 0 })} />
                        </td>
                        <td className='px-3 py-1.5'>
                          <Selector aria-label='IVA' className='ml-auto h-8 w-20' value={String(l.iva)} onChange={(e) => setL(i, { iva: Number(e.target.value) })} opciones={["0", "5", "19"]} />
                        </td>
                        <td className='px-3 py-1.5 text-right tabular-nums'>{cop(subtotal(l) * (1 + l.iva / 100))}</td>
                        <td className='px-2'>
                          <BotonIcono etiqueta='Quitar línea' tono='peligro' icono={HiOutlineTrash} disabled={lineas.length === 1} onClick={() => setLineas((ls) => ls.filter((_, j) => j !== i))} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className='mt-4 flex flex-wrap items-center justify-between gap-3'>
              <Boton tamano='sm' icono={HiOutlinePlus} onClick={() => setLineas((ls) => [...ls, { ...LINEA }])}>
                Agregar artículo
              </Boton>
              <div className='flex items-center gap-5 text-sm'>
                <span className='text-muted-foreground'>IVA {cop(totalIva)}</span>
                <span className='text-base font-semibold text-foreground'>Total {cop(total)}</span>
                <Boton variante='primario' disabled={!valido || guardando} onClick={ingresar}>
                  {guardando ? "Guardando…" : "Ingresar al inventario"}
                </Boton>
              </div>
            </div>
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='kardex'>
          <Tarjeta>
            <Tabla
              columnas={colSaldo}
              filas={saldos}
              clave={(s) => s.id}
              agrupar={(s) => `${s.tipo} · ${s.articulo}`}
              buscar='Buscar artículo'
              exportar='kardex-dotacion'
              porPagina={60}
              densa
              alSeleccionar={(s) => void verKardex(s)}
              pie={
                <tr>
                  <CeldaPie colSpan={4}>Total inventario</CeldaPie>
                  <CeldaPie alinear='der'>{num(saldos.reduce((s, x) => s + x.saldo, 0))}</CeldaPie>
                  <CeldaPie />
                  <CeldaPie alinear='der'>{cop(saldos.reduce((s, x) => s + x.saldo * x.valorUnitario, 0))}</CeldaPie>
                </tr>
              }
            />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
      <PanelLateral abierto={kardex.abierto} alCambiar={kardex.alCambiar} ancho='lg' titulo={kardex.registro ? `Kardex · ${kardex.registro.articulo}` : ""} descripcion={kardex.registro ? `Talla ${kardex.registro.talla} · saldo ${num(kardex.registro.saldo)}` : ""}>
        <table className='w-full text-sm'>
          <thead className='text-left text-xs text-muted-foreground'>
            <tr className='border-b border-border'>
              <th className='py-2 font-medium'>Fecha</th>
              <th className='py-2 font-medium'>Documento</th>
              <th className='py-2 font-medium'>Tercero</th>
              <th className='py-2 text-right font-medium'>Entrada</th>
              <th className='py-2 text-right font-medium'>Salida</th>
              <th className='py-2 text-right font-medium'>Saldo</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-border'>
            {filasKardex.map((m) => (
              <tr key={m.id}>
                <td className='py-2'>{fecha(m.fecha)}</td>
                <td className='py-2 font-mono text-xs'>{m.documento}</td>
                <td className='py-2 text-muted-foreground'>{m.tercero}</td>
                <td className='py-2 text-right tabular-nums'>{m.tipo === "Entrada" ? num(m.cantidad) : ""}</td>
                <td className='py-2 text-right tabular-nums'>{m.tipo === "Salida" ? num(m.cantidad) : ""}</td>
                <td className='py-2 text-right font-medium tabular-nums'>{num(m.saldo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </PanelLateral>
    </Pagina>
  );
}
