"use client";
import { useState } from "react";
export function Journey({
  l,
  budget,
  urgent,
  service,
}: {
  l: number;
  budget: number;
  urgent: boolean;
  service: string;
}) {
  const t = (a: string, b: string) => (l ? b : a);
  const [fast, setFast] = useState(urgent);
  const [stage, setStage] = useState(0);
  const points = budget >= 3000 ? 40 : budget >= 1000 ? 20 : 0;
  const score = points + (fast ? 30 : 0) + 20;
  const grade = score >= 70 ? "A" : score >= 40 ? "B" : "C";
  const owner =
    service === "consultation"
      ? t("Coordinator", "Координатор")
      : service === "architecture"
        ? t("Architecture team", "Архітектурний відділ")
        : t("Interior team", "Відділ інтер’єрів");
  const steps = [
    [
      t("Intake", "Приймання"),
      t(
        "The server checks the fee and saves one brief. A retry keeps the same reference.",
        "Сервер перевіряє суму та зберігає один бриф. Повтор зберігає той самий номер.",
      ),
    ],
    [
      t("Score", "Оцінка"),
      t("Budget", "Бюджет") +
        " +" +
        points +
        " · " +
        t("Timing", "Термін") +
        " +" +
        (fast ? 30 : 0) +
        " · " +
        t("Service", "Послуга") +
        " +20 · " +
        t("Short comment", "Короткий коментар") +
        " +0",
    ],
    [
      "CRM",
      owner +
        " · " +
        t(
          "Match the contact by email and open a separate deal for this brief.",
          "Знайти контакт за поштою та створити окрему угоду для цього брифу.",
        ),
    ],
    [
      "Sheets",
      t(
        "Update one row by reference, even if delivery is retried.",
        "Оновити один рядок за номером, навіть після повторної спроби.",
      ),
    ],
    [
      "Telegram",
      owner +
        " · " +
        grade +
        " · " +
        t("Internal reminder after ", "Внутрішнє нагадування через ") +
        (grade === "A" ? 1 : grade === "B" ? 4 : 24) +
        t(" h without a reply.", " год без відповіді."),
    ],
  ];
  return (
    <details className="journey">
      <summary>
        {t("Follow this brief", "Простежити шлях заявки")}{" "}
        <span>LeadFlow ↗</span>
      </summary>
      <small>
        {t(
          "Simulation · No external services contacted",
          "Симуляція · Без звернень до зовнішніх сервісів",
        )}
      </small>
      <div className="grade" aria-live="polite">
        <b>{score} / 100</b>
        <span>
          {t("Priority", "Пріоритет")} {grade}
        </span>
      </div>
      <div className="scoreline">
        <i style={{ width: score + "%" }} />
      </div>
      <label>
        <input
          type="checkbox"
          checked={fast}
          onChange={(e) => {
            setFast(e.target.checked);
            setStage(1);
          }}
        />
        {t("Simulate a start within 30 days", "Змоделювати початок до 30 днів")}
      </label>
      <div className="path">
        {steps.map(([title], i) => (
          <button
            type="button"
            key={title}
            onClick={() => setStage(i)}
            aria-pressed={stage === i}
          >
            0{i + 1}　{title}
          </button>
        ))}
      </div>
      <p aria-live="polite">{steps[stage][1]}</p>
    </details>
  );
}
