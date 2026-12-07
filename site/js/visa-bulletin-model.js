// Pure helpers for the Visa Bulletin page, kept separate so they can be tested.
(function () {
  const COUNTRIES = {
    all: "All other countries",
    china: "China (mainland-born)",
    india: "India",
    mexico: "Mexico",
    philippines: "Philippines"
  };

  // Plain-language names for each bulletin row, grouped as the bulletin groups them.
  const CATEGORIES = [
    { key: "F1", group: "family", code: "F1", label: "Unmarried sons and daughters (21+) of U.S. citizens" },
    { key: "F2A", group: "family", code: "F2A", label: "Spouses and children (under 21) of green card holders" },
    { key: "F2B", group: "family", code: "F2B", label: "Unmarried sons and daughters (21+) of green card holders" },
    { key: "F3", group: "family", code: "F3", label: "Married sons and daughters of U.S. citizens" },
    { key: "F4", group: "family", code: "F4", label: "Brothers and sisters of adult U.S. citizens" },
    { key: "EB1", group: "employment", code: "EB-1", label: "Priority workers" },
    { key: "EB2", group: "employment", code: "EB-2", label: "Advanced degrees or exceptional ability" },
    { key: "EB3", group: "employment", code: "EB-3", label: "Skilled workers and professionals" },
    { key: "EB3-OW", group: "employment", code: "EB-3", label: "Other workers" },
    { key: "EB4", group: "employment", code: "EB-4", label: "Certain special immigrants" },
    { key: "EB4-RW", group: "employment", code: "EB-4", label: "Certain religious workers" },
    { key: "EB5-U", group: "employment", code: "EB-5", label: "Investors (unreserved)" },
    { key: "EB5-RURAL", group: "employment", code: "EB-5", label: "Investors: rural set-aside" },
    { key: "EB5-HU", group: "employment", code: "EB-5", label: "Investors: high-unemployment set-aside" },
    { key: "EB5-INFRA", group: "employment", code: "EB-5", label: "Investors: infrastructure set-aside" }
  ];

  const CHART_LABELS = {
    finalAction: "Final action dates",
    datesForFiling: "Dates for filing"
  };

  function formatCutoff(value) {
    if (value === "C") {
      return "Current";
    }
    if (value === "U") {
      return "Unavailable";
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (!match) {
      return "";
    }
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(date);
  }

  function formatMonth(month) {
    const match = /^(\d{4})-(\d{2})$/.exec(month || "");
    if (!match) {
      return "";
    }
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
    return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(date);
  }

  // Compares a priority date (YYYY-MM-DD) with a cutoff. The bulletin says
  // a priority date must be earlier than the listed date.
  function checkPriorityDate(cutoff, priorityDate) {
    if (cutoff === "C") {
      return { status: "current" };
    }
    if (cutoff === "U") {
      return { status: "unavailable" };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(priorityDate || "") || !/^\d{4}-\d{2}-\d{2}$/.test(cutoff || "")) {
      return { status: "invalid" };
    }
    return priorityDate < cutoff ? { status: "eligible" } : { status: "waiting" };
  }

  window.SacBulletin = Object.freeze({
    COUNTRIES: COUNTRIES,
    CATEGORIES: CATEGORIES,
    CHART_LABELS: CHART_LABELS,
    formatCutoff: formatCutoff,
    formatMonth: formatMonth,
    checkPriorityDate: checkPriorityDate
  });
})();
