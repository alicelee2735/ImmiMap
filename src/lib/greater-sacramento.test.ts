import assert from "node:assert/strict";
import test from "node:test";

import {
  filterGreaterSacramentoServices,
  GREATER_SACRAMENTO_CITIES,
  isGreaterSacramentoOffice,
} from "./greater-sacramento";
import { getCatalogServices } from "./catalog-data";
import { fetchMapOrganizations } from "../hooks/use-organizations";
import type { ImmigrationService } from "../types/immimap";

test("includes each approved city in California", () => {
  for (const city of GREATER_SACRAMENTO_CITIES) {
    assert.equal(isGreaterSacramentoOffice({ city, state: "CA" }), true);
  }
});

test("normalizes case, surrounding whitespace, repeated spaces, and state name", () => {
  assert.equal(
    isGreaterSacramentoOffice({
      city: "  wEsT   sAcRaMeNtO ",
      state: "  California  ",
    }),
    true,
  );
  assert.equal(
    isGreaterSacramentoOffice({ city: "  CITRUS   HEIGHTS ", state: " ca " }),
    true,
  );
});

test("requires an exact approved city and a California state", () => {
  for (const city of ["Oakland", "Sacramento County", "West Sac", "Folsom Hills"]) {
    assert.equal(isGreaterSacramentoOffice({ city, state: "CA" }), false);
  }

  assert.equal(
    isGreaterSacramentoOffice({ city: "Sacramento", state: "NV" }),
    false,
  );
  assert.equal(
    isGreaterSacramentoOffice({ city: "Sacramento", state: "California, USA" }),
    false,
  );
});

test("excludes missing and empty office locations", () => {
  for (const location of [
    {},
    { state: "CA" },
    { city: "Sacramento" },
    { city: "", state: "CA" },
    { city: "   ", state: "CA" },
    { city: "Sacramento", state: "" },
    { city: "Sacramento", state: "   " },
  ]) {
    assert.equal(isGreaterSacramentoOffice(location), false);
  }
});

function service(
  id: string,
  city: string,
  state: ImmigrationService["state"],
): ImmigrationService {
  return {
    id,
    name: id,
    type: "NGO",
    city,
    state,
    address: `1 Main St, ${city}, ${state}`,
    latitude: 38.58,
    longitude: -121.49,
    services_offered: ["Asylum"],
    thumbnail_image_url: "",
  };
}

test("filters Supabase map results before returning them to the directory", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        services: [
          service("sacramento", "Sacramento", "CA"),
          service("oakland", "Oakland", "CA"),
        ],
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );

  try {
    const result = await fetchMapOrganizations("/api/organizations/map");
    assert.equal(result.usingFallback, false);
    assert.deepEqual(result.services.map((entry) => entry.id), ["sacramento"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("filters the offline catalog with the same office-location rule", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(null, { status: 503 });

  try {
    const result = await fetchMapOrganizations("/api/organizations/map");
    const expected = filterGreaterSacramentoServices(getCatalogServices());

    assert.equal(result.usingFallback, true);
    assert.deepEqual(
      result.services.map((entry) => entry.id),
      expected.map((entry) => entry.id),
    );
    assert.ok(result.services.length > 0);
    assert.ok(result.services.every(isGreaterSacramentoOffice));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
