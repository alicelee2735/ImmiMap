"use client";

import useSWR from "swr";

import { filterGreaterSacramentoServices } from "@/lib/greater-sacramento";
import type { ImmigrationService } from "@/types/immimap";

async function jsonFallbackServices(): Promise<ImmigrationService[]> {
  const { getCatalogServices } = await import("@/lib/catalog-data");
  return getCatalogServices();
}

type MapOrganizationsResult = {
  services: ImmigrationService[];
  usingFallback: boolean;
};

const MAP_ORGANIZATIONS_KEY = "/api/organizations/map";

export async function fetchMapOrganizations(
  url: string,
): Promise<MapOrganizationsResult> {
  let services: ImmigrationService[];
  let usingFallback = false;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Directory service returned ${response.status}.`);
    }

    const payload = (await response.json()) as {
      services?: unknown;
    };
    if (!Array.isArray(payload.services)) {
      throw new Error("Directory service returned an invalid response.");
    }
    services = payload.services as ImmigrationService[];
  } catch (serviceError) {
    try {
      services = await jsonFallbackServices();
      usingFallback = true;
    } catch (catalogError) {
      throw new Error("Directory data could not be loaded.", {
        cause: new AggregateError([serviceError, catalogError]),
      });
    }
  }

  return {
    services: filterGreaterSacramentoServices(services),
    usingFallback,
  };
}

export function useOrganizations() {
  const { data, isLoading, error, mutate } = useSWR(
    MAP_ORGANIZATIONS_KEY,
    fetchMapOrganizations,
    { revalidateOnFocus: false, shouldRetryOnError: false },
  );

  return {
    services: data?.services ?? [],
    loading: isLoading && !error,
    error: error ?? null,
    usingFallback: data?.usingFallback ?? false,
    retry: () => mutate(),
  };
}
