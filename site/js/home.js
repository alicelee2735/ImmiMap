// Add visible provider counts to the service links when local data is available.
(function () {
  const serviceList = document.getElementById("service-list");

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

      let visibleCategories = 0;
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
          visibleCategories += 1;
          link.textContent += " (" + count + ")";
        }
      });

      const section = serviceList.closest("section");
      section.hidden = visibleCategories === 0;
    })
    .catch(function () {
      // Keep the original links when data is unavailable.
    });
})();
