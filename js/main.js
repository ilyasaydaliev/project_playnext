/**
 * PLAYNEXT — точка входа JavaScript.
 * Подключается на каждой странице как ES-модуль:
 *   <script type="module" src="js/main.js"></script>
 *
 * Общая логика (тема) инициализируется всегда, страничная —
 * по атрибуту data-page на <body>.
 */

import { initTheme } from "./modules/theme.js";
import { initCatalog } from "./modules/catalog.js";
import { initCompare } from "./modules/compare.js";
import { initFeedbackForm } from "./modules/forms.js";

initTheme();

const page = document.body.dataset.page;

if (page === "catalog") {
  initCatalog();
} else if (page === "compare") {
  initCompare();
} else if (page === "about") {
  initFeedbackForm();
}