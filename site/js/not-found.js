// The 404 page uses <base href="/">, which would send "#main-content" to the homepage.
// Point the skip link at this page instead.
(function () {
  const skipLink = document.querySelector(".skip-link");
  if (skipLink) {
    skipLink.href = window.location.pathname + window.location.search + "#main-content";
  }
})();
