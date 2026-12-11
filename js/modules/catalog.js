/**
 * Каталог: поиск, фильтр по бренду, сортировка.
 * Карточки рендерятся из assets/data/consoles.json.
 * Состояние фильтров живёт в памяти страницы (без синхронизации с URL).
 */

import { loadConsoles, formatPrice, esc } from "./data.js";

export async function initCatalog() {
  const grid = document.querySelector("[data-catalog-grid]");
  const search = document.querySelector("[data-catalog-search]");
  const brand = document.querySelector("[data-catalog-brand]");
  const sort = document.querySelector("[data-catalog-sort]");
  const count = document.querySelector("[data-catalog-count]");
  const empty = document.querySelector("[data-catalog-empty]");
  if (!grid || !search || !brand || !sort) return;

  let consoles;
  try {
    consoles = await loadConsoles();
  } catch (error) {
    grid.innerHTML = `<p class="catalog__empty">${esc(error.message)}</p>`;
    return;
  }

  /* Опции фильтра брендов строим из данных, а не хардкодим */
  const brands = [...new Map(consoles.map((c) => [c.brand, c.brandName]))];
  for (const [id, name] of brands) {
    brand.insertAdjacentHTML(
      "beforeend",
      `<option value="${esc(id)}">${esc(name)}</option>`,
    );
  }

  const state = { query: "", brand: "", sort: "default" };

  function visible() {
    const q = state.query.trim().toLowerCase();
    let list = consoles.filter((c) => {
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.brandName.toLowerCase().includes(q);
      const matchesBrand = !state.brand || c.brand === state.brand;
      return matchesQuery && matchesBrand;
    });
    if (state.sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (state.sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "ru"));
    return list;
  }

  function card(c) {
    return `
      <article class="card">
        <div class="card__media">
          <img class="card__image" src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">
        </div>
        <div class="card__body">
          <p class="card__meta">
            <span class="badge">${esc(c.brandName)}</span>
            <span>${c.year} · ${esc(c.typeLabel)}</span>
          </p>
          <h3 class="card__title"><a href="consoles/${esc(c.id)}.html">${esc(c.name)}</a></h3>
          <p class="card__tagline">${esc(c.tagline)}</p>
          <p class="card__footer">
            <span class="card__price">${formatPrice(c.price)}</span>
            <a class="button" href="consoles/${esc(c.id)}.html">Подробнее</a>
          </p>
        </div>
      </article>`;
  }

  function render() {
    const list = visible();
    grid.innerHTML = list.map(card).join("");
    empty.hidden = list.length > 0;
    count.textContent = `Найдено моделей: ${list.length} из ${consoles.length}`;
  }

  search.addEventListener("input", () => {
    state.query = search.value;
    render();
  });
  brand.addEventListener("change", () => {
    state.brand = brand.value;
    render();
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    render();
  });

  render();
}