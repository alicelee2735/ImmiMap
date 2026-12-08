// Loads data/visa-bulletin.json and renders the charts and the priority date check.
(function () {
  const model = window.SacBulletin;
  const params = new URLSearchParams(window.location.search);
  let chart = params.get("chart") === "finalAction" ? "finalAction" : "datesForFiling";
  let bulletin = null;

  const sourceLine = document.getElementById("bulletin-source");
  const titleSpan = document.getElementById("bulletin-title");
  const explainer = document.getElementById("chart-explainer");
  const categorySelect = document.getElementById("check-category");
  const countrySelect = document.getElementById("check-country");
  const dateInput = document.getElementById("check-date");
  const result = document.getElementById("check-result");

  function link(href, text) {
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.textContent = text;
    anchor.rel = "noopener";
    return anchor;
  }

  function renderSource() {
    const month = model.formatMonth(bulletin.bulletin.month);
    titleSpan.textContent = t("visaBulletin.titleMonth", { month: month });
    sourceLine.textContent = "";
    sourceLine.append(
      t("visaBulletin.source"),
      link(bulletin.bulletin.sourceUrl, t("visaBulletin.sourceLink", { month: month })),
      t("visaBulletin.entered", { date: model.formatCutoff(bulletin.bulletin.enteredOn) })
    );
    sourceLine.append(checkNote(bulletin.bulletin.checkNote) + " ");
  }

  // The note in visa-bulletin.json is English. Show the translation only while the note still
  // says exactly what was translated; a changed note is shown in English until i18n.js is updated.
  function checkNote(note) {
    return note === t("visaBulletin.checkNote", null, "en") ? t("visaBulletin.checkNote") : note;
  }

  function renderExplainer() {
    const filing = bulletin.uscisFilingChart;
    explainer.textContent = "";
    const usesThisChart = filing.family === chart && filing.employment === chart;
    const otherChart = chart === "finalAction" ? "datesForFiling" : "finalAction";
    explainer.append(
      t("visaBulletin.explainShowing", { chart: t("visaBulletin.chartInline." + chart) }),
      usesThisChart
        ? t("visaBulletin.explainSame")
        : t("visaBulletin.explainOther", { chart: t("visaBulletin.chartInline." + otherChart) }),
      link(filing.sourceUrl, t("visaBulletin.uscisLink")),
      t("visaBulletin.checkedOn", { date: model.formatCutoff(filing.checkedOn) })
    );
  }

  function renderTable(tableId, group) {
    const table = document.getElementById(tableId);
    const caption = table.querySelector("caption");
    table.textContent = "";
    table.appendChild(caption);

    const head = table.createTHead().insertRow();
    const corner = document.createElement("th");
    corner.scope = "col";
    corner.textContent = t("visaBulletin.categoryColumn");
    head.appendChild(corner);
    Object.keys(model.COUNTRIES).forEach(function (country) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = model.COUNTRIES[country];
      head.appendChild(th);
    });

    const body = table.createTBody();
    model.CATEGORIES.filter(function (category) {
      return category.group === group;
    }).forEach(function (category) {
      const row = body.insertRow();
      const th = document.createElement("th");
      th.scope = "row";
      const code = document.createElement("span");
      code.className = "category-code";
      code.textContent = category.code;
      th.append(code, " " + category.label);
      row.appendChild(th);
      Object.keys(model.COUNTRIES).forEach(function (country) {
        const value = bulletin[chart][category.key][country];
        const cell = row.insertCell();
        cell.textContent = model.formatCutoff(value);
        if (value === "C") {
          cell.className = "cutoff-current";
        }
      });
    });
  }

  function renderCharts() {
    document.querySelectorAll("[data-chart]").forEach(function (anchor) {
      if (anchor.dataset.chart === chart) {
        anchor.setAttribute("aria-current", "page");
      } else {
        anchor.removeAttribute("aria-current");
      }
    });
    renderExplainer();
    renderTable("family-table", "family");
    renderTable("employment-table", "employment");
  }

  function fillSelects() {
    ["family", "employment"].forEach(function (group) {
      const optgroup = document.createElement("optgroup");
      optgroup.label = t(group === "family" ? "visaBulletin.familyGroup" : "visaBulletin.employmentGroup");
      model.CATEGORIES.filter(function (category) {
        return category.group === group;
      }).forEach(function (category) {
        optgroup.appendChild(new Option(t("visaBulletin.option", { code: category.code, label: category.label }), category.key));
      });
      categorySelect.appendChild(optgroup);
    });
    Object.keys(model.COUNTRIES).forEach(function (country) {
      countrySelect.appendChild(new Option(model.COUNTRIES[country], country));
    });
  }

  function sentenceFor(chartKey, category, country, priorityDate) {
    const cutoff = bulletin[chartKey][category.key][country];
    const outcome = model.checkPriorityDate(cutoff, priorityDate);
    const name = model.CHART_LABELS[chartKey];
    const values = { chart: name, cutoff: model.formatCutoff(cutoff) };
    if (outcome.status === "current") {
      return t("visaBulletin.resultCurrent", values);
    }
    if (outcome.status === "unavailable") {
      return t("visaBulletin.resultUnavailable", values);
    }
    if (outcome.status === "eligible") {
      return t("visaBulletin.resultEligible", values);
    }
    return t("visaBulletin.resultWaiting", values);
  }

  function runCheck(event) {
    event.preventDefault();
    const category = model.CATEGORIES.find(function (item) {
      return item.key === categorySelect.value;
    });
    const priorityDate = dateInput.value;
    if (!category || !priorityDate) {
      return;
    }
    result.textContent = "";

    // A date that is not real or is in the future gets a plain message instead of a comparison.
    const now = new Date();
    const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")].join("-");
    const validity = model.validatePriorityDate(priorityDate, today);
    dateInput.setAttribute("aria-invalid", String(validity !== "ok"));
    if (validity !== "ok") {
      result.appendChild(document.createElement("p")).textContent =
        t(validity === "future" ? "visaBulletin.dateFuture" : "visaBulletin.dateInvalid");
      result.hidden = false;
      return;
    }

    ["finalAction", "datesForFiling"].forEach(function (chartKey) {
      const line = document.createElement("p");
      line.textContent = sentenceFor(chartKey, category, countrySelect.value, priorityDate);
      result.appendChild(line);
    });
    const note = document.createElement("p");
    note.className = "small muted";
    note.textContent = t("visaBulletin.resultNote");
    result.appendChild(note);
    result.hidden = false;
  }

  document.querySelectorAll("[data-chart]").forEach(function (anchor) {
    anchor.addEventListener("click", function (event) {
      event.preventDefault();
      chart = anchor.dataset.chart;
      const url = new URL(window.location.href);
      url.searchParams.set("chart", chart);
      window.history.replaceState(null, "", url);
      renderCharts();
    });
  });

  document.getElementById("priority-check").addEventListener("submit", runCheck);

  fetch("data/visa-bulletin.json")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      return response.json();
    })
    .then(function (data) {
      bulletin = data;
      renderSource();
      fillSelects();
      renderCharts();
    })
    .catch(function () {
      sourceLine.textContent = t("visaBulletin.loadError");
    });
})();
