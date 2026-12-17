"use client";

import { useEffect, useState } from "react";
import { mainBlockLabels } from "../../constants/mainBlockLabels";
import styles from "../MainBlock/MainBlock.module.scss";

type Material = {
  name: string;
  top: string;
  left: string;
  right: string;
};

type Block = {
  col: number;
  row: number;
  level: number;
  material: Material;
};

const cobblestone: Material = {
  name: "Cobblestone",
  top: "#dcd6ce",
  left: "#bdb5ab",
  right: "#a1998f",
};
const log: Material = {
  name: "Oak Log",
  top: "#c99a60",
  left: "#9a6a3a",
  right: "#7f552c",
};
const plank: Material = {
  name: "Oak Planks",
  top: "#ecc994",
  left: "#d9a868",
  right: "#bd8c50",
};
const glass: Material = {
  name: "Glass Pane",
  top: "#e4f5fa",
  left: "#bfe6f2",
  right: "#9fd3e3",
};
const roof: Material = {
  name: "Stone Bricks",
  top: "#b9b1c2",
  left: "#8f879a",
  right: "#746c80",
};

const SIZE = 3;
const LEVELS = 5;
const STEP_MS = 1600;

function materialAt(col: number, row: number, level: number) {
  const isCorner =
    (col === 0 || col === SIZE - 1) && (row === 0 || row === SIZE - 1);
  const isCenter = col === 1 && row === 1;

  if (level === 0) {
    return cobblestone;
  }

  if (level <= 2) {
    if (isCenter) {
      return null;
    }

    if (isCorner) {
      return log;
    }

    return level === 2 ? glass : plank;
  }

  if (level === 3) {
    return roof;
  }

  return col === 1 ? roof : null;
}

const blocks: Block[] = [];

for (let level = 0; level < LEVELS; level++) {
  for (let col = 0; col < SIZE; col++) {
    for (let row = 0; row < SIZE; row++) {
      const material = materialAt(col, row, level);

      if (material) {
        blocks.push({ col, row, level, material });
      }
    }
  }
}

blocks.sort(
  (first, second) =>
    first.col +
      first.row +
      first.level -
      (second.col + second.row + second.level) || first.level - second.level,
);

const layerMaterials = Array.from({ length: LEVELS }, (_, level) => {
  const counts = new Map<Material, number>();

  for (const block of blocks) {
    if (block.level === level) {
      counts.set(block.material, (counts.get(block.material) ?? 0) + 1);
    }
  }

  return [...counts.entries()].map(([material, count]) => ({
    material,
    count,
  }));
});

const TILE = 24;
const TILE_HEIGHT = 12;
const TILE_DEPTH = 20;
const ORIGIN_X = 110;
const ORIGIN_Y = 92;

function cubePoints(x: number, y: number) {
  const top = `${x},${y} ${x + TILE},${y + TILE_HEIGHT} ${x},${y + TILE_HEIGHT * 2} ${x - TILE},${y + TILE_HEIGHT}`;
  const left = `${x - TILE},${y + TILE_HEIGHT} ${x},${y + TILE_HEIGHT * 2} ${x},${y + TILE_HEIGHT * 2 + TILE_DEPTH} ${x - TILE},${y + TILE_HEIGHT + TILE_DEPTH}`;
  const right = `${x + TILE},${y + TILE_HEIGHT} ${x},${y + TILE_HEIGHT * 2} ${x},${y + TILE_HEIGHT * 2 + TILE_DEPTH} ${x + TILE},${y + TILE_HEIGHT + TILE_DEPTH}`;

  return { top, left, right };
}

function project(col: number, row: number, height: number) {
  return `${ORIGIN_X + (col - row) * TILE},${ORIGIN_Y + (col + row) * TILE_HEIGHT - height * TILE_DEPTH}`;
}

function ghostFaces(bottom: number, top: number) {
  return {
    top: [
      project(0, 0, top),
      project(SIZE, 0, top),
      project(SIZE, SIZE, top),
      project(0, SIZE, top),
    ].join(" "),
    left: [
      project(0, SIZE, top),
      project(SIZE, SIZE, top),
      project(SIZE, SIZE, bottom),
      project(0, SIZE, bottom),
    ].join(" "),
    right: [
      project(SIZE, 0, top),
      project(SIZE, SIZE, top),
      project(SIZE, SIZE, bottom),
      project(SIZE, 0, bottom),
    ].join(" "),
  };
}

function remainingLabel(remaining: number) {
  const { progress } = mainBlockLabels.preview;

  if (remaining === 0) {
    return progress.done;
  }

  return `${remaining} ${remaining === 1 ? progress.one : progress.many}`;
}

const LayerModel = ({ level }: { level: number }) => {
  const ghost = level < LEVELS - 1 ? ghostFaces(level, LEVELS - 1) : null;

  return (
    <svg
      className={styles.model}
      viewBox="0 0 220 186"
      role="presentation"
      focusable="false"
    >
      <ellipse cx="110" cy="170" rx="82" ry="10" className={styles.ground} />
      {blocks
        .filter((block) => block.level <= level)
        .map((block) => {
          const x = ORIGIN_X + (block.col - block.row) * TILE;
          const y =
            ORIGIN_Y +
            (block.col + block.row) * TILE_HEIGHT -
            block.level * TILE_DEPTH;
          const points = cubePoints(x, y);

          return (
            <g
              key={`${block.col}-${block.row}-${block.level}`}
              className={block.level === level ? styles.placed : undefined}
            >
              <polygon points={points.left} fill={block.material.left} />
              <polygon points={points.right} fill={block.material.right} />
              <polygon points={points.top} fill={block.material.top} />
            </g>
          );
        })}
      {ghost && (
        <g className={styles.ghost}>
          <polygon points={ghost.left} />
          <polygon points={ghost.right} />
          <polygon points={ghost.top} />
        </g>
      )}
    </svg>
  );
};

const LayerPreview = () => {
  const { preview } = mainBlockLabels;
  const [level, setLevel] = useState(2);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const interval = window.setInterval(() => {
      setLevel((current) => (current + 1) % LEVELS);
    }, STEP_MS);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className={styles.preview} aria-hidden="true">
      <div className={styles.previewHeader}>
        <span className={styles.previewTitle}>{preview.title}</span>
        <span className={styles.layerBadge}>
          {preview.layer} {level + 1} / {LEVELS}
        </span>
      </div>

      <div className={styles.previewBody}>
        <LayerModel level={level} />

        <div className={styles.materials}>
          <span className={styles.materialsTitle}>{preview.materials}</span>
          {layerMaterials[level].map(({ material, count }) => (
            <div key={`${level}-${material.name}`} className={styles.material}>
              <span
                className={styles.swatch}
                style={{ background: material.left }}
              />
              <span className={styles.materialName}>{material.name}</span>
              <span className={styles.materialCount}>×{count}</span>
            </div>
          ))}
          <span className={styles.materialsNote}>
            {remainingLabel(LEVELS - 1 - level)}
          </span>
        </div>
      </div>

      <div className={styles.layerTrack}>
        {Array.from({ length: LEVELS }, (_, step) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed decorative segments
            key={step}
            className={`${styles.layerStep} ${
              step <= level ? styles.layerStepDone : ""
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default LayerPreview;
