import { siteLink } from "./paths";
import { works } from "../lib/content";
import { Photo } from "./Photo";
import { Plan } from "./Plan";
export function DesignNote({ l }: { l: number }) {
  return (
    <aside className="designNote">
      <small>{l ? "З нотатника бюро" : "Studio notebook"}　 /　 01</small>
      <h3>{l ? "Що видно з порога?" : "What can you see from the door?"}</h3>
      <p>
        {l
          ? "У Podil ми замінили глухий простінок склом. У Rill пересунули місце видачі кави. В обох випадках усе почалося з перших кроків у приміщенні."
          : "In Podil we replaced a solid partition with glass. In Rill we moved the coffee pickup point. Both decisions began with the first few steps inside."}
      </p>
      <a
        className="textlink"
        href={siteLink((l ? "/uk" : "/en") + "/studio#drawings")}
      >
        {l ? "Розглянути креслення" : "Explore the drawings"} ↗
      </a>
    </aside>
  );
}
export function MaterialLibrary({ l }: { l: number }) {
  const items = [
    [31, "Podil", "Stone & black steel", "Камінь і чорна сталь"],
    [35, "Line House", "Walnut & linen", "Горіх і льон"],
    [38, "Orchard", "Cedar & brick", "Кедр і цегла"],
  ] as const;
  return (
    <section className="materials">
      <small>03　 /　{l ? "Деталі" : "Details"}</small>
      <h2>{l ? "Матеріали зблизька" : "Materials up close"}</h2>
      <div>
        {items.map(([id, name, en, uk]) => (
          <figure key={id}>
            <Photo
              id={id}
              alt={l ? uk : en}
              sizes="(max-width:660px) 90vw,30vw"
            />
            <figcaption>
              {name} · {l ? uk : en}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
export function ProjectStudy({ id, l }: { id: string; l: number }) {
  const w = works.find((item) => item.id === id)!;
  const notes: Record<string, string[]> = {
    "apt-48": [
      "A narrow frame, a longer view",
      "Тонка рама й довша перспектива",
      "From the sofa, the black frame lines up with the picture grid. Behind it, a full-height oak cupboard hides the laundry and leaves a clear path to the front door.",
      "З дивана видно, як чорна рама перегукується з сіткою картин. За склом висока дубова шафа ховає пральню й залишає прохід до дверей.",
    ],
    "house-230": [
      "Light after sunset",
      "Світло після заходу сонця",
      "The spacing of the fins changes along the upper floor. At dusk the gaps trace the stair while the bedroom windows stay screened from the pavement.",
      "Крок ламелей змінюється вздовж другого поверху. У сутінках просвіти окреслюють сходи, а вікна спалень залишаються прихованими з тротуару.",
    ],
    "cafe-76": [
      "A pause by the window",
      "Пауза біля вікна",
      "The tree marks the end of the queue. From there a customer can collect a drink, turn towards the window or leave without crossing the path of the next order.",
      "Дерево позначає кінець черги. Звідти можна забрати напій, пройти до вікна або вийти, не перетинаючи черги.",
    ],
    "apt-91": [
      "Under the landing",
      "Під сходами",
      "Open oak treads keep the line of windows visible from the sofa. A low walnut cabinet picks up the height of the landing on the opposite wall.",
      "Крізь відкриті дубові сходинки з дивана видно ряд вікон. Низька горіхова тумба повторює висоту майданчика на протилежній стіні.",
    ],
    "house-145": [
      "The tree as a landmark",
      "Яблуня як орієнтир",
      "The ridge of the living wing frames the crown of the tree. A strip of cedar decking links the room to an outdoor table under the second roof.",
      "Гребінь даху обрамляє крону яблуні. Кедровий настил поєднує вітальню зі столом під другим дахом.",
    ],
    "office-180": [
      "A shared strip of daylight",
      "Спільна смуга світла",
      "The corridor follows the glass wall of the meeting rooms. A felt lining on the opposite side reduces reflections from conversations outside the rooms.",
      "Коридор простягається вздовж скляних стін переговорних. Повсть на протилежній стіні зменшує відлуння розмов.",
    ],
  };
  const note = notes[id];
  return (
    <>
      <Plan id={id} l={l} />
      <section className="feature reverse">
        <div>
          <small>
            {w.title}　 /　 {l ? "Деталь" : "Detail"}
          </small>
          <h2>{note[l]}</h2>
          <p>{note[l + 2]}</p>
          {id === "apt-48" && (
            <a
              className="textlink"
              href={siteLink((l ? "/uk" : "/en") + "/studio#drawings")}
            >
              {l ? "План і розріз" : "Plan and section"} ↗
            </a>
          )}
        </div>
        <Photo
          id={w.pics[id === "office-180" ? 2 : 1]}
          alt={note[l]}
          sizes="(max-width:760px) 90vw, 50vw"
        />
      </section>
    </>
  );
}
