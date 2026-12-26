"use client";
import { updateAddress } from "./paths";

import { useSearchParams } from "next/navigation";
type SlideField = "slide" | "photo";
export function replaceChoice(field: "service" | SlideField, value: string) {
  const next = new URL(location.href);
  next.searchParams.set(field, value);
  if (field === "photo" || field === "slide") next.hash = "";
  updateAddress(next);
}
function parseSlide(value: string | null, count: number) {
  const position = Number(value);
  return Number.isInteger(position) && position >= 1 && position <= count
    ? position - 1
    : 0;
}
export function useSlideIndex(field: SlideField, count: number) {
  const params = useSearchParams();
  const i = parseSlide(params.get(field), count);
  function set(n: number) {
    replaceChoice(field, String(1 + ((n + count) % count)));
  }
  function move(delta: number) {
    // A keyboard event can follow a thumbnail tap before Next has rendered its URL.
    const current = parseSlide(
      new URL(location.href).searchParams.get(field),
      count,
    );
    set(current + delta);
  }
  return { i, set, move };
}
