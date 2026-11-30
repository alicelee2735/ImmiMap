"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Languages, Loader2, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImmimapMap } from "@/components/map/immimap-map";
import { PricingBadge } from "@/components/map/pricing-badge";
import { MapZoomControls, type MapCommands } from "@/components/map/map-zoom-controls";
import { MobileFiltersControl } from "@/components/map/mobile-filters-control";
import { ServiceDetailSheet } from "@/components/map/service-detail-sheet";
import {
  DEFAULT_SEARCH_VALUES,
  OrganizationSearch,
  type LocationSuggestion,
  type OrganizationSearchValues,
  type StateSuggestion,
} from "@/components/search/organization-search";
import { useMobileSheetHeight } from "@/hooks/use-mobile-sheet-height";
import { useOrganizations } from "@/hooks/use-organizations";
import {
  pagesNeededForIndex,
  paginateResults,
} from "@/lib/map-results-page";
import {
  filterServicesByQuery,
  filterServicesByCity,
  getServiceCity,
  getServiceStreet,
} from "@/lib/search-services";
import { cn } from "@/lib/utils";
import {
  ALL_STATES,
  areFiltersAtDefaults,
  collectServiceTypes,
  filterServices,
  useMapFiltersStore,
} from "@/stores/map-filters";
import type { ImmigrationService } from "@/types/immimap";

function searchFromQueryParam(q: string | null): OrganizationSearchValues {
  const query = q?.trim() ?? "";
  if (!query) return DEFAULT_SEARCH_VALUES;
  return { ...DEFAULT_SEARCH_VALUES, query };
}

type ServiceResultCardProps = {
  service: ImmigrationService;
  selected: boolean;
  hovered: boolean;
  onSelect: () => void;
  setHoveredId: (id: string | null) => void;
};

/** Compact sidebar list card — essentials only; full profile lives in the detail drawer. */
function ServiceResultCard({
  service,
  selected,
  hovered,
  onSelect,
  setHoveredId,
}: ServiceResultCardProps) {
  const tMap = useTranslations("Map");
  const cardRef = useRef<HTMLDivElement | null>(null);
  const city = getServiceCity(service);
  const locationLabel = city ? `${city}, ${service.state}` : service.state;
  const street = getServiceStreet(service);
  const languages = service.languages?.filter(Boolean) ?? [];
  const languagePreview =
    languages.length > 2
      ? `${languages.slice(0, 2).join(", ")} +${languages.length - 2}`
      : languages.join(", ");

  useEffect(() => {
    if (selected) {
      cardRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [selected]);

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onMouseEnter={() => setHoveredId(service.id)}
      onMouseLeave={() => setHoveredId(null)}
      onFocus={() => setHoveredId(service.id)}
      onBlur={() => setHoveredId(null)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "cursor-pointer border-l-4 border-l-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal-amber",
        selected
          ? "border-l-route-blue bg-signal-amber/10"
          : hovered
            ? "border-l-signal-amber bg-paper"
            : "hover:border-l-route-blue/40 hover:bg-paper",
      )}
    >
      <div className="space-y-2.5 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap gap-1.5">
          {service.services_offered[0] ? (
          <Badge
            variant="outline"
            className="rounded-sm border border-route-blue/30 bg-paper font-medium text-ink-navy"
          >
            {service.services_offered[0]}
          </Badge>
          ) : null}
          <PricingBadge pricing={service.pricing} />
        </div>

        <h3 className="font-sans text-base font-semibold tracking-tight text-ink-navy sm:text-lg">
          {service.name}
        </h3>

        <div className="flex items-start gap-1.5 text-sm text-charcoal">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-route-blue" aria-hidden />
          <span className="leading-snug">
            {street ? (
              <>
                <span className="block text-charcoal">{street}</span>
                <span className="block text-xs text-charcoal/60">{locationLabel}</span>
              </>
            ) : (
              locationLabel
            )}
          </span>
        </div>

        {languagePreview ? (
          <p className="flex items-start gap-1.5 text-xs text-charcoal/80">
            <Languages className="mt-0.5 h-3.5 w-3.5 shrink-0 text-route-blue" aria-hidden />
            <span className="leading-relaxed">{languagePreview}</span>
          </p>
        ) : null}

        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto px-0 text-sm font-semibold text-route-blue"
          onClick={(event) => {
            event.stopPropagation();
            onSelect();
          }}
        >
          {tMap("viewDetails")}
        </Button>
      </div>
    </div>
  );
}

function SidebarSkeleton() {
  return (
    <div className="divide-y divide-gray-200" aria-hidden>
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="animate-pulse space-y-2.5 px-4 py-3.5 sm:px-5">
          <div className="flex gap-2">
            <div className="h-5 w-16 rounded-sm bg-slate-200" />
            <div className="h-5 w-20 rounded-sm bg-slate-200" />
          </div>
          <div className="h-5 w-3/4 rounded bg-slate-200" />
          <div className="h-3 w-1/2 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function MapDashboard() {
  const t = useTranslations("Map");
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("service");
  const [search, setSearch] = useState<OrganizationSearchValues>(() =>
    searchFromQueryParam(searchParams.get("q")),
  );
  const { services, loading, error, usingFallback, retry } = useOrganizations();
  const [directoryView, setDirectoryView] = useState<"list" | "map">("list");
  const states = useMapFiltersStore((s) => s.states);
  const categories = useMapFiltersStore((s) => s.categories);
  const availableServiceTypes = useMapFiltersStore((s) => s.availableServiceTypes);
  const pricingTiers = useMapFiltersStore((s) => s.pricingTiers);
  const languages = useMapFiltersStore((s) => s.languages);
  const selectedServiceId = useMapFiltersStore((s) => s.selectedServiceId);
  const hoveredProviderId = useMapFiltersStore((s) => s.hoveredProviderId);
  const selectService = useMapFiltersStore((s) => s.selectService);
  const setHoveredId = useMapFiltersStore((s) => s.setHoveredProviderId);
  const setStates = useMapFiltersStore((s) => s.setStates);
  const setCategories = useMapFiltersStore((s) => s.setCategories);
  const setAvailableServiceTypes = useMapFiltersStore(
    (s) => s.setAvailableServiceTypes,
  );
  const requestDefaultFrame = useMapFiltersStore((s) => s.requestDefaultFrame);
  const clearFocusBounds = useMapFiltersStore((s) => s.clearFocusBounds);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const mapCommandsRef = useRef<MapCommands | null>(null);
  const onMapCommandsReady = useCallback((commands: MapCommands | null) => {
    mapCommandsRef.current = commands;
  }, []);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { height: mobileSheetHeight, dragging: sheetDragging, handleProps: sheetHandleProps } =
    useMobileSheetHeight(shellRef, { selected: Boolean(selectedServiceId) });

  useEffect(() => {
    if (loading) return;
    setAvailableServiceTypes(collectServiceTypes(services));
  }, [loading, services, setAvailableServiceTypes]);

  useEffect(() => {
    if (!categoryParam) return;
    const category = availableServiceTypes.find(
      (serviceType) =>
        serviceType.toLowerCase() === categoryParam.trim().toLowerCase(),
    );
    if (category) setCategories([category]);
  }, [availableServiceTypes, categoryParam, setCategories]);

  const storeFiltered = useMemo(
    () =>
      filterServices(services, {
        states,
        categories,
        availableServiceTypes,
        pricingTiers,
        languages,
      }),
    [services, states, categories, availableServiceTypes, pricingTiers, languages],
  );

  const visible = useMemo(() => {
    if (search.city) {
      return filterServicesByCity(
        storeFiltered,
        search.city,
        search.cityState,
      );
    }
    // State suggestion already narrowed the store filter — skip text matching.
    if (search.selectedState) {
      return storeFiltered;
    }
    return filterServicesByQuery(storeFiltered, search.query);
  }, [
    storeFiltered,
    search.city,
    search.cityState,
    search.selectedState,
    search.query,
  ]);

  const [loadedPages, setLoadedPages] = useState(1);
  const visibleKey = useMemo(
    () => visible.map((service) => service.id).join("\0"),
    [visible],
  );

  useEffect(() => {
    setLoadedPages(1);
  }, [visibleKey]);

  useEffect(() => {
    if (!selectedServiceId) return;
    const index = visible.findIndex((service) => service.id === selectedServiceId);
    if (index < 0) return;
    const needed = pagesNeededForIndex(index);
    setLoadedPages((pages) => (pages < needed ? needed : pages));
  }, [selectedServiceId, visible]);

  const listed = useMemo(
    () => paginateResults(visible, loadedPages),
    [visible, loadedPages],
  );

  useEffect(() => {
    if (
      selectedServiceId &&
      !visible.some((service) => service.id === selectedServiceId)
    ) {
      selectService(null);
    }
  }, [selectService, selectedServiceId, visible]);

  const empty = !loading && visible.length === 0;
  const fatalError = !loading && Boolean(error) && services.length === 0;
  const searchActive = Boolean(
    search.query.trim() || search.city || search.selectedState,
  );
  const filtersDefault = areFiltersAtDefaults({
    states,
    categories,
    availableServiceTypes,
    pricingTiers,
    languages,
  });
  const filterCount = (searchActive ? 1 : 0) + (filtersDefault ? 0 : 1);

  const onSelectSuggestion = (service: ImmigrationService) =>
    selectService(service.id);
  const onSelectLocation = (location: LocationSuggestion) => {
    selectService(null);
    clearFocusBounds();
    setStates([location.state]);
  };
  const onSelectState = (state: StateSuggestion) => {
    selectService(null);
    setStates([state.code]);
    requestDefaultFrame();
  };
  const onClearSearch = () => {
    selectService(null);
    setStates([...ALL_STATES]);
    requestDefaultFrame();
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden">
      <header className="shrink-0 border-b border-rule bg-paper px-4 py-3 md:px-6">
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-sans text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                {t("directoryTitle")}
              </h1>
              <p
                className={cn(
                  "mt-1 text-sm leading-5 text-ink-muted",
                  directoryView === "map" && "max-md:hidden",
                )}
              >
                {t("directoryLead")}
              </p>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                {t("scopeNote")}
              </p>
            </div>
            <div
              className="flex shrink-0 gap-1 rounded-sm border border-rule bg-white p-1"
              role="group"
              aria-label={t("viewToggleLabel")}
            >
              <Button
                type="button"
                size="sm"
                variant={directoryView === "list" ? "default" : "ghost"}
                className="min-h-9 rounded-sm px-3"
                aria-pressed={directoryView === "list"}
                onClick={() => setDirectoryView("list")}
              >
                {t("listView")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={directoryView === "map" ? "default" : "ghost"}
                className="min-h-9 rounded-sm px-3"
                aria-pressed={directoryView === "map"}
                onClick={() => setDirectoryView("map")}
              >
                {t("mapView")}
              </Button>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <OrganizationSearch
                variant="plain"
                hideFiltersOnMobile
                values={search}
                onChange={setSearch}
                suggestions={storeFiltered}
                onSelectSuggestion={onSelectSuggestion}
                onSelectLocation={onSelectLocation}
                onSelectState={onSelectState}
                onClear={onClearSearch}
              />
            </div>
            <div className="shrink-0 md:hidden">
              <MobileFiltersControl
                open={filtersOpen}
                onOpenChange={setFiltersOpen}
                filterCount={filterCount}
                search={search}
                onSearchChange={setSearch}
                suggestions={storeFiltered}
                onSelectSuggestion={onSelectSuggestion}
                onSelectLocation={onSelectLocation}
                onSelectState={onSelectState}
                onClear={onClearSearch}
              />
            </div>
          </div>
        </div>
      </header>

      <div
        ref={shellRef}
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden p-0 md:flex-row md:gap-4 md:p-4"
        style={{ ["--mobile-sheet-h" as string]: `${mobileSheetHeight}px` }}
      >
        {directoryView === "map" ? (
          <section className="relative z-0 min-h-0 min-w-0 flex-1 overflow-hidden bg-white max-md:absolute max-md:inset-0 md:rounded-sm md:border md:border-rule md:shadow-sm">
            <div className="absolute right-3 top-3 z-[1001] md:right-4 md:top-4">
              <MapZoomControls
                onZoomIn={() => mapCommandsRef.current?.zoomIn()}
                onZoomOut={() => mapCommandsRef.current?.zoomOut()}
              />
            </div>
            <ImmimapMap
              services={loading ? [] : visible}
              onCommandsReady={onMapCommandsReady}
            />
            {loading ? (
              <div
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-background/60 backdrop-blur-[1px]"
                role="status"
                aria-live="polite"
              >
                <div className="flex flex-col items-center gap-3 rounded-sm border border-rule bg-white/95 px-6 py-4 shadow-sm">
                  <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden />
                  <p className="text-sm font-medium text-muted-foreground">
                    {t("loadingMap")}
                  </p>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <aside
          className={cn(
            "relative z-10 flex min-h-0 w-full shrink-0 flex-col overflow-hidden border border-rule bg-white",
            directoryView === "map" &&
              "max-md:absolute max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:h-[var(--mobile-sheet-h)] max-md:rounded-t-sm md:h-full md:w-[400px] md:rounded-sm",
            directoryView === "list" && "h-full md:rounded-sm",
            directoryView === "map" &&
              !sheetDragging &&
              "max-md:transition-[height] max-md:duration-200 max-md:ease-out",
          )}
        >
          {directoryView === "map" ? (
            <div
              className="relative z-30 cursor-grab touch-none select-none border-b border-rule active:cursor-grabbing md:hidden"
              style={{ touchAction: "none" }}
              role="button"
              aria-label={t("sheetDragHint")}
              tabIndex={0}
              {...sheetHandleProps}
            >
              <div className="flex min-h-11 items-center justify-center">
                <div className="h-1.5 w-10 rounded-full bg-slate-300" aria-hidden />
                <span className="sr-only">{t("sheetDragHint")}</span>
              </div>
            </div>
          ) : null}

          <div className="shrink-0 border-b border-rule px-4 py-3 md:px-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-river">
              {t("resultsEyebrow")}
            </p>
            <h2 className="mt-1 font-sans text-lg font-semibold tracking-tight text-ink">
              {t("resultsTitle")}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {loading
                ? t("loadingResults")
                : t("resultsCount", { count: visible.length })}
            </p>
            {usingFallback && !fatalError ? (
              <p className="mt-2 text-xs leading-5 text-ink-muted" role="status">
                <span className="font-semibold text-ink">
                  {t("offlineCatalogLabel")}.
                </span>{" "}
                {t("offlineCatalogHint")}
              </p>
            ) : null}
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
            <div className="immimap-results-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-smooth">
              {loading ? (
                <SidebarSkeleton />
              ) : fatalError ? (
                <div
                  className="mx-4 mt-4 rounded-sm border border-rule bg-paper p-4 text-sm text-ink"
                  role="alert"
                >
                  <p className="font-semibold">{t("serviceUnavailable")}</p>
                  <p className="mt-1 text-ink-muted">
                    {t("serviceUnavailableHint")}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    className="mt-3 rounded-sm"
                    onClick={() => void retry()}
                  >
                    {t("retry")}
                  </Button>
                </div>
              ) : empty ? (
                <div className="px-4 py-8 text-center sm:px-5" role="status">
                  <p className="text-sm font-semibold text-ink">
                    {t("emptyStateTitle")}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {t("emptyStateHint")}
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-rule">
                    {listed.items.map((service) => (
                      <ServiceResultCard
                        key={service.id}
                        service={service}
                        selected={service.id === selectedServiceId}
                        hovered={service.id === hoveredProviderId}
                        onSelect={() => selectService(service.id)}
                        setHoveredId={setHoveredId}
                      />
                    ))}
                  </div>
                  {listed.hasMore ? (
                    <div className="px-4 py-3 sm:px-5">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full rounded-sm"
                        onClick={() => setLoadedPages((pages) => pages + 1)}
                      >
                        {t("loadMore")}
                      </Button>
                    </div>
                  ) : null}
                </>
              )}
            </div>

            <ServiceDetailSheet services={services} />
          </div>
        </aside>
      </div>
    </div>
  );
}
