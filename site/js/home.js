// Add visible provider counts to the service links, and list the reviewed providers under the search.
(function () {
  // Two "Browse by type of help" lists: legal help tags, then community help tags.
  const serviceLists = [
    document.getElementById("service-list"),
    document.getElementById("community-service-list")
  ];
  const communityLink = document.getElementById("community-link");
  const reviewedList = document.getElementById("reviewed-providers");
  const reviewedEmpty = document.getElementById("reviewed-empty");
  const allLink = document.getElementById("all-providers-link");

  // Reviewed providers: legal help first, then community help, each A to Z.
  // The full list stays on the directory page.
  function renderReviewed(visibleProviders) {
    const kindOrder = { legal: 0, community: 1 };
    const reviewed = visibleProviders.filter(function (provider) {
      return provider.reviewed === true;
    }).sort(function (first, second) {
      return kindOrder[window.SacDirectory.helpTypeOf(first)] - kindOrder[window.SacDirectory.helpTypeOf(second)] ||
        first.name.localeCompare(second.name);
    });
    reviewedList.replaceChildren();
    reviewed.forEach(function (provider) {
      reviewedList.appendChild(window.SacProviderRow.create(provider, 3));
    });
    reviewedList.hidden = reviewed.length === 0;
    reviewedEmpty.textContent = UI_TEXT.noReviewedYet;
    reviewedEmpty.hidden = reviewed.length > 0;
    allLink.textContent = fillText(UI_TEXT.seeAllProviders, { total: visibleProviders.length });
  }

  fetch("data/providers.json")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Provider data could not be loaded.");
      }
      return response.json();
    })
    .then(function (data) {
      const providers = Array.isArray(data.providers) ? data.providers : [];
      const visibleProviders = SAC_CONFIG.SHOW_UNREVIEWED
        ? providers
        : providers.filter(function (provider) {
            return provider.reviewed === true;
          });

      renderReviewed(visibleProviders);

      // "See community help (3)"; the section is hidden when there are none.
      const communityCount = visibleProviders.filter(function (provider) {
        return window.SacDirectory.helpTypeOf(provider) === "community";
      }).length;
      communityLink.textContent = t("home.communitySectionLinkCount", { total: communityCount });
      communityLink.closest("section").hidden = communityCount === 0;

      let visibleCategories = 0;
      serviceLists.forEach(function (serviceList) {
        let visibleInList = 0;
        serviceList.querySelectorAll("li").forEach(function (item) {
          const service = item.dataset.service;
          const link = item.querySelector("a");
          const description = item.querySelector(".service-description");
          const count = visibleProviders.filter(function (provider) {
            return Array.isArray(provider.services) && provider.services.includes(service);
          }).length;

          link.textContent = SERVICE_LABELS[service];
          description.textContent = SERVICE_DESCRIPTIONS[service];
          item.hidden = count === 0;
          if (count > 0) {
            visibleInList += 1;
            link.textContent += " (" + count + ")";
          }
        });
        // Hide a group (its heading and list) when none of its tags has a provider.
        serviceList.hidden = visibleInList === 0;
        serviceList.previousElementSibling.hidden = visibleInList === 0;
        visibleCategories += visibleInList;
      });

      const section = serviceLists[0].closest("section");
      section.hidden = visibleCategories === 0;
    })
    .catch(function () {
      // Keep the original links when data is unavailable.
    });
})();
