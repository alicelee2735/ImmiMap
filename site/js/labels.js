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
