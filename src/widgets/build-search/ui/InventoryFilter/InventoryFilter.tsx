"use client";

import { type FormEvent, useId, useState } from "react";
import { blockColor } from "@/entities/schematic/lib/block-colors";
import { prettyBlockName } from "@/entities/schematic/lib/block-state";
import BlockPicker from "@/entities/schematic/ui/BlockPicker/BlockPicker";
import { useLabels } from "@/shared/i18n";
import { formatCount } from "@/shared/lib/format-count";
import {
  buildSearchLabels,
  type MissingLimitId,
} from "../../constants/buildSearchLabels";
import type { InventoryItem } from "../../lib/useBlockInventory";
import styles from "./InventoryFilter.module.scss";

const DEFAULT_COUNT = "64";

function toBlockId(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^minecraft:/, "")
    .replace(/\s+/g, "_");
}

interface InventoryFilterProps {
  items: InventoryItem[];
  suggestions: string[];
  missingLimit: MissingLimitId;
  onAdd: (block: string, count: number) => void;
  onRemove: (block: string) => void;
  onClear: () => void;
  onMissingLimitChange: (limit: MissingLimitId) => void;
}

const InventoryFilter = ({
  items,
  suggestions,
  missingLimit,
  onAdd,
  onRemove,
  onClear,
  onMissingLimitChange,
}: InventoryFilterProps) => {
  const labels = useLabels(buildSearchLabels).inventory;
  const pickerId = useId();
  const [block, setBlock] = useState("");
  const [count, setCount] = useState(DEFAULT_COUNT);

  const blockId = toBlockId(block);
  const amount = Number.parseInt(count, 10);
  const canAdd = blockId.length > 0 && Number.isInteger(amount) && amount > 0;

  const submit = () => {
    if (!canAdd) return;
    onAdd(blockId, amount);
    setBlock("");
    setCount(DEFAULT_COUNT);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit();
  };

  return (
    <section className={styles.inventory} aria-labelledby={`${pickerId}-title`}>
      <div className={styles.header}>
        <h3 id={`${pickerId}-title`} className={styles.title}>
          {labels.title}
        </h3>
        {items.length > 0 ? (
          <button type="button" className={styles.clear} onClick={onClear}>
            {labels.clear}
          </button>
        ) : null}
      </div>

      {items.length === 0 ? <p className={styles.hint}>{labels.hint}</p> : null}

      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.visuallyHidden} htmlFor={pickerId}>
          {labels.blockLabel}
        </label>
        <BlockPicker
          id={pickerId}
          tone="light"
          className={styles.picker}
          listClassName={styles.pickerList}
          maxOptions={Number.POSITIVE_INFINITY}
          value={block}
          suggestions={suggestions}
          placeholder={labels.blockPlaceholder}
          emptyLabel={labels.noMatches}
          onChange={setBlock}
          onSubmit={submit}
        />
        <input
          className={styles.count}
          type="number"
          inputMode="numeric"
          min={1}
          max={1_000_000}
          value={count}
          aria-label={labels.countLabel}
          onChange={(event) => setCount(event.target.value)}
        />
        <button
          type="submit"
          className={styles.add}
          disabled={!canAdd}
          aria-label={labels.add}
          title={labels.add}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 3v10M3 8h10" />
          </svg>
        </button>
      </form>

      {items.length > 0 ? (
        <>
          <ul className={styles.items} aria-label={labels.summary(items.length)}>
            {items.map((item) => {
              const name = prettyBlockName(item.block);

              return (
                <li key={item.block} className={styles.item}>
                  <span
                    className={styles.swatch}
                    style={{ background: blockColor(item.block) }}
                    aria-hidden="true"
                  />
                  <span className={styles.itemName}>{name}</span>
                  <span className={styles.itemCount}>
                    ×{formatCount(item.count)}
                  </span>
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={labels.remove(name)}
                    onClick={() => onRemove(item.block)}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>

          <fieldset className={styles.limit}>
            <legend className={styles.limitTitle}>{labels.missingTitle}</legend>
            <div className={styles.segments}>
              {labels.missingOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={missingLimit === option.id}
                  className={`${styles.segment} ${
                    missingLimit === option.id ? styles.segmentActive : ""
                  }`}
                  onClick={() => onMissingLimitChange(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
        </>
      ) : null}
    </section>
  );
};

export default InventoryFilter;
