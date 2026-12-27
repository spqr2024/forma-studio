import { siteLink, staticDemo } from "../../paths";
import { Walk } from "../../Plan";
import { ProjectStudy, DesignNote } from "../../Studies";
import { notFound } from "next/navigation";
import { works, names, types, routes } from "../../../lib/content";

import { base } from "../../seo";
import { Brief } from "../../widgets";
import { Navigation, Mark } from "../../Navigation";
import { Hero, Cards, Gallery, Catalog } from "../../Catalog";
import { Services, Studio, Process } from "../../Editorial";
type Props = {
  params: Promise<{ locale: string; slug?: string[] }>;
  searchParams: Promise<Record<string, string>>;
};
async function context(p: Props) {
  const { locale, slug } = await p.params;
  const path = slug?.join("/") || "",
    index = routes.indexOf(path),
    l = Number(locale === "uk");
  if (!["uk", "en"].includes(locale) || index < 0) notFound();
  const work = works[index - 6],
    t = (a: string, b: string) => (l ? b : a);
  const url = "/" + locale;
  const title = work?.title || names[index][l];
  return { path, index, l, work, url, title, t };
}
export async function generateMetadata(p: Props) {
  const { path, index, l, work, url, title, t } = await context(p);
  const suffix = path ? "/" + path : "";
  const description =
    work?.brief[l] ||
    [
      t(
        "Residential architecture and interiors in Kyiv",
        "Житлова архітектура та інтер’єри в Києві",
      ),
      t(
        "Explore six spaces by size and use.",
        "Шість просторів за площею та призначенням.",
      ),
      t(
        "Compare consultation, interiors and architecture.",
        "Порівняйте консультацію, інтер’єр та архітектуру.",
      ),
      t(
        "Our design process and sample drawings.",
        "Етапи роботи й приклади креслень.",
      ),
      t(
        "Estimate a design fee and send a test brief.",
        "Розрахуйте вартість та надішліть тестовий бриф.",
      ),
      t("How Forma handles test data.", "Як Forma обробляє тестові дані."),
    ][index];
  return {
    title:
      title + (work ? " · " + types[work.type][l] : "") + " — Forma Studio",
    description,
    alternates: {
      canonical: base + url + suffix,
      languages: { en: base + "/en" + suffix, uk: base + "/uk" + suffix },
    },
    openGraph: {
      title,
      description,
      url: base + url + suffix,
      images: [base + "/" + (work?.pics[0] ?? 3) + ".webp"],
    },
  };
}
export default async function Page(p: Props) {
  const { path, index, l, work, url, title, t } = await context(p);
  const q = await p.searchParams;
  const filters = new URLSearchParams();
  for (const key of ["type", "size"]) if (q[key]) filters.set(key, q[key]);
  const param = filters.size ? "?" + filters : "";
  const project = works.find((w) => w.id === q.project);
  const ref = work || project;
  const estimate = url + "/estimate" + (ref ? "?project=" + ref.id : "");
  const catalog = url + "/projects";
  const alternate =
    (l ? "/en" : "/uk") +
    (path ? "/" + path : "") +
    (index === 4 ? (project ? "?project=" + project.id : "") : param);
  return (
    <>
      <Navigation
        l={l}
        index={index}
        estimate={estimate}
        alternate={alternate}
      />
      {index === 0 && <Hero l={l} />}
      <main>
        {index > 0 && (
          <div className="heading">
            <small>
              <a href={siteLink(work ? catalog + param : url)}>
                ← {work ? names[1][l] : names[0][l]}
              </a>
            </small>
            <h1>{title}</h1>
            {work && (
              <p>
                {types[work.type][l]}　 /　 {work.area} {t("m²", "м²")}　 /　{" "}
                {work.year}　 /　 {t("Concept", "Концепція")}
              </p>
            )}
          </div>
        )}
        {!index && (
          <>
            <Walk id="apt-48" l={l} home />
            <section id="selected">
              <div className="sectionHead">
                <h2>{t("Selected work", "Вибрані проєкти")}</h2>
                <a className="textlink" href={siteLink(catalog)}>
                  {t("All projects", "Усі проєкти")} (06) ↗
                </a>
              </div>
              <div className="collection">
                <Cards l={l} items={works.slice(0, 3)} />
                <DesignNote l={l} />
              </div>
            </section>
            <Services l={l} compact />
            <Process l={l} />
          </>
        )}
        {index === 1 && (
          <Catalog l={l} type={q.type || ""} size={q.size || ""} />
        )}
        {work && (
          <>
            {work.pics.length > 3 && (
              <a className="walkLink" href="#walk">
                {t("Explore the interactive plan", "Інтерактивний план")} ↓
              </a>
            )}
            <Gallery work={work} l={l} />
            <a className="floating" href={siteLink(estimate)}>
              {names[4][l]} ↗
            </a>
            <section className="story">
              <small>
                {t(
                  "Photography & concept visualizations",
                  "Фото та концептуальні візуалізації",
                )}{" "}
                / {work.year}
              </small>
              {[
                [t("Challenge", "Завдання"), work.brief[l]],
                [t("Layout", "Планування"), work.plan[l]],
              ].map(([name, text]) => (
                <article key={name}>
                  <h2 className="storyTitle">{name}</h2>
                  <p>{text}</p>
                </article>
              ))}
              <a className="btn" href={siteLink(estimate)}>
                {names[4][l]} ↗
              </a>
            </section>
            <ProjectStudy id={work.id} l={l} />
            <section>
              <h2>{t("Related work", "Схожі проєкти")}</h2>
              <Cards
                l={l}
                items={works
                  .filter((w) => w.id !== work.id)
                  .sort(
                    (a, b) =>
                      Number(b.type === work.type) -
                        Number(a.type === work.type) ||
                      Math.abs(a.area - work.area) -
                        Math.abs(b.area - work.area),
                  )
                  .slice(0, 2)}
              />
            </section>
          </>
        )}
        {index === 2 && <Services l={l} />}
        {index === 3 && <Studio l={l} />}
        {index === 4 && (
          <Brief l={l} project={project?.id || ""} initial={q.service} />
        )}
        {index === 5 && staticDemo && (
          <p>
            {t(
              "This preview runs in your browser. Only sample contacts are used. Your estimate stays in this tab until you close it or clear the draft. No enquiry is sent.",
              "Цей приклад працює у браузері з тестовими контактами. Розрахунок залишається у вкладці, доки ви не закриєте її або не очистите чернетку. Заявка не надсилається.",
            )}
          </p>
        )}
        {index === 5 && !staticDemo && (
          <p>
            {t(
              "Use fictional data only. Your draft stays in this tab until submission or closing. We store contact details, reference and estimate to demonstrate intake and may forward them to a configured LeadFlow receiver. Demo records remain until reset. Ask the operator to erase them.",
              "Вводьте лише вигадані дані. Чернетка зберігається у вкладці до надсилання або закриття. Контакти, обраний проєкт і розрахунок зберігаються для демонстрації та можуть передаватися в LeadFlow. Дані доступні до скидання. Для видалення зверніться до оператора демо.",
            )}
          </p>
        )}
      </main>
      <footer>
        {index !== 4 && (
          <a className="footerAction" href={siteLink(estimate)}>
            {names[4][l]} ↗
          </a>
        )}
        <div className="footerGrid">
          <a href={siteLink(url)}>
            <Mark />
          </a>
          <nav>
            {[1, 2, 3, 5].map((i) => (
              <a key={i} href={siteLink(url + "/" + routes[i])}>
                {names[i][l]}
              </a>
            ))}
          </nav>
          <div>
            {t("Kyiv, Ukraine", "Київ, Україна")}
            <br />
            {staticDemo
              ? t("Portfolio demonstration", "Демонстрація проєкту")
              : "hello@forma.example"}
          </div>
        </div>
        <div className="fine">
          {t(
            "Demo studio · Test contacts only · Photos and concept renders for fictional projects",
            "Демо-бюро · Лише тестові контакти · Фото й візуалізації вигаданих проєктів",
          )}
        </div>
      </footer>
    </>
  );
}
