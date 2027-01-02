"use client";

import * as React from "react";
import { HiOutlineNoSymbol, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineArrowPath, HiOutlineEye, HiCheck, HiMinus } from "react-icons/hi2";
import { cop, num } from "./formato";
import { Tabla, type Columna } from "./tabla";
import { Aviso, Boton, BotonIcono, Campo, Entrada, Selector, AreaTexto, Estado, Formulario, type Opcion } from "./ui";
import { Confirmar, Interruptor, PanelLateral, notificar, usePanel } from "./interactivos";

export type Registro = Record<string, string | number | boolean | null | undefined>;

export interface CampoCatalogo {
  id: string;
  etiqueta: string;
  tipo?: "texto" | "numero" | "fecha" | "select" | "area" | "switch";
  opciones?: (Opcion | string)[];
  requerido?: boolean;
  ayuda?: string;
  /** Ocupa toda la fila del formulario. */
  completo?: boolean;
  soloLectura?: boolean | ((r: Registro) => boolean);
  /** Si devuelve `false`, el campo no se muestra ni se valida (por ejemplo, según el tipo elegido). */
  visible?: (r: Registro) => boolean;
  /** Control propio en lugar del que corresponde a `tipo` (por ejemplo, un buscador de empleados). */
  control?: (p: { id: string; valor: Registro[string]; alCambiar: (v: Registro[string]) => void; invalido?: boolean; registro: Registro }) => React.ReactNode;
  /** Mensaje de error del valor, o `undefined` si es válido. */
  validar?: (v: Registro[string], r: Registro) => string | undefined;
}

export type AccionCatalogo = "crear" | "editar" | "inactivar" | "activar";

export interface CatalogoProps {
  /** Nombre singular para títulos: "EPS", "tipo de contrato"… */
  singular: string;
  columnas: Columna<Registro>[];
  filas: Registro[];
  campos: CampoCatalogo[];
  /** Campo identificador (por defecto `id`). */
  idCampo?: string;
  /** Campo de estado A/I; si existe se ofrece inactivar/activar (el PHP no elimina catálogos). */
  estadoCampo?: string;
  buscar?: string;
  porPagina?: number;
  exportar?: string;
  barra?: React.ReactNode;
  /** Acciones que el servidor aún no admite: no se ofrecen, y `nota` explica por qué. */
  sin?: AccionCatalogo[];
  nota?: string;
  /** Registros que el servidor no deja cambiar: se abren para consulta, sin Guardar ni Inactivar. */
  soloConsulta?: (r: Registro) => boolean;
  /** Los registros de `soloConsulta` también se pueden activar e inactivar. */
  estadoEnConsulta?: boolean;
  /** Botones propios de cada fila, antes de los del catálogo. */
  acciones?: (r: Registro) => React.ReactNode;
  /** Columnas del formulario del panel. */
  columnasForm?: 1 | 2;
  /**
   * Persiste el registro (server action). Si devuelve `null` no se cierra el panel; si devuelve
   * un registro, ese es el que queda en la tabla (con el id que asignó el servidor).
   */
  alGuardar?: (r: Registro, nuevo: boolean) => Promise<Registro | null> | void;
  /** Persiste el cambio de estado A/I. `false` revierte. */
  alCambiarEstado?: (r: Registro, estado: "A" | "I") => Promise<boolean> | void;
}

const normalizar = (v: string) => v.trim().replace(/\s+/g, " ").toLocaleLowerCase("es-CO");
/** "la unidad" → "Nueva unidad"; "el cargo" → "Nuevo cargo". "El área" es femenino. */
const tituloNuevo = (singular: string) => {
  const [articulo = "", ...resto] = singular.split(" ");
  const nombre = resto.join(" ");
  return `${articulo === "la" || nombre.startsWith("área") ? "Nueva" : "Nuevo"} ${nombre}`;
};
const nombreDe = (r: Registro | null) => String(r?.nombre ?? r?.descripcion ?? "");

/**
 * CRUD genérico de catálogo: tabla + panel lateral de creación/edición + activar/inactivar.
 * Conserva el comportamiento del PHP: los catálogos se inactivan, no se eliminan.
 */
export function Catalogo({
  singular,
  columnas,
  filas: iniciales,
  campos,
  idCampo = "id",
  estadoCampo = "estado",
  buscar = "Buscar…",
  porPagina = 10,
  exportar,
  barra,
  sin = [],
  nota,
  soloConsulta,
  estadoEnConsulta = false,
  acciones,
  columnasForm = 1,
  alGuardar,
  alCambiarEstado,
}: CatalogoProps) {
  const [filas, setFilas] = React.useState(iniciales);
  React.useEffect(() => setFilas(iniciales), [iniciales]);
  const panel = usePanel<Registro>();
  const [borrador, setBorrador] = React.useState<Registro>({});
  const [errores, setErrores] = React.useState<Record<string, string>>({});
  const tieneEstado = filas.some((f) => f[estadoCampo] !== undefined);

  const abrir = (r: Registro | null) => {
    setBorrador(r ? { ...r } : { [estadoCampo]: tieneEstado ? "A" : undefined });
    setErrores({});
    panel.abrir(r);
  };

  const [guardando, setGuardando] = React.useState(false);
  const [avisoRepetido, setAvisoRepetido] = React.useState(false);

  const consulta = panel.registro !== null && (soloConsulta?.(panel.registro) ?? false);
  const visibles = campos.filter((c) => c.visible?.(borrador) ?? true);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (consulta) return;
    const err: Record<string, string> = {};
    visibles.forEach((c) => {
      if (c.requerido && (borrador[c.id] === undefined || borrador[c.id] === "")) err[c.id] = "Campo obligatorio.";
      const invalido = c.validar?.(borrador[c.id], borrador);
      if (invalido) err[c.id] = invalido;
    });
    setErrores(err);
    if (Object.keys(err).length) return;
    // El PHP permite nombres repetidos: se avisa, no se impide.
    const nombre = normalizar(nombreDe(borrador));
    const repetido = nombre !== "" && nombre !== normalizar(nombreDe(panel.registro)) && filas.some((f) => f[idCampo] !== panel.registro?.[idCampo] && normalizar(nombreDe(f)) === nombre);
    if (repetido) setAvisoRepetido(true);
    else await grabar();
  };

  const grabar = async () => {
    const nuevo = !panel.registro;
    const original = panel.registro;
    let guardado: Registro = borrador;
    const r = alGuardar?.(borrador, nuevo);
    if (r) {
      setGuardando(true);
      const res = await r;
      setGuardando(false);
      if (!res) return;
      guardado = res;
    }
    setFilas((fs) => {
      if (nuevo) {
        const max = fs.reduce((m, f) => Math.max(m, Number(f[idCampo]) || 0), 0);
        return [{ ...guardado, [idCampo]: guardado[idCampo] ?? max + 1 }, ...fs];
      }
      return fs.map((f) => (f[idCampo] === original![idCampo] ? { ...guardado } : f));
    });
    if (!r) notificar(nuevo ? `Se creó ${singular}.` : `Se actualizó ${singular}.`);
    panel.alCambiar(false);
  };

  const [porInactivar, setPorInactivar] = React.useState<Registro | null>(null);

  const alternar = async (r: Registro) => {
    const activo = r[estadoCampo] === "A";
    const p = alCambiarEstado?.(r, activo ? "I" : "A");
    if (p && !(await p)) return;
    setFilas((fs) => fs.map((f) => (f[idCampo] === r[idCampo] ? { ...f, [estadoCampo]: activo ? "I" : "A" } : f)));
    if (!p) notificar(activo ? `Se inactivó ${singular}.` : `Se activó ${singular}.`);
  };

  const puede = (a: AccionCatalogo) => !sin.includes(a);
  const conAcciones = puede("editar") || (tieneEstado && (puede("inactivar") || puede("activar")));

  const cols: Columna<Registro>[] = [
    ...columnas,
    ...(tieneEstado && !columnas.some((c) => c.id === estadoCampo)
      ? [{ id: estadoCampo, titulo: "Estado", valor: (r: Registro) => String(r[estadoCampo] ?? ""), celda: (r: Registro) => <Estado valor={String(r[estadoCampo] ?? "")} /> }]
      : []),
    ...(conAcciones ? [{
      id: "_acciones",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der" as const,
      ordenable: false,
      celda: (r: Registro) => {
        const lectura = soloConsulta?.(r) ?? false;
        const conEstado = tieneEstado && (!lectura || estadoEnConsulta);
        return (
          <span className='inline-flex gap-0.5'>
            {acciones?.(r)}
            {lectura ? <BotonIcono icono={HiOutlineEye} etiqueta='Consultar' onClick={() => abrir(r)} /> : puede("editar") ? <BotonIcono icono={HiOutlinePencilSquare} etiqueta='Editar' onClick={() => abrir(r)} /> : null}
            {conEstado && r[estadoCampo] === "A" && puede("inactivar") ? <BotonIcono icono={HiOutlineNoSymbol} etiqueta='Inactivar' tono='peligro' onClick={() => setPorInactivar(r)} /> : null}
            {conEstado && r[estadoCampo] !== "A" && puede("activar") ? <BotonIcono icono={HiOutlineArrowPath} etiqueta='Activar' onClick={() => alternar(r)} /> : null}
          </span>
        );
      },
    }] : []),
  ];

  const set = (id: string, v: Registro[string]) => setBorrador((b) => ({ ...b, [id]: v }));

  return (
    <>
      {nota ? (
        <Aviso tono='info' className='mb-3'>
          {nota}
        </Aviso>
      ) : null}
      <Tabla
        columnas={cols}
        filas={filas}
        clave={(r) => String(r[idCampo])}
        buscar={buscar}
        porPagina={porPagina}
        exportar={exportar}
        recordar={exportar ?? singular}
        barra={
          <>
            {barra}
            <span className='flex-1' />
            {puede("crear") ? (
              <Boton variante='primario' icono={HiOutlinePlus} onClick={() => abrir(null)}>
                Nuevo
              </Boton>
            ) : null}
          </>
        }
      />
      <PanelLateral
        abierto={panel.abierto}
        alCambiar={panel.alCambiar}
        titulo={consulta ? `Consultar ${singular}` : panel.registro ? `Editar ${singular}` : tituloNuevo(singular)}
        ancho={columnasForm === 2 ? "lg" : "md"}
        pie={consulta ? <Boton onClick={() => panel.alCambiar(false)}>Cerrar</Boton> : (
          <>
            <Boton onClick={() => panel.alCambiar(false)}>Cancelar</Boton>
            <Boton variante='primario' type='submit' form='form-catalogo' disabled={guardando}>
              Guardar
            </Boton>
          </>
        )}>
        <form id='form-catalogo' onSubmit={guardar} noValidate>
          <fieldset disabled={consulta} className='contents'>
          <Formulario columnas={columnasForm}>
            {visibles.map((c) => {
              const v = borrador[c.id];
              const id = `cat-${c.id}`;
              const comun = { id, "aria-invalid": errores[c.id] ? true : undefined, disabled: typeof c.soloLectura === "function" ? c.soloLectura(borrador) : c.soloLectura };
              let control: React.ReactNode;
              if (c.control) control = c.control({ id, valor: v, alCambiar: (x) => set(c.id, x), invalido: !!errores[c.id], registro: borrador });
              else switch (c.tipo) {
                case "select":
                  control = <Selector {...comun} opciones={c.opciones ?? []} vacio='Seleccione…' value={String(v ?? "")} onChange={(e) => set(c.id, e.target.value)} />;
                  break;
                case "area":
                  control = <AreaTexto {...comun} value={String(v ?? "")} onChange={(e) => set(c.id, e.target.value)} />;
                  break;
                case "switch":
                  return (
                    <div key={c.id} className={columnasForm === 2 ? "sm:col-span-2" : undefined}>
                      <Interruptor etiqueta={c.etiqueta} descripcion={c.ayuda} marcado={Boolean(v)} alCambiar={(x) => set(c.id, x)} />
                    </div>
                  );
                default:
                  control = (
                    <Entrada
                      {...comun}
                      type={c.tipo === "numero" ? "number" : c.tipo === "fecha" ? "date" : "text"}
                      value={v == null ? "" : String(v)}
                      onChange={(e) => set(c.id, c.tipo === "numero" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
                    />
                  );
              }
              return (
                <Campo
                  key={c.id}
                  htmlFor={id}
                  etiqueta={c.etiqueta}
                  requerido={c.requerido}
                  ayuda={c.ayuda}
                  error={errores[c.id]}
                  className={c.completo && columnasForm === 2 ? "sm:col-span-2" : undefined}>
                  {control}
                </Campo>
              );
            })}
          </Formulario>
          </fieldset>
        </form>
      </PanelLateral>
      <Confirmar
        abierto={porInactivar !== null}
        alCambiar={(v) => !v && setPorInactivar(null)}
        titulo={`Inactivar ${singular}`}
        mensaje={`${nombreDe(porInactivar) ? `«${nombreDe(porInactivar)}» ` : "El registro "}dejará de aparecer en los formularios. Los datos ya guardados no cambian y se puede volver a activar.`}
        textoAccion='Inactivar'
        variante='peligro'
        alConfirmar={() => porInactivar && void alternar(porInactivar)}
      />
      <Confirmar
        abierto={avisoRepetido}
        alCambiar={setAvisoRepetido}
        titulo='Nombre repetido'
        mensaje={`Ya existe un registro llamado «${nombreDe(borrador)}». Si lo guarda, quedarán dos con el mismo nombre en los formularios.`}
        textoAccion='Guardar de todos modos'
        alConfirmar={() => void grabar()}
      />
    </>
  );
}

/** Atajos para columnas de catálogo. */
export const col = {
  texto: (id: string, titulo: string, extra: Partial<Columna<Registro>> = {}): Columna<Registro> => ({
    id,
    titulo,
    valor: (r) => (r[id] == null ? "" : String(r[id])),
    ...extra,
  }),
  id: (id = "id", titulo = "Id"): Columna<Registro> => ({
    id,
    titulo,
    valor: (r) => Number(r[id]),
    celda: (r) => <span className='font-mono text-xs text-muted-foreground'>{String(r[id])}</span>,
    ancho: "4.5rem",
  }),
  codigo: (id: string, titulo: string): Columna<Registro> => ({
    id,
    titulo,
    valor: (r) => String(r[id] ?? ""),
    celda: (r) => <span className='rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground'>{String(r[id] ?? "")}</span>,
  }),
  estado: (id = "estado"): Columna<Registro> => ({
    id,
    titulo: "Estado",
    valor: (r) => String(r[id] ?? ""),
    celda: (r) => <Estado valor={String(r[id] ?? "")} />,
  }),  /** Booleano como ícono (✓ / –), útil para matrices de aportes y afectaciones. */
  si: (id: string, titulo: string): Columna<Registro> => ({
    id,
    titulo,
    alinear: "centro",
    valor: (r) => (r[id] ? "Sí" : "No"),
    celda: (r) =>
      r[id] ? <HiCheck className='mx-auto h-4 w-4 text-[hsl(var(--success))]' aria-label='Sí' /> : <HiMinus className='mx-auto h-4 w-4 text-muted-foreground/50' aria-label='No' />,
  }),
  dinero: (id: string, titulo: string): Columna<Registro> => ({ id, titulo, alinear: "der", valor: (r) => Number(r[id] ?? 0), celda: (r) => cop(Number(r[id] ?? 0)) }),
  numero: (id: string, titulo: string): Columna<Registro> => ({ id, titulo, alinear: "der", valor: (r) => Number(r[id] ?? 0), celda: (r) => num(Number(r[id] ?? 0)) }),
};
