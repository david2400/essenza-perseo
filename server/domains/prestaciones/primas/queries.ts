import "server-only";
import { cache } from "react";
import { primaRepository } from "./repository";

export const getPrimas = cache(() => primaRepository.list());
export const getQuinquenios = cache(() => primaRepository.quinquenios());
