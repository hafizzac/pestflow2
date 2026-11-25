const navActions = document.querySelector(".nav-actions");
const navLinks = document.querySelector(".nav-links");
/** @type {HTMLElement | null} */
const mobileMenuControls = document.querySelector("[data-mobile-menu]");

const solutionItems = [
  {
    href: "/pest-control-software-malaysia/",
    label: { en: "Malaysia overview", ms: "Gambaran Malaysia" },
    description: {
      en: "MYR, EN/BM, SST and MyInvois workflows",
      ms: "MYR, EN/BM, SST dan aliran MyInvois",
    },
  },
  {
    href: "/pest-control-software-small-business/",
    label: { en: "Small business", ms: "Perniagaan kecil" },
    description: {
      en: "Customers, jobs, reports and billing for lean teams",
      ms: "Pelanggan, kerja, laporan dan bil untuk pasukan kecil",
    },
  },
  {
    href: "/commercial-pest-control-software/",
    label: { en: "Commercial service", ms: "Servis komersial" },
    description: {
      en: "Contracts, sites, assets and recurring evidence",
      ms: "Kontrak, tapak, aset dan bukti berulang",
    },
  },
  {
    href: "/pest-control-scheduling-software/",
    label: { en: "Scheduling", ms: "Penjadualan" },
    description: {
      en: "Recurring visits, assignment and route planning",
      ms: "Lawatan berulang, tugasan dan perancangan laluan",
    },
  },
  {
    href: "/pest-control-technician-app/",
    label: { en: "Technician app", ms: "Aplikasi juruteknik" },
    description: {
      en: "Offline jobs, check-in, evidence and reports",
      ms: "Kerja offline, daftar masuk, bukti dan laporan",
    },
  },
];

const productItems = [
  {
    href: "/product/",
    label: { en: "Product overview", ms: "Gambaran produk" },
    description: {
      en: "Platform, modules and connected records",
      ms: "Platform, modul dan rekod yang bersambung",
    },
  },
  {
    href: "/workflow/",
    label: { en: "Workflow", ms: "Aliran kerja" },
    description: {
      en: "Follow a job from enquiry to invoice",
      ms: "Ikuti kerja daripada pertanyaan hingga invois",
    },
  },
  {
    href: "/compliance/",
    label: { en: "Compliance", ms: "Pematuhan" },
    description: {
      en: "MyInvois, SST, GPS and visit evidence",
      ms: "MyInvois, SST, GPS dan bukti lawatan",
    },
  },
];

const companyItems = [
  {
    href: "/about/",
    label: { en: "About PestFlow", ms: "Tentang PestFlow" },
    description: {
      en: "Why the platform exists and who builds it",
      ms: "Tujuan platform dan pasukan yang membinanya",
    },
  },
  {
    href: "/contact/",
    label: { en: "Contact sales", ms: "Hubungi jualan" },
    description: {
      en: "Discuss your operation, demo or migration",
      ms: "Bincang operasi, demo atau migrasi anda",
    },
  },
  {
    href: "/brand/",
    label: { en: "Brand", ms: "Jenama" },
    description: {
      en: "PestFlow identity, design and voice",
      ms: "Identiti, reka bentuk dan suara PestFlow",
    },
  },
];

const getLocale = () =>
  document.documentElement.dataset.locale === "ms" ? "ms" : "en";

const createNavigationLinks = (items, locale, className) =>
  items
    .map(
      (item) => `
        <a href="${item.href}" class="${className}"${location.pathname.replace(/\/?$/, "/") === item.href ? ' aria-current="page"' : ""}>
          <span><strong>${item.label[locale]}</strong><small>${item.description[locale]}</small></span>
          <i aria-hidden="true">→</i>
        </a>`,
    )
    .join("");

const solutionGroups = [
  { label: { en: "By business", ms: "Jenis perniagaan" }, items: solutionItems.slice(0, 3) },
  { label: { en: "By workflow", ms: "Aliran kerja" }, items: solutionItems.slice(3) },
];

const createSolutionGroups = (locale, className) =>
  solutionGroups.map(({ label, items }) => `
    <div class="solution-group">
      <p class="solution-group-label">${label[locale]}</p>
      ${createNavigationLinks(items, locale, className)}
    </div>
  `).join("");

const createSolutionsPanel = (locale) => `
  <div class="solutions-menu-grid" data-solutions-links>
    ${createSolutionGroups(locale, "solution-menu-link")}
  </div>
  <div class="solutions-panel-footer">
    <a href="/product/">${productItems[0].label[locale]} <span aria-hidden="true">→</span></a>
  </div>
`;

const createDesktopSolutions = () => {
  if (!navLinks || navLinks.querySelector("[data-solutions-menu]")) return;
  const wrapper = document.createElement("div");
  wrapper.className = "solutions-nav";
  wrapper.dataset.solutionsMenu = "";
  wrapper.innerHTML = `
    <button type="button" class="solutions-trigger" aria-expanded="false" aria-controls="solutions-panel">
      <span data-solutions-label>Solutions</span><i aria-hidden="true">⌄</i>
    </button>
    <div class="solutions-panel" id="solutions-panel" hidden>
      ${createSolutionsPanel(getLocale())}
    </div>
  `;
  const workflowLink = navLinks.querySelector('a[href="/workflow/"]');
  navLinks.insertBefore(wrapper, workflowLink || null);
};

const createMobileNavigation = (locale) => `
  <div class="mobile-menu-viewport">
    <div class="mobile-menu-track" data-mobile-menu-track>
      <div class="mobile-menu-panel mobile-menu-main" data-mobile-menu-main aria-hidden="false">
        <button class="mobile-menu-row mobile-menu-parent" id="mobile-trigger-product" type="button" aria-expanded="false" aria-controls="mobile-panel-product" data-mobile-menu-open="product">
          <span><strong>${locale === "ms" ? "Produk" : "Product"}</strong><small>${locale === "ms" ? "Platform, aliran kerja dan pematuhan" : "Platform, workflow and compliance"}</small></span><i aria-hidden="true">→</i>
        </button>
        <button class="mobile-menu-row mobile-menu-parent" id="mobile-trigger-solutions" type="button" aria-expanded="false" aria-controls="mobile-panel-solutions" data-mobile-menu-open="solutions">
          <span><strong>${locale === "ms" ? "Solusi" : "Solutions"}</strong><small>${locale === "ms" ? "Pilih mengikut jenis operasi" : "Choose by operating model"}</small></span><i aria-hidden="true">→</i>
        </button>
        <a class="mobile-menu-row" href="/pricing/"><span><strong>${locale === "ms" ? "Harga" : "Pricing"}</strong><small>${locale === "ms" ? "Pelan dan harga MYR semasa" : "Plans and current MYR pricing"}</small></span></a>
        <a class="mobile-menu-row" href="/blog/"><span><strong>Blog</strong><small>${locale === "ms" ? "Panduan untuk operator pest control" : "Guides for pest control operators"}</small></span></a>
        <button class="mobile-menu-row mobile-menu-parent" id="mobile-trigger-company" type="button" aria-expanded="false" aria-controls="mobile-panel-company" data-mobile-menu-open="company">
          <span><strong>${locale === "ms" ? "Syarikat" : "Company"}</strong><small>${locale === "ms" ? "Tentang, hubungi dan jenama" : "About, contact and brand"}</small></span><i aria-hidden="true">→</i>
        </button>
        <a class="mobile-menu-row mobile-menu-login" href="https://app.pestflow.my/"><span><strong>${locale === "ms" ? "Log masuk" : "Log in"}</strong></span><i class="login-icon" aria-hidden="true"></i></a>
        <div data-mobile-preferences></div>
      </div>
      <div class="mobile-menu-submenu-stack">
        <section class="mobile-menu-panel mobile-menu-submenu" id="mobile-panel-product" data-mobile-submenu="product" aria-labelledby="mobile-trigger-product" aria-hidden="true" hidden inert>
          <button class="mobile-menu-back" type="button" aria-label="${locale === "ms" ? "Kembali ke menu utama" : "Back to main menu"}" data-mobile-menu-back><i aria-hidden="true">←</i><span>${locale === "ms" ? "Kembali" : "Back"}</span></button>
          <div class="mobile-menu-heading"><strong>${locale === "ms" ? "Produk" : "Product"}</strong></div>
          <div class="mobile-submenu-list" data-mobile-product-links>${createNavigationLinks(productItems, locale, "mobile-solution-link")}</div>
        </section>
        <section class="mobile-menu-panel mobile-menu-submenu" id="mobile-panel-solutions" data-mobile-submenu="solutions" aria-labelledby="mobile-trigger-solutions" aria-hidden="true" hidden inert>
          <button class="mobile-menu-back" type="button" aria-label="${locale === "ms" ? "Kembali ke menu utama" : "Back to main menu"}" data-mobile-menu-back><i aria-hidden="true">←</i><span>${locale === "ms" ? "Kembali" : "Back"}</span></button>
          <div class="mobile-menu-heading"><strong>${locale === "ms" ? "Solusi" : "Solutions"}</strong></div>
          <div class="mobile-submenu-list" data-mobile-solution-links>${createSolutionGroups(locale, "mobile-solution-link")}</div>
        </section>
        <section class="mobile-menu-panel mobile-menu-submenu" id="mobile-panel-company" data-mobile-submenu="company" aria-labelledby="mobile-trigger-company" aria-hidden="true" hidden inert>
          <button class="mobile-menu-back" type="button" aria-label="${locale === "ms" ? "Kembali ke menu utama" : "Back to main menu"}" data-mobile-menu-back><i aria-hidden="true">←</i><span>${locale === "ms" ? "Kembali" : "Back"}</span></button>
          <div class="mobile-menu-heading"><strong>${locale === "ms" ? "Syarikat" : "Company"}</strong></div>
          <div class="mobile-submenu-list" data-mobile-company-links>${createNavigationLinks(companyItems, locale, "mobile-solution-link")}</div>
        </section>
      </div>
    </div>
  </div>
`;

const createPreferenceControls = (compact = false) => {
  const group = document.createElement("div");
  group.className = compact
    ? "preference-controls preference-controls-mobile"
    : "preference-controls";
  group.setAttribute("aria-label", "Display and language preferences");
  group.innerHTML = `
    <button type="button" class="preference-button theme-toggle" data-theme-toggle aria-pressed="false" aria-label="Use dark theme">
      <svg class="theme-icon theme-icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/></svg>
      <svg class="theme-icon theme-icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>
    </button>
    <button type="button" class="preference-button" data-language-toggle>BM</button>
  `;
  return group;
};

createDesktopSolutions();

if (mobileMenuControls) {
  mobileMenuControls.innerHTML = createMobileNavigation(getLocale());
  mobileMenuControls.dataset.activePanel = "main";
  const preferenceSlot = mobileMenuControls.querySelector(
    "[data-mobile-preferences]",
  );
  preferenceSlot?.append(createPreferenceControls(true));
}

if (navActions && !navActions.querySelector("[data-theme-toggle]")) {
  navActions.insertBefore(
    createPreferenceControls(),
    navActions.querySelector("[data-menu-button]"),
  );
}

const currentTheme =
  localStorage.getItem("pestflow-theme") ||
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
const currentLocale = localStorage.getItem("pestflow-locale") || "en";

document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
  button.setAttribute("aria-pressed", String(currentTheme === "dark"));
});
document.querySelectorAll("[data-language-toggle]").forEach((button) => {
  button.textContent = currentLocale === "ms" ? "EN" : "BM";
});

const solutionsWrapper = document.querySelector("[data-solutions-menu]");
const solutionsTrigger = solutionsWrapper?.querySelector(".solutions-trigger");
const solutionsPanel = solutionsWrapper?.querySelector(".solutions-panel");
const setSolutionsOpen = (open) => {
  if (!solutionsTrigger || !(solutionsPanel instanceof HTMLElement)) return;
  solutionsTrigger.setAttribute("aria-expanded", String(open));
  solutionsPanel.hidden = !open;
};

solutionsTrigger?.addEventListener("click", () =>
  setSolutionsOpen(solutionsTrigger.getAttribute("aria-expanded") !== "true"),
);
solutionsWrapper?.addEventListener("focusout", (event) => {
  if (event.relatedTarget instanceof Node && solutionsWrapper.contains(event.relatedTarget)) return;
  setSolutionsOpen(false);
});
solutionsTrigger?.addEventListener("keydown", (event) => {
  if (!(event instanceof KeyboardEvent) || event.key !== "ArrowDown") return;
  event.preventDefault();
  setSolutionsOpen(true);
  const firstLink = solutionsPanel?.querySelector("[data-solutions-links] a");
  if (firstLink instanceof HTMLElement) firstLink.focus();
});
document.addEventListener("keydown", (event) => {
  if (
    event.key !== "Escape" ||
    solutionsTrigger?.getAttribute("aria-expanded") !== "true"
  )
    return;
  setSolutionsOpen(false);
  if (solutionsTrigger instanceof HTMLElement) solutionsTrigger.focus();
});
document.addEventListener("pointerdown", (event) => {
  if (
    !(event.target instanceof Node) ||
    solutionsWrapper?.contains(event.target)
  )
    return;
  setSolutionsOpen(false);
});

matchMedia("(max-width: 1199px)").addEventListener("change", (event) => {
  if (event.matches) setSolutionsOpen(false);
});

const desktopLogin = navActions?.querySelector(".login");
if (desktopLogin) {
  desktopLogin.classList.add("login-v2");
  desktopLogin.insertAdjacentHTML(
    "beforeend",
    '<svg class="login-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"/></svg>',
  );
}

const updateSolutionLanguage = () => {
  const locale = getLocale();
  document.querySelectorAll("[data-solutions-label]").forEach((node) => {
    node.textContent = locale === "ms" ? "Solusi" : "Solutions";
  });
  if (solutionsPanel) solutionsPanel.innerHTML = createSolutionsPanel(locale);

  if (mobileMenuControls) {
    mobileMenuControls.innerHTML = createMobileNavigation(locale);
    mobileMenuControls.dataset.activePanel = "main";
    const preferenceSlot = mobileMenuControls.querySelector(
      "[data-mobile-preferences]",
    );
    preferenceSlot?.append(createPreferenceControls(true));
  }
};
addEventListener("pestflow:locale", updateSolutionLanguage);
updateSolutionLanguage();
