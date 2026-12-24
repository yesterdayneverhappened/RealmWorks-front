"use client";

import Link from "next/link";
import { useResourcePacks } from "@/entities/schematic/hooks/useResourcePacks";
import { useSchematic } from "@/entities/schematic/hooks/useSchematic";
import SchematicCanvas from "@/entities/schematic/ui/SchematicCanvas/SchematicCanvas";
import { useLabels, useNumberFormat } from "@/shared/i18n";
import { schematicViewerLabels } from "../../constants/schematicViewerLabels";
import styles from "./SchematicPreview.module.scss";

interface SchematicPreviewProps {
  buildId: string;
  hasSchematic: boolean;
}

const EMPTY_HIDDEN: ReadonlySet<number> = new Set();
const EMPTY_OVERRIDES: ReadonlyMap<number, string> = new Map();
const SchematicPreview = ({ buildId, hasSchematic }: SchematicPreviewProps) => {
  const labels = useLabels(schematicViewerLabels);
  const numberFormat = useNumberFormat();
  const { data, isPending, isError } = useSchematic(buildId, hasSchematic);
  const model = data?.model;
  const { library } = useResourcePacks();

  return (
    <section className={styles.preview} aria-label={labels.previewTitle}>
      {model ? (
        <SchematicCanvas
          model={model}
          minY={0}
          maxY={model.height - 1}
          hidden={EMPTY_HIDDEN}
          overrides={EMPTY_OVERRIDES}
          highlight={null}
          textures={library}
          autoRotate
          enableZoom={false}
        />
      ) : null}

      {!hasSchematic ? (
        <p className={styles.state}>{labels.noSchematic}</p>
      ) : isError ? (
        <p className={styles.state} role="alert">
          {labels.loadError}
        </p>
      ) : isPending ? (
        <div className={styles.loading}>
          <span className={styles.spinner} aria-hidden="true" />
          <span>{labels.loading}</span>
        </div>
      ) : null}

      <div className={styles.header}>
        <span className={styles.badge}>{labels.previewTitle}</span>
        {model ? (
          <span className={styles.meta}>
            {model.width} × {model.height} × {model.length} ·{" "}
            {numberFormat.format(model.totalBlocks)}{" "}
            {labels.blocksSuffix}
          </span>
        ) : null}
      </div>

      {hasSchematic && !isError ? (
        <Link
          href={`/builds/${buildId}/viewer`}
          target="_blank"
          rel="noopener"
          className={styles.openButton}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
          </svg>
          {labels.openViewer}
        </Link>
      ) : null}
    </section>
  );
};

export default SchematicPreview;
