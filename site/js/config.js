// Set this to false before publishing so unreviewed provider records stay hidden.
const SAC_CONFIG = {
  SHOW_UNREVIEWED: true,
  // Providers shown per page in the directory. Set to a very large number (for example 1000) to show everyone on one page.
  PAGE_SIZE: 10,
  // Public contact address for error reports. Leave empty to hide the report link.
  CONTACT_EMAIL: "",
  // VERIFY THESE TWO LINKS BY CLICKING THEM before publishing; they were not checked automatically.
  LINKS: {
    STATE_BAR_SEARCH: "https://apps.calbar.ca.gov/attorney/LicenseeSearch/QuickSearch",
    DOJ_ROSTER: "https://www.justice.gov/eoir/recognized-organizations-and-accredited-representatives-roster"
  }
};
