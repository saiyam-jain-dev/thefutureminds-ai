"use client";
import { useState, useEffect } from "react";
import { Search } from "lucide-react";
export function SearchBar({
  q,
  set,
  placeholder,
}: {
  q: string;
  set: (s: string) => void;
  placeholder: string;
}) {
  return (
    <label className="finder">
      <Search size={18} />
      <input
        type="search"
        value={q}
        onChange={(e) => set(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </label>
  );
}
export function Filters({
  items,
  value,
  set,
}: {
  items: string[];
  value: string;
  set: (s: string) => void;
}) {
  return (
    <div className="filters">
      {items.map((x) => (
        <button key={x} onClick={() => set(x)} aria-pressed={value === x}>
          {x}
        </button>
      ))}
    </div>
  );
}
export function useMarks(key: string) {
  const [marks, set] = useState<string[]>([]);
  const [error, fail] = useState(false);
  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(value)) set(value);
    } catch {
      fail(true);
    }
  }, [key]);
  function toggle(id: string) {
    const next = marks.includes(id)
      ? marks.filter((m) => m !== id)
      : marks.concat(id);
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      fail(true);
    }
  }
  return { marks, toggle, error };
}
