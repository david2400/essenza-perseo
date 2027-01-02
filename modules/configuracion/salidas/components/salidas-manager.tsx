"use client";

import * as React from "react";
import { Aviso, Pagina, PestanaContenido, Pestanas } from "@/components/perseo";
import { ListasEmpresa, SECCION_PROCESOS, type IListasEmpresa } from "@/modules/configuracion/listas";
import type { IPerfilSalidas } from "../models/salidas.interface";
import { PerfilEmpresa } from "./perfil-empresa";
import { PerfilUnidades } from "./perfil-unidades";

/** NIT, cuentas, centros y listas de conceptos de cada archivo. En el PHP estaban fijos en los procedimientos. */
export function SalidasManager({ demo = true, perfil, listas }: { demo?: boolean; perfil: IPerfilSalidas; listas: IListasEmpresa }) {
  const [datos, setDatos] = React.useState(perfil);
  const [listasActuales, setListas] = React.useState(listas);
  const deSalidas = listasActuales.listas.filter((l) => l.seccion && l.seccion !== SECCION_PROCESOS);
  const secciones = [...new Set(deSalidas.map((l) => l.seccion!))];
  const pendientes = secciones.filter((s) => deSalidas.some((l) => l.seccion === s && !l.revisada));
  // Los empleados no vienen en la respuesta de las listas: los trae la página.
  const recibir = (r: IListasEmpresa) => setListas((a) => ({ ...r, opciones: { ...r.opciones, EMPLOYEE: a.opciones.EMPLOYEE } }));

  return (
    <Pagina
      demo={demo}
      eyebrow='Configuración'
      titulo='Archivos y contabilidad'
      descripcion='Datos de su empresa en el archivo del banco, la PILA, la nómina electrónica, la contabilidad y los reportes. Cada cambio vale desde el próximo archivo.'>
      {pendientes.length ? (
        <Aviso tono='advertencia' titulo='Hay listas sin revisar'>
          Falta revisar listas de: {pendientes.join(", ")}. Esos archivos pueden no generarse hasta que las revise. Si una lista no aplica en su empresa, ábrala y guárdela vacía.
        </Aviso>
      ) : null}
      <Pestanas items={[{ valor: "empresa", texto: "Empresa" }, { valor: "unidades", texto: "Unidades de pago", conteo: datos.unidades.length }, ...secciones.map((s) => ({ valor: s, texto: s, conteo: deSalidas.filter((l) => l.seccion === s).length }))]}>
        <PestanaContenido valor='empresa'>
          <PerfilEmpresa perfil={datos.empresa} alGuardar={setDatos} />
        </PestanaContenido>
        <PestanaContenido valor='unidades'>
          <PerfilUnidades unidades={datos.unidades} alGuardar={setDatos} />
        </PestanaContenido>
        {secciones.map((s) => (
          <PestanaContenido key={s} valor={s}>
            <ListasEmpresa datos={listasActuales} listas={deSalidas.filter((l) => l.seccion === s)} vacio='No hay elementos para elegir.' alGuardar={recibir} />
          </PestanaContenido>
        ))}
      </Pestanas>
    </Pagina>
  );
}
