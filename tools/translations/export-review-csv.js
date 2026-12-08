// Writes the Chinese translation review list (CSV) from site/js/i18n.js.
// Run from the repository root:  node tools/translations/export-review-csv.js [output.csv]
// Default output: tools/translations/zh-Hans-review.csv. Open it in Excel, Numbers or Google Sheets.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const source = fs.readFileSync(path.join(__dirname, "../../site/js/i18n.js"), "utf8");
// Run i18n.js without a browser: only the dictionary is needed.
const sandbox = { window: {}, URLSearchParams: URLSearchParams, Intl: Intl, console: console };
vm.runInNewContext(source, sandbox);
const strings = sandbox.window.SacI18n.STRINGS;

// Where each group of keys appears on the site.
const PAGES = {
  site: "all pages (header and footer)",
  meta: "browser tab title / search result text",
  service: "home, directory, provider",
  serviceDescription: "home",
  helpType: "home, directory, provider, map (kind of help tag)",
  communityService: "home, directory, provider (community help)",
  communityServiceDescription: "home (community help)",
  cost: "directory, provider",
  type: "directory, provider, map",
  county: "directory, provider",
  credential: "directory, provider, map",
  language: "directory, provider (language names)",
  review: "home, directory, provider",
  ui: "home, directory, provider",
  home: "home (index.html)",
  directory: "directory.html",
  map: "directory.html (map view)",
  provider: "provider.html",
  visaBulletin: "visa-bulletin.html",
  about: "about.html",
  notFound: "404.html"
};

function cell(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

const rows = [["key", "page", "english", "chinese", "notes"]];
Object.keys(strings).forEach(function (key) {
  const prefix = key.split(".")[0];
  let page = PAGES[prefix] || "";
  if (key.indexOf("meta.") === 0) {
    page = key.split(".")[1] + " page: " + PAGES.meta;
  }
  rows.push([key, page, strings[key].en, strings[key]["zh-Hans"], strings[key].note || ""]);
});

const output = process.argv[2] || path.join(__dirname, "zh-Hans-review.csv");
// The byte order mark helps Excel open the Chinese text correctly.
fs.writeFileSync(output, "﻿" + rows.map(function (row) { return row.map(cell).join(","); }).join("\r\n") + "\r\n");
console.log("Wrote " + (rows.length - 1) + " strings to " + output);
