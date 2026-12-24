"use client";

import { useEffect, useRef } from "react";
import { blockColor } from "@/entities/schematic/lib/block-colors";
import { normalizeBlockName } from "@/entities/schematic/lib/block-state";
import { defaultParams } from "../../lib/params";
import type { Preset } from "../../model/types";
import styles from "./PresetThumb.module.scss";

const SIZE = 56;

/** Front silhouette of the preset at its default size, drawn as pixel art. */
const PresetThumb = ({ preset }: { preset: Preset }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return;
    }

    const grid = preset.build(defaultParams(preset.params));
    const { width, height, length, cells } = grid;
    const colors = preset.roles.map((role) => blockColor(normalizeBlockName(role.block)));
    const scale = Math.max(1, Math.floor(SIZE / Math.max(width, height)));
    const offsetX = Math.floor((SIZE - width * scale) / 2);
    const offsetY = Math.floor((SIZE - height * scale) / 2);

    context.clearRect(0, 0, SIZE, SIZE);

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        for (let z = length - 1; z >= 0; z -= 1) {
          const value = cells[(y * length + z) * width + x];

          if (value !== 0) {
            context.fillStyle = colors[value - 1];
            context.fillRect(
              offsetX + x * scale,
              offsetY + (height - 1 - y) * scale,
              scale,
              scale,
            );
            break;
          }
        }
      }
    }
  }, [preset]);

  return (
    <canvas
      ref={canvasRef}
      className={styles.thumb}
      width={SIZE}
      height={SIZE}
    />
  );
};

export default PresetThumb;
