import { useSyncExternalStore } from "react";
function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener("forma:address", notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener("forma:address", notify);
  };
}
export function useSearchParams() {
  return new URLSearchParams(
    useSyncExternalStore(
      subscribe,
      () => location.search,
      () => "",
    ),
  );
}
export function notFound(): never {
  throw Error("Unknown showcase route");
}
