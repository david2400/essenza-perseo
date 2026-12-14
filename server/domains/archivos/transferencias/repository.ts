import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { TRANSFERENCIAS } from "@/server/demo/obligaciones";
import { ServerApiError } from "@/server/lib/types";
import type { IMonitorTransferencias, ITransferenciaBanco } from "./types";

/** Transferencias bancarias del pago de nómina por banco. */
let bancos: ITransferenciaBanco[] = [...TRANSFERENCIAS];

export const transferenciaRepository = {
  async monitor(): Promise<IMonitorTransferencias> {
    return {
      periodo: "2026-12 Q2",
      coincidencia: 98.7,
      bancos,
      discrepancias: ACTIVOS.slice(5, 8).map((e, i) => ({ cedula: e.cedula, nombre: e.nombre, campo: ["Cuenta", "Banco", "Valor"][i]!, volante: ["0012345678", e.banco, "1.845.300"][i]!, transferencia: ["0012345687", "Davivienda", "1.845.000"][i]! })),
    };
  },
  async generar(banco: string): Promise<ITransferenciaBanco> {
    const b = bancos.find((x) => x.banco === banco);
    if (!b) throw new ServerApiError({ message: "El banco no tiene pagos en el periodo.", status: 404 });
    if (b.estado === "Aplicado") throw new ServerApiError({ message: "El archivo ya fue aplicado por el banco.", status: 409 });
    const nuevo: ITransferenciaBanco = { ...b, estado: "Generado", archivo: `${banco.replace(/\s/g, "").toUpperCase()}_20261230.txt` };
    bancos = bancos.map((x) => (x.banco === banco ? nuevo : x));
    return nuevo;
  },
};
