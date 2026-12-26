"use client";
import { usePathname } from "next/navigation";
export default function ErrorBoundary({ reset }: { reset: () => void }) {
  const u = usePathname().startsWith("/uk");
  return (
    <main>
      <h1>{u ? "Помилка завантаження" : "Page unavailable"}</h1>
      <button className="btn" onClick={reset}>
        {u ? "Спробувати знову" : "Try again"}
      </button>
    </main>
  );
}
