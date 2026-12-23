export const designs = {
  smaragd: ["Smaragd", "032824"],
  kobber: ["Kobber", "4a1c00"],
  is: ["Isblå", "122941"],
  grafitt: ["Grafitt", "111217"],
  indigo: ["Indigo", "151437"],
  tech: ["Glidelås", "090b16"],
  fjord: ["Blåtime", "0a2142"],
} as const;

export type Design = keyof typeof designs;
export function isDesign(value: unknown): value is Design {
  return typeof value === "string" && Object.hasOwn(designs, value);
}
