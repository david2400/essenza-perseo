import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IPerfilEmpresa, IPerfilSalidas, IPerfilUnidad } from "./types";

const RUTA = "/payroll/output-profile";

function aPerfil(d: Dto): IPerfilSalidas {
  const e = d.company as Dto | null | undefined;
  return {
    empresa: e
      ? {
          nit: txt(e.tax_id),
          digito: txt(e.tax_id_check_digit),
          razonSocial: txt(e.legal_name),
          primerNombre: txt(e.short_name_first),
          segundoNombre: txt(e.short_name_second),
          banco: txt(e.bank_code),
          departamento: txt(e.state_code),
          municipio: txt(e.city_code),
          arl: txt(e.pila_arl_code),
          prefijoNomina: txt(e.electronic_payroll_prefix),
          centroContable: txt(e.accounting_center),
          documentoContable: txt(e.accounting_document_code),
        }
      : null,
    unidades: (d.units as Dto[]).map((u) => ({ id: Number(u.business_unit_id), nombre: txt(u.name), activa: u.active === true, perfil: u.profile ? aUnidad(u.profile as Dto) : null })),
  };
}

function aUnidad(p: Dto): IPerfilUnidad {
  return {
    presentacion: txt(p.pila_presentation),
    codigoSucursal: txt(p.pila_branch_code),
    nombreSucursal: txt(p.pila_branch_name),
    cuentaPagadora: txt(p.transfer_account),
    tipoCuenta: txt(p.transfer_account_type),
    cuentaContable: txt(p.payroll_account),
    centro: txt(p.payroll_center),
    subcentro: txt(p.payroll_sub_center),
    tercero: txt(p.payroll_third_party),
    cuentaAnticipos: txt(p.severance_advance_account),
    cuentasDe: txt(p.accounts_from_unit_id),
    aprendices: p.apprentice_unit === true,
    reparteCentros: p.distributes_accounting === true,
  };
}

/** Datos de salida de la empresa del usuario contra `/api/payroll/output-profile`. */
export const salidaPerseo = {
  async consultar(): Promise<IPerfilSalidas> {
    return aPerfil(await perseoFetch.get<Dto>(RUTA));
  },
  async guardarEmpresa(e: IPerfilEmpresa): Promise<IPerfilSalidas> {
    return aPerfil(
      await perseoFetch.put<Dto>(RUTA, {
        tax_id: e.nit,
        tax_id_check_digit: e.digito,
        legal_name: e.razonSocial,
        short_name_first: e.primerNombre,
        short_name_second: e.segundoNombre,
        bank_code: e.banco,
        state_code: e.departamento,
        city_code: e.municipio,
        pila_arl_code: e.arl,
        electronic_payroll_prefix: e.prefijoNomina,
        accounting_center: e.centroContable,
        accounting_document_code: e.documentoContable,
      }),
    );
  },
  async guardarUnidad(id: number, p: IPerfilUnidad): Promise<IPerfilSalidas> {
    return aPerfil(
      await perseoFetch.put<Dto>(`${RUTA}/units/${id}`, {
        pila_presentation: p.presentacion,
        pila_branch_code: p.codigoSucursal,
        pila_branch_name: p.nombreSucursal,
        transfer_account: p.cuentaPagadora,
        transfer_account_type: p.tipoCuenta,
        payroll_account: p.cuentaContable,
        payroll_center: p.centro,
        payroll_sub_center: p.subcentro,
        payroll_third_party: p.tercero,
        severance_advance_account: p.cuentaAnticipos,
        accounts_from_unit_id: p.cuentasDe ? Number(p.cuentasDe) : null,
        apprentice_unit: p.aprendices,
        distributes_accounting: p.reparteCentros,
      }),
    );
  },
};
