import "server-only";
import { cache } from "react";
import { anticipoRepository } from "./repository";

export const getAnticipos = cache(() => anticipoRepository.list());
