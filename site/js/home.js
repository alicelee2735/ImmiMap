// Add visible provider counts to the service links when local data is available.
(function () {
  const serviceList = document.getElementById("service-list");
  const serviceTags = ["Citizenship", "Asylum", "DACA", "Family", "Removal Defense", "Humanitarian Relief"];
  const links = serviceList.querySelectorAll("a");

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

      links.forEach(function (link, index) {
        const service = serviceTags[index];
        const count = visibleProviders.filter(function (provider) {
          return Array.isArray(provider.services) && provider.services.includes(service);
        }).length;
        link.textContent += " (" + count + ")";
      });
    })
    .catch(function () {
      // Keep the original links when data is unavailable.
    });
})();
