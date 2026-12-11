/**
 * Сравнение: до трёх моделей в таблице характеристик.
 * Лучшие значения числовых строк подсвечиваются классом compare__best.
 */

import { loadConsoles, formatPrice, esc, SPEC_LABELS } from "./data.js";

/* Правила сравнения числовых строк: что считать «лучшим» значением */
const RULES = {
  price: { parse: (v) => v, better: "min" },
  gpu: { parse: (v) => num(v, /([\d.,]+)\s*TFLOPS/i), better: "max" },
  ram: { parse: (v) => num(v, /([\d.,]+)\s*ГБ/i), better: "max" },
  storage: {
    parse: (v) => {
      const tb = num(v, /([\d.,]+)\s*ТБ/i);
      if (tb !== null) return tb * 1024;
      return num(v, /([\d.,]+)\s*ГБ/i);
    },
    better: "max",
  },
  weight: {
    parse: (v) => {
      const kg = num(v, /([\d.,]+)\s*кг/i);
      if (kg !== null) return kg * 1000;
      return num(v, /([\d.,]+)\s*г/i);
    },
    better: "min",
  },
};

function num(value, re) {
  const m = String(value).match(re);
  return m ? parseFloat(m[1].replace(",", ".")) : null;
}

export async function initCompare() {
  const selects = [...document.querySelectorAll("[data-compare-select]")];
  const wrap = document.querySelector("[data-compare-table]");
  const hint = document.querySelector("[data-compare-hint]");
  if (selects.length === 0 || !wrap) return;

  let consoles;
  try {
    consoles = await loadConsoles();
  } catch (error) {
    wrap.innerHTML = `<p class="compare__hint">${esc(error.message)}</p>`;
    return;
  }

  const byId = new Map(consoles.map((c) => [c.id, c]));

  for (const select of selects) {
    select.innerHTML =
      `<option value="">— не выбрано —</option>` +
      consoles
        .map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`)
        .join("");
  }
  /* Стартовый набор для наглядности: две консоли разных брендов */
  selects[0].value = consoles[0].id;
  selects[1].value = consoles[2].id;

  function chosen() {
    return selects.map((s) => byId.get(s.value)).filter(Boolean);
  }

  /* Одна и та же модель не может стоять в двух колонках */
  function syncDisabled() {
    const taken = new Set(selects.map((s) => s.value).filter(Boolean));
    for (const select of selects) {
      for (const option of select.options) {
        option.disabled =
          option.value !== "" && option.value !== select.value && taken.has(option.value);
      }
    }
  }

  function row(label, values, rule) {
    let best = null;
    if (rule) {
      const parsed = values.map((v) => rule.parse(v));
      const valid = parsed.filter((n) => n !== null);
      if (valid.length >= 2) {
        best = rule.better === "min" ? Math.min(...valid) : Math.max(...valid);
      }
    }
    const cells = values
      .map((v, i) => {
        const isBest =
          best !== null && rule && rule.parse(v) === best;
        return `<td class="${isBest ? "compare__best" : ""}">${esc(v)}</td>`;
      })
      .join("");
    return `<tr><th scope="row">${esc(label)}</th>${cells}</tr>`;
  }

  function render() {
    syncDisabled();
    const list = chosen();
    if (list.length < 2) {
      wrap.hidden = true;
      hint.hidden = false;
      return;
    }
    hint.hidden = true;
    wrap.hidden = false;

    const head =
      `<tr><th scope="col">Характеристика</th>` +
      list.map((c) => `<th scope="col">${esc(c.name)}</th>`).join("") +
      `</tr>`;

    const rows = [
      row("Цена", list.map((c) => formatPrice(c.price)), {
        parse: (v) => num(v, /([\d\s]+)\s*₽/),
        better: "min",
      }),
      ...Object.entries(SPEC_LABELS).map(([key, label]) =>
        row(label, list.map((c) => c.specs[key]), RULES[key]),
      ),
    ].join("");

    wrap.innerHTML = `
      <table class="compare__table">
        <caption>Сравнение характеристик выбранных моделей</caption>
        <thead>${head}</thead>
        <tbody>${rows}</tbody>
      </table>`;
  }

  for (const select of selects) {
    select.addEventListener("change", render);
  }
  render();
}