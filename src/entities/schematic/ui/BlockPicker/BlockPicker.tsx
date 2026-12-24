"use client";

import { type KeyboardEvent, useId, useMemo, useRef, useState } from "react";
import { blockColor } from "@/entities/schematic/lib/block-colors";
import { prettyBlockName } from "@/entities/schematic/lib/block-state";
import styles from "./BlockPicker.module.scss";

const MAX_OPTIONS = 40;

interface BlockPickerProps {
  id: string;
  value: string;
  suggestions: string[];
  placeholder: string;
  emptyLabel: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  tone?: "dark" | "light";
  maxOptions?: number;
  className?: string;
  listClassName?: string;
}

function toQuery(value: string): string {
  return value.trim().toLowerCase().replace(/^minecraft:/, "").replace(/\s+/g, "_");
}

const BlockPicker = ({
  id,
  value,
  suggestions,
  placeholder,
  emptyLabel,
  onChange,
  onSubmit,
  tone = "dark",
  maxOptions = MAX_OPTIONS,
  className = "",
  listClassName = "",
}: BlockPickerProps) => {
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const query = toQuery(value);
  const options = useMemo(() => {
    if (!query) {
      return suggestions.slice(0, maxOptions);
    }

    const starts = suggestions.filter((name) => name.startsWith(query));
    const contains = suggestions.filter(
      (name) => !name.startsWith(query) && name.includes(query),
    );

    return [...starts, ...contains].slice(0, maxOptions);
  }, [query, suggestions, maxOptions]);

  const showList = isOpen && (options.length > 0 || query.length > 0);

  const choose = (name: string) => {
    onChange(name);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const moveActive = (next: number) => {
    setActiveIndex(next);
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${next}"]`)
      ?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (!isOpen) {
        setIsOpen(true);
        return;
      }

      if (options.length === 0) {
        return;
      }

      const step = event.key === "ArrowDown" ? 1 : -1;
      moveActive((activeIndex + step + options.length) % options.length);
      return;
    }

    if (event.key === "Enter" && showList && activeIndex >= 0) {
      event.preventDefault();
      choose(options[activeIndex]);
      return;
    }

    if (event.key === "Enter" && onSubmit) {
      event.preventDefault();
      setIsOpen(false);
      onSubmit();
      return;
    }

    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div
      className={`${styles.picker} ${tone === "light" ? styles.light : ""} ${className}`}
    >
      <div className={styles.field}>
        <span
          className={`${styles.swatch} ${query ? "" : styles.swatchEmpty}`}
          style={query ? { background: blockColor(query) } : undefined}
          aria-hidden="true"
        />
        <input
          id={id}
          className={styles.input}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            showList && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
          }
          onChange={(event) => {
            onChange(event.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => {
            setIsOpen(false);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
        />
      </div>

      {showList ? (
        <div
          ref={listRef}
          id={listId}
          className={`${styles.list} ${listClassName}`}
          role="listbox"
        >
          {options.length === 0 ? (
            <p className={styles.empty}>{emptyLabel}</p>
          ) : (
            options.map((name, index) => (
              <div
                key={name}
                id={`${listId}-${index}`}
                data-index={index}
                role="option"
                tabIndex={-1}
                aria-selected={index === activeIndex}
                className={`${styles.option} ${index === activeIndex ? styles.optionActive : ""}`}
                onMouseDown={(event) => {
                  event.preventDefault();
                  choose(name);
                }}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <span
                  className={styles.swatch}
                  style={{ background: blockColor(name) }}
                  aria-hidden="true"
                />
                <span className={styles.optionText}>
                  <span className={styles.optionName}>{prettyBlockName(name)}</span>
                  <span className={styles.optionId}>{name}</span>
                </span>
              </div>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
};

export default BlockPicker;
