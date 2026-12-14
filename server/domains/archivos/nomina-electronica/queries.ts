import "server-only";
import { cache } from "react";
import { nominaElectronicaRepository } from "./repository";

export const getDocumentosNel = cache(() => nominaElectronicaRepository.list());
