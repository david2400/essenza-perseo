import "server-only";
import { cache } from "react";
import { transferenciaRepository } from "./repository";

export const getMonitorTransferencias = cache(() => transferenciaRepository.monitor());
