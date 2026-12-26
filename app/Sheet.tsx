"use client";
import { ReactNode, useRef, useState } from "react";
export function Sheet({
  l,
  label,
  children,
}: {
  l: number;
  label: string;
  children: ReactNode;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [scale, zoom] = useState(1),
    [open, setOpen] = useState(false);
  return (
    <div className="sheet">
      <div className="sheetPreview">
        {!open && children}
        <button
          type="button"
          className="sheetOpen"
          aria-label={(l ? "Збільшити · " : "Enlarge · ") + label}
          onClick={(event) => {
            event.currentTarget.parentElement!.style.aspectRatio =
              event.currentTarget.offsetWidth +
              " / " +
              event.currentTarget.offsetHeight;
            zoom(1);
            setOpen(true);
            modal.current?.showModal();
          }}
        >
          <span aria-hidden>⤢</span>
        </button>
      </div>
      <dialog
        onClose={() => setOpen(false)}
        className="drawingDialog"
        aria-label={label}
        ref={modal}
      >
        <div className="tools">
          <small>{label}</small>
          <button
            type="button"
            disabled={scale <= 1}
            onClick={() => zoom(scale - 0.5)}
            aria-label={l ? "Зменшити" : "Zoom out"}
          >
            −
          </button>
          <output aria-live="polite">{scale * 100}%</output>
          <button
            type="button"
            disabled={scale >= 4}
            onClick={() => zoom(scale + 0.5)}
            aria-label={l ? "Збільшити" : "Zoom in"}
          >
            +
          </button>
          <button
            type="button"
            aria-label={l ? "Закрити" : "Close drawing"}
            onClick={() => modal.current?.close()}
          >
            ×
          </button>
        </div>
        {open && (
          <div
            key={scale}
            className={scale === 1 ? "drawingScroll fitSheet" : "drawingScroll"}
            tabIndex={0}
            role="region"
            aria-label={l ? "Креслення" : "Drawing"}
          >
            <div style={{ width: scale * 100 + "%" }}>{children}</div>
          </div>
        )}
      </dialog>
    </div>
  );
}
