"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { HiOutlineUserMinus } from "react-icons/hi2";
import { Boton, Estado, Pagina, Persona, Selector, Tabla, Tarjeta, fecha } from "@/components/perseo";
import type { ICatalogos } from "@/server/domains/catalogos/types";
import type { IEmpleado } from "../../empleados/models/empleado.interface";
import type { IContrato } from "../../contratos/models/contrato.interface";
import { RetiroDialogo } from "../../contratos/components/retiro-dialogo";

/** Retiros: historial y acción de retirar desde un buscador de empleados activos. */
export function RetirosManager({ demo = true, contratos, empleados, catalogos }: { demo?: boolean; contratos: IContrato[]; empleados: IEmpleado[]; catalogos: ICatalogos }) {
  const router = useRouter();
  const CONTRATOS = contratos;
  const empleadoPorId = (id: number) => empleados.find((e) => e.id === id);
  const [cedula, setCedula] = React.useState("");
  const [abierto, setAbierto] = React.useState(false);
  const [retirados, setRetirados] = React.useState(() => CONTRATOS.filter((c) => c.estado === "R"));
  React.useEffect(() => setRetirados(contratos.filter((c) => c.estado === "R")), [contratos]);
  const activo = CONTRATOS.find((c) => c.estado === "A" && c.cedula === cedula);
  const emp = activo ? empleadoPorId(activo.empleadoId) : undefined;

  return (
    <Pagina eyebrow='Gestión humana' titulo='Retiros' descripcion='Retiro de empleados. No se permite retirar si hay nómina aprobada desde el inicio del contrato activo.' demo={demo}>
      <Tarjeta titulo='Retirar un empleado' descripcion='Seleccione el empleado con contrato activo.'>
        <div className='flex flex-wrap items-end gap-3'>
          <label className='flex min-w-72 flex-1 flex-col gap-1.5 text-xs font-medium text-foreground'>
            Empleado
            <Selector
              value={cedula}
              onChange={(e) => setCedula(e.target.value)}
              vacio='Buscar empleado activo…'
              opciones={CONTRATOS.filter((c) => c.estado === "A")
                .slice(0, 80)
                .map((c) => ({ valor: c.cedula, texto: `${c.empleado} · CC ${c.cedula}` }))}
            />
          </label>
          <Boton variante='peligro' icono={HiOutlineUserMinus} disabled={!emp} onClick={() => setAbierto(true)}>
            Retirar
          </Boton>
        </div>
      </Tarjeta>
      <Tarjeta titulo='Historial de retiros'>
        <Tabla
          filas={retirados}
          clave={(c) => c.id}
          buscar='Buscar retiro'
          exportar='retiros'
          columnas={[
            { id: "e", titulo: "Empleado", valor: (c) => c.empleado, celda: (c) => <Persona nombre={c.empleado} detalle={`CC ${c.cedula}`} /> },
            { id: "car", titulo: "Cargo", valor: (c) => c.cargo },
            { id: "ini", titulo: "Inicio contrato", valor: (c) => c.fechaInicio, celda: (c) => fecha(c.fechaInicio) },
            { id: "fr", titulo: "Fecha retiro", valor: (c) => c.fechaRetiro ?? "", celda: (c) => fecha(c.fechaRetiro) },
            { id: "m", titulo: "Motivo", valor: (c) => c.motivoRetiro ?? "" },
            { id: "u", titulo: "Usuario", valor: (c) => c.usuarioRetiro ?? "" },
            { id: "s", titulo: "Estado", valor: () => "Retirado", celda: () => <Estado valor='Retirado' /> },
          ]}
        />
      </Tarjeta>
      {emp && activo ? (
        <RetiroDialogo
          abierto={abierto}
          alCambiar={setAbierto}
          empleado={emp}
          contrato={activo}
          motivos={catalogos.motivosRetiro}
          alRetirar={(c) => {
            setRetirados((r) => [c, ...r]);
            setCedula("");
            router.refresh();
          }}
        />
      ) : null}
    </Pagina>
  );
}
