import "server-only";
import { cache } from "react";
import { anticipoRepository } from "./repository";

export const getMotivosAnticipo = cache(() => anticipoRepository.motivos());
