"use client";

import Image from "next/image";
import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { getVerificationBlockIconUrl } from "@/entities/users/api/email-verification";
import type { VerificationBlock } from "@/entities/users/types/auth";
import { useLabels } from "@/shared/i18n";
import { authLabels } from "../../constants/authLabels";
import styles from "./BlockOrderList.module.scss";

interface BlockOrderListProps {
  blocks: VerificationBlock[];
  onReorder: (blocks: VerificationBlock[]) => void;
  disabled?: boolean;
}

type Axis = "x" | "y";

interface Slot {
  start: number;
  size: number;
}

interface DragState {
  pointerId: number;
  axis: Axis;
  origin: number;
  offset: number;
  from: number;
  to: number;
  slots: Slot[];
  gap: number;
}

const KEY_STEPS: Record<string, number> = {
  ArrowUp: -1,
  ArrowLeft: -1,
  ArrowDown: 1,
  ArrowRight: 1,
};

function moveItem<T>(items: T[], from: number, to: number) {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function dropIndex(drag: DragState, offset: number) {
  const own = drag.slots[drag.from];
  const center = own.start + own.size / 2 + offset;

  return drag.slots.filter(
    (slot, index) => index !== drag.from && slot.start + slot.size / 2 < center,
  ).length;
}

function slotShift(drag: DragState, index: number) {
  const distance = drag.slots[drag.from].size + drag.gap;

  if (index === drag.from) {
    return { offset: drag.offset, position: drag.to };
  }
  if (drag.from < drag.to && index > drag.from && index <= drag.to) {
    return { offset: -distance, position: index - 1 };
  }
  if (drag.to < drag.from && index >= drag.to && index < drag.from) {
    return { offset: distance, position: index + 1 };
  }
  return { offset: 0, position: index };
}

function blocksPanning(target: Element, item: Element) {
  for (
    let node: Element | null = target;
    node && node !== item.parentElement;
    node = node.parentElement
  ) {
    if (getComputedStyle(node).touchAction === "none") {
      return true;
    }
  }
  return false;
}

const BlockOrderList = ({
  blocks,
  onReorder,
  disabled = false,
}: BlockOrderListProps) => {
  const labels = useLabels(authLabels);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const handleRefs = useRef(new Map<string, HTMLButtonElement>());
  const [drag, setDrag] = useState<DragState | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const commitMove = (from: number, to: number, keepFocus: boolean) => {
    if (from === to) {
      return;
    }

    const block = blocks[from];
    onReorder(moveItem(blocks, from, to));
    if (keepFocus) {
      requestAnimationFrame(() => handleRefs.current.get(block.id)?.focus());
    }
    setAnnouncement(
      labels.verify.moved(block.name, to + 1, blocks.length),
    );
  };

  const handlePointerDown = (
    event: PointerEvent<HTMLLIElement>,
    index: number,
  ) => {
    if (
      disabled ||
      event.button !== 0 ||
      (event.pointerType !== "mouse" &&
        !blocksPanning(event.target as Element, event.currentTarget))
    ) {
      return;
    }

    const rects = blocks.map(
      (block) =>
        itemRefs.current.get(block.id)?.getBoundingClientRect() ??
        new DOMRect(),
    );
    const axis: Axis =
      rects.length > 1 && rects[1].left >= rects[0].right ? "x" : "y";
    const slots = rects.map((rect) =>
      axis === "x"
        ? { start: rect.left, size: rect.width }
        : { start: rect.top, size: rect.height },
    );
    const gap =
      slots.length > 1 ? slots[1].start - slots[0].start - slots[0].size : 0;

    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({
      pointerId: event.pointerId,
      axis,
      origin: axis === "x" ? event.clientX : event.clientY,
      offset: 0,
      from: index,
      to: index,
      slots,
      gap,
    });
  };

  const handlePointerMove = (event: PointerEvent<HTMLLIElement>) => {
    if (!drag || event.pointerId !== drag.pointerId) {
      return;
    }

    const position = drag.axis === "x" ? event.clientX : event.clientY;
    const offset = position - drag.origin;
    setDrag({ ...drag, offset, to: dropIndex(drag, offset) });
  };

  const handlePointerUp = (event: PointerEvent<HTMLLIElement>) => {
    if (!drag || event.pointerId !== drag.pointerId) {
      return;
    }

    setDrag(null);
    commitMove(drag.from, drag.to, false);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const last = blocks.length - 1;
    const step = KEY_STEPS[event.key];
    const to =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? last
          : step === undefined
            ? undefined
            : index + step;

    if (to === undefined) {
      return;
    }

    event.preventDefault();
    commitMove(index, Math.min(Math.max(to, 0), last), true);
  };

  return (
    <>
      <ol
        className={styles.list}
        aria-label={labels.verify.listLabel}
        data-dragging={drag ? "" : undefined}
      >
        {blocks.map((block, index) => {
          const shift = drag
            ? slotShift(drag, index)
            : { offset: 0, position: index };
          const isDragged = drag?.from === index;
          const translate = drag?.axis === "x" ? "translateX" : "translateY";

          return (
            <li
              key={block.id}
              ref={(node) => {
                if (node) {
                  itemRefs.current.set(block.id, node);
                } else {
                  itemRefs.current.delete(block.id);
                }
              }}
              className={`${styles.item} ${isDragged ? styles.dragged : ""}`}
              style={
                shift.offset
                  ? { transform: `${translate}(${shift.offset}px)` }
                  : undefined
              }
              onPointerDown={(event) => handlePointerDown(event, index)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => setDrag(null)}
            >
              <span className={styles.position}>{shift.position + 1}</span>

              <span className={styles.icon}>
                <Image
                  src={getVerificationBlockIconUrl(block.id)}
                  alt=""
                  width={48}
                  height={51}
                  draggable={false}
                  unoptimized
                />
              </span>

              <span className={styles.name}>{block.name}</span>

              <button
                type="button"
                className={styles.handle}
                disabled={disabled}
                aria-label={labels.verify.moveHandle(
                  block.name,
                  index + 1,
                  blocks.length,
                )}
                ref={(node) => {
                  if (node) {
                    handleRefs.current.set(block.id, node);
                  } else {
                    handleRefs.current.delete(block.id);
                  }
                }}
                onKeyDown={(event) => handleKeyDown(event, index)}
              />
            </li>
          );
        })}
      </ol>

      <p className={styles.srOnly} aria-live="polite">
        {announcement}
      </p>
    </>
  );
};

export default BlockOrderList;
