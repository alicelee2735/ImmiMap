// Render one visible provider without treating imported categories as credentials.
(function () {
  const heading = document.getElementById("provider-heading");
  const content = document.getElementById("provider-content");
  const backLink = document.getElementById("provider-back-link");
  const metaLine = document.getElementById("provider-meta");
  const providerId = new URLSearchParams(window.location.search).get("id");

  function element(tagName, className, text) {
    const node = document.createElement(tagName);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function addExternalAttributes(link, url) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }

  function addCredentialLink(parent, text, url) {
    const link = element("a", "", text);
    addExternalAttributes(link, url);
    parent.appendChild(link);
    const suffix = element("span", "visually-hidden", " (opens in a new tab)");
    link.appendChild(suffix);
  }

  function addCredentialBlock(provider) {
    const block = element("div", "provider-credential");
    const line = CREDENTIAL_LABELS[provider.providerType];

    if (line) {
      block.appendChild(element("p", "provider-credential-title", line));
      if (provider.providerType === "licensed_attorney") {
        const note = element("p", "", "You can check an attorney's license on the State Bar of California website.");
        note.append(" ");
        addCredentialLink(note, "Search the State Bar", SAC_CONFIG.LINKS.STATE_BAR_SEARCH);
        block.appendChild(note);
      } else if (provider.providerType === "doj_recognized_org") {
        const note = element("p", "", "The U.S. Department of Justice publishes a list of recognized organizations and accredited representatives.");
        note.append(" ");
        addCredentialLink(note, "View the DOJ roster", SAC_CONFIG.LINKS.DOJ_ROSTER);
        block.appendChild(note);
      }
      return block;
    }

    block.appendChild(element("p", "provider-credential-title",
      TYPE_LABELS[provider.importedType] || "Provider type not yet confirmed"));
    const note = element("p", "muted",
      "Credentials not yet confirmed. Before getting legal advice, check that the person is a licensed attorney or an accredited representative at a DOJ-recognized organization.");
    note.append(" ");
    addCredentialLink(note, "State Bar of California", SAC_CONFIG.LINKS.STATE_BAR_SEARCH);
    note.append(" and ");
    addCredentialLink(note, "DOJ roster", SAC_CONFIG.LINKS.DOJ_ROSTER);
    block.appendChild(note);
    return block;
  }

  function valueOrMissing(value) {
    if (Array.isArray(value)) {
      return value.length ? value.join(", ") : "";
    }
    return typeof value === "string" ? value.trim() : "";
  }

  function addDefinitionRow(list, label, value, customValue) {
    const row = element("div", "provider-fact");
    row.appendChild(element("dt", "", label));
    const description = element("dd", "");
    if (customValue && value) {
      description.appendChild(customValue);
    } else {
      description.appendChild(element("span", value ? "" : "muted",
        value || "Not yet confirmed"));
    }
    row.appendChild(description);
    list.appendChild(row);
  }

  function addSection(parent, title, className) {
    const section = element("section", "provider-section" + (className ? " " + className : ""));
    section.appendChild(element("h2", "", title));
    parent.appendChild(section);
    return section;
  }

  function renderProvider(provider) {
    document.title = provider.name + " | SacCompass";
    heading.textContent = provider.name;
    const row = window.SacDirectory.rowModel(provider);
    if (row.metaLine) {
      metaLine.textContent = row.metaLine;
      metaLine.hidden = false;
    }

    // Review status first, so people know how far to trust the details below.
    content.appendChild(window.SacProviderRow.statusLine(row));

    const credential = addCredentialBlock(provider);
    content.appendChild(credential);

    const description = valueOrMissing(provider.description);
    if (description) {
      content.appendChild(element("p", "provider-description", description));
    }

    const glance = addSection(content, "At a glance", "provider-glance");
    const facts = element("dl", "provider-facts");
    // Imported cost data is unverified, so cost is only shown once a provider is reviewed.
    const cost = row.shownCost;
    const languages = Array.isArray(provider.languages) ? provider.languages.join(", ") : "";
    addDefinitionRow(facts, UI_TEXT.cost, cost);
    addDefinitionRow(facts, UI_TEXT.languages, languages);
    addDefinitionRow(facts, "Who can use this service", valueOrMissing(provider.eligibility));
    addDefinitionRow(facts, "Office", valueOrMissing(provider.address));
    addDefinitionRow(facts, "Service area", valueOrMissing(provider.serviceAreaNote));

    const website = valueOrMissing(provider.website);
    let websiteValue = null;
    if (website) {
      websiteValue = element("a", "", window.SacDirectory.hostnameOf(website));
      addExternalAttributes(websiteValue, website);
      websiteValue.appendChild(element("span", "visually-hidden", " (opens in a new tab)"));
    }
    addDefinitionRow(facts, UI_TEXT.website, website ? website : "", websiteValue);
    glance.appendChild(facts);

    const help = addSection(content, "Help offered", "provider-help");
    const services = Array.isArray(provider.services)
      ? provider.services.filter(function (tag) {
        return Object.prototype.hasOwnProperty.call(SERVICE_LABELS, tag);
      }).map(function (tag) {
        return SERVICE_LABELS[tag];
      })
      : [];
    if (services.length) {
      const list = element("ul", "provider-service-list");
      services.forEach(function (service) {
        list.appendChild(element("li", "", service));
      });
      help.appendChild(list);
    } else {
      help.appendChild(element("p", "muted", "Services not yet confirmed."));
    }

    const websiteAction = element("div", "provider-website-action");
    if (website) {
      const link = element("a", "button button-primary", "Visit website (opens in a new tab)");
      addExternalAttributes(link, website);
      websiteAction.appendChild(link);
    } else {
      websiteAction.appendChild(element("p", "muted", "No website listed."));
    }
    content.appendChild(websiteAction);

    const checking = addSection(content, "Checking this listing", "provider-checking");
    let checkText = "";
    if (provider.lastVerified) {
      const formatted = window.SacDirectory.formatDate(provider.lastVerified);
      checkText = formatted ? "Last checked " + formatted + "." : "Check date not recorded.";
    } else if (provider.reviewed === true) {
      checkText = "Check date not recorded.";
    } else {
      checkText = "This listing has not been checked yet.";
    }
    const checkLine = element("p", "", checkText);
    if (provider.lastVerified && provider.sourceUrl) {
      const sourceHost = window.SacDirectory.hostnameOf(provider.sourceUrl);
      if (sourceHost) {
        checkLine.append(" Source: ");
        const sourceLink = element("a", "", sourceHost);
        addExternalAttributes(sourceLink, provider.sourceUrl);
        checkLine.appendChild(sourceLink);
      }
    }
    checking.appendChild(checkLine);
    checking.appendChild(element("p", "provider-disclaimer",
      "Listings are not endorsements. We cannot promise that this provider will take your case. Call or visit the provider to confirm services, cost, eligibility and availability."));

    if (SAC_CONFIG.CONTACT_EMAIL) {
      const subject = encodeURIComponent("Correction: " + provider.name);
      const report = element("a", "provider-report-link", "Report a correction");
      report.href = "mailto:" + SAC_CONFIG.CONTACT_EMAIL + "?subject=" + subject;
      checking.appendChild(report);
    }
  }

  function showNotFound() {
    document.title = "Provider not found | SacCompass";
    heading.textContent = "Provider not found";
    content.replaceChildren(
      element("p", "", "This listing may have been removed or the link may be wrong."),
      element("a", "", "Find help in the directory")
    );
    content.lastElementChild.href = "directory.html";
  }

  function setBackLink() {
    try {
      const query = window.sessionStorage.getItem("sacDirectoryQuery");
      if (query) {
        backLink.href = "directory.html" + query;
      }
    } catch (error) {
      // The plain directory link remains available when session storage is unavailable.
    }
  }

  setBackLink();
  if (!providerId) {
    showNotFound();
    return;
  }

  fetch("data/providers.json")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Provider data request failed with status " + response.status + ".");
      }
      return response.json();
    })
    .then(function (data) {
      const records = Array.isArray(data.providers) ? data.providers : [];
      const provider = window.SacDirectory.visibleProviders(records, SAC_CONFIG).find(function (item) {
        return item.id === providerId;
      });
      if (!provider) {
        showNotFound();
        return;
      }
      renderProvider(provider);
    })
    .catch(function () {
      document.title = "Provider details unavailable | SacCompass";
      heading.textContent = "Provider details unavailable";
      content.replaceChildren(element("p", "", "We could not load this listing. Please refresh the page."));
    });
})();
