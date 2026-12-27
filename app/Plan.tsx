"use client";
import { siteLink, updateAddress, prefix } from "./paths";

import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Details } from "./Details";
import { views } from "./views";
import { Sheet } from "./Sheet";
type Room = [number, number, string, string];
type Study = {
  title: string[];
  now: string[];
  then: string[];
  walls: string;
  before: string;
  after: string;
  route: string;
  rooms: Room[];
};
const plans: Record<string, Study> = {
  "apt-48": {
    title: ["A borrowed window", "Світло з вітальні"],
    then: [
      "A solid return wall blocked daylight just before the entrance.",
      "Глухий простінок затіняв вхід до квартири.",
    ],
    now: [
      "A sliding glass screen brings afternoon light to the door. The storage wall stays on the quieter side.",
      "Скляна перегородка пропускає пообіднє світло до входу. Шафи залишаються з тихого боку.",
    ],
    walls:
      "M90 40H490V340H315M270 340H90ZM246 40V158M246 205V340M90 212H172M210 212H246",
    before: "M246 237H332M373 237H380V340",
    after: "M246 237H380V340",
    route: "M269 318L269 66",
    rooms: [
      [165, 124, "Bed", "Спальня"],
      [360, 125, "Living", "Вітальня"],
      [162, 275, "Bath", "Ванна"],
      [310, 284, "Entry", "Вхід"],
      [431, 275, "Kitchen", "Кухня"],
    ],
  },
  "house-230": {
    title: ["A quiet edge to the street", "Приватність з боку вулиці"],
    then: [
      "A long window facing the street exposed the dining room to passing traffic.",
      "Панорамне вікно відкривало їдальню поглядам з вулиці.",
    ],
    now: [
      "The glazed dining room turns into the courtyard. A screen protects the approach while leaving a view of the tree.",
      "Засклена їдальня виходить у двір. Екран закриває вхід, залишаючи вид на дерево.",
    ],
    walls:
      "M56 62H526V310H352V188H56V158M56 119V62M204 62V142M398 62V143M352 188H390M463 188H526",
    before: "M352 200V304",
    after: "M539 188V318M548 188V318M352 192V305",
    route: "M469 245H205",
    rooms: [
      [128, 121, "Study", "Кабінет"],
      [297, 121, "Lounge", "Вітальня"],
      [459, 121, "Stair", "Сходи"],
      [445, 272, "Dining", "Їдальня"],
      [154, 288, "Courtyard", "Подвір’я"],
    ],
  },
  "cafe-76": {
    title: ["Two paths at the counter", "Два маршрути біля бару"],
    then: [
      "Orders and pickups competed for the first metre inside the door.",
      "Замовлення й видача перетиналися на першому метрі від входу.",
    ],
    now: [
      "Moving pickup to the far end separates the queue from the window seats. Staff can serve both ends from one counter.",
      "Видачу зміщено вглиб залу. Черга не заважає гостям біля вікна, а бариста обслуговує обидві зони.",
    ],
    walls: "M48 70H532V310H48V265M48 213V70M418 70V130M418 166V184H532",
    before: "M86 100V188H350",
    after: "M86 164H275V134H380V164H409",
    route: "M58 233H150V191H323V155",
    rooms: [
      [182, 121, "Bar", "Бар"],
      [474, 128, "Prep", "Кухня"],
      [328, 104, "Pickup", "Видача"],
      [308, 276, "Window seats", "Місця біля вікна"],
    ],
  },
  "apt-91": {
    title: ["An open stair", "Відкриті сходи"],
    then: [
      "A solid stair enclosure split the lounge from the kitchen.",
      "Глухі стіни сходів відділяли кухню від вітальні.",
    ],
    now: [
      "The glass balustrade opens a view across the room. The low landing becomes a bookshelf.",
      "Скляна огорожа відкриває вид через усю кімнату. Під майданчиком розміщено книжкову полицю.",
    ],
    walls:
      "M65 48H515V332H410M365 332H65ZM380 48V120M380 164V215H515M261 139H343V272H261Z",
    before: "M259 138V273H344V139",
    after: "M259 138V273H344V139",
    route: "M160 202H446",
    rooms: [
      [155, 169, "Lounge", "Вітальня"],
      [447, 151, "Kitchen", "Кухня"],
      [198, 99, "Dining", "Їдальня"],
      [439, 273, "Hall", "Хол"],
    ],
  },
  "house-145": {
    title: ["Room for the roots", "Простір для коріння"],
    then: [
      "A straight footprint put foundations under the canopy of the old apple tree.",
      "Прямокутна забудова заводила фундамент під крону старої яблуні.",
    ],
    now: [
      "The living wing shifts north and opens along a covered terrace. The apple tree stays at the centre of the view.",
      "Житлове крило зміщено на північ і відкрито до тераси. Яблуня залишається в центрі краєвиду.",
    ],
    walls: "M58 52H518V163H480M432 163H153M112 163H58ZM205 52V121M361 52V121",
    before: "M58 163V312H518V163",
    after: "M58 163V324H189V209M189 192H460V163",
    route: "M328 108V235",
    rooms: [
      [130, 106, "Bed", "Спальня"],
      [285, 106, "Living", "Вітальня"],
      [436, 106, "Kitchen", "Кухня"],
      [124, 245, "Study", "Кабінет"],
      [432, 269, "Garden", "Сад"],
    ],
  },
  "office-180": {
    title: ["A buffer for calls", "Зона для дзвінків"],
    then: [
      "The reception desk opened directly onto the shared work floor.",
      "Рецепція виходила просто у спільну робочу зону.",
    ],
    now: [
      "Two enclosed rooms absorb conversations at the entrance. Glass keeps the desks connected to perimeter daylight.",
      "Дві переговорні стримують шум біля входу. Скло пропускає денне світло до столів.",
    ],
    walls: "M45 62H535V318H45V216M45 168V62",
    before: "M154 62V141",
    after: "M155 62V93M155 130V197M155 234V258H283V62M155 160H283",
    route: "M502 89L310 89",
    rooms: [
      [96, 150, "Entry", "Вхід"],
      [428, 189, "Desks", "Столи"],
      [210, 291, "Passage", "Прохід"],
    ],
  },
};
function Scheme({
  id,
  study,
  l,
  changed,
}: {
  id: string;
  study: Study;
  l: number;
  changed: boolean;
}) {
  const tree = id === "house-145" || id === "house-230";
  const glass = id === "apt-48" || id === "apt-91";
  return (
    <svg viewBox="0 0 580 390" role="img" aria-label={study.title[l]}>
      <g stroke="#35372e" fill="none" strokeLinejoin="round">
        <path d={study.walls} strokeWidth="5" />
        {tree && (
          <g
            transform={
              id === "house-145" ? "translate(324 267)" : "translate(206 246)"
            }
            stroke="#6d7d51"
          >
            <circle r="46" fill="#b5bd9955" />
            <circle r="36" strokeDasharray="4 3" />
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + 30 * i + ")"}
                d="M0 0L-9 27L-6 41M-9 27L-20 32"
              />
            ))}
            <circle r="5" fill="#6d7d51" />
          </g>
        )}
        {id === "apt-48" && (
          <>
            <path d="M109 57H220V184H109ZM109 88H220M116 65H158V83H116ZM169 65H211V83H169ZM97 225H139V267H97ZM388 312H463V198H481V331H388ZM280 48H462" />
            <rect x="321" y="63" width="115" height="29" rx="5" />
            <ellipse cx="379" cy="158" rx="31" ry="17" />
          </>
        )}
        {id === "apt-91" &&
          Array.from({ length: 13 }, (_, i) => (
            <path key={i} d={"M261 " + (145 + i * 10) + "h82"} />
          ))}
        {id === "cafe-76" &&
          [114, 196, 400, 478].map((x) => (
            <g key={x}>
              <circle cx={x} cy="266" r="20" />
              <path d={"M" + (x - 13) + " 238h26m-26 56h26"} />
            </g>
          ))}
        {id === "office-180" &&
          [123, 239].map((y) => (
            <g key={y}>
              {[333, 393, 453].map((x) => (
                <rect key={x} x={x} y={y} width="52" height="32" />
              ))}
            </g>
          ))}
        <path
          d={changed ? study.after : study.before}
          stroke={changed ? "#984328" : "#62625b"}
          strokeWidth="6"
        />
        {changed && glass && (
          <path
            d={study.after}
            stroke="#faf9f5"
            strokeWidth="2.8"
            strokeDasharray="13 2"
          />
        )}
        {changed && (
          <path
            d={study.route}
            stroke="#b24c25"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />
        )}
        <path
          d="M45 357H535M45 350V364M535 350V364M30 64V29L24 44L30 40L36 44L30 29"
          strokeWidth="1.2"
        />
      </g>
      <g textAnchor="middle" fill="#24261e" fontSize="14">
        <text x="30" y="22">
          N
        </text>
        {study.rooms.map(([x, y, a, b]) => (
          <text
            x={!changed && a === "Pickup" ? 106 : x}
            y={!changed && a === "Pickup" ? 208 : y}
            key={a}
          >
            {!changed && a === "Garden"
              ? l
                ? "Забудова"
                : "Footprint"
              : l
                ? b
                : a}
          </text>
        ))}
        {changed &&
          id === "office-180" &&
          [115, 213].map((y) => (
            <text key={y} x="220" y={y}>
              {l ? "Дзвінки" : "Calls"}
            </text>
          ))}
      </g>
    </svg>
  );
}
export function Plan({ id, l }: { id: string; l: number }) {
  const [changed, set] = useState(true),
    study = plans[id];
  const modes = l ? ["До змін", "Пропозиція"] : ["Before", "Proposal"];
  return (
    <>
      <section className="study">
        <div>
          <small>
            {l ? "Ескіз планування" : "Layout study"}　 /　{" "}
            {l ? "Без масштабу" : "Not to scale"}
          </small>
          <h2>{study.title[l]}</h2>
          <div className="switch">
            {modes.map((text, i) => (
              <button
                key={text}
                type="button"
                aria-pressed={changed === !!i}
                onClick={() => set(!!i)}
              >
                {text}
              </button>
            ))}
          </div>
          <p aria-live="polite">{(changed ? study.now : study.then)[l]}</p>
        </div>
        <Sheet label={study.title[l] + " · " + modes[Number(changed)]} l={l}>
          <Scheme id={id} study={study} changed={changed} l={l} />
        </Sheet>
      </section>
      {(id === "apt-48" || id === "cafe-76") && <Walk id={id} l={l} />}
    </>
  );
}
function bounded(raw: string | null, max: number, fallback: number) {
  return raw !== null && /^\d+$/.test(raw) && Number(raw) <= max
    ? Number(raw)
    : fallback;
}
export function Walk({
  id,
  l,
  home = false,
}: {
  id: keyof typeof views;
  l: number;
  home?: boolean;
}) {
  const params = useSearchParams();
  const [index, setIndex] = useState(
    () => Math.max(1, bounded(params.get("room"), 3, 1)) - 1,
  );
  const [cut, setCut] = useState(() => bounded(params.get("cut"), 100, 44));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const restore = () => {
      clearTimeout(timer.current);
      const current = new URL(location.href).searchParams;
      setIndex(Math.max(1, bounded(current.get("room"), 3, 1)) - 1);
      setCut(bounded(current.get("cut"), 100, 44));
    };
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      clearTimeout(timer.current);
    };
  }, []);
  const query = (room: number, value: number) =>
    "room=" + (room + 1) + "&cut=" + value;
  function commit(room: number, value: number) {
    clearTimeout(timer.current);
    timer.current = undefined;
    const target = new URL(location.href);
    target.searchParams.set("room", String(room + 1));
    target.searchParams.set("cut", String(value));
    target.hash = "walk";
    updateAddress(target);
    setCut(value);
    setIndex(room);
  }
  function select(room: number) {
    commit(room, cut);
  }
  function move(value: number) {
    commit(index, value);
  }
  function drag(value: number) {
    setCut(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => commit(index, value), 90);
  }
  const list = views[id],
    view = list[index],
    study = plans[id];
  const t = (a: string, b: string) => (l ? b : a);
  return (
    <section className="walk" id="walk">
      <div>
        <small>
          {home
            ? "Podil · 48 " + (l ? "м²" : "m²")
            : t("Interactive study", "Інтерактивний ескіз")}{" "}
          / 0{index + 1} — 03
        </small>
        <h2>{t("From line to light", "Від лінії до світла")}</h2>
        <p>
          {t(
            "Choose a point on the plan. Drag across the view to reveal the interior.",
            "Оберіть точку на плані. Проведіть по зображенню, щоб побачити інтер’єр.",
          )}
        </p>
        <div className="map">
          <svg
            aria-hidden="true"
            viewBox="0 0 580 390"
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
          >
            <path d={study.walls} />
            <path stroke="#993e24" d={study.after} />
            <path d={study.route} strokeWidth="2" strokeDasharray="6 6" />
          </svg>
          {list.map((v, i) => (
            <button
              type="button"
              key={i}
              className="pin"
              style={{ left: v.x / 5.8 + "%", top: v.y / 3.9 + "%" }}
              aria-label={i + 1 + " · " + v.name[l]}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="zoneList">
          {list.map((v, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              {i + 1} {v.name[l]}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="reveal">
          <img
            decoding="sync"
            key={view.image}
            loading="lazy"
            src={prefix + "/" + view.image + ".webp"}
            alt={view.name[l]}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 764 336"
            style={{ clipPath: "inset(0 " + (100 - cut) + "% 0 0)" }}
          >
            <defs>
              <pattern
                id="module"
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <path d="M24 0H0V24" fill="none" stroke="#dad6c9" />
              </pattern>
            </defs>
            <rect width="764" height="336" fill="url(#module)" />
            <Details image={view.image} />
            <path
              fill="none"
              d={view.path}
              stroke="#393b30"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          <span aria-hidden="true" style={{ left: cut + "%" }}>
            <b>↔</b>
          </span>
          <input
            type="range"
            aria-label={t("Drawing coverage", "Частка креслення")}
            aria-valuetext={cut + t("% drawing", "% креслення")}
            min="0"
            max="100"
            value={cut}
            onChange={(e) => drag(+e.target.value)}
            onPointerUp={(e) => move(+e.currentTarget.value)}
            onKeyUp={(e) => move(+e.currentTarget.value)}
            onBlur={(e) => {
              if (timer.current !== undefined) move(+e.currentTarget.value);
            }}
          />
        </div>
        <span className="dragHint">
          ↔　
          {t(
            "Drag the divider or use the arrow keys",
            "Перетягніть роздільник або скористайтеся стрілками",
          )}
        </span>
        <div className="ends">
          <button onClick={() => move(100)}>{t("Drawing", "Креслення")}</button>
          <button onClick={() => move(50)}>50 / 50</button>
          <button onClick={() => move(0)}>{t("Interior", "Інтер’єр")}</button>
        </div>
        <div aria-live="polite">
          <h3>{view.name[l]}</h3>
          <p>{view.note[l]}</p>
          {home && (
            <a
              className="textlink"
              href={siteLink(
                (l ? "/uk" : "/en") +
                  "/projects/" +
                  id +
                  "?" +
                  query(index, cut) +
                  "#walk",
              )}
            >
              {t("Explore Podil", "Переглянути Поділ")} ↗
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
