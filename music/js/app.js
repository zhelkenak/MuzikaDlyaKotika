async function loadGlossary() {
  const res = await fetch("data/glossary.json");
  if (!res.ok) throw new Error("Не удалось загрузить data/glossary.json");
  return res.json();
}

function renderCard(item, sectionMap) {
  const sec = sectionMap[item.sectionId];
  const targetUrl = item.url || `term.html?id=${encodeURIComponent(item.id)}`;
  const subtopicsHtml = (item.subtopics || [])
    .slice(0, 4)
    .map((s) => `<span class="tag">${s}</span>`)
    .join("");

  return `
    <article class="card">
      <div>
        <div class="tags" style="margin-bottom:8px;">
          <span class="tag">${sec ? sec.title : item.sectionId}</span>
        </div>
        <h3><a href="${targetUrl}">${item.title}</a></h3>
        <p>${item.shortDesc}</p>
      </div>
      <div>
        <div class="tags" style="margin-bottom:10px;">${subtopicsHtml}</div>
        <a class="card-link" href="${targetUrl}">Открыть статью →</a>
      </div>
    </article>
  `;
}

async function initHomePage() {
  const catalogEl = document.getElementById("catalog-container");
  const searchEl = document.getElementById("search-input");
  const sectionSelect = document.getElementById("section-filter");
  const resetBtn = document.getElementById("reset-filters");

  initSidebarTools();

  try {
    const data = await loadGlossary();
    const sectionMap = Object.fromEntries(data.sections.map((s) => [s.id, s]));

    if (sectionSelect) {
      sectionSelect.innerHTML =
        `<option value="all">Все разделы (${data.items.length})</option>` +
        data.sections.map((s) => `<option value="${s.id}">${s.title}</option>`).join("");
    }

    function renderFiltered() {
      const q = (searchEl ? searchEl.value : "").trim().toLowerCase();
      const secId = sectionSelect ? sectionSelect.value : "all";

      const matches = data.items.filter((item) => {
        const secOk = secId === "all" || item.sectionId === secId;
        if (!secOk) return false;
        if (!q) return true;

        const haystack = [
          item.title,
          item.shortDesc,
          item.summary,
          item.details,
          ...(item.subtopics || [])
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(q);
      });

      if (!matches.length) {
        catalogEl.innerHTML = `
          <div class="empty-state">
            По запросу ничего не найдено. Попробуйте изменить слово или выбрать другой раздел.
          </div>
        `;
        return;
      }

      if (q || secId !== "all") {
        catalogEl.innerHTML = `
          <div class="section-block">
            <div class="section-header">
              <h2>Результаты поиска (${matches.length})</h2>
            </div>
            <div class="cards-grid">
              ${matches.map((item) => renderCard(item, sectionMap)).join("")}
            </div>
          </div>
        `;
        return;
      }

      catalogEl.innerHTML = data.sections
        .map((sec) => {
          const secItems = data.items.filter((i) => i.sectionId === sec.id);
          return `
            <section class="section-block" id="sec-${sec.id}">
              <div class="section-header">
                <h2>${sec.title}</h2>
                <span class="tag">${secItems.length} тем</span>
              </div>
              <p class="section-desc">${sec.description}</p>
              <div class="cards-grid">
                ${secItems.map((item) => renderCard(item, sectionMap)).join("")}
              </div>
            </section>
          `;
        })
        .join("");
    }

    if (searchEl) searchEl.addEventListener("input", renderFiltered);
    if (sectionSelect) sectionSelect.addEventListener("change", renderFiltered);
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (searchEl) searchEl.value = "";
        if (sectionSelect) sectionSelect.value = "all";
        renderFiltered();
      });
    }

    renderFiltered();
  } catch (err) {
    catalogEl.innerHTML = `<div class="empty-state">Ошибка загрузки справочника: ${err.message}</div>`;
  }
}

document.addEventListener("DOMContentLoaded", initHomePage);