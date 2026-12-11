/**
 * Форма обратной связи: клиентская валидация и показ результата.
 * Форма демонстрационная — данные никуда не отправляются (сервер не требуется
 * по заданию), результат показывается в интерфейсе.
 */

const RULES = [
  {
    name: "name",
    test: (v) => v.trim().length >= 2,
    message: "Введите имя — не короче двух символов.",
  },
  {
    name: "email",
    test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    message: "Введите корректный e-mail, например name@example.com.",
  },
  {
    name: "message",
    test: (v) => v.trim().length >= 10,
    message: "Сообщение должно быть не короче 10 символов.",
  },
];

export function initFeedbackForm() {
  const form = document.querySelector("[data-feedback-form]");
  const success = document.querySelector("[data-form-success]");
  if (!form || !success) return;

  function setError(field, message) {
    const input = form.elements[field];
    const error = form.querySelector(`[data-error-for="${field}"]`);
    if (message) {
      input.setAttribute("aria-invalid", "true");
      error.textContent = message;
      error.hidden = false;
    } else {
      input.removeAttribute("aria-invalid");
      error.textContent = "";
      error.hidden = true;
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstInvalid = null;

    for (const rule of RULES) {
      const value = form.elements[rule.name].value;
      const ok = rule.test(value);
      setError(rule.name, ok ? "" : rule.message);
      if (!ok && !firstInvalid) firstInvalid = form.elements[rule.name];
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  /* Ошибка сбрасывается, как только пользователь правит поле */
  form.addEventListener("input", (event) => {
    const field = event.target.name;
    if (RULES.some((r) => r.name === field)) setError(field, "");
  });
}