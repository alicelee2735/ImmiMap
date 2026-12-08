// These pure helpers keep URL and provider filtering rules separate from the page.
(function () {
  const helpTypeTags = new Set(Object.keys(HELP_TYPE_LABELS));
  const serviceTags = new Set(Object.keys(SERVICE_LABELS));
  const costTags = new Set(Object.keys(COST_LABELS));
  const typeTags = new Set(Object.keys(TYPE_LABELS));
  const countyTags = new Set(Object.keys(COUNTY_LABELS));

  // "legal" or "community". A provider without a helpType counts as legal help,
  // because the directory started as a list of immigration legal help.
  function helpTypeOf(provider) {
    return provider && provider.helpType === "community" ? "community" : "legal";
  }

  // The English name of a service tag of either kind, so English searches work on the Chinese page.
  function englishServiceLabel(tag) {
    const key = ["service." + tag, "communityService." + tag].find(function (candidate) {
      return SacI18n.has(candidate);
    });
    return key ? SacI18n.t(key, null, "en") : "";
  }

  function valuesFor(filters, key) {
    return Array.isArray(filters[key]) ? filters[key] : [];
  }

  function readFilters(searchString, knownLanguages) {
    const params = new URLSearchParams(searchString);
    const languages = knownLanguages ? new Set(knownLanguages) : null;

    function readValues(key, allowedValues) {
      return Array.from(new Set(params.getAll(key))).filter(function (value) {
        return value !== "" && (!allowedValues || allowedValues.has(value));
      });
    }

    return {
      q: params.get("q") || "",
      kind: readValues("kind", helpTypeTags),
      service: readValues("service", serviceTags),
      cost: readValues("cost", costTags),
      lang: readValues("lang", languages),
      type: readValues("type", typeTags),
      county: readValues("county", countyTags)
    };
  }

  function writeFilters(filters) {
    const params = new URLSearchParams();
    const query = typeof filters.q === "string" ? filters.q.trim() : "";

    if (query) {
      params.set("q", query);
    }

    [
      ["kind", helpTypeTags],
      ["service", serviceTags],
      ["cost", costTags],
      ["lang", null],
      ["type", typeTags],
      ["county", countyTags]
    ].forEach(function (entry) {
      const key = entry[0];
      const allowedValues = entry[1];
      Array.from(new Set(valuesFor(filters, key))).forEach(function (value) {
        if (typeof value === "string" && value !== "" && (!allowedValues || allowedValues.has(value))) {
          params.append(key, value);
        }
      });
    });

    return params.toString().replace(/\+/g, "%20");
  }

  function readPage(searchString) {
    const value = new URLSearchParams(searchString).get("page");
    const page = Number(value);
    return value !== null && Number.isSafeInteger(page) && page > 0 ? page : 1;
  }

  function writePage(searchString, page) {
    const params = new URLSearchParams(searchString);
    const validPage = Number.isSafeInteger(Number(page)) && Number(page) > 0 ? Number(page) : 1;

    if (validPage > 1) {
      params.set("page", String(validPage));
    } else {
      params.delete("page");
    }

    return params.toString().replace(/\+/g, "%20");
  }

  function paginate(items, page, pageSize) {
    const allItems = Array.isArray(items) ? items : [];
    const total = allItems.length;
    const size = Number.isSafeInteger(Number(pageSize)) && Number(pageSize) > 0
      ? Number(pageSize)
      : Math.max(1, total);
    const pageCount = Math.ceil(total / size);
    const requestedPage = Number.isSafeInteger(Number(page)) ? Number(page) : 1;
    const lastPage = Math.max(1, pageCount);
    const currentPage = Math.min(lastPage, Math.max(1, requestedPage));
    const from = total ? (currentPage - 1) * size + 1 : 0;
    const to = total ? Math.min(currentPage * size, total) : 0;

    return {
      items: allItems.slice(from ? from - 1 : 0, to),
      page: currentPage,
      pageCount: pageCount,
      from: from,
      to: to,
      total: total
    };
  }

  function nextFilterState(state, filters) {
    return {
      filters: filters,
      page: 1,
      view: state.view === "map" ? "map" : "list"
    };
  }

  function groupByLocation(providers) {
    const grouped = new Map();

    providers.forEach(function (provider) {
      if (!Number.isFinite(provider.lat) || !Number.isFinite(provider.lng)) {
        return;
      }

      const key = provider.lat.toFixed(5) + "," + provider.lng.toFixed(5);
      if (!grouped.has(key)) {
        grouped.set(key, { lat: provider.lat, lng: provider.lng, providers: [] });
      }
      grouped.get(key).providers.push(provider);
    });

    return Array.from(grouped.values());
  }

  function hostnameOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./i, "");
    } catch (error) {
      return "";
    }
  }

  function formatDate(isoString) {
    if (typeof isoString !== "string" || !isoString.trim()) {
      return "";
    }

    const value = isoString.trim();
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "";
    }
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (dateOnly) {
      const year = Number(dateOnly[1]);
      const month = Number(dateOnly[2]);
      const day = Number(dateOnly[3]);
      const parsedDate = new Date(0);
      parsedDate.setUTCHours(0, 0, 0, 0);
      parsedDate.setUTCFullYear(year, month - 1, day);
      if (parsedDate.getUTCFullYear() !== year ||
          parsedDate.getUTCMonth() !== month - 1 ||
          parsedDate.getUTCDate() !== day) {
        return "";
      }
    }

    // "Mar 3, 2026" in English, "2026年3月3日" in Chinese.
    return SacI18n.fullDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
  }

  function missingFields(provider) {
    const fields = [
      "providerType",
      "lastVerified",
      "sourceUrl",
      "website",
      "address",
      "description",
      "eligibility",
      "cost",
      "services",
      "languages"
    ];

    return fields.filter(function (field) {
      const value = provider[field];
      return value === null ||
        value === undefined ||
        (typeof value === "string" && value.trim() === "") ||
        (Array.isArray(value) && value.length === 0);
    });
  }

  function readinessSummary(providers) {
    const allProviders = Array.isArray(providers) ? providers : [];
    const reviewed = allProviders.filter(function (provider) {
      return provider.reviewed === true;
    }).length;
    const readyToPublish = allProviders.filter(function (provider) {
      return provider.reviewed === true && missingFields(provider).length === 0;
    }).length;

    return {
      total: allProviders.length,
      reviewed: reviewed,
      unreviewed: allProviders.length - reviewed,
      readyToPublish: readyToPublish
    };
  }

  function visibleProviders(providers, config) {
    return providers.filter(function (provider) {
      return config.SHOW_UNREVIEWED || provider.reviewed === true;
    });
  }

  function filterProviders(providers, filters) {
    const query = typeof filters.q === "string" ? filters.q.trim().toLowerCase() : "";
    const kinds = valuesFor(filters, "kind").filter(function (tag) {
      return helpTypeTags.has(tag);
    });
    const services = valuesFor(filters, "service").filter(function (tag) {
      return serviceTags.has(tag);
    });
    const costs = valuesFor(filters, "cost").filter(function (tag) {
      return costTags.has(tag);
    });
    const languages = valuesFor(filters, "lang");
    const types = valuesFor(filters, "type").filter(function (tag) {
      return typeTags.has(tag);
    });
    const counties = valuesFor(filters, "county").filter(function (tag) {
      return countyTags.has(tag);
    });

    return providers.filter(function (provider) {
      const providerServices = Array.isArray(provider.services) ? provider.services : [];
      const providerLanguages = Array.isArray(provider.languages) ? provider.languages : [];

      if (query) {
        const searchableValues = [
          provider.name || "",
          provider.city || "",
          COUNTY_LABELS[provider.county] || "",
          // English county name too, so "yolo" works on the Chinese page.
          SacI18n.has("county." + provider.county) ? SacI18n.t("county." + provider.county, null, "en") : ""
        ].concat(
          providerServices.map(function (tag) {
            return SERVICE_LABELS[tag] || "";
          }),
          providerServices.map(englishServiceLabel),
          providerLanguages,
          // Language names in the reader's language, so "西班牙语" finds Spanish speakers.
          providerLanguages.map(function (language) {
            return SacI18n.languageName(language);
          })
        );
        const matchesQuery = searchableValues.some(function (value) {
          return String(value).toLowerCase().includes(query);
        });

        if (!matchesQuery) {
          return false;
        }
      }

      // Both kinds ticked (or neither) shows everything.
      if (kinds.length && !kinds.includes(helpTypeOf(provider))) {
        return false;
      }

      if (services.length && !services.some(function (tag) {
        return providerServices.includes(tag);
      })) {
        return false;
      }

      // Imported cost data is unverified, so the cost filter only matches reviewed providers.
      if (costs.length && !(provider.reviewed === true && costs.includes(provider.cost))) {
        return false;
      }

      if (languages.length && !languages.some(function (language) {
        return providerLanguages.includes(language);
      })) {
        return false;
      }

      if (types.length && !types.includes(provider.importedType)) {
        return false;
      }

      if (counties.length && !counties.includes(provider.county)) {
        return false;
      }

      return true;
    }).sort(function (first, second) {
      return first.name.localeCompare(second.name);
    });
  }

  function facetCounts(providers) {
    const counts = {
      kind: {},
      service: {},
      cost: {},
      language: {},
      type: {},
      county: {}
    };

    Object.keys(HELP_TYPE_LABELS).forEach(function (tag) {
      counts.kind[tag] = 0;
    });
    Object.keys(SERVICE_LABELS).forEach(function (tag) {
      counts.service[tag] = 0;
    });
    Object.keys(COST_LABELS).forEach(function (tag) {
      counts.cost[tag] = 0;
    });
    Object.keys(TYPE_LABELS).forEach(function (tag) {
      counts.type[tag] = 0;
    });
    Object.keys(COUNTY_LABELS).forEach(function (tag) {
      counts.county[tag] = 0;
    });

    providers.forEach(function (provider) {
      counts.kind[helpTypeOf(provider)] += 1;
      (Array.isArray(provider.services) ? provider.services : []).forEach(function (tag) {
        if (serviceTags.has(tag)) {
          counts.service[tag] += 1;
        }
      });
      // Count cost only for reviewed providers, to match the cost filter above.
      if (provider.reviewed === true && costTags.has(provider.cost)) {
        counts.cost[provider.cost] += 1;
      }
      if (typeTags.has(provider.importedType)) {
        counts.type[provider.importedType] += 1;
      }
      if (countyTags.has(provider.county)) {
        counts.county[provider.county] += 1;
      }
      (Array.isArray(provider.languages) ? provider.languages : []).forEach(function (language) {
        counts.language[language] = (counts.language[language] || 0) + 1;
      });
    });

    return counts;
  }

  function checkedDate(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    const formatted = SacI18n.fullDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
    return fillText(UI_TEXT.lastChecked, { date: formatted });
  }

  // "December 2026" (or "2026年12月" in Chinese) from "2026-12-06"; empty when the date is missing or invalid.
  function monthYear(value) {
    if (!formatDate(value)) {
      return "";
    }
    const date = new Date(value.trim());
    return SacI18n.monthYear(date.getUTCFullYear(), date.getUTCMonth() + 1);
  }

  // The status line under each provider: a reviewed tag with its month, or the unreviewed note.
  function reviewLine(provider) {
    if (provider.reviewed !== true) {
      return REVIEW_LABELS.unreviewed;
    }
    const month = monthYear(provider.lastVerified);
    return month ? fillText(REVIEW_LABELS.reviewedOn, { date: month }) : REVIEW_LABELS.reviewed;
  }

  function rowModel(provider) {
    const services = (Array.isArray(provider.services) ? provider.services : [])
      .filter(function (tag) {
        return serviceTags.has(tag);
      })
      .map(function (tag) {
        return SERVICE_LABELS[tag];
      });
    // Language names in the reader's language (English names stay in providers.json).
    const languages = (Array.isArray(provider.languages) ? provider.languages : []).map(function (language) {
      return SacI18n.languageName(language);
    });
    const separator = UI_TEXT.listSeparator;
    const languageSummary = languages.slice(0, 4).join(separator);
    const languageMore = languages.length > 4 ? fillText(UI_TEXT.moreLanguages, { count: languages.length - 4 }) : "";
    const locationParts = [provider.city, COUNTY_LABELS[provider.county] || provider.state].filter(Boolean);

    const helpType = helpTypeOf(provider);
    const description = typeof provider.description === "string" ? provider.description.trim() : "";

    return {
      name: provider.name,
      // "legal" or "community", and its tag text ("Legal help" or "Community help").
      helpType: helpType,
      helpTypeLabel: HELP_TYPE_LABELS[helpType] || "",
      // Provider descriptions are written in English in providers.json.
      description: description,
      href: SacI18n.href("provider.html?id=" + encodeURIComponent(provider.id)),
      locationLine: UI_TEXT.officePrefix + locationParts.join(", "),
      servicesLine: services.join(" · "),
      typeLine: TYPE_LABELS[provider.importedType] || "",
      credentialLine: CREDENTIAL_LABELS[provider.providerType] || "",
      costLabel: COST_LABELS[provider.cost] || UI_TEXT.costNotListed,
      languagesLine: languages.length ? languageSummary + languageMore : "",
      checkedLine: provider.lastVerified
        ? checkedDate(provider.lastVerified)
        : provider.reviewed === true
          ? UI_TEXT.checkDateNotRecorded
          : "",
      unreviewed: provider.reviewed !== true,
      reviewNote: provider.reviewNote,
      // Fields for the redesigned result row.
      metaLine: [
        TYPE_LABELS[provider.importedType] || "",
        CREDENTIAL_LABELS[provider.providerType] || "",
        locationParts.join(", ")
      ].filter(Boolean).join(" \u00b7 "),
      servicesList: services.join(separator),
      // Community rows say "Services"; legal rows say "Helps with".
      servicesLabel: helpType === "community" ? UI_TEXT.services : UI_TEXT.helpsWith,
      languagesList: languages.join(separator),
      websiteUrl: typeof provider.website === "string" ? provider.website.trim() : "",
      websiteHost: hostnameOf(provider.website),
      // Imported cost data is unverified: only reviewed providers show a cost.
      shownCost: provider.reviewed === true ? (COST_LABELS[provider.cost] || "") : "",
      reviewLine: reviewLine(provider)
    };
  }

  // Service tags split by kind of help, in dictionary order: { legal: [...], community: [...] }.
  function serviceTagsByKind() {
    return {
      legal: Object.keys(LEGAL_SERVICE_LABELS),
      community: Object.keys(COMMUNITY_SERVICE_LABELS)
    };
  }

  window.SacDirectory = Object.freeze({
    helpTypeOf: helpTypeOf,
    serviceTagsByKind: serviceTagsByKind,
    visibleProviders: visibleProviders,
    readFilters: readFilters,
    writeFilters: writeFilters,
    readPage: readPage,
    writePage: writePage,
    paginate: paginate,
    nextFilterState: nextFilterState,
    groupByLocation: groupByLocation,
    hostnameOf: hostnameOf,
    formatDate: formatDate,
    monthYear: monthYear,
    missingFields: missingFields,
    readinessSummary: readinessSummary,
    filterProviders: filterProviders,
    facetCounts: facetCounts,
    rowModel: rowModel
  });
})();
