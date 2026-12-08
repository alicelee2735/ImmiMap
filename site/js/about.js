// About page: fills in the official links and the contact line from SAC_CONFIG.
(function () {
  // UI strings. Edit these to change the words on the page.
  const TEXT = {
    contactIntro: "Email us at ",
    contactAfter: ". Please include the provider's name and what is wrong.",
    contactComingSoon: "Contact details coming soon."
  };

  const config = typeof SAC_CONFIG !== "undefined" ? SAC_CONFIG : {};
  const links = config.LINKS || {};

  const stateBarLink = document.getElementById("link-state-bar");
  if (stateBarLink && links.STATE_BAR_SEARCH) {
    stateBarLink.href = links.STATE_BAR_SEARCH;
  }
  const rosterLink = document.getElementById("link-doj-roster");
  if (rosterLink && links.DOJ_ROSTER) {
    rosterLink.href = links.DOJ_ROSTER;
  }

  const contactLine = document.getElementById("report-contact");
  if (!contactLine) {
    return;
  }
  const email = typeof config.CONTACT_EMAIL === "string" ? config.CONTACT_EMAIL.trim() : "";
  if (!email) {
    contactLine.textContent = TEXT.contactComingSoon;
    return;
  }
  // Show the address as a mailto link whose text is the plain address, so it can be copied.
  const mailLink = document.createElement("a");
  mailLink.href = "mailto:" + email;
  mailLink.textContent = email;
  contactLine.replaceChildren(
    document.createTextNode(TEXT.contactIntro),
    mailLink,
    document.createTextNode(TEXT.contactAfter)
  );
})();
