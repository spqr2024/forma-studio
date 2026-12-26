"use client";
import { siteLink } from "./paths";

import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { names, routes } from "../lib/content";
export function Mark() {
  return (
    <span className="brand">
      <svg width="36" height="36" viewBox="0 0 34 34" aria-hidden>
        <path
          fill="currentColor"
          d="M2 33V9L32 1V8L9 14V33ZM13 17L30 12V19L13 24Z"
        />
      </svg>
      forma<span>Studio</span>
    </span>
  );
}
export function Navigation({
  l,
  index,
  estimate,
  alternate,
}: {
  l: number;
  index: number;
  estimate: string;
  alternate: string;
}) {
  const params = useSearchParams();
  function languageLink(source: Pick<URLSearchParams, "get">, anchor?: string) {
    const retained = new URLSearchParams();
    for (const key of [
      "project",
      "service",
      "type",
      "size",
      "slide",
      "photo",
      "room",
      "cut",
    ]) {
      const value = source.get(key);
      if (value) retained.set(key, value);
    }
    return (
      alternate.split("?")[0] +
      (retained.size ? "?" + retained : "") +
      (anchor ?? (retained.has("room") || retained.has("cut") ? "#walk" : ""))
    );
  }
  const ref = useRef<HTMLDialogElement>(null);
  const home = l ? "/uk" : "/en";
  const links = names.slice(1, 5).map((entry, i) => (
    <a
      key={i}
      href={siteLink(i === 3 ? estimate : home + "/" + routes[i + 1])}
      aria-current={index === i + 1 ? "page" : undefined}
    >
      {entry[l]}
      {i === 3 ? " ↗" : ""}
    </a>
  ));
  return (
    <header className={index ? "" : "overlay"}>
      <a href={siteLink(home)}>
        <Mark />
      </a>
      <nav>{links}</nav>
      <a
        className="lang"
        href={siteLink(languageLink(params))}
        onClick={(event) => {
          // A fast language switch can precede React's render after a gallery tap.
          const current = new URL(location.href);
          event.currentTarget.href = siteLink(
            languageLink(
              current.searchParams,
              current.hash === "#walk" ? "#walk" : "",
            ),
          );
        }}
        hrefLang={l ? "en" : "uk"}
        aria-label={l ? "EN · English" : "UA · Українська"}
      >
        {l ? "EN" : "UA"}
      </a>
      <button
        className="menu"
        aria-label={l ? "Меню" : "Menu"}
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
      >
        <i />
        <i />
      </button>
      <dialog className="drawer" ref={ref} aria-label={l ? "Меню" : "Menu"}>
        <div>
          <Mark />
          <button
            onClick={() => ref.current?.close()}
            aria-label={l ? "Закрити" : "Close"}
          >
            ×
          </button>
        </div>
        <nav>
          <a href={siteLink(home)}>{names[0][l]}</a>
          {links}
        </nav>
        <small>{l ? "Київ, Україна" : "Kyiv, Ukraine"} · Forma Studio</small>
      </dialog>
    </header>
  );
}
