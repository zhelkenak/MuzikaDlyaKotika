async function loadGlossaryForTerm() {
  const res = await fetch("data/glossary.json");
  if (!res.ok) throw new Error("Не удалось загрузить data/glossary.json");
  return res.json();
}

function renderRelatedChain(item, allItems) {
  const byId = Object.fromEntries(allItems.map((x) => [x.id, x]));
  const related = (item.related || []).map((id) => byId[id]).filter(Boolean);
  if (!related.length) {
    return '<p class="section-desc">Прямые связи для этого термина не указаны.</p>';
  }
  return `
    <div class="related-list">
      ${related
        .map((rel) => {
          const href = rel.url || `term.html?id=${encodeURIComponent(rel.id)}`;
          return `<a class="related-pill" href="${href}">${rel.title} →</a>`;
        })
        .join("")}
    </div>
  `;
}

async function initTermPage() {
  const container = document.getElementById("term-article");
  initSidebarTools();

  const params = new URLSearchParams(window.location.search);
  const termId = params.get("id");

  try {
    const data = await loadGlossaryForTerm();
    const sectionMap = Object.fromEntries(data.sections.map((s) => [s.id, s]));
    const item = data.items.find((x) => x.id === termId) || data.items[0];

    if (!item) {
      container.innerHTML = '<div class="empty-state">Термин не найден.</div>';
      return;
    }

    document.title = `${item.title} — MusicEncyclopedia`;
    MusicTools.recordHistory(item);
    MusicTools.renderHistory("recent-history");

    const secTitle = sectionMap[item.sectionId] ? sectionMap[item.sectionId].title : item.sectionId;
    const subtopicsHtml = (item.subtopics || [])
      .map(
        (sub) => `
        <div class="subtopic-item">
          <strong>${sub}</strong>
          <span>Ключевой параметр или аспект темы «${item.title}».</span>
        </div>
      `
      )
      .join("");

    container.innerHTML = `
      <div class="breadcrumbs">
        <a href="index.html">Главная</a> / <a href="index.html#sec-${item.sectionId}">${secTitle}</a> / <strong>${item.title}</strong>
      </div>
      <article class="article-card">
        <div class="tags" style="margin-bottom:10px;">
          <span class="tag">${secTitle}</span>
        </div>
        <h1>${item.title}</h1>
        <p class="section-desc">${item.shortDesc}</p>

        <div class="callout-summary">
          <strong>Кратко (памятка):</strong> ${item.summary}
        </div>

        <h2>Подробно</h2>
        <p>${item.details}</p>

        <h2>Подразделы и параметры</h2>
        <div class="subtopic-list">
          ${subtopicsHtml}
        </div>

        <h2>Цепочка связанных терминов</h2>
        ${renderRelatedChain(item, data.items)}
      </article>
    `;
  } catch (err) {
    container.innerHTML = `<div class="empty-state">Ошибка: ${err.message}</div>`;
  }
}

document.addEventListener("DOMContentLoaded", initTermPage);