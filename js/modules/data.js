/**
 * Работа с данными: загрузка локального JSON и общие helpers.
 * JSON — единственный источник данных для каталога и сравнения.
 */

export const SPEC_LABELS = {
  cpu: "Процессор",
  gpu: "Графика",
  ram: "Оперативная память",
  storage: "Накопитель",
  display: "Экран",
  resolution: "Максимальное разрешение",
  battery: "Питание / автономность",
  weight: "Вес",
  os: "Операционная система",
  connectivity: "Связь и порты",
  drive: "Дисковод",
  backward: "Обратная совместимость",
  subscription: "Подписка",
};

export async function loadConsoles() {
  const response = await fetch("assets/data/consoles.json");
  if (!response.ok) {
    throw new Error(`Не удалось загрузить данные: ${response.status}`);
  }
  const data = await response.json();
  return data.consoles;
}

export function formatPrice(value) {
  return `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;
}

/** Экранирование строк перед вставкой в HTML-шаблоны. */
export function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}