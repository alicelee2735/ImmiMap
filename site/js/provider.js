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
    const suffix = element("span", "visually-hidden", UI_TEXT.opensInNewTab);
    link.appendChild(suffix);
  }

  // Community help listings get a plain note instead of the legal credential box,
  // so nothing on the page suggests they give immigration legal advice.
  function addCommunityNote() {
    const block = element("div", "provider-credential provider-credential-community");
    block.appendChild(element("p", "provider-credential-title", t("provider.communityNote")));
    const legalLine = element("p", "", t("provider.legalHelpBefore"));
    const legalLink = element("a", "", t("provider.legalHelpLink"));
    legalLink.href = SacI18n.href("directory.html?kind=legal");
    legalLine.append(legalLink, UI_TEXT.sentenceEnd);
    block.appendChild(legalLine);
    return block;
  }

  function addCredentialBlock(provider) {
    if (window.SacDirectory.helpTypeOf(provider) === "community") {
      return addCommunityNote();
    }

    const block = element("div", "provider-credential");
    const line = CREDENTIAL_LABELS[provider.providerType];

    if (line) {
      block.appendChild(element("p", "provider-credential-title", line));
      if (provider.providerType === "licensed_attorney") {
        const note = element("p", "", t("provider.stateBarNote"));
        note.append(" ");
        addCredentialLink(note, t("provider.stateBarSearch"), SAC_CONFIG.LINKS.STATE_BAR_SEARCH);
        block.appendChild(note);
      } else if (provider.providerType === "doj_recognized_org") {
        const note = element("p", "", t("provider.dojNote"));
        note.append(" ");
        addCredentialLink(note, t("provider.dojRosterView"), SAC_CONFIG.LINKS.DOJ_ROSTER);
        block.appendChild(note);
      }
      return block;
    }

    block.appendChild(element("p", "provider-credential-title",
      TYPE_LABELS[provider.importedType] || t("provider.typeNotConfirmed")));
    const note = element("p", "muted",
      t("provider.credentialsNotConfirmed"));
    note.append(" ");
    addCredentialLink(note, t("provider.stateBar"), SAC_CONFIG.LINKS.STATE_BAR_SEARCH);
    note.append(t("provider.and"));
    addCredentialLink(note, t("provider.dojRoster"), SAC_CONFIG.LINKS.DOJ_ROSTER);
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
        value || t("provider.notConfirmed")));
    }
    row.appendChild(description);
    list.appendChild(row);
    return description;
  }

  // Provider details come from providers.json in English. On the Chinese page, mark them
  // lang="en" so screen readers read them with an English voice.
  function markEnglish(node, value) {
    if (node && value && SacI18n.lang !== "en") {
      node.lang = "en";
    }
  }

  function addSection(parent, title, className) {
    const section = element("section", "provider-section" + (className ? " " + className : ""));
    section.appendChild(element("h2", "", title));
    parent.appendChild(section);
    return section;
  }

  function renderProvider(provider) {
    document.title = provider.name + " | " + t("site.wordmark");
    heading.textContent = provider.name;
    const row = window.SacDirectory.rowModel(provider);
    // The "Legal help" or "Community help" tag, then type, credential and place.
    metaLine.replaceChildren.apply(metaLine,
      Array.from(window.SacProviderRow.metaLine(row, "").childNodes));
    metaLine.hidden = false;

    // Review status first, so people know how far to trust the details below.
    content.appendChild(window.SacProviderRow.statusLine(row));

    // Provider details are never machine-translated: in Chinese, say they are shown in the original English.
    if (SacI18n.lang !== "en") {
      content.appendChild(element("p", "provider-original-note small muted", t("provider.originalEnglish")));
    }

    const credential = addCredentialBlock(provider);
    content.appendChild(credential);

    const description = valueOrMissing(provider.description);
    if (description) {
      const descriptionText = element("p", "provider-description", description);
      markEnglish(descriptionText, description);
      content.appendChild(descriptionText);
    }

    const glance = addSection(content, t("provider.atAGlance"), "provider-glance");
    const facts = element("dl", "provider-facts");
    // Imported cost data is unverified, so cost is only shown once a provider is reviewed.
    const cost = row.shownCost;
    const languages = row.languagesList;
    addDefinitionRow(facts, UI_TEXT.cost, cost);
    addDefinitionRow(facts, UI_TEXT.languages, languages);
    [
      [t("provider.eligibility"), valueOrMissing(provider.eligibility)],
      [t("provider.office"), valueOrMissing(provider.address)],
      [t("provider.serviceArea"), valueOrMissing(provider.serviceAreaNote)]
    ].forEach(function (fact) {
      markEnglish(addDefinitionRow(facts, fact[0], fact[1]), fact[1]);
    });

    const website = valueOrMissing(provider.website);
    let websiteValue = null;
    if (website) {
      websiteValue = element("a", "", window.SacDirectory.hostnameOf(website));
      addExternalAttributes(websiteValue, website);
      websiteValue.appendChild(element("span", "visually-hidden", UI_TEXT.opensInNewTab));
    }
    addDefinitionRow(facts, UI_TEXT.website, website ? website : "", websiteValue);
    glance.appendChild(facts);

    const help = addSection(content, t("provider.helpOffered"), "provider-help");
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
      help.appendChild(element("p", "muted", t("provider.servicesNotConfirmed")));
    }

    const websiteAction = element("div", "provider-website-action");
    if (website) {
      const link = element("a", "button button-primary", t("provider.visitWebsite"));
      addExternalAttributes(link, website);
      websiteAction.appendChild(link);
    } else {
      websiteAction.appendChild(element("p", "muted", t("provider.noWebsite")));
    }
    content.appendChild(websiteAction);

    const checking = addSection(content, t("provider.checking"), "provider-checking");
    let checkText = "";
    if (provider.lastVerified) {
      const formatted = window.SacDirectory.formatDate(provider.lastVerified);
      checkText = formatted ? t("provider.lastChecked", { date: formatted }) : t("provider.noCheckDate");
    } else if (provider.reviewed === true) {
      checkText = t("provider.noCheckDate");
    } else {
      checkText = t("provider.notChecked");
    }
    const checkLine = element("p", "", checkText);
    if (provider.lastVerified && provider.sourceUrl) {
      const sourceHost = window.SacDirectory.hostnameOf(provider.sourceUrl);
      if (sourceHost) {
        checkLine.append(t("provider.source"));
        const sourceLink = element("a", "", sourceHost);
        addExternalAttributes(sourceLink, provider.sourceUrl);
        checkLine.appendChild(sourceLink);
      }
    }
    checking.appendChild(checkLine);
    checking.appendChild(element("p", "provider-disclaimer",
      t("provider.disclaimer")));

    if (SAC_CONFIG.CONTACT_EMAIL) {
      const subject = encodeURIComponent(t("provider.correctionSubject", { name: provider.name }));
      const report = element("a", "provider-report-link", t("provider.reportCorrection"));
      report.href = "mailto:" + SAC_CONFIG.CONTACT_EMAIL + "?subject=" + subject;
      checking.appendChild(report);
    }
  }

  function showNotFound() {
    document.title = t("provider.notFound") + " | " + t("site.wordmark");
    heading.textContent = t("provider.notFound");
    content.replaceChildren(
      element("p", "", t("provider.notFoundText")),
      element("a", "", t("provider.notFoundLink"))
    );
    content.lastElementChild.href = SacI18n.href("directory.html");
  }

  function setBackLink() {
    try {
      const query = window.sessionStorage.getItem("sacDirectoryQuery");
      if (query) {
        // The saved query already carries ?hl= when the directory was in Chinese; href() makes sure.
        backLink.href = SacI18n.href("directory.html" + query);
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
      document.title = t("provider.unavailable") + " | " + t("site.wordmark");
      heading.textContent = t("provider.unavailable");
      content.replaceChildren(element("p", "", t("provider.unavailableText")));
    });
})();
