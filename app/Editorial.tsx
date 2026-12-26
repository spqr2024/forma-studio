import { siteLink } from "./paths";
import { MaterialLibrary } from "./Studies";
import { services, steps, names } from "../lib/content";
import { rates, packages } from "../lib/quote";
import { Photo } from "./Photo";
import { Drawings } from "./Drawings";
export function Process({ l, full = false }: { l: number; full?: boolean }) {
  const notes = [
    ["Site notes & room schedule", "Обміри й експлікація"],
    ["Approved floor plan", "Затверджений план"],
    ["Material & fixture register", "Відомість матеріалів і світильників"],
    ["Coordinated PDF set", "Узгоджений комплект PDF"],
  ];
  return (
    <section>
      <small>Forma　 /　 {l ? "Метод" : "Method"}</small>
      <h2>{l ? "Як ми працюємо" : "How we work"}</h2>
      <div className="steps">
        {steps.map((s, i) => (
          <div key={i}>
            <small>0{i + 1}　 —</small>
            <h3>{s[l]}</h3>
            <p>{s[l + 2]}</p>
            {full && <aside>{notes[i][l]}</aside>}
          </div>
        ))}
      </div>
    </section>
  );
}
export function Studio({ l }: { l: number }) {
  const t = (a: string, b: string) => (l ? b : a);
  return (
    <>
      <section className="feature">
        <div>
          <small>01　 /　 {t("Kyiv, Ukraine", "Київ, Україна")}</small>
          <h2>
            {t(
              "A room begins with a routine.",
              "Кімната починається зі звички.",
            )}
          </h2>
          <p>
            {t(
              "Where do you leave the keys? Who gets up first? We sketch the first hour of your day before we draw a single wall.",
              "Де ви залишаєте ключі? Хто прокидається першим? Перш ніж креслити стіни, ми малюємо першу годину вашого дня.",
            )}
          </p>
        </div>
        <Photo
          id={13}
          priority
          alt={t(
            "Studio reference with a shared worktable",
            "Спільний стіл у майстерні",
          )}
          sizes="(max-width:760px) 100vw,55vw"
        />
      </section>
      <section className="feature reverse">
        <div>
          <small>02　 /　 {t("Our approach", "Наш підхід")}</small>
          <h2>{t("Follow the light.", "За денним світлом.")}</h2>
          <p>
            {t(
              "In Podil, the entrance had no window. We mapped the afternoon sun, tested two routes through the apartment and replaced an opaque wall with a sliding glass screen.",
              "У квартирі на Подолі не було вікна в передпокої. Ми простежили шлях сонця після обіду, перевірили два маршрути квартирою й замінили глуху стіну розсувною скляною перегородкою.",
            )}
          </p>
          <a
            className="textlink"
            href={siteLink((l ? "/uk" : "/en") + "/projects/apt-48")}
          >
            Podil　48 {l ? "м²" : "m²"} ↗
          </a>
        </div>
        <Photo
          id={30}
          alt={t(
            "Light passing through the sliding screen",
            "Світло крізь розсувну перегородку",
          )}
        />
      </section>
      <Process l={l} full />
      <MaterialLibrary l={l} />
      <Drawings l={l} />
    </>
  );
}
export function Services({
  l,
  compact = false,
}: {
  l: number;
  compact?: boolean;
}) {
  const t = (a: string, b: string) => (l ? b : a),
    root = l ? "/uk" : "/en";
  const examples = [
    [
      "A lighting plan for reading, cooking and evenings with guests.",
      "План освітлення для читання, кухні та вечорів із гостями.",
    ],
    [
      "A courtyard study showing how the facade filters street views.",
      "Ескіз подвір’я з аналізом видимості з вулиці.",
    ],
    [
      "A ranked list of layout changes to discuss with your builder.",
      "Список пріоритетних змін для обговорення з будівельником.",
    ],
  ];
  const faq = [
    [
      "What should I bring?",
      "Що підготувати?",
      "A rough area and timeline are enough for the first estimate. Bring a floor plan or photos to the consultation.",
      "Для оцінки достатньо площі та терміну. На консультацію візьміть план або фото.",
    ],
    [
      "When do I approve the layout?",
      "Коли погоджуємо план?",
      "Choose one of two directions at concept review. We confirm dimensions before preparing drawings.",
      "На перегляді оберіть одну з двох концепцій. Перед кресленнями уточнимо розміри.",
    ],
    [
      "Is the estimate binding?",
      "Чи остаточна ця сума?",
      "No. The upper figure allows 15% for complexity. Construction, furniture and permits are separate.",
      "Ні. Верхня межа враховує 15% на складність. Будівництво, меблі та дозволи оплачуються окремо.",
    ],
  ];
  return (
    <>
      {compact && <h2>{names[2][l]}</h2>}
      <section className={compact ? "summaryServices" : "serviceList"}>
        {services.map((s, i) => {
          const key = Object.keys(rates)[i] as keyof typeof rates;
          return (
            <div
              className={
                compact ? "serviceRow" : "feature " + (i % 2 ? "reverse" : "")
              }
              key={i}
            >
              <div>
                <small>
                  0{i + 1}　 /　 ${rates[key].toFixed(2)}
                  {i < 2 ? t(" per m²", " за м²") : t(" fixed", " фіксовано")}
                </small>
                <h3>{s[l]}</h3>
                <p>{s[l + 2]}</p>
                {!compact && (
                  <aside>
                    {t("Example", "Приклад")}　 /　 {examples[i][l]}
                  </aside>
                )}
                <a
                  className="textlink"
                  href={siteLink(
                    compact
                      ? root + "/services#" + key
                      : root + "/estimate?service=" + key,
                  )}
                >
                  {compact
                    ? t("View scope", "Склад послуги")
                    : i === 2
                      ? t("Request consultation", "Замовити консультацію")
                      : names[4][l]}{" "}
                  ↗
                </a>
              </div>
              <Photo
                id={[31, 36, 1][i]}
                priority={!compact && i === 0}
                sizes={compact ? "32vw" : "55vw"}
                alt={s[l]}
              />
              <span id={key} className="anchor" />
            </div>
          );
        })}
      </section>
      {!compact && (
        <>
          <section>
            <small>
              01 — 02　 /　 {t("Design fees", "Вартість проєктування")}
            </small>
            <h2>{t("Compare packages", "Порівняння пакетів")}</h2>
            {[false, true].map((arch) => (
              <div className="scopeGroup" key={String(arch)}>
                <h3>{arch ? services[1][l] : services[0][l]}</h3>
                <div className="compare">
                  {[t("Basic", "Базовий"), t("Extended", "Розширений")].map(
                    (label, i) => (
                      <div key={i}>
                        <h3>{label}</h3>
                        <ul className="scopeList">
                          {[
                            [t("Layout studies", "Варіанти плану"), "2"],
                            [t("Review rounds", "Погодження"), i ? "2" : "1"],
                            [
                              arch
                                ? t(
                                    "Site plan, elevations & section",
                                    "Генплан, фасади й розріз",
                                  )
                                : t("Finish palette", "Палітра"),
                              t("Included", "Входить"),
                            ],
                            [
                              arch
                                ? t("Façade details", "Деталі фасадів")
                                : t(
                                    "Joinery details",
                                    "Креслення вбудованих меблів",
                                  ),
                              i ? t("Included", "Входить") : "—",
                            ],
                            [
                              arch
                                ? t("Sun study", "Інсоляція")
                                : t("Fixture references", "Артикули"),
                              i ? t("Included", "Входить") : "—",
                            ],
                          ].map(([name, value]) => (
                            <li key={name}>
                              {name}
                              <b>{value}</b>
                            </li>
                          ))}
                        </ul>
                        <p>
                          {arch
                            ? i
                              ? t(
                                  "Basic plus façade junctions, a seasonal sun study and a second review.",
                                  "Базовий пакет, вузли фасадів, сезонний аналіз інсоляції та друге погодження.",
                                )
                              : t(
                                  "Two options for siting the house, one set of floor plans, elevations and a section.",
                                  "Два варіанти розташування будинку, комплект планів, фасади й розріз.",
                                )
                            : i
                              ? t(
                                  "Everything in Basic plus custom joinery details, fixture references and a second review.",
                                  "Усе з базового пакета, креслення вбудованих меблів, артикули обладнання й повторне погодження.",
                                )
                              : t(
                                  "Two concepts, one approved layout, key drawings, finish palette and one review.",
                                  "Дві концепції, узгоджений план, основні креслення, палітра оздоблення та одне погодження.",
                                )}
                        </p>
                        <p>
                          $
                          {(
                            (arch ? rates.architecture : rates.interior) *
                            (i ? packages.extended : 1)
                          ).toFixed(2)}{" "}
                          {l ? "за м²" : "per m²"}
                        </p>
                      </div>
                    ),
                  )}
                </div>
              </div>
            ))}
          </section>
          <section className="faq">
            <h2>{t("Before we start", "Перед початком")}</h2>
            {faq.map((row) => (
              <details key={row[0]}>
                <summary>{row[l]}</summary>
                <p>{row[l + 2]}</p>
              </details>
            ))}
          </section>
        </>
      )}
    </>
  );
}
