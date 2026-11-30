type OfficeLocation = {
  city?: unknown;
  state?: unknown;
};

export const GREATER_SACRAMENTO_CITIES = [
  "Sacramento",
  "West Sacramento",
  "Elk Grove",
  "Rancho Cordova",
  "Citrus Heights",
  "Folsom",
  "Roseville",
  "Rocklin",
] as const;

function normalizeLocation(value: unknown): string {
  return typeof value === "string"
    ? value.trim().replace(/\s+/g, " ").toLowerCase()
    : "";
}

const GREATER_SACRAMENTO_CITY_SET = new Set(
  GREATER_SACRAMENTO_CITIES.map(normalizeLocation),
);

export function isGreaterSacramentoOffice(
  location: OfficeLocation,
): boolean {
  const state = normalizeLocation(location.state);
  if (state !== "ca" && state !== "california") {
    return false;
  }

  return GREATER_SACRAMENTO_CITY_SET.has(normalizeLocation(location.city));
}

export function filterGreaterSacramentoServices<T extends OfficeLocation>(
  services: readonly T[],
): T[] {
  return services.filter(isGreaterSacramentoOffice);
}
