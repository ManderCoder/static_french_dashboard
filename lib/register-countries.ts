import { ISO_ALPHA2_TO_REGISTER_VALUE, REGISTER_COUNTRIES, REGISTER_COUNTRY_VALUES } from "@/constants";

export function normalizeToRegisterCountry(
  raw: string | null | undefined
): string {
  const t = raw?.trim() ?? "";
  if (!t) return "";
  if (REGISTER_COUNTRY_VALUES.has(t)) return t;
  const upper = t.toUpperCase();
  if (upper.length === 2 && ISO_ALPHA2_TO_REGISTER_VALUE[upper]) {
    return ISO_ALPHA2_TO_REGISTER_VALUE[upper];
  }
  const lower = t.toLowerCase();
  const hit = REGISTER_COUNTRIES.find(
    (c) =>
      c.value.toLowerCase() === lower ||
      c.label.toLowerCase() === lower
  );
  return hit?.value ?? "";
}
