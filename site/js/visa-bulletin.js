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
    titleSpan.textContent = "the " + month + " bulletin";
    sourceLine.textContent = "";
    sourceLine.append(
      "Source: ",
      link(bulletin.bulletin.sourceUrl, "U.S. State Department, Visa Bulletin for " + month),
      ". Entered " + model.formatCutoff(bulletin.bulletin.enteredOn) + ". "
    );
    sourceLine.append(bulletin.bulletin.checkNote + " ");
  }

  function renderExplainer() {
    const filing = bulletin.uscisFilingChart;
    explainer.textContent = "";
    const usesThisChart = filing.family === chart && filing.employment === chart;
    const otherChart = chart === "finalAction" ? "datesForFiling" : "finalAction";
    explainer.append(
      "Showing " + model.CHART_LABELS[chart].toLowerCase() + ". ",
      usesThisChart
        ? "This month, USCIS says applicants inside the U.S. file using this chart. "
        : "This month, USCIS says applicants inside the U.S. file using the " +
          model.CHART_LABELS[otherChart].toLowerCase() + " chart. ",
      link(filing.sourceUrl, "USCIS filing chart page"),
      " (checked " + model.formatCutoff(filing.checkedOn) + ")."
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
    corner.textContent = "Category";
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
      optgroup.label = group === "family" ? "Family-sponsored" : "Employment-based";
      model.CATEGORIES.filter(function (category) {
        return category.group === group;
      }).forEach(function (category) {
        optgroup.appendChild(new Option(category.code + ": " + category.label, category.key));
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
    if (outcome.status === "current") {
      return name + ": Current. Everyone in this category can move forward this month.";
    }
    if (outcome.status === "unavailable") {
      return name + ": Unavailable. No visas in this category this month.";
    }
    if (outcome.status === "eligible") {
      return name + ": your date is earlier than the cutoff (" + model.formatCutoff(cutoff) + "), so you can move forward this month.";
    }
    return name + ": not yet. The cutoff is " + model.formatCutoff(cutoff) + ", and your date needs to be earlier than that.";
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
    ["finalAction", "datesForFiling"].forEach(function (chartKey) {
      const line = document.createElement("p");
      line.textContent = sentenceFor(chartKey, category, countrySelect.value, priorityDate);
      result.appendChild(line);
    });
    const note = document.createElement("p");
    note.className = "small muted";
    note.textContent = "This compares dates only. It cannot tell you whether you qualify. Ask a licensed attorney or DOJ-accredited representative about your case.";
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
      sourceLine.textContent = "We couldn't load the bulletin data. Please refresh the page, or see the official Visa Bulletin at travel.state.gov.";
    });
})();
