// Pure helpers for the Visa Bulletin page, kept separate so they can be tested.
(function () {
  // Country and category names come from i18n.js, in the reader's language. The keys match visa-bulletin.json.
  const COUNTRIES = {
    all: t("visaBulletin.country.all"),
    china: t("visaBulletin.country.china"),
    india: t("visaBulletin.country.india"),
    mexico: t("visaBulletin.country.mexico"),
    philippines: t("visaBulletin.country.philippines")
  };

  // Plain-language names for each bulletin row, grouped as the bulletin groups them.
  // The code (F1, EB-1 and so on) is never translated.
  const CATEGORIES = [
    { key: "F1", group: "family", code: "F1" },
    { key: "F2A", group: "family", code: "F2A" },
    { key: "F2B", group: "family", code: "F2B" },
    { key: "F3", group: "family", code: "F3" },
    { key: "F4", group: "family", code: "F4" },
    { key: "EB1", group: "employment", code: "EB-1" },
    { key: "EB2", group: "employment", code: "EB-2" },
    { key: "EB3", group: "employment", code: "EB-3" },
    { key: "EB3-OW", group: "employment", code: "EB-3" },
    { key: "EB4", group: "employment", code: "EB-4" },
    { key: "EB4-RW", group: "employment", code: "EB-4" },
    { key: "EB5-U", group: "employment", code: "EB-5" },
    { key: "EB5-RURAL", group: "employment", code: "EB-5" },
    { key: "EB5-HU", group: "employment", code: "EB-5" },
    { key: "EB5-INFRA", group: "employment", code: "EB-5" }
  ].map(function (category) {
    category.label = t("visaBulletin.category." + category.key);
    return category;
  });

  const CHART_LABELS = {
    finalAction: t("visaBulletin.chart.finalAction"),
    datesForFiling: t("visaBulletin.chart.datesForFiling")
  };

  function formatCutoff(value) {
    if (value === "C") {
      return t("visaBulletin.current");
    }
    if (value === "U") {
      return t("visaBulletin.unavailable");
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (!match) {
      return "";
    }
    // "Jan 22, 2021" in English, "2021年1月22日" in Chinese.
    return SacI18n.fullDate(Number(match[1]), Number(match[2]), Number(match[3]));
  }

  function formatMonth(month) {
    const match = /^(\d{4})-(\d{2})$/.exec(month || "");
    if (!match) {
      return "";
    }
    // "December 2026" in English, "2026年12月" in Chinese.
    return SacI18n.monthYear(Number(match[1]), Number(match[2]));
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
    if (!isRealDate(priorityDate) || !isRealDate(cutoff)) {
      return { status: "invalid" };
    }
    return priorityDate < cutoff ? { status: "eligible" } : { status: "waiting" };
  }

  // True for a real calendar date written YYYY-MM-DD (so "2020-02-30" or "2020-13-01" is false).
  function isRealDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (!match) {
      return false;
    }
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return date.getUTCFullYear() === Number(match[1]) &&
      date.getUTCMonth() === Number(match[2]) - 1 &&
      date.getUTCDate() === Number(match[3]);
  }

  // Checks what the reader typed before comparing: "ok", "invalid" (not a full real date,
  // for example a six-digit year) or "future" (after today; a priority date is always in the past).
  // today is "YYYY-MM-DD".
  function validatePriorityDate(value, today) {
    if (!isRealDate(value)) {
      return "invalid";
    }
    return value > today ? "future" : "ok";
  }

  window.SacBulletin = Object.freeze({
    COUNTRIES: COUNTRIES,
    CATEGORIES: CATEGORIES,
    CHART_LABELS: CHART_LABELS,
    formatCutoff: formatCutoff,
    formatMonth: formatMonth,
    checkPriorityDate: checkPriorityDate,
    isRealDate: isRealDate,
    validatePriorityDate: validatePriorityDate
  });
})();
