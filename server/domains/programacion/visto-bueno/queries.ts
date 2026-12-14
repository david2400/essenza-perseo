import "server-only";
import { cache } from "react";
import { voboRepository } from "./repository";

export const getTotalesVoBo = cache(() => voboRepository.list());
