// This page reports review progress but never edits provider records.
(function () {
  const developmentMessage = document.getElementById("review-development-message");
  const reviewTool = document.getElementById("review-tool");

  if (!SAC_CONFIG.SHOW_UNREVIEWED) {
    developmentMessage.hidden = false;
    return;
  }

  reviewTool.hidden = false;
  const summaryLine = document.getElementById("review-summary");
  const filter = document.getElementById("review-filter");
  const rows = document.getElementById("review-rows");
  let providers = [];

  function appendCell(row, text, className) {
    const cell = document.createElement("td");
    if (className) {
      cell.className = className;
    }
    cell.textContent = text;
    row.appendChild(cell);
    return cell;
  }

  function visibleForFilter(provider) {
    const missing = window.SacDirectory.missingFields(provider);
    if (filter.value === "not-reviewed") {
      return provider.reviewed !== true;
    }
    if (filter.value === "reviewed-missing") {
      return provider.reviewed === true && missing.length > 0;
    }
    if (filter.value === "ready") {
      return provider.reviewed === true && missing.length === 0;
    }
    return true;
  }

  function renderRows() {
    rows.replaceChildren();
    providers.filter(visibleForFilter).forEach(function (provider) {
      const row = document.createElement("tr");
      const nameCell = document.createElement("td");
      const nameLink = document.createElement("a");
      nameLink.href = "../site/provider.html?id=" + encodeURIComponent(provider.id);
      nameLink.textContent = provider.name;
      nameCell.appendChild(nameLink);
      row.appendChild(nameCell);

      const missing = window.SacDirectory.missingFields(provider);
      appendCell(row, provider.reviewed === true ? "Yes" : "No");
      appendCell(row, missing.length ? missing.join(", ") : "Nothing missing", "review-missing");
      appendCell(row, provider.reviewNote || "");
      rows.appendChild(row);
    });
  }

  fetch("../site/data/providers.json")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Provider data request failed with status " + response.status + ".");
      }
      return response.json();
    })
    .then(function (data) {
      providers = Array.isArray(data.providers) ? data.providers.slice() : [];
      const summary = window.SacDirectory.readinessSummary(providers);
      summaryLine.textContent = summary.reviewed + " of " + summary.total + " reviewed. " +
        summary.readyToPublish + " ready to publish.";
      providers.sort(function (first, second) {
        return Number(second.reviewed === true) - Number(first.reviewed === true) ||
          first.name.localeCompare(second.name);
      });
      renderRows();
    })
    .catch(function () {
      summaryLine.textContent = "We could not load provider data. Please refresh the page.";
    });

  filter.addEventListener("change", renderRows);
})();
