// Keep display names separate from the provider data tags.
const SERVICE_LABELS = {
  Citizenship: "Citizenship",
  Family: "Family and green cards",
  Asylum: "Asylum and refugees",
  DACA: "DACA",
  "Removal Defense": "Deportation defense",
  "Humanitarian Relief": "Humanitarian relief"
};

const SERVICE_DESCRIPTIONS = {
  Citizenship: "Becoming a U.S. citizen",
  Family: "Getting permanent residence through a family member",
  Asylum: "Protection if you are fleeing persecution",
  DACA: "First-time and renewal applications",
  "Removal Defense": "Help if you are in deportation proceedings or detained",
  "Humanitarian Relief": "Other legal protections, such as for some crime victims"
};

const COST_LABELS = {
  free: "Free",
  low_cost: "Low-cost",
  paid: "Paid"
};

const TYPE_LABELS = {
  NGO: "Nonprofit organization",
  "Law Firm": "Law firm or private practice"
};

// Greater Sacramento: the seven-county region SacCompass covers. Keys match provider.county.
const COUNTY_LABELS = {
  Sacramento: "Sacramento County",
  Placer: "Placer County",
  Yolo: "Yolo County",
  "El Dorado": "El Dorado County",
  Sutter: "Sutter County",
  Yuba: "Yuba County",
  Nevada: "Nevada County"
};

const CREDENTIAL_LABELS = {
  licensed_attorney: "Licensed attorney",
  doj_recognized_org: "DOJ-recognized organization",
  community: "Community organization (does not give legal advice)"
};

// The old "Employment" tag is hidden because it is unclear whether it meant work visas or job help. A "Work visas" category should be added ONLY after a provider is confirmed to offer employment-based immigration. "Humanitarian relief" should be renamed to what providers actually offer once that is confirmed from their own sites. Job help is out of scope for launch.

// Review status wording. "{date}" is replaced with the month and year of lastVerified.
const REVIEW_LABELS = {
  reviewedOn: "Reviewed by SacCompass, {date}",
  reviewed: "Reviewed by SacCompass",
  unreviewed: "Unreviewed",
  unreviewedNote: "Details not yet checked. Confirm with the provider."
};

// Interface wording used by the directory, home page and provider page scripts.
// Kept in one place so a translation layer can swap these later.
const UI_TEXT = {
  // Labels in each result row and on the provider page.
  helpsWith: "Helps with",
  languages: "Languages",
  website: "Website",
  cost: "Cost",
  opensInNewTab: " (opens in a new tab)",
  // Result count sentence. {from}, {to}, {total} and {query} are filled in.
  countOne: "Showing 1 provider",
  countMany: "Showing {total} providers",
  countPage: "Showing {from} to {to} of {total} providers",
  countNone: "No providers found",
  countQuery: " matching “{query}”",
  countFilters: ", filtered by: ",
  loading: "Loading providers…",
  // Filter controls.
  filters: "Filters",
  filtersWithCount: "Filters ({count})",
  filteredBy: "Filtered by:",
  searchChip: "Search: {query}",
  removeSuffix: " (remove)",
  clearAll: "Clear all",
  showAllLanguages: "Show all languages ({count})",
  showFewerLanguages: "Show fewer languages",
  // Pagination.
  previous: "Previous",
  next: "Next",
  // Home page list of reviewed providers.
  seeAllProviders: "See all {total} providers",
  noReviewedYet: "No providers have been reviewed yet. You can still browse every listing."
};

// Fill "{name}" placeholders in a UI_TEXT string.
function fillText(template, values) {
  return template.replace(/\{(\w+)\}/g, function (match, key) {
    return Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match;
  });
}
