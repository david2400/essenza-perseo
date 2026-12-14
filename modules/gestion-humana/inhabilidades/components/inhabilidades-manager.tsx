"use client";

import * as React from "react";
import { HiOutlinePlus, HiOutlineDocumentArrowDown } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Entrada, Formulario, Pagina, PanelLateral, Persona, Pill, Selector, Tabla, Tarjeta, fecha, notificar, type Columna } from "@/components/perseo";
import { registrarInhabilidadServerAction } from "@/app/[locale]/(protected)/gestion-humana/inhabilidades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IInhabilidad } from "../models/inhabilidad.interface";

const TIPOS = ["Disciplinaria (Procuraduría)", "Fiscal (Contraloría)", "Penal (Policía)", "Medidas correctivas (RNMC)", "Delitos sexuales (Ley 1918)"];
const RESULTADOS = ["Sin registros", "Con registros"];

/** Consultas de inhabilidades y delitos sexuales de aspirantes y empleados. */
export function InhabilidadesManager({ initialData }: { initialData: IInhabilidad[] }) {
  const [filas, setFilas] = React.useState(initialData);
  const [resultado, setResultado] = React.useState("");
  const [desde, setDesde] = React.useState("");
  const [hasta, setHasta] = React.useState("");
  const [abierto, setAbierto] = React.useState(false);
  const [guardando, setGuardando] = React.useState(false);

  const visibles = filas.filter((r) => (!resultado || r.resultado === resultado) && (!desde || r.fechaConsulta >= desde) && (!hasta || r.fechaConsulta <= hasta));

  const registrar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    setGuardando(true);
    const r = await ejecutarAccion(
      () => registrarInhabilidadServerAction({ cedula: v("cedula"), nombre: v("nombre"), tipo: v("tipo"), fechaConsulta: v("fechaConsulta"), resultado: v("resultado") }),
      "Consulta registrada.",
    );
    setGuardando(false);
    if (r) {
      setFilas((fs) => [r, ...fs]);
      setAbierto(false);
    }
  };

  const columnas: Columna<IInhabilidad>[] = [
    { id: "f", titulo: "Fecha consulta", valor: (r) => r.fechaConsulta, celda: (r) => fecha(r.fechaConsulta) },
    { id: "n", titulo: "Persona", valor: (r) => `${r.nombre} ${r.cedula}`, celda: (r) => <Persona nombre={r.nombre} detalle={`CC ${r.cedula}`} />, fija: true },
    { id: "t", titulo: "Tipo de consulta", valor: (r) => r.tipo },
    { id: "r", titulo: "Resultado", valor: (r) => r.resultado, celda: (r) => <Pill tono={r.resultado === "Sin registros" ? "exito" : "peligro"}>{r.resultado}</Pill> },
    { id: "u", titulo: "Consultado por", valor: (r) => r.usuario },
    {
      id: "s",
      titulo: <span className='sr-only'>Soporte</span>,
      alinear: "der",
      celda: () => <BotonIcono icono={HiOutlineDocumentArrowDown} etiqueta='Descargar soporte' onClick={() => notificar("El soporte se descargará cuando perseo_java exponga los adjuntos.")} />,
    },
  ];

  return (
    <Pagina
      eyebrow='Gestión humana'
      titulo='Consultas de inhabilidades y delitos sexuales'
      descripcion='Registro de las consultas en Procuraduría, Contraloría, Policía y RNMC hechas a aspirantes y empleados.'
      demo
      acciones={
        <Boton variante='primario' icono={HiOutlinePlus} onClick={() => setAbierto(true)}>
          Ingresar registro
        </Boton>
      }>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={visibles}
          clave={(r) => r.id}
          buscar='Buscar por cédula o nombre'
          exportar='inhabilidades'
          barra={
            <>
              <Entrada type='date' aria-label='Desde' className='w-40' value={desde} onChange={(e) => setDesde(e.target.value)} />
              <Entrada type='date' aria-label='Hasta' className='w-40' value={hasta} onChange={(e) => setHasta(e.target.value)} />
              <Selector aria-label='Resultado' className='w-40' value={resultado} onChange={(e) => setResultado(e.target.value)} opciones={RESULTADOS} vacio='Todos' />
            </>
          }
        />
      </Tarjeta>
      <PanelLateral abierto={abierto} alCambiar={setAbierto} titulo='Ingresar registro' descripcion='Resultado de la consulta de antecedentes.'>
        <form id='form-inhabilidad' onSubmit={registrar}>
          <Formulario columnas={1}>
            <Campo etiqueta='Cédula' requerido>
              <Entrada name='cedula' inputMode='numeric' required />
            </Campo>
            <Campo etiqueta='Nombre completo' requerido>
              <Entrada name='nombre' required />
            </Campo>
            <Campo etiqueta='Tipo de consulta' requerido>
              <Selector name='tipo' opciones={TIPOS} required />
            </Campo>
            <Campo etiqueta='Fecha de consulta' requerido>
              <Entrada name='fechaConsulta' type='date' defaultValue='2026-12-14' required />
            </Campo>
            <Campo etiqueta='Resultado' requerido>
              <Selector name='resultado' opciones={RESULTADOS} required />
            </Campo>
            <Campo etiqueta='Certificado' ayuda='PDF de la consulta. Se adjuntará cuando perseo_java reciba archivos.'>
              <Entrada name='certificado' type='file' accept='application/pdf' />
            </Campo>
          </Formulario>
          <div className='mt-5 flex justify-end gap-2'>
            <Boton onClick={() => setAbierto(false)}>Cancelar</Boton>
            <Boton type='submit' variante='primario' disabled={guardando}>
              Guardar
            </Boton>
          </div>
        </form>
      </PanelLateral>
    </Pagina>
  );
}
