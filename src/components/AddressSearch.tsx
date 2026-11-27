"use client";

import { useId, useMemo, useState } from "react";
import { suggestPlaces } from "@/lib/api";
import { useDebounced } from "@/lib/hooks";
import type { Place } from "@/lib/types";
import { CloseIcon, PinIcon } from "./icons";

type Props = {
  onSelect: (place: Place) => void;
  onCancel?: () => void;
  autoFocus?: boolean;
  hint?: string;
};

/** F02: ô nhập địa chỉ có gợi ý (≥ 3 ký tự, tối đa 5, debounce 300 ms). */
export default function AddressSearch({ onSelect, onCancel, autoFocus, hint }: Props) {
  const id = useId();
  const [text, setText] = useState("");
  const [cursor, setCursor] = useState(-1);
  const debounced = useDebounced(text, 300);
  const suggestions = useMemo(() => suggestPlaces(debounced), [debounced]);
  const listId = `${id}-list`;

  const choose = (p: Place) => {
    onSelect(p);
    setText("");
  };

  return (
    <div className="flex flex-col gap-2">
      {hint && <p className="text-[13px] text-warn">{hint}</p>}
      <div className="relative">
        <div className="flex h-11 items-center gap-2 rounded-xl border border-border bg-white pl-3 pr-1 focus-within:border-ink">
          <PinIcon size={16} className="text-accent" />
          <label htmlFor={id} className="sr-only">
            Nhập địa chỉ
          </label>
          <input
            id={id}
            type="text"
            role="combobox"
            aria-expanded={suggestions.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            autoFocus={autoFocus}
            autoComplete="off"
            value={text}
            placeholder="Nhập địa chỉ, vd. 18 Duy Tân"
            onChange={(e) => {
              setText(e.target.value);
              setCursor(-1);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setCursor((c) => Math.min(c + 1, suggestions.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor((c) => Math.max(c - 1, 0));
              } else if (e.key === "Enter" && suggestions.length) {
                e.preventDefault();
                choose(suggestions[Math.max(cursor, 0)]);
              } else if (e.key === "Escape") {
                onCancel?.();
              }
            }}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none"
          />
          {onCancel && (
            <button type="button" onClick={onCancel} aria-label="Đóng ô địa chỉ" className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-paper">
              <CloseIcon size={16} />
            </button>
          )}
        </div>
        {suggestions.length > 0 && (
          <ul id={listId} role="listbox" className="absolute inset-x-0 top-12 z-10 overflow-hidden rounded-xl border border-line bg-white shadow-float">
            {suggestions.map((p, i) => (
              <li key={p.id} role="option" aria-selected={i === cursor}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(p)}
                  className={`flex w-full flex-col items-start px-3 py-2.5 text-left hover:bg-paper ${i === cursor ? "bg-paper" : ""}`}
                >
                  <span className="text-sm font-semibold">{p.label}</span>
                  <span className="text-xs text-muted">{p.detail}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {debounced.trim().length >= 3 && suggestions.length === 0 && (
          <p className="mt-2 text-xs text-muted">Không tìm thấy địa chỉ này trong khu thí điểm. Thử “Duy Tân”, “Xuân Thuỷ”…</p>
        )}
      </div>
    </div>
  );
}
