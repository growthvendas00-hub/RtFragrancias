"use client";

import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { MAX_ITEM_QUANTITY, normalizeQuantity } from "@/lib/cart-domain";

export function QuantityControl({ value, onChange, itemName, label = "Quantidade" }: {
  value: number;
  onChange: (value: number) => void;
  itemName?: string;
  label?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const description = itemName ? ` de ${itemName}` : "";

  function commit() {
    const next = draft == null || !draft.trim() ? value : normalizeQuantity(Number(draft), value);
    onChange(next);
    setDraft(null);
  }

  function step(delta: number) {
    const current = draft != null && draft.trim() && Number.isFinite(Number(draft)) ? Number(draft) : value;
    onChange(normalizeQuantity(current + delta, value));
    setDraft(null);
  }

  return (
    <div className="quantity-field">
      <label htmlFor={id} className="quantity-label">{label}</label>
      <div className="quantity-control">
        <button type="button" aria-label={`Diminuir quantidade${description}`} disabled={value <= 1 && draft == null} onClick={() => step(-1)}><Minus size={16} aria-hidden/></button>
        <input id={id} aria-label={`Quantidade${description}`} type="number" inputMode="numeric" min={1} max={MAX_ITEM_QUANTITY} step={1}
          value={draft ?? String(value)}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            const raw = event.target.value;
            setDraft(raw);
            const next = Number(raw);
            if (raw.trim() && Number.isInteger(next) && next >= 1 && next <= MAX_ITEM_QUANTITY) onChange(next);
          }}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") { event.preventDefault(); commit(); }
            if (event.key === "ArrowUp" || event.key === "ArrowDown") { event.preventDefault(); step(event.key === "ArrowUp" ? 1 : -1); }
          }}
        />
        <button type="button" aria-label={`Aumentar quantidade${description}`} disabled={value >= MAX_ITEM_QUANTITY && draft == null} onClick={() => step(1)}><Plus size={16} aria-hidden/></button>
      </div>
    </div>
  );
}
