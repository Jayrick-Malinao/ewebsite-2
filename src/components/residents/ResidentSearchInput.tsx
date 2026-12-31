"use client";
import { useRouter } from "next/navigation";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { suggestResidentNames } from "@/features/residents/suggestions";

export default function ResidentSearchInput({
  defaultValue,
  suggest = suggestResidentNames,
  placeholder = "Search by resident name...",
  label = "Search residents",
}: {
  defaultValue: string;
  suggest?: (query: string) => Promise<string[]>;
  placeholder?: string;
  label?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const listId = useId();

  useEffect(() => {
    const query = value.trim();
    if (!query) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true);
      suggest(query)
        .then((names) => { if (!cancelled) setSuggestions(names); })
        .catch(() => { if (!cancelled) setSuggestions([]); })
        .finally(() => { if (!cancelled) setLoading(false); });
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value, suggest]);

  const choose = (name: string) => {
    setValue(name);
    setOpen(false);
    setActive(-1);
    const form = inputRef.current?.form;
    if (form) {
      const data = new FormData(form);
      data.set("search", name);
      data.delete("page");
      const params = new URLSearchParams();
      data.forEach((value, key) => { if (typeof value === "string" && value !== "") params.set(key, value); });
      const action = form.getAttribute("action") || window.location.pathname;
      const query = params.toString();
      router.replace(query ? action + "?" + query : action, { scroll: false });
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      choose(suggestions[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const showList = open && value.trim().length > 0;

  return (
    <div className="staff-suggest-wrap">
      <input
        ref={inputRef}
        type="search"
        name="search"
        value={value}
        maxLength={255}
        aria-label={label}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        onChange={(event) => {
          setValue(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {showList && (
        <ul id={listId} role="listbox" className="staff-suggest">
          {suggestions.length === 0 ? (
            <li className="staff-suggest-empty">{loading ? "Searching..." : "No matching names"}</li>
          ) : suggestions.map((name, index) => (
            <li key={name} id={`${listId}-${index}`} role="option" aria-selected={index === active}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(name)}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
