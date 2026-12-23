/**
 * RSMultiXIndia — Lightweight Vanilla JS Interactions
 * - Accessible mobile menu & dropdown toggles
 * - Category filtering for catalog pages
 * - On-demand site search (/search-index.json)
 * - Context-aware enquiry composer (external endpoint + WhatsApp + Email)
 */
(function () {
  "use strict";

  // 1. Mobile Navigation Drawer
  const menuBtn = document.querySelector("[data-mobile-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      const open = mobileNav.getAttribute("data-open") === "true";
      mobileNav.setAttribute("data-open", String(!open));
      menuBtn.setAttribute("aria-expanded", String(!open));
    });
  }

  // 2. Desktop Dropdown Menus (Keyboard & Click Accessibility)
  const dropdownItems = document.querySelectorAll(".nav-item--has-menu");
  dropdownItems.forEach((item) => {
    const btn = item.querySelector(".nav-dropdown-btn");
    if (!btn) return;
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const isOpen = item.getAttribute("data-open") === "true";
      dropdownItems.forEach((other) => {
        other.setAttribute("data-open", "false");
        const ob = other.querySelector(".nav-dropdown-btn");
        if (ob) ob.setAttribute("aria-expanded", "false");
      });
      item.setAttribute("data-open", String(!isOpen));
      btn.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-item--has-menu")) {
      dropdownItems.forEach((item) => {
        item.setAttribute("data-open", "false");
        const btn = item.querySelector(".nav-dropdown-btn");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      dropdownItems.forEach((item) => {
        item.setAttribute("data-open", "false");
        const btn = item.querySelector(".nav-dropdown-btn");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
      if (mobileNav && mobileNav.getAttribute("data-open") === "true") {
        mobileNav.setAttribute("data-open", "false");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
      }
    }
  });

  // 3. Catalog Category Filtering
  const filterGroups = document.querySelectorAll("[data-filter-group]");
  filterGroups.forEach((group) => {
    const targetSel = group.getAttribute("data-filter-group");
    const cards = document.querySelectorAll(`${targetSel} [data-category]`);
    const buttons = group.querySelectorAll("[data-filter-value]");
    const emptyState = document.querySelector("[data-filter-empty]");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-filter-value");
        buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
        btn.setAttribute("aria-pressed", "true");
        let visible = 0;
        cards.forEach((card) => {
          const cats = (card.getAttribute("data-category") || "").split("|");
          const match = val === "all" || cats.includes(val);
          card.hidden = !match;
          if (match) visible += 1;
        });
        if (emptyState) emptyState.hidden = visible > 0;
      });
    });
  });

  // 4. Site Search (/search/)
  const searchForm = document.querySelector("[data-search-form]");
  const searchInput = document.querySelector("[data-search-input]");
  const searchType = document.querySelector("[data-search-type]");
  const searchResults = document.querySelector("[data-search-results]");
  const searchStatus = document.querySelector("[data-search-status]");

  if (searchForm && searchInput && searchResults) {
    let indexCache = null;

    async function loadIndex() {
      if (indexCache) return indexCache;
      const res = await fetch("/search-index.json");
      if (!res.ok) throw new Error("Unable to load search index");
      indexCache = await res.json();
      return indexCache;
    }

    function escapeHtml(str) {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    async function performSearch() {
      const q = searchInput.value.trim().toLowerCase();
      const typeFilter = searchType ? searchType.value : "all";
      try {
        const items = await loadIndex();
        const terms = q.split(/\s+/).filter(Boolean);
        const filtered = items
          .filter((item) => typeFilter === "all" || item.type === typeFilter)
          .map((item) => {
            if (!terms.length) return { item, score: 1 };
            const hayTitle = (item.title || "").toLowerCase();
            const hayBody = `${item.category || ""} ${(item.tags || []).join(" ")} ${item.description || ""} ${item.text || ""}`.toLowerCase();
            let score = 0;
            for (const t of terms) {
              if (hayTitle.includes(t)) score += 5;
              else if (hayBody.includes(t)) score += 2;
              else return null;
            }
            return { item, score };
          })
          .filter(Boolean)
          .sort((a, b) => b.score - a.score);

        if (searchStatus) {
          searchStatus.textContent = q
            ? `Found ${filtered.length} result(s) for "${searchInput.value.trim()}".`
            : `Showing ${filtered.length} published pages across RSMultiXIndia.`;
        }

        if (!filtered.length) {
          searchResults.innerHTML =
            '<div class="notice notice--info">No matching pages found. Try another keyword or browse Services, Packages, Products, Training, or Blog.</div>';
          return;
        }

        searchResults.innerHTML = filtered
          .slice(0, 30)
          .map(
            ({ item }) => `
            <article class="card card--padded">
              <span class="card__badge">${escapeHtml(item.typeLabel)}</span>
              <h3 class="card__title"><a href="${escapeHtml(item.url)}">${escapeHtml(item.title)}</a></h3>
              <p class="card__desc">${escapeHtml(item.description)}</p>
              <div class="card__actions">
                <a class="btn btn--sm btn--soft" href="${escapeHtml(item.url)}">Open Page</a>
              </div>
            </article>`
          )
          .join("");
      } catch (err) {
        if (searchStatus) searchStatus.textContent = "Search index could not be loaded.";
      }
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("q")) searchInput.value = params.get("q");
    if (params.get("type") && searchType) searchType.value = params.get("type");

    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nextParams = new URLSearchParams();
      if (searchInput.value.trim()) nextParams.set("q", searchInput.value.trim());
      if (searchType && searchType.value !== "all") nextParams.set("type", searchType.value);
      const nextUrl = `${window.location.pathname}${nextParams.toString() ? "?" + nextParams.toString() : ""}`;
      window.history.replaceState({}, "", nextUrl);
      performSearch();
    });

    searchInput.addEventListener("input", performSearch);
    if (searchType) searchType.addEventListener("change", performSearch);
    performSearch();
  }

  // 5. Contact & Enquiry System (Honest Static Handling + Optional External Endpoint)
  const enquiryForm = document.querySelector("[data-enquiry-form]");
  if (enquiryForm) {
    const endpoint = (enquiryForm.getAttribute("data-form-endpoint") || "").trim();
    const waNumber = enquiryForm.getAttribute("data-whatsapp") || "917004270485";
    const emailAddr = enquiryForm.getAttribute("data-email") || "rsmultixindia@gmail.com";
    const feedback = enquiryForm.querySelector("[data-form-feedback]");
    const typeSelect = enquiryForm.querySelector('[name="enquiry_type"]');
    const subjectInput = enquiryForm.querySelector('[name="subject"]');

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("type") && typeSelect) {
      const targetVal = urlParams.get("type");
      Array.from(typeSelect.options).forEach((opt) => {
        if (opt.value === targetVal) typeSelect.value = targetVal;
      });
    }
    if (urlParams.get("item") && subjectInput) {
      subjectInput.value = `Enquiry: ${urlParams.get("item")}`;
    }

    function buildFormattedText(fd) {
      return [
        `Name: ${fd.get("name")}`,
        `Phone / WhatsApp: ${fd.get("phone")}`,
        `Email: ${fd.get("email")}`,
        `Enquiry Type: ${fd.get("enquiry_type")}`,
        `Subject: ${fd.get("subject")}`,
        `Message: ${fd.get("message")}`,
      ].join("\n");
    }

    function showNotice(type, html) {
      if (!feedback) return;
      feedback.className = `notice notice--${type}`;
      feedback.innerHTML = html;
      feedback.hidden = false;
    }

    const waBtn = enquiryForm.querySelector("[data-send-whatsapp]");
    if (waBtn) {
      waBtn.addEventListener("click", () => {
        if (!enquiryForm.reportValidity()) return;
        const fd = new FormData(enquiryForm);
        const text = encodeURIComponent(`Hello RSMultiXIndia,\n\n${buildFormattedText(fd)}`);
        window.open(`https://wa.me/${waNumber}?text=${text}`, "_blank", "noopener,noreferrer");
      });
    }

    const emailBtn = enquiryForm.querySelector("[data-send-email]");
    if (emailBtn) {
      emailBtn.addEventListener("click", () => {
        if (!enquiryForm.reportValidity()) return;
        const fd = new FormData(enquiryForm);
        const subj = encodeURIComponent(String(fd.get("subject") || "Website Enquiry"));
        const body = encodeURIComponent(buildFormattedText(fd));
        window.location.href = `mailto:${emailAddr}?subject=${subj}&body=${body}`;
      });
    }

    enquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(enquiryForm);
      if (String(fd.get("_gotcha") || "").trim() !== "") return; // honeypot

      if (!endpoint) {
        const text = encodeURIComponent(`Hello RSMultiXIndia,\n\n${buildFormattedText(fd)}`);
        const subj = encodeURIComponent(String(fd.get("subject") || "Website Enquiry"));
        const body = encodeURIComponent(buildFormattedText(fd));
        showNotice(
          "info",
          `<strong>Your enquiry details are validated.</strong> Because GitHub Pages hosts static files without a server-side form database and no external form endpoint is currently configured, please send directly via <a href="https://wa.me/${waNumber}?text=${text}" target="_blank" rel="noopener noreferrer">WhatsApp (+91 70042 70485)</a> or <a href="mailto:${emailAddr}?subject=${subj}&body=${body}">Email (${emailAddr})</a>.`
        );
        return;
      }

      try {
        showNotice("info", "Sending enquiry to external form service...");
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: fd,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        enquiryForm.reset();
        showNotice("success", "Enquiry submitted successfully through our external form service. We will respond soon.");
      } catch (err) {
        showNotice(
          "error",
          `Could not complete external form submission (${err.message}). You can contact us immediately on WhatsApp (+91 70042 70485) or ${emailAddr}.`
        );
      }
    });
  }
})();
