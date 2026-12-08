// Shared header and footer markup keeps every page consistent.
// The words come from i18n.js (keys starting with "site."), in the reader's language.
const SITE_TEXT = SacI18n.group("site");

// Each language is named in its own script (endonyms). The links add ?hl= (not "lang",
// which the directory uses for its language filter); i18n.js reads it and remembers the choice.
const SITE_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "zh-Hans", name: "简体中文" }
];

(function () {
  const header = document.getElementById("site-header");
  const pageName = window.location.pathname.split("/").pop() || "index.html";

  function current(page) {
    return pageName === page ? ' aria-current="page"' : "";
  }

  // Link to the same page in another language, keeping other query values (such as a provider id
  // or directory filters). English also gets ?hl=en, so it replaces a saved Chinese choice.
  // The full path is used (not just the file name) so the 404 page, which has <base href="/">,
  // links back to the same missing address instead of a different one.
  function languageHref(code) {
    const params = new URLSearchParams(window.location.search);
    params.set("hl", code);
    return window.location.pathname + "?" + params.toString().replace(/\+/g, "%20");
  }

  // Internal link in the reader's language (adds ?hl=zh-Hans when Chinese is active).
  const link = SacI18n.href;
  const activeLanguage = SacI18n.lang;
  const languageLinks = SITE_LANGUAGES.map(function (language) {
    const isCurrent = language.code === activeLanguage ? ' aria-current="true"' : "";
    return '<li><a href="' + languageHref(language.code) + '" lang="' + language.code +
      '" hreflang="' + language.code + '"' + isCurrent + ">" + language.name + "</a></li>";
  }).join("");

  header.innerHTML = `
    <div class="site-header">
      <div class="container header-inner">
        <a class="wordmark" href="${link("index.html")}"${current("index.html")}>${SITE_TEXT.wordmark}</a>
        <nav class="language-switch" aria-label="${SITE_TEXT.languageNavigation}">
          <ul>${languageLinks}</ul>
        </nav>
        <button class="menu-button" type="button" aria-expanded="false" aria-controls="primary-navigation">${SITE_TEXT.menu}</button>
        <nav class="site-nav" id="primary-navigation" aria-label="${SITE_TEXT.mainNavigation}">
          <ul>
            <li><a href="${link("directory.html")}"${current("directory.html")}>${SITE_TEXT.findHelp}</a></li>
            <li><a href="${link("visa-bulletin.html")}"${current("visa-bulletin.html")}>${SITE_TEXT.visaBulletin}</a></li>
            <li><a href="${link("about.html")}"${current("about.html")}>${SITE_TEXT.about}</a></li>
          </ul>
        </nav>
      </div>
    </div>
  `;

  const footer = document.getElementById("site-footer");
  footer.innerHTML = `
    <div class="site-footer">
      <div class="container footer-inner">
        <p class="footer-disclaimer">${SITE_TEXT.disclaimer}</p>
        <nav aria-label="${SITE_TEXT.footerNavigation}">
          <ul class="footer-links">
            <li><a href="${link("index.html")}">${SITE_TEXT.home}</a></li>
            <li><a href="${link("directory.html")}">${SITE_TEXT.findHelp}</a></li>
            <li><a href="${link("visa-bulletin.html")}">${SITE_TEXT.visaBulletin}</a></li>
            <li><a href="${link("about.html")}">${SITE_TEXT.about}</a></li>
          </ul>
        </nav>
      </div>
    </div>
  `;

  // The directory changes its URL as filters change, so build the language link when it is clicked.
  header.querySelectorAll(".language-switch a").forEach(function (languageLink) {
    languageLink.addEventListener("click", function () {
      languageLink.href = languageHref(languageLink.getAttribute("hreflang"));
    });
  });

  const skipLink = document.querySelector(".skip-link");
  if (skipLink) {
    skipLink.textContent = SITE_TEXT.skipTo;
  }

  // Mobile menu: the button shows and hides the main navigation below the bar.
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
