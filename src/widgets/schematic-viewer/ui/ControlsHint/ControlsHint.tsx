"use client";

import { useEffect, useRef, useState } from "react";
import { useLabels } from "@/shared/i18n";
import { schematicViewerLabels } from "../../constants/schematicViewerLabels";
import { useCoarsePointer } from "../../lib/useCoarsePointer";
import { useControlsHint } from "../../lib/useControlsHint";
import styles from "./ControlsHint.module.scss";

const ERASE_MS_PER_CHAR = 5;
const TYPE_MS_PER_CHAR = 7;
const MAX_DURATION_MS = 650;

const ControlsHint = () => {
  const labels = useLabels(schematicViewerLabels);
  const [open, setOpen] = useControlsHint();
  const coarse = useCoarsePointer();
  const text = coarse ? labels.touchControlsHint : labels.controlsHint;

  const [typed, setTyped] = useState<number | null>(null);
  const frameRef = useRef(0);
  const badgeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  if (open === null) return null;

  const target = open ? text.length : 0;
  const shown = typed ?? target;
  const animating = typed !== null;

  const toggle = (next: boolean) => {
    if (next === open) return;
    setOpen(next);
    cancelAnimationFrame(frameRef.current);

    const to = next ? text.length : 0;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced || shown === to) {
      setTyped(null);
      return;
    }

    const from = shown;
    const perChar = next ? TYPE_MS_PER_CHAR : ERASE_MS_PER_CHAR;
    const duration = Math.min(MAX_DURATION_MS, Math.abs(to - from) * perChar);
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      if (progress >= 1) {
        setTyped(null);
        return;
      }
      setTyped(Math.round(from + (to - from) * progress));
      frameRef.current = requestAnimationFrame(step);
    };

    setTyped(from);
    frameRef.current = requestAnimationFrame(step);
  };

  const state = open ? "open" : shown > 0 ? "erasing" : "closed";

  return (
    <div className={styles.hint} data-state={state}>
      <button
        ref={badgeRef}
        type="button"
        className={styles.badge}
        aria-expanded={open}
        aria-label={open ? labels.controlsHintClose : labels.controlsHintOpen}
        title={open ? labels.controlsHintClose : labels.controlsHintOpen}
        onClick={() => toggle(!open)}
      >
        ?
      </button>

      {shown > 0 ? (
        <p className={styles.text}>
          <span aria-hidden={animating}>{text.slice(0, shown)}</span>
          {animating ? (
            <span className={styles.caret} aria-hidden="true" />
          ) : null}
        </p>
      ) : null}

      <button
        type="button"
        className={styles.close}
        aria-label={labels.controlsHintClose}
        title={labels.controlsHintClose}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        onClick={() => {
          toggle(false);
          badgeRef.current?.focus({ preventScroll: true });
        }}
      >
        ×
      </button>
    </div>
  );
};

export default ControlsHint;
