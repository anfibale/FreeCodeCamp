if (typeof ANFIBALE !== "undefined" && ANFIBALE) {
  // Resolve o id da categoria correspondente a uma secção do DOM.
  const getCategoryIdFromSection = (section) => {
    const titleText = section
      .querySelector(".category-title .collapse-btn > span:nth-of-type(2)")
      ?.textContent?.trim();
    const matched = categories.find((c) => c.title.trim() === titleText);
    if (matched) return matched.id;
    return titleText?.toLowerCase().includes("legacy") ? "legacy" : "certifications";
  };

  // Localiza a métrica associada ao href de um cartão.
  const getMetricForCard = (card) => {
    const href = card.getAttribute("href") || "";
    const key = normalizeKey(
      href
        .replace(/^\.\.\//, "")
        .replace(/\/index\.html$/i, "")
    );
    return metricsMap.get(key) || null;
  };

  // Sincroniza estado visual, badge e checkbox de um cartão.
  const syncCardVisual = (card, metric, isComplete) => {
    card.classList.toggle("project-card--complete", isComplete);

    const statusBadge = [...card.querySelectorAll(".project-badge")].find((b) =>
      b.classList.contains("project-badge--done") || b.classList.contains("project-badge--wip")
    );

    if (statusBadge) {
      statusBadge.classList.toggle("project-badge--done", isComplete);
      statusBadge.classList.toggle("project-badge--wip", !isComplete);

      if (isComplete) {
        statusBadge.textContent = "Concluído";
      } else if (
        metric &&
        typeof metric.completed === "number" &&
        typeof metric.total === "number" &&
        metric.total > 0
      ) {
        statusBadge.textContent = `${metric.completed}/${metric.total} Concluídos`;
      }
    }

    const checkbox = card.querySelector(".anfibale-complete-toggle input[type='checkbox']");
    if (checkbox) checkbox.checked = isComplete;
  };

  // Sincroniza o estado da secção (classes do separador verde e checkbox all-complete).
  const syncSectionCheckbox = (section) => {
    const sectionCheckbox = section.querySelector(".anfibale-section-toggle input[type='checkbox']");
    const cards = [...section.querySelectorAll(".project-card")];

    if (!cards.length) {
      section.classList.remove("is-complete", "category-section--complete");
      if (sectionCheckbox) {
        sectionCheckbox.checked = false;
        sectionCheckbox.indeterminate = false;
      }
      return;
    }

    const states = cards.map((card) => {
      const metric = getMetricForCard(card);
      return Boolean(metric?.isComplete ?? card.classList.contains("project-card--complete"));
    });

    const allTrue = states.every(Boolean);
    const someTrue = states.some(Boolean);

    section.classList.toggle("is-complete", allTrue);
    section.classList.toggle("category-section--complete", allTrue);

    if (sectionCheckbox) {
      sectionCheckbox.checked = allTrue;
      sectionCheckbox.indeterminate = !allTrue && someTrue;
    }
  };

  // Injeta e liga o controlo "all-complete" em cada título de secção.
  const applySectionToggles = () => {
    const container = dom.sections;
    if (!container) return;

    const sections = container.querySelectorAll(".category-section");
    sections.forEach((section) => {
      const titleEl = section.querySelector(".category-title");
      if (!titleEl) return;

      const categoryId = getCategoryIdFromSection(section);
      const category = categories.find((c) => c.id === categoryId);

      if (titleEl.dataset.anfibaleSectionReady !== "1") {
        titleEl.dataset.anfibaleSectionReady = "1";

        const label = document.createElement("label");
        label.className = "anfibale-section-toggle";
        label.style.cssText = [
          "display:inline-flex",
          "align-items:center",
          "gap:0.35rem",
          "margin-left:auto",
          "font-size:0.8rem",
          "font-weight:500",
          "cursor:pointer",
          "user-select:none",
          "white-space:nowrap"
        ].join(";");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";

        const text = document.createElement("span");
        text.textContent = "all-complete";

        const stopCollapse = (e) => {
          e.stopPropagation();
        };

        label.addEventListener("click", stopCollapse);
        checkbox.addEventListener("click", stopCollapse);
        checkbox.addEventListener("change", () => {
          const nextComplete = checkbox.checked;
          checkbox.indeterminate = false;

          if (category?.items?.length) {
            for (const item of category.items) {
              const sourceFolder = item.sourceFolder || `${category.baseFolder}/${item.folder}`;
              const metric = metricsMap.get(normalizeKey(sourceFolder));
              if (metric) metric.isComplete = nextComplete;
            }
          }

          section.querySelectorAll(".project-card").forEach((card) => {
            const metric = getMetricForCard(card);
            if (metric) metric.isComplete = nextComplete;
            syncCardVisual(card, metric, nextComplete);
          });

          syncSectionCheckbox(section);
        });

        label.append(checkbox, text);
        titleEl.append(label);
      }

      syncSectionCheckbox(section);
    });
  };

  // Injeta e liga o controlo "isComplete" em cada cartão de projeto.
  const applyIsCompleteToggles = () => {
    const container = dom.sections;
    if (!container) return;

    const cards = container.querySelectorAll(".project-card");
    cards.forEach((card) => {
      if (card.dataset.anfibaleToggleReady === "1") return;
      card.dataset.anfibaleToggleReady = "1";

      const metric = getMetricForCard(card);
      const initialComplete = Boolean(metric?.isComplete);

      const label = document.createElement("label");
      label.className = "anfibale-complete-toggle";
      label.style.cssText = [
        "display:inline-flex",
        "align-items:center",
        "gap:0.35rem",
        "margin-top:0.45rem",
        "font-size:0.78rem",
        "cursor:pointer",
        "user-select:none"
      ].join(";");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = initialComplete;

      const text = document.createElement("span");
      text.textContent = "isComplete";

      const stopNav = (e) => {
        e.stopPropagation();
      };

      label.addEventListener("click", stopNav);
      checkbox.addEventListener("click", stopNav);
      checkbox.addEventListener("change", (e) => {
        e.preventDefault();
        e.stopPropagation();

        const nextComplete = checkbox.checked;
        if (metric) metric.isComplete = nextComplete;
        syncCardVisual(card, metric, nextComplete);

        const parentSection = card.closest(".category-section");
        if (parentSection) syncSectionCheckbox(parentSection);
      });

      label.append(checkbox, text);
      card.append(label);
    });

    applySectionToggles();
  };

  // Aplicação inicial e observação de re-renders no contentor de secções.
  applyIsCompleteToggles();

  if (dom.sections) {
    let syncing = false;
    const observer = new MutationObserver(() => {
      if (syncing) return;
      syncing = true;
      try {
        applyIsCompleteToggles();
      } finally {
        syncing = false;
      }
    });
    observer.observe(dom.sections, { childList: true, subtree: true });
  }
}