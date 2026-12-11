/**
 * Переключение светлой/тёмной темы.
 * Выбор сохраняется в localStorage и восстанавливается при следующем визите
 * (первичная установка темы — inline-скриптом в <head>, чтобы не было мигания).
 */

const STORAGE_KEY = "playnext-theme";

export function initTheme() {
  const button = document.querySelector("[data-theme-toggle]");
  if (!button) return;

  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
    button.setAttribute("aria-pressed", String(theme === "light"));
    button.setAttribute(
      "aria-label",
      theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему",
    );
  };

  apply(document.documentElement.dataset.theme || "dark");

  button.addEventListener("click", () => {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* localStorage может быть недоступен (приватный режим) — тема живёт до перезагрузки */
    }
    apply(next);
  });
}