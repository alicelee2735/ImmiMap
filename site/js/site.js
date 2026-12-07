// Shared header and footer markup keeps both pages consistent.
(function () {
  const developmentNotice = document.getElementById("development-notice");

  if (SAC_CONFIG.SHOW_UNREVIEWED) {
    developmentNotice.textContent =
      "Development mode: unreviewed listings are visible. Set SHOW_UNREVIEWED to false in js/config.js before publishing.";
    developmentNotice.hidden = false;
  }

  const header = document.getElementById("site-header");
  const pageName = window.location.pathname.split("/").pop() || "index.html";
  const homeCurrent = pageName === "index.html" ? ' aria-current="page"' : "";
  const directoryCurrent = pageName === "directory.html" ? ' aria-current="page"' : "";
  const bulletinCurrent = pageName === "visa-bulletin.html" ? ' aria-current="page"' : "";

  header.innerHTML = `
    <div class="site-header">
      <div class="container header-inner">
        <a class="wordmark" href="index.html"${homeCurrent}>SacCompass</a>
        <button class="menu-button" type="button" aria-expanded="false" aria-controls="primary-navigation">Menu</button>
        <nav class="site-nav" id="primary-navigation" aria-label="Main navigation">
          <ul>
            <li><a href="directory.html"${directoryCurrent}>Find help</a></li>
            <li><a href="visa-bulletin.html"${bulletinCurrent}>Visa Bulletin</a></li>
          </ul>
        </nav>
      </div>
    </div>
  `;

  const footer = document.getElementById("site-footer");
  footer.innerHTML = `
    <div class="site-footer">
      <div class="container footer-inner">
        <p class="footer-disclaimer">SacCompass provides information only, not legal advice. A listing is not an endorsement, and we cannot promise any provider will accept your case. Always confirm details with the provider.</p>
        <ul class="footer-links">
          <li><a href="index.html">Home</a></li>
          <li><a href="directory.html">Find help</a></li>
          <li><a href="visa-bulletin.html">Visa Bulletin</a></li>
        </ul>
      </div>
    </div>
  `;

  const menuButton = header.querySelector(".menu-button");
  const navigation = header.querySelector(".site-nav");

  function closeMenu() {
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  }

  menuButton.addEventListener("click", function () {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuButton.focus();
    }
  });
})();
