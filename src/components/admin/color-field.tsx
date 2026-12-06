"use client";

import { useState } from "react";

export function ColorField({ name, defaultValue }: { name: string; defaultValue: string }) {
  const [value, setValue] = useState(defaultValue || "#c8a2e8");

  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#c8a2e8"}
        aria-label="Elegir color de acento"
        className="size-10 shrink-0 cursor-pointer rounded-lg border border-white/10 bg-transparent"
        onChange={(event) => setValue(event.target.value)}
      />
      <input
        name={name}
        className="input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="#C8A2E8"
      />
    </div>
  );
}
