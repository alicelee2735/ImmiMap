// Display labels for the provider data tags. The words themselves live in i18n.js
// (English and Chinese); these objects pick the current language once, when the page loads.
// Keys match the tags in providers.json, and the dictionary order is the order the filters show.
const SERVICE_LABELS = SacI18n.group("service");
const SERVICE_DESCRIPTIONS = SacI18n.group("serviceDescription");
const COST_LABELS = SacI18n.group("cost");
const TYPE_LABELS = SacI18n.group("type");
// Greater Sacramento: the seven-county region SacCompass covers. Keys match provider.county.
const COUNTY_LABELS = SacI18n.group("county");
const CREDENTIAL_LABELS = SacI18n.group("credential");

// "Work Visas" (employment-based immigration) was added on 2026-12-08, after checking providers' own sites.
// Job help is out of scope.

// Review status wording. "{date}" is replaced with the month and year of lastVerified.
const REVIEW_LABELS = SacI18n.group("review");

// Interface wording used by the directory, home page and provider page scripts
// (for example UI_TEXT.helpsWith). Edit the words in i18n.js under "ui.".
// fillText(template, values), which fills "{name}" placeholders, also comes from i18n.js.
const UI_TEXT = SacI18n.group("ui");
