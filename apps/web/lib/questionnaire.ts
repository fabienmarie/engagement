import { questionnaire } from "./taxonomy";

export interface QuestionOption {
  id: string;
  label: string;
  tags?: string[];
  radiusKm?: number;
  discovery?: boolean;
  disabled?: boolean;
  note?: string;
}

export interface QuestionStep {
  id: string;
  dimension: "CAUSES" | "VALUES" | "ACTIONS" | "TERRITORY" | "DISCOVERY";
  multiple: boolean;
  title: string;
  options: QuestionOption[];
}

export const STEPS = questionnaire.steps as QuestionStep[];

export type SearchParams = Record<string, string | string[] | undefined>;

/** Options choisies pour une étape, lues dans l'adresse de la page (aucune donnée n'est enregistrée). */
export function chosenOptions(step: QuestionStep, params: SearchParams): QuestionOption[] {
  const raw = params[step.id];
  const ids = new Set(Array.isArray(raw) ? raw : raw ? [raw] : []);
  return step.options.filter((o) => ids.has(o.id) && !o.disabled);
}
