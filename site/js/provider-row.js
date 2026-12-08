// Builds one provider row for a result list: name, a meta line with the kind of help tag,
// a short description (when there is one), labelled facts, then the review status.
// Shared by the directory and the home page so both lists look the same.
(function () {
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

  // One label and value pair in the facts list. Empty values are left out.
  function addFact(list, label, value) {
    if (!value) {
      return;
    }
    list.appendChild(element("dt", "", label));
    const description = element("dd", "");
    if (typeof value === "string") {
      description.textContent = value;
    } else {
      description.appendChild(value);
    }
    list.appendChild(description);
  }

  function websiteLink(row) {
    if (!row.websiteUrl || !row.websiteHost) {
      return null;
    }
    const link = element("a", "", row.websiteHost);
    link.href = row.websiteUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.appendChild(element("span", "visually-hidden", UI_TEXT.opensInNewTab));
    return link;
  }

  // The kind of help tag: "Legal help" (blue outline) or "Community help" (ink outline on stone).
  function helpTypeTag(row) {
    return element("span", "kind-tag kind-tag-" + row.helpType, row.helpTypeLabel);
  }

  // The line under the name: the kind of help tag, then type, credential and place.
  function metaLine(row, className) {
    const line = element("p", className);
    line.appendChild(helpTypeTag(row));
    if (row.metaLine) {
      line.append(" " + row.metaLine);
    }
    return line;
  }

  // Provider details are written in English in providers.json. On the Chinese page,
  // mark them lang="en" so screen readers read them with an English voice.
  function markEnglish(node) {
    if (SacI18n.lang !== "en") {
      node.lang = "en";
    }
    return node;
  }

  // The status line: a sage "Reviewed" tag, or a neutral "Unreviewed" tag with a short warning.
  function statusLine(row) {
    const line = element("p", "provider-row-status");
    if (row.unreviewed) {
      line.appendChild(element("span", "status-tag status-tag-unreviewed", row.reviewLine));
      line.append(" ");
      line.appendChild(element("span", "status-note", REVIEW_LABELS.unreviewedNote));
    } else {
      line.appendChild(element("span", "status-tag status-tag-reviewed", row.reviewLine));
    }
    return line;
  }

  function create(provider, headingLevel) {
    const row = window.SacDirectory.rowModel(provider);
    const item = element("li", "provider-row");
    const heading = element("h" + (headingLevel || 3), "provider-row-name");
    const nameLink = element("a", "", row.name);
    nameLink.href = row.href;
    heading.appendChild(nameLink);
    item.appendChild(heading);

    item.appendChild(metaLine(row, "provider-row-meta"));

    if (row.description) {
      item.appendChild(markEnglish(element("p", "provider-row-description", row.description)));
    }

    const facts = element("dl", "provider-row-facts");
    addFact(facts, row.servicesLabel, row.servicesList);
    addFact(facts, UI_TEXT.languages, row.languagesList);
    addFact(facts, UI_TEXT.cost, row.shownCost);
    addFact(facts, UI_TEXT.website, websiteLink(row));
    if (facts.childElementCount) {
      item.appendChild(facts);
    }

    // Unreviewed providers only appear while SHOW_UNREVIEWED is on, so the status is always meaningful.
    item.appendChild(statusLine(row));
    return item;
  }

  window.SacProviderRow = Object.freeze({
    create: create,
    statusLine: statusLine,
    helpTypeTag: helpTypeTag,
    metaLine: metaLine,
    markEnglish: markEnglish
  });
})();
