import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { salidaPerseo } from "./perseo";
import type { IPerfilEmpresa, IPerfilSalidas, IPerfilUnidad } from "./types";

let demo: IPerfilSalidas = {
  empresa: { nit: "900000000", digito: "1", razonSocial: "Empresa Demo", primerNombre: "EMPRESA", segundoNombre: "DEMO", banco: "000051", departamento: "63", municipio: "63001", arl: "14-25", prefijoNomina: "NE", centroContable: "001", documentoContable: "CNG" },
  unidades: [
    { id: 1, nombre: "Administración", activa: true, perfil: { presentacion: "U", codigoSucursal: "", nombreSucursal: "", cuentaPagadora: "", tipoCuenta: "", cuentaContable: "", centro: "", subcentro: "", tercero: "", cuentaAnticipos: "", cuentasDe: "", aprendices: false, reparteCentros: true } },
    { id: 2, nombre: "Clínica", activa: true, perfil: null },
  ],
};

/** Datos de la empresa y de sus unidades de pago en los archivos de salida. */
export const salidaRepository = {
  async consultar(): Promise<IPerfilSalidas> {
    return modoDemo() ? demo : salidaPerseo.consultar();
  },
  async guardarEmpresa(empresa: IPerfilEmpresa): Promise<IPerfilSalidas> {
    if (!modoDemo()) return salidaPerseo.guardarEmpresa(empresa);
    demo = { ...demo, empresa };
    return demo;
  },
  async guardarUnidad(id: number, perfil: IPerfilUnidad): Promise<IPerfilSalidas> {
    if (!modoDemo()) return salidaPerseo.guardarUnidad(id, perfil);
    demo = { ...demo, unidades: demo.unidades.map((u) => (u.id === id ? { ...u, perfil } : u)) };
    return demo;
  },
};
