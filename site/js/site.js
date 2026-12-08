// Shared header and footer markup keeps every page consistent.
// All header and footer wording lives in SITE_TEXT so a translation layer can swap it later.
const SITE_TEXT = {
  wordmark: "SacCompass",
  skipTo: "Skip to main content",
  menu: "Menu",
  mainNavigation: "Main navigation",
  languageNavigation: "Language",
  findHelp: "Find help",
  visaBulletin: "Visa Bulletin",
  about: "About",
  home: "Home",
  footerNavigation: "Footer",
  disclaimer: "SacCompass provides information only, not legal advice. A listing is not an endorsement, and we cannot promise any provider will accept your case. Always confirm details with the provider."
};

// Each language is named in its own script (endonyms). Translation is added in a later step;
// for now the Chinese link only adds ?hl=zh-Hans (not "lang", which the directory uses for its language filter) to the current page.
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

  // Link to the same page in another language, keeping other query values (such as a provider id).
  function languageHref(code) {
    const params = new URLSearchParams(window.location.search);
    if (code === "en") {
      params.delete("hl");
    } else {
      params.set("hl", code);
    }
    const query = params.toString();
    return pageName + (query ? "?" + query : "");
  }

  const activeLanguage = new URLSearchParams(window.location.search).get("hl") === "zh-Hans"
    ? "zh-Hans"
    : "en";
  const languageLinks = SITE_LANGUAGES.map(function (language) {
    const isCurrent = language.code === activeLanguage ? ' aria-current="true"' : "";
    return '<li><a href="' + languageHref(language.code) + '" lang="' + language.code +
      '" hreflang="' + language.code + '"' + isCurrent + ">" + language.name + "</a></li>";
  }).join("");

  header.innerHTML = `
    <div class="site-header">
      <div class="container header-inner">
        <a class="wordmark" href="index.html"${current("index.html")}>${SITE_TEXT.wordmark}</a>
        <nav class="language-switch" aria-label="${SITE_TEXT.languageNavigation}">
          <ul>${languageLinks}</ul>
        </nav>
        <button class="menu-button" type="button" aria-expanded="false" aria-controls="primary-navigation">${SITE_TEXT.menu}</button>
        <nav class="site-nav" id="primary-navigation" aria-label="${SITE_TEXT.mainNavigation}">
          <ul>
            <li><a href="directory.html"${current("directory.html")}>${SITE_TEXT.findHelp}</a></li>
            <li><a href="visa-bulletin.html"${current("visa-bulletin.html")}>${SITE_TEXT.visaBulletin}</a></li>
            <li><a href="about.html"${current("about.html")}>${SITE_TEXT.about}</a></li>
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
            <li><a href="index.html">${SITE_TEXT.home}</a></li>
            <li><a href="directory.html">${SITE_TEXT.findHelp}</a></li>
            <li><a href="visa-bulletin.html">${SITE_TEXT.visaBulletin}</a></li>
            <li><a href="about.html">${SITE_TEXT.about}</a></li>
          </ul>
        </nav>
      </div>
    </div>
  `;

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
