"use client";
import { siteLink, prefix, updateAddress } from "./paths";

import { useState, useEffect, useRef, TouchEvent } from "react";
import { works, types, names } from "../lib/content";
import { Photo } from "./Photo";
import { useSlideIndex } from "./selection";
type Props = { l: number };
const lang = (l: number) => (l ? "/uk" : "/en");
function useSlides(field: "slide" | "photo", count: number) {
  const { i, set, move } = useSlideIndex(field, count);
  const point = useRef([0, 0]);

  return {
    i,
    set,
    move,
    swipe: {
      onTouchStart(e: TouchEvent) {
        point.current = [e.touches[0].clientX, e.touches[0].clientY];
      },
      onTouchEnd(e: TouchEvent) {
        const dx = e.changedTouches[0].clientX - point.current[0],
          dy = e.changedTouches[0].clientY - point.current[1];
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
          move(dx < 0 ? 1 : -1);
      },
    },
  };
}
function Arrows({ move, l }: { move: (delta: number) => void; l: number }) {
  return (
    <div className="arrows">
      <button aria-label={l ? "Назад" : "Previous"} onClick={() => move(-1)}>
        ←
      </button>
      <button aria-label={l ? "Далі" : "Next"} onClick={() => move(1)}>
        →
      </button>
    </div>
  );
}
export function Hero({ l }: Props) {
  const { i, move, swipe } = useSlides("slide", 6);
  const w = works[[1, 0, 4, 3, 2, 5][i]];
  return (
    <div className="hero" {...swipe}>
      <picture key={w.id}>
        <source
          media="(max-width:660px) and (max-aspect-ratio: 2/3)"
          srcSet={prefix + "/sizes/portrait-" + w.pics[0] + ".webp"}
        />
        <Photo
          priority
          id={w.pics[0]}
          alt={w.title + " · " + types[w.type][l]}
          sizes="100vw"
        />
      </picture>
      <div className="intro">
        <small>
          {l
            ? "Архітектурне бюро　 /　 Київ, Україна"
            : "Design practice　 /　 Kyiv, Ukraine"}
        </small>
        <h1>
          {l
            ? "Житлова архітектура та інтер’єри в Києві"
            : "Residential architecture and interiors in Kyiv"}
        </h1>
        <div className="actions">
          <a className="btn" href="#walk">
            {l ? "Відкрити план" : "Explore the plan"} ↓
          </a>
          <a href={siteLink(lang(l) + "/estimate")}>{names[4][l]} ↗</a>
        </div>
      </div>
      <div className="rail">
        <a aria-live="polite" href={siteLink(lang(l) + "/projects/" + w.id)}>
          <small>0{i + 1} / 06</small>　{w.title} ↗
        </a>
        <Arrows l={l} move={move} />
      </div>
    </div>
  );
}
export function Cards({
  items,
  l,
  param = "",
  heading: Heading = "h3",
}: Props & { items: typeof works; param?: string; heading?: "h2" | "h3" }) {
  return (
    <div className="grid">
      {items.map((w) => (
        <a key={w.id} href={siteLink(lang(l) + "/projects/" + w.id + param)}>
          <div className="frame">
            <Photo
              id={w.pics[0]}
              alt={w.title + " · " + types[w.type][l]}
              sizes="(max-width:660px) 90vw, 50vw"
            />
            <span>{l ? "Відкрити" : "View concept"} ↗</span>
          </div>
          <Heading>
            {w.title} <span>↗</span>
          </Heading>
          <div>
            {types[w.type][l]}　 /　 {w.area} {l ? "м²" : "m²"}　 /　 {w.year}
          </div>
        </a>
      ))}
    </div>
  );
}
export function Catalog({
  l,
  type,
  size,
}: Props & { type: string; size: string }) {
  const [[kind, area], set] = useState([type, size]);
  useEffect(() => {
    function back() {
      const q = new URLSearchParams(location.search);
      set([q.get("type") || "", q.get("size") || ""]);
    }
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  function query(a: string, b: string) {
    const q = new URLSearchParams();
    if (a) q.set("type", a);
    if (b) q.set("size", b);
    return q.size ? "?" + q : "";
  }
  function update(a: string, b: string) {
    const change = () => {
      set([a, b]);
      updateAddress(location.pathname + query(a, b), true);
    };
    if (
      document.startViewTransition &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches
    ) {
      // A second filter can supersede the transition before its first frame.
      const transition = document.startViewTransition(change);
      transition.ready.catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError"))
          throw error;
      });
    } else change();
  }
  const items = works.filter(
    (w) =>
      (!kind || String(w.type) === kind) &&
      (!area || (w.area < 80 ? "s" : w.area <= 150 ? "m" : "l") === area),
  );
  const sizes = ["", "s", "m", "l"],
    labels = [l ? "Усі площі" : "All sizes", "< 80", "80 – 150", "> 150"];
  return (
    <>
      <div className="filters">
        <label>
          {l ? "Тип об’єкта" : "Project type"}
          <select
            name="type"
            value={kind}
            onChange={(e) => update(e.target.value, area)}
          >
            <option value="">{l ? "Усі типи" : "All types"}</option>
            {types.map((n, i) => (
              <option key={i} value={i}>
                {n[l]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {l ? "Площа, м²" : "Area, m²"}
          <select
            name="size"
            value={area}
            onChange={(e) => update(kind, e.target.value)}
          >
            {sizes.map((s, i) => (
              <option key={i} value={s}>
                {labels[i]}
              </option>
            ))}
          </select>
        </label>
        <button disabled={!kind && !area} onClick={() => update("", "")}>
          {l ? "Скинути" : "Clear all"} ×
        </button>
        <small aria-live="polite">
          {l ? "Концепції" : "Concepts"}　{items.length} / 6
        </small>
      </div>
      <div className="chips">
        {kind && (
          <button onClick={() => update("", area)}>
            {types[Number(kind)]?.[l]} ×
          </button>
        )}
        {area && (
          <button onClick={() => update(kind, "")}>
            {labels[sizes.indexOf(area)]} ×
          </button>
        )}
      </div>
      {items.length ? (
        <Cards heading="h2" l={l} items={items} param={query(kind, area)} />
      ) : (
        <p role="status">
          {l
            ? "Збігів немає. Змініть діапазон."
            : "No matches. Try a wider range."}
        </p>
      )}
    </>
  );
}
const subjects = [
  [
    ["Lounge", "Вітальня"],
    ["Glazed screen", "Скляна перегородка"],
    ["Joinery detail", "Деталь меблів"],
    ["Entrance", "Вхід"],
    ["Kitchen", "Кухня"],
    ["Bedroom", "Спальня"],
  ],
  [
    ["Courtyard", "Дворик"],
    ["Vertical screen", "Вертикальні ламелі"],
    ["Entrance lighting", "Світло біля входу"],
  ],
  [
    ["Seating", "Місця для гостей"],
    ["Coffee station", "Кавова станція"],
    ["Dining area", "Обідня зона"],
    ["Entrance", "Вхід"],
    ["Pickup", "Видача"],
    ["Window bench", "Лава біля вікна"],
  ],
  [
    ["Living space", "Вітальня"],
    ["Stair detail", "Сходи"],
    ["Timber storage", "Дерев’яні шафи"],
  ],
  [
    ["Garden", "Сад"],
    ["Garden room", "Вітальня з видом на сад"],
    ["Entrance", "Вхід"],
  ],
  [
    ["Meeting hub", "Переговорний простір"],
    ["Meeting room", "Переговорна"],
    ["Glazed partition", "Скляна перегородка"],
  ],
];
export function Gallery({ work, l }: Props & { work: (typeof works)[number] }) {
  const { i, set, move, swipe } = useSlides("photo", work.pics.length),
    modal = useRef<HTMLDialogElement>(null);
  const labels = subjects[works.findIndex((w) => w.id === work.id)];
  const palettes = [
    ["#d9b288", "#f0eadd", "#a8a499"],
    ["#30302e", "#a4b4b6", "#bcb7aa"],
    ["#595858", "#b36a4a", "#e0c394"],
    ["#b6c3c0", "#745540", "#e7e1da"],
    ["#ad714b", "#935640", "#858784"],
    ["#b5ae9f", "#464b49", "#b5c6c6"],
  ];
  const alt = (j: number) => work.title + " · " + labels[j][l];
  return (
    <section
      className="gallery"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <button
        type="button"
        {...swipe}
        className="zoom"
        aria-label={l ? "На весь екран" : "Fullscreen"}
        onClick={() => modal.current?.showModal()}
      >
        <Photo key={i} id={work.pics[i]} priority alt={alt(i)} />
        <span>⤢</span>
      </button>
      <div className="rail">
        <div aria-live="polite">
          <small>
            0{i + 1} / 0{work.pics.length}
          </small>
          　{labels[i][l]}
        </div>
        <Arrows l={l} move={move} />
      </div>
      <div className="thumbs">
        {work.pics.map((pic, j) => (
          <button key={pic} aria-pressed={i === j} onClick={() => set(j)}>
            <Photo id={pic} alt={alt(j)} sizes="140px" />
          </button>
        ))}
      </div>
      <div className="palette">
        <small>{l ? "Палітра матеріалів" : "Material palette"}</small>
        <div>
          {palettes[works.findIndex((w) => w.id === work.id)].map((color) => (
            <span key={color} style={{ background: color }} />
          ))}
        </div>
        {work.materials[l]}
      </div>
      <dialog ref={modal} className="viewer" aria-label={work.title}>
        <button
          className="close"
          aria-label={l ? "Закрити" : "Close"}
          onClick={() => modal.current?.close()}
        >
          ×
        </button>
        <div {...swipe}>
          <Photo id={work.pics[i]} alt={alt(i)} priority />
        </div>
        <div className="rail">
          <span>{alt(i)}</span>
          <Arrows l={l} move={move} />
        </div>
      </dialog>
    </section>
  );
}
