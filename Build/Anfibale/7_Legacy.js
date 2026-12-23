if (typeof window.ANFIBALE === "undefined") {
  window.ANFIBALE = true;
}

{
  const sectionsEl = document.getElementById("sections-container");
  const filterTabsEl = document.querySelector(".filter-tabs");

  if (sectionsEl) {
    const getSourceProjects = () => {
      const candidates = [
        window.LEGACY_PROJECTS,
        window.FCC_LEGACY_PROJECTS,
        window.PROJECTS_DATA,
        window.CERT_PROJECTS_DATA,
        window.ALL_PROJECTS_DATA
      ];
      for (const src of candidates) {
        if (Array.isArray(src)) return src;
      }
      return [];
    };

    const normalizeTestKey = (value) =>
      String(value || "")
        .replace(/\\/g, "/")
        .replace(/^\/+|\/+$/g, "")
        .replace(/\/index\.html$/i, "")
        .toLowerCase();

    const projectsByKey = new Map(
      getSourceProjects().map((item) => [
        normalizeTestKey(item?.path || item?.folder || ""),
        item
      ])
    );

    const getItemForCard = (card) => {
      const href = card.dataset.href || card.getAttribute("href") || "";
      const key = normalizeTestKey(decodeURIComponent(href));
      return projectsByKey.get(key) || null;
    };

    // Simula true/false em memória para ver a reação visual da página
    const simState = {
      cards: new Map(),
      sections: new WeakMap(),
      tabs: new WeakMap()
    };

    const getCardSimulatedState = (card) => {
      const item = getItemForCard(card);
      const key = normalizeTestKey(
        item?.path || item?.folder || card.dataset.href || card.getAttribute("href") || ""
      );
      if (key && simState.cards.has(key)) return simState.cards.get(key);
      if (typeof item?.wip === "boolean") return !item.wip;
      return card.classList.contains("project-card--complete");
    };

    const syncCardVisual = (card, isComplete) => {
      const item = getItemForCard(card);
      const key = normalizeTestKey(
        item?.path || item?.folder || card.dataset.href || card.getAttribute("href") || ""
      );
      if (key) simState.cards.set(key, Boolean(isComplete));

      card.classList.toggle("project-card--complete", isComplete);
      card.classList.toggle("project-card--done", isComplete);
      card.classList.toggle("project-card--wip", !isComplete);

      const statusBadge = [...card.querySelectorAll(".project-badge")].find(
        (b) =>
          b.classList.contains("project-badge--done") ||
          b.classList.contains("project-badge--wip")
      );
      if (statusBadge) {
        statusBadge.classList.toggle("project-badge--done", isComplete);
        statusBadge.classList.toggle("project-badge--wip", !isComplete);
        statusBadge.textContent = isComplete ? "Concluído" : "Em desenvolvimento";
      }

      const checkbox = card.querySelector(".anfibale-complete-toggle input[type='checkbox']");
      if (checkbox) checkbox.checked = isComplete;
    };

    const syncSectionCheckbox = (section) => {
      const sectionCheckbox = section.querySelector(".anfibale-section-toggle input[type='checkbox']");
      const cards = [...section.querySelectorAll(".project-card")];

      if (!cards.length) {
        const simSec = Boolean(simState.sections.get(section));
        section.classList.toggle("is-complete", simSec);
        section.classList.toggle("category-section--complete", simSec);
        section.classList.toggle("all-complete", simSec);
        if (sectionCheckbox) {
          sectionCheckbox.checked = simSec;
          sectionCheckbox.indeterminate = false;
        }
        return;
      }

      const states = cards.map(getCardSimulatedState);
      const allTrue = states.every(Boolean);
      const someTrue = states.some(Boolean);

      section.classList.toggle("is-complete", allTrue);
      section.classList.toggle("category-section--complete", allTrue);
      section.classList.toggle("all-complete", allTrue);

      if (sectionCheckbox) {
        sectionCheckbox.checked = allTrue;
        sectionCheckbox.indeterminate = !allTrue && someTrue;
      }
    };

    // Envolve cartões <a> em <div> para não aninhar <label> dentro de <a>
    const ensureCardWrapper = (card) => {
      if (card.tagName !== "A") return card;

      const href = card.getAttribute("href") || "#";
      const wrapper = document.createElement("div");
      wrapper.className = card.className;
      wrapper.dataset.href = href;
      wrapper.dataset.anfibaleToggleReady = "1";

      const link = document.createElement("a");
      link.className = "project-link";
      link.href = href;
      link.style.cssText =
        "display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex:1;min-width:0;color:inherit;text-decoration:none;";
      while (card.firstChild) link.appendChild(card.firstChild);

      wrapper.appendChild(link);
      card.replaceWith(wrapper);
      return wrapper;
    };

    const applySectionToggles = () => {
      sectionsEl.querySelectorAll(".category-section").forEach((section) => {
        const titleEl = section.querySelector(".category-title");
        if (!titleEl) return;

        if (titleEl.dataset.anfibaleSectionReady !== "1") {
          titleEl.dataset.anfibaleSectionReady = "1";

          const label = document.createElement("label");
          label.className = "anfibale-section-toggle";
          label.style.cssText =
            "display:inline-flex;align-items:center;gap:0.35rem;margin-left:auto;font-size:0.8rem;font-weight:500;cursor:pointer;user-select:none;white-space:nowrap";

          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";

          const text = document.createElement("span");
          text.textContent = "all-complete";

          const stopCollapse = (e) => e.stopPropagation();
          label.addEventListener("click", stopCollapse);
          checkbox.addEventListener("click", stopCollapse);

          checkbox.addEventListener("change", () => {
            const nextComplete = Boolean(checkbox.checked);
            checkbox.indeterminate = false;
            simState.sections.set(section, nextComplete);

            section.querySelectorAll(".project-card").forEach((card) => {
              syncCardVisual(card, nextComplete);
            });

            sectionsEl.querySelectorAll(".category-section").forEach(syncSectionCheckbox);
          });

          label.append(checkbox, text);
          titleEl.append(label);
        }

        syncSectionCheckbox(section);
      });
    };

    const applyIsCompleteToggles = () => {
      sectionsEl.querySelectorAll(".project-card").forEach((rawCard) => {
        if (rawCard.dataset.anfibaleToggleReady === "1") return;
        rawCard.dataset.anfibaleToggleReady = "1";

        const card = ensureCardWrapper(rawCard);
        const initialComplete = getCardSimulatedState(card);

        const label = document.createElement("label");
        label.className = "anfibale-complete-toggle";
        label.style.cssText =
          "display:inline-flex;align-items:center;gap:0.35rem;margin-left:auto;font-size:0.78rem;cursor:pointer;user-select:none;white-space:nowrap";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = initialComplete;

        const text = document.createElement("span");
        text.textContent = "isComplete";

        const stopNav = (e) => e.stopPropagation();
        label.addEventListener("click", stopNav);
        checkbox.addEventListener("click", stopNav);

        checkbox.addEventListener("change", (e) => {
          e.preventDefault();
          e.stopPropagation();
          syncCardVisual(card, Boolean(checkbox.checked));

          const parentModule = card.closest(".module-section");
          if (parentModule) syncSectionCheckbox(parentModule);
          const parentTrack = card.closest(".track-section");
          if (parentTrack) syncSectionCheckbox(parentTrack);
        });

        label.append(checkbox, text);
        card.append(label);
      });

      applySectionToggles();
    };

    const applyFilterToggles = () => {
      if (!filterTabsEl) return;

      filterTabsEl.querySelectorAll(".tab-btn").forEach((btn) => {
        if (btn.dataset.anfibaleTabReady === "1") return;
        btn.dataset.anfibaleTabReady = "1";

        const initialSim = btn.classList.contains("active");
        simState.tabs.set(btn, initialSim);

        const label = document.createElement("label");
        label.className = "anfibale-tab-toggle";
        label.style.cssText =
          "display:inline-flex;align-items:center;gap:0.25rem;margin-left:0.4rem;font-size:0.72rem;cursor:pointer;user-select:none";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = initialSim;

        const stopTab = (e) => e.stopPropagation();
        label.addEventListener("click", stopTab);
        checkbox.addEventListener("click", stopTab);

        checkbox.addEventListener("change", () => {
          const nextSim = Boolean(checkbox.checked);
          simState.tabs.set(btn, nextSim);
          btn.dataset.simActive = String(nextSim);
          btn.classList.toggle("sim-true", nextSim);
          btn.classList.toggle("sim-false", !nextSim);
        });

        label.append(checkbox);
        btn.append(label);
      });
    };

    const applyAll = () => {
      applyIsCompleteToggles();
      applyFilterToggles();
    };

    applyAll();

    let syncing = false;
    const observer = new MutationObserver(() => {
      if (syncing) return;
      syncing = true;
      try {
        applyAll();
      } finally {
        syncing = false;
      }
    });

    observer.observe(sectionsEl, { childList: true, subtree: true });
    if (filterTabsEl) {
      observer.observe(filterTabsEl, { childList: true, subtree: true });
    }
  }
}