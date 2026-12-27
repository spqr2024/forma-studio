"use client";
import { Journey } from "./Journey";
import { siteLink, staticDemo } from "./paths";

import { useState, useRef, useEffect, FormEvent } from "react";
import { quote, rates, timelines } from "../lib/quote";
import { services, works } from "../lib/content";
import { replaceChoice } from "./selection";
import { Photo } from "./Photo";
import { packages, invalid } from "../lib/quote";
function Glyph({ i }: { i: number }) {
  return (
    <svg
      aria-hidden
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path
        d={
          [
            "M3 15V6H29V15M7 20V14H2V25H30V14H25V20ZM5 25V29M27 25V29",
            "M2 16L16 4L30 16M6 13V28H26V13M13 28V18H19V28",
            "M3 4H29V23H17L9 29V23H3ZM8 11H24M8 16H18",
          ][i]
        }
      />
    </svg>
  );
}
export function Brief({
  l,
  project,
  initial,
}: {
  l: number;
  project: string;
  initial: string;
}) {
  const t = (a: string, b: string) => (l ? b : a);
  const w = works.find((w) => w.id === project);
  const [service, setService] = useState(
      Object.hasOwn(rates, initial) ? initial : "interior",
    ),
    [area, setArea] = useState(String(w?.area || 80)),
    [tier, setTier] = useState("basic");
  const [errors, setErrors] = useState<string[]>([]),
    [busy, setBusy] = useState(false),
    [lead, setLead] = useState("");
  const lock = useRef(false),
    id = useRef("");
  const [urgent, setUrgent] = useState(false);
  const fixed = service === "consultation",
    price = quote(service, Number(area), tier);
  const key = (staticDemo ? "forma-preview-v1-" : "forma-brief-v2-") + project;
  const serviceIndex = Object.keys(rates).indexOf(service);
  const rate = Object.values(rates)[serviceIndex];
  const ref = useRef<HTMLFormElement>(null);
  const errorsText: Record<string, string> = {
    area_m2: t(
      "Enter a whole number between 20 and 1000.",
      "Вкажіть ціле число від 20 до 1000.",
    ),
    name: t("Please enter a name.", "Вкажіть ім’я."),
    email: t(
      "Enter an email such as alex@example.com.",
      "Вкажіть email у форматі alex@example.com.",
    ),
    consent: staticDemo
      ? t(
          "Confirm that this is a sample brief.",
          "Підтвердьте, що це тестовий бриф.",
        )
      : t(
          "Consent is required to save the brief.",
          "Потрібна згода на обробку даних.",
        ),
    comment: t("Use up to 1,000 characters.", "До 1000 символів."),
    timeline: t("Select a timeline.", "Оберіть термін."),
    service: t("Choose a service.", "Оберіть послугу."),
    package: t("Choose a package.", "Оберіть пакет."),
    limit: t(
      "Too many attempts. Please wait a minute.",
      "Забагато спроб. Зачекайте хвилину.",
    ),
  };
  useEffect(() => {
    if (errors.length)
      ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errors, busy]);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(key);
      if (saved) {
        const v = JSON.parse(saved);
        if (!Object.hasOwn(rates, initial) && Object.hasOwn(rates, v.service))
          setService(v.service);
        setArea(v.area);
        setTier(v.tier);
        id.current = v.id;
        for (const name of [
          "name",
          "email",
          "timeline",
          "comment",
          "consent",
        ]) {
          if (staticDemo && name !== "timeline") continue;
          const field = ref.current?.querySelector<HTMLInputElement>(
            "[name=" + name + "]",
          )!;
          if (name === "consent") field.checked = !!v[name];
          else field.value = v[name] || "";
        }
      }
    } catch {
      /* Drafts are optional in private browsing. */
    }
  }, [key, initial]);
  function save(form: HTMLFormElement, nextArea?: string) {
    const v = Object.fromEntries(new FormData(form));
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify({
          ...(staticDemo ? { service: v.service, timeline: v.timeline } : v),
          id: id.current,
          area: nextArea ?? v.area ?? area,
          tier: v.tier ?? tier,
        }),
      );
    } catch {
      /* Continue without a draft. */
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    const form = e.currentTarget;
    const { name, email, timeline, comment, consent } = Object.fromEntries(
      new FormData(form),
    );
    const data = {
      name,
      email,
      timeline,
      comment,
      consent: !!consent,
      service,
      area_m2: fixed ? null : Number(area),
      package: fixed ? null : tier,
      project_id: w?.id ?? null,
      locale: l ? "uk" : "en",
      request_id: staticDemo
        ? "00000000-0000-4000-8000-000000000000"
        : id.current || crypto.randomUUID(),
    };
    const validation = invalid(data);
    if (validation.length) {
      setErrors(validation);
      return;
    }
    if (staticDemo) {
      save(form);
      setUrgent(timeline === "within_30_days");
      setLead(t("Estimate preview", "Попередній розрахунок"));
      window.scrollTo(0, 0);
      return;
    }
    lock.current = true;
    setBusy(true);
    setErrors([]);
    id.current = data.request_id;
    save(form);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      const result = await res.json();
      if (
        res.ok &&
        typeof result?.lead_id === "string" &&
        /^F-\d+$/.test(result.lead_id)
      ) {
        setLead(result.lead_id);
        try {
          sessionStorage.removeItem(key);
        } catch {}
        window.scrollTo(0, 0);
      } else if (res.status === 409) {
        setErrors(["conflict"]);
        id.current = "";
        save(form);
      } else setErrors(res.status === 429 ? ["limit"] : ["server"]);
    } catch {
      setErrors(["server"]);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const err = (n: string) =>
    errors.includes(n) && (
      <strong role="alert" id={n + "-error"}>
        {errorsText[n]}
      </strong>
    );
  const props = (n: string) => ({
    "aria-invalid": errors.includes(n),
    "aria-describedby": errors.includes(n) ? n + "-error" : undefined,
  });
  const cost = price ? "$" + price[0] + (fixed ? "" : "–" + price[1]) : "—";
  return lead ? (
    <section role="status" className="success">
      <small>
        ✓　
        {staticDemo
          ? t("Sample brief", "Приклад брифу")
          : t("Brief saved", "Бриф збережено")}
      </small>
      <h2>{lead}</h2>
      <p>
        {staticDemo
          ? t(
              "This is a preview only. No data was sent.",
              "Це лише попередній перегляд. Дані не надіслано.",
            )
          : t(
              "Keep this reference for your records. This demo sends no email.",
              "Збережіть номер заявки. Демо не надсилає листів.",
            )}
      </p>
      <aside>
        {w ? w.title + " / " : ""}
        {services[serviceIndex][l]}　{cost}
      </aside>
      {staticDemo && price && (
        <Journey l={l} service={service} budget={price[0]} urgent={urgent} />
      )}
      {staticDemo && (
        <a className="textlink" href="" style={{ marginRight: 24 }}>
          {t("Edit estimate", "Змінити розрахунок")}
        </a>
      )}
      <a className="btn" href={siteLink(l ? "/uk/projects" : "/en/projects")}>
        {t("Back to projects", "До проєктів")} ↗
      </a>
    </section>
  ) : (
    <form
      method="post"
      ref={ref}
      onSubmit={submit}
      onChange={(e) =>
        save(
          e.currentTarget,
          e.target instanceof HTMLInputElement && e.target.type === "range"
            ? e.target.value
            : undefined,
        )
      }
      noValidate
    >
      <div className="scopeColumn">
        <fieldset disabled={busy}>
          <legend>01 / {t("Scope", "Обсяг")}</legend>
          {w && (
            <div className="reference">
              <Photo id={w.pics[0]} alt={w.title} sizes="90px" />
              <div>
                <small>{t("Reference", "Орієнтир")}</small>
                <br />
                {w.title} · {w.area} {l ? "м²" : "m²"}
              </div>
            </div>
          )}
          <div className="options">
            {services.map((s, i) => (
              <label key={i}>
                <input
                  type="radio"
                  name="service"
                  value={Object.keys(rates)[i]}
                  checked={i === serviceIndex}
                  onChange={(e) => {
                    setService(e.target.value);
                    replaceChoice("service", e.target.value);
                    setErrors([]);
                  }}
                />
                <Glyph i={i} />
                {s[l]}
              </label>
            ))}
          </div>
          {err("service")}
          {!fixed && (
            <>
              <label className="area">
                {t("Area · 20–1000 m²", "Площа · 20–1000 м²")}
                <input
                  type="number"
                  name="area"
                  min="20"
                  max="1000"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  {...props("area_m2")}
                />
              </label>
              <div className="precision">
                {[-1, 1].map((step) => (
                  <button
                    key={step}
                    type="button"
                    aria-label={
                      step < 0
                        ? t(
                            "Subtract one square metre",
                            "Зменшити на квадратний метр",
                          )
                        : t("Add one square metre", "Додати квадратний метр")
                    }
                    disabled={
                      step < 0 ? Number(area) <= 20 : Number(area) >= 1000
                    }
                    onClick={(e) => {
                      const next = String(
                        Math.max(
                          20,
                          Math.min(1000, Math.round(Number(area)) + step),
                        ),
                      );
                      setArea(next);
                      save(e.currentTarget.form!, next);
                    }}
                  >
                    {step < 0 ? "−" : "+"}
                  </button>
                ))}
                <input
                  aria-label={t("Adjust area", "Змінити площу")}
                  type="range"
                  min="20"
                  max="1000"
                  value={Number(area) || 20}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>
              {err("area_m2")}
              <div className="options tiers">
                {[t("Basic", "Базовий"), t("Extended", "Розширений")].map(
                  (name, i) => (
                    <label key={i}>
                      <input
                        type="radio"
                        name="tier"
                        value={i ? "extended" : "basic"}
                        checked={tier === (i ? "extended" : "basic")}
                        onChange={(e) => setTier(e.target.value)}
                      />
                      {name} {i ? "+25%" : ""}
                      <span>
                        {service === "architecture"
                          ? i
                            ? t(
                                "Basic + façade details, sun study and a second review",
                                "Базовий пакет, деталі фасадів, інсоляція та друге погодження",
                              )
                            : t(
                                "Site plan, floor plans, elevations, section and one review",
                                "Генплан, плани, фасади, розріз та одне погодження",
                              )
                          : i
                            ? t(
                                "Basic plus built-in furniture drawings and a second review",
                                "Базовий пакет, деталізація вбудованих меблів і повторне погодження",
                              )
                            : t(
                                "Plans, finishes and one review",
                                "Плани, оздоблення й одне погодження",
                              )}
                      </span>
                    </label>
                  ),
                )}
              </div>
            </>
          )}
          <div className="total">
            <div className="printSummary">
              <h2>Forma Studio</h2>
              <p>
                {services[serviceIndex][l]}{" "}
                {fixed
                  ? ""
                  : tier === "basic"
                    ? t("· Basic", "· Базовий")
                    : t("· Extended", "· Розширений")}
              </p>
              {w && (
                <p>
                  {t("Reference", "Орієнтир")} · {w.title}
                </p>
              )}
            </div>
            <small>{t("Estimated fee", "Орієнтовна ціна")}</small>
            <output aria-live="polite">{cost}</output>
            <div>
              {fixed
                ? t("One hour · fixed fee", "Одна година · фіксовано")
                : price
                  ? area +
                    " × $" +
                    rate +
                    " × " +
                    (tier === "extended" ? packages.extended : 1) +
                    "　/　" +
                    t("up to +15%", "до +15%")
                  : errorsText.area_m2}
            </div>
            <p>
              {t(
                "Furniture production and construction costs are excluded.",
                "Вартість виготовлення меблів і будівельних робіт не включена.",
              )}
            </p>
          </div>
          {price && (
            <button
              className="printFee textlink"
              type="button"
              onClick={() => window.print()}
            >
              {t("Print or save as PDF", "Друк розрахунку / Зберегти PDF")} ↗
            </button>
          )}
        </fieldset>
        <div className="feeBar">
          <div>
            <small>
              {fixed
                ? t("One hour", "Одна година")
                : price
                  ? area + " " + (l ? "м²" : "m²")
                  : t("Check area", "Перевірте площу")}
            </small>
            <b>{cost}</b>
          </div>
          <a href="#brief">{t("Your brief", "До брифу")} ↓</a>
        </div>
      </div>
      <fieldset id="brief" tabIndex={-1} disabled={busy}>
        <legend>02 / {t("Your brief", "Ваш бриф")}</legend>
        <aside className="demoNote">
          <b>{t("Studio demo", "Демонстрація")}</b>
          {staticDemo
            ? t(
                "Sample contacts only. Preview the brief without sending personal information.",
                "Лише тестові контакти. Перегляньте бриф без надсилання особистих даних.",
              )
            : t(
                "Use fictional details. Your test brief stays in the demo database.",
                "Вкажіть вигадані дані. Тестова заявка залишиться в демобазі.",
              )}
        </aside>
        <label>
          {t("Name", "Ім’я")}
          <input
            readOnly={staticDemo}
            defaultValue={staticDemo ? "Alex Demo" : undefined}
            name="name"
            {...props("name")}
            required
            maxLength={100}
          />
          {err("name")}
        </label>
        <label>
          Email
          <input
            type="email"
            readOnly={staticDemo}
            defaultValue={staticDemo ? "alex@example.com" : undefined}
            name="email"
            {...props("email")}
            maxLength={254}
            required
          />
          {err("email")}
        </label>
        <label>
          {t("Timeline", "Термін")}
          <select name="timeline">
            {timelines.map((v, i) => (
              <option value={v} key={v}>
                {
                  [
                    t("Within 30 days", "До 30 днів"),
                    t("Within 90 days", "До 90 днів"),
                    t("Flexible", "Гнучкий"),
                  ][i]
                }
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Comment (optional)", "Коментар (необов’язково)")}
          <textarea
            readOnly={staticDemo}
            defaultValue={
              staticDemo
                ? t(
                    "I would like to discuss the floor plan.",
                    "Хочу обговорити планування.",
                  )
                : undefined
            }
            name="comment"
            maxLength={1000}
          />
        </label>
        <label>
          <input
            name="consent"
            {...props("consent")}
            type="checkbox"
            required
          />{" "}
          {staticDemo
            ? t("I understand this is a", "Я розумію, що це")
            : t("I agree to", "Погоджуюся на")}{" "}
          <a href={siteLink(l ? "/uk/privacy" : "/en/privacy")} target="_blank">
            {staticDemo
              ? t("local preview", "локальний перегляд")
              : t("data processing", "обробку даних")}
          </a>
          {err("consent")}
        </label>
        {err("limit")}
        {err("comment")}
        {err("timeline")}
        {errors.includes("server") && (
          <p role="alert">
            {t(
              "Unable to confirm. Please retry.",
              "Немає підтвердження. Повторіть спробу.",
            )}
          </p>
        )}
        {errors.includes("conflict") && (
          <p role="alert">
            {t(
              "Previous request saved. Submit again to create a new brief.",
              "Попередній запит збережено. Надішліть ще раз для нового брифу.",
            )}
          </p>
        )}
        <button type="submit" className="btn">
          {busy
            ? "…"
            : staticDemo
              ? t("Preview brief", "Переглянути бриф")
              : t("Send brief", "Надіслати бриф")}{" "}
          ↗
        </button>
      </fieldset>
    </form>
  );
}
