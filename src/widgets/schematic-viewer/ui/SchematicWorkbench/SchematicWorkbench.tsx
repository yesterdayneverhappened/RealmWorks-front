"use client";

import Link from "next/link";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  addResourcePack,
  removeResourcePack,
  useResourcePacks,
} from "@/entities/schematic/hooks/useResourcePacks";
import { useSchematic } from "@/entities/schematic/hooks/useSchematic";
import { blockColor } from "@/entities/schematic/lib/block-colors";
import {
  normalizeBlockName,
  prettyBlockName,
  shortBlockName,
} from "@/entities/schematic/lib/block-state";
import { exportSchematic } from "@/entities/schematic/lib/export-schematic";
import type { SchematicFile } from "@/entities/schematic/types/schematic";
import BlockPicker from "@/entities/schematic/ui/BlockPicker/BlockPicker";
import SchematicCanvas from "@/entities/schematic/ui/SchematicCanvas/SchematicCanvas";
import { useLabels, useNumberFormat } from "@/shared/i18n";
import { COMMON_BLOCKS } from "../../constants/common-blocks";
import {
  type ViewerSection as Section,
  schematicViewerLabels,
} from "../../constants/schematicViewerLabels";
import ControlsHint from "../ControlsHint/ControlsHint";
import SchematicDownloadDialog, {
  type DownloadVariant,
} from "../SchematicDownloadDialog/SchematicDownloadDialog";
import styles from "./SchematicWorkbench.module.scss";

interface SchematicWorkbenchProps {
  buildId: string;
  title: string;
  version: string | null;
  hasSchematic: boolean;
}

type LayerMode = "upTo" | "single";

const SECTIONS: Section[] = ["layers", "block", "textures", "materials", "view"];

const SECTION_ICONS: Record<Section, string> = {
  layers: "M12 3 2 8l10 5 10-5-10-5ZM2 13l10 5 10-5M2 18l10 5 10-5",
  block: "M12 2 3 7v10l9 5 9-5V7l-9-5ZM3 7l9 5 9-5M12 12v10",
  textures: "M4 4h16v16H4zM4 15l5-5 4 4 3-3 4 4M15 8.5h.01",
  materials: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  view: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
};

interface Material {
  name: string;
  indexes: number[];
  count: number;
}

interface Edits {
  hidden: ReadonlySet<string>;
  replacements: ReadonlyMap<string, string>;
}

interface EditHistory {
  past: Edits[];
  present: Edits;
  future: Edits[];
}

const HISTORY_LIMIT = 100;
const EMPTY_EDITS: Edits = { hidden: new Set(), replacements: new Map() };
const NO_NAMES: ReadonlySet<string> = new Set();
function isTyping(target: EventTarget | null) {
  const element = target as HTMLElement | null;

  return Boolean(
    element &&
      (element.tagName === "INPUT" ||
        element.tagName === "TEXTAREA" ||
        element.tagName === "SELECT" ||
        element.isContentEditable),
  );
}

function fileName(title: string, suffix: string, extension: string) {
  const base =
    title
      .trim()
      .replace(/[\\/:*?"<>|]+/g, "")
      .replace(/\s+/g, "-") || "schematic";

  return `${base}${suffix}.${extension}`;
}

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const EyeIcon = ({ open }: { open: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {open ? null : <path d="M3 3l18 18" />}
  </svg>
);

const UndoIcon = ({ redo = false }: { redo?: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={redo ? { transform: "scaleX(-1)" } : undefined}
  >
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
  </svg>
);

const DownloadIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
  </svg>
);

const SectionIcon = ({ section }: { section: Section }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={SECTION_ICONS[section]} />
  </svg>
);

const TexturesPanel = ({ className }: { className: string }) => {
  const labels = useLabels(schematicViewerLabels);
  const numberFormat = useNumberFormat();
  const { status, packs, pending, busy, error } = useResourcePacks();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (file) {
      void addResourcePack(file);
    }
  };

  return (
    <section className={className}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>{labels.texturesTitle}</h2>
        {(busy && pending.length === 0) || status === "loading" ? (
          <span className={styles.spinnerSmall} aria-hidden="true" />
        ) : null}
      </div>

      {packs.length === 0 && pending.length === 0 ? (
        <p className={styles.muted}>{labels.texturesDescription}</p>
      ) : (
        <ul className={styles.packs}>
          {packs.map((pack) => (
            <li key={pack.id} className={styles.pack}>
              <div className={styles.packText}>
                <span className={styles.packName}>{pack.name}</span>
                <span className={styles.packMeta}>
                  {pack.kind === "client" ? labels.texturesClient : labels.texturesPack} ·{" "}
                  {numberFormat.format(pack.textureCount)} {labels.texturesCountSuffix}
                </span>
              </div>
              <button
                type="button"
                className={styles.linkButton}
                disabled={busy}
                onClick={() => void removeResourcePack(pack.id)}
              >
                {labels.texturesRemove}
              </button>
            </li>
          ))}
          {pending.map((pack) => (
            <li key={pack.id} className={styles.pack} aria-busy="true">
              <div className={styles.packText}>
                <span className={styles.packName}>{pack.name}</span>
                <span className={styles.packMeta}>{labels.texturesAdding}</span>
              </div>
              <span className={styles.spinnerSmall} aria-hidden="true" />
            </li>
          ))}
        </ul>
      )}

      {packs.length > 1 ? (
        <p className={styles.mutedSmall}>{labels.texturesLayerHint}</p>
      ) : null}

      {error ? (
        <p className={styles.errorText} role="alert">
          {labels.texturesErrors[error]}
        </p>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept=".jar,.zip"
        className={styles.visuallyHidden}
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleFile}
      />
      <button
        type="button"
        className={styles.secondaryButton}
        disabled={busy || status === "loading"}
        onClick={() => inputRef.current?.click()}
      >
        {pending.length > 0
          ? labels.texturesAdding
          : status === "loading"
            ? labels.texturesLoading
            : labels.texturesAdd}
      </button>
    </section>
  );
};

const Workbench = ({
  title,
  buildId,
  version,
  file,
}: Omit<SchematicWorkbenchProps, "hasSchematic"> & { file: SchematicFile }) => {
  const labels = useLabels(schematicViewerLabels);
  const numberFormat = useNumberFormat();
  const { model } = file;
  const { library } = useResourcePacks();
  const topLayer = model.height;
  const [layer, setLayer] = useState(topLayer);
  const [layerMode, setLayerMode] = useState<LayerMode>("upTo");
  const [history, setHistory] = useState<EditHistory>({
    past: [],
    present: EMPTY_EDITS,
    future: [],
  });
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [replaceDraft, setReplaceDraft] = useState("");
  const [autoRotate, setAutoRotate] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [section, setSection] = useState<Section | null>(null);
  const [showChanges, setShowChanges] = useState(false);

  const { hidden: hiddenNames, replacements } = history.present;

  if (showChanges && replacements.size === 0) {
    setShowChanges(false);
  }
  const panelClass = (name: Section, extra = "") =>
    `${styles.panel} ${section === name ? styles.panelOpen : ""} ${extra}`;
  const toggleSection = (name: Section) =>
    setSection((current) => (current === name ? null : name));
  const stepLayer = (direction: -1 | 1) =>
    setLayer((current) => Math.min(topLayer, Math.max(1, current + direction)));
  const minY = layerMode === "single" ? layer - 1 : 0;
  const maxY = layer - 1;

  const commit = (update: (current: Edits) => Edits) => {
    setHistory((current) => {
      const next = update(current.present);

      if (next === current.present) {
        return current;
      }

      return {
        past: [...current.past, current.present].slice(-HISTORY_LIMIT),
        present: next,
        future: [],
      };
    });
  };

  const undo = () => {
    setHistory((current) => {
      const previous = current.past.at(-1);

      if (!previous) {
        return current;
      }

      return {
        past: current.past.slice(0, -1),
        present: previous,
        future: [current.present, ...current.future],
      };
    });
  };

  const redo = () => {
    setHistory((current) => {
      const [next, ...future] = current.future;

      if (!next) {
        return current;
      }

      return {
        past: [...current.past, current.present],
        present: next,
        future,
      };
    });
  };

  const materials = useMemo(() => {
    const byName = new Map<string, Material>();

    model.palette.forEach((state, index) => {
      const count = model.counts[index];

      if (count === 0 || model.air[index]) {
        return;
      }

      const material = byName.get(state.name) ?? {
        name: state.name,
        indexes: [],
        count: 0,
      };

      material.indexes.push(index);
      material.count += count;
      byName.set(state.name, material);
    });

    return [...byName.values()].sort((left, right) => right.count - left.count);
  }, [model]);

  const indexesByName = useMemo(
    () => new Map(materials.map((material) => [material.name, material.indexes])),
    [materials],
  );

  const hidden = useMemo(
    () =>
      new Set(
        [...hiddenNames].flatMap((name) => indexesByName.get(name) ?? []),
      ) as ReadonlySet<number>,
    [hiddenNames, indexesByName],
  );

  const overrides = useMemo(() => {
    const result = new Map<number, string>();

    for (const [name, replacement] of replacements) {
      for (const index of indexesByName.get(name) ?? []) {
        result.set(index, replacement);
      }
    }

    return result as ReadonlyMap<number, string>;
  }, [replacements, indexesByName]);

  const highlight = useMemo(() => {
    if (selected) {
      return new Set(indexesByName.get(selected) ?? []) as ReadonlySet<number>;
    }

    if (showChanges && overrides.size > 0) {
      return new Set(overrides.keys()) as ReadonlySet<number>;
    }

    return null;
  }, [selected, showChanges, overrides, indexesByName]);

  const materialCounts = useMemo(
    () => new Map(materials.map((material) => [material.name, material.count])),
    [materials],
  );

  const replacedBlockCount = [...replacements.keys()].reduce(
    (total, name) => total + (materialCounts.get(name) ?? 0),
    0,
  );

  const suggestions = useMemo(
    () =>
      [
        ...new Set([
          ...materials.map(({ name }) => shortBlockName(name)),
          ...COMMON_BLOCKS,
        ]),
      ].sort(),
    [materials],
  );

  const query = search.trim().toLowerCase().replace(/\s+/g, "_");
  const visibleMaterials = query
    ? materials.filter(({ name }) =>
        `${name} ${replacements.get(name) ?? ""}`.includes(query),
      )
    : materials;

  const selectedMaterial = selected
    ? materials.find((material) => material.name === selected)
    : undefined;
  const selectedOverride = selected ? replacements.get(selected) : undefined;
  const replaceTarget = normalizeBlockName(replaceDraft);
  const hasChanges = hiddenNames.size > 0 || replacements.size > 0;
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  // biome-ignore lint/correctness/useExhaustiveDependencies: undo and redo only use functional state updates
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target)) {
        return;
      }

      const modifier = event.ctrlKey || event.metaKey;

      if (modifier && event.code === "KeyZ") {
        event.preventDefault();

        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }

        return;
      }

      if (modifier && event.code === "KeyY") {
        event.preventDefault();
        redo();
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setLayer((current) => Math.min(topLayer, current + 1));
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setLayer((current) => Math.max(1, current - 1));
      }

      if (event.key === "Escape") {
        setSelected(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [topLayer]);

  useEffect(() => {
    if (!selected) {
      return;
    }

    document
      .querySelector(`[data-material="${CSS.escape(selected)}"]`)
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected]);

  const select = (name: string | null) => {
    setSelected((current) => (current === name ? null : name));
    setReplaceDraft("");
  };

  const pick = (paletteIndex: number | null) => {
    const name = paletteIndex === null ? null : model.palette[paletteIndex].name;
    select(name);

    if (name && name !== selected) {
      setSection("block");
    }
  };

  const toggleHidden = (name: string) => {
    commit((current) => {
      const next = new Set(current.hidden);

      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }

      return { ...current, hidden: next };
    });
  };

  const applyReplace = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const replacement = normalizeBlockName(replaceDraft);

    if (!selected || !replacement) {
      return;
    }

    commit((current) => {
      if (current.replacements.get(selected) === replacement) {
        return current;
      }

      const next = new Map(current.replacements);

      if (replacement === selected) {
        next.delete(selected);
      } else {
        next.set(selected, replacement);
      }

      return { ...current, replacements: next };
    });
    setReplaceDraft("");
  };

  const undoReplace = (name: string) => {
    commit((current) => {
      const next = new Map(current.replacements);
      next.delete(name);
      return { ...current, replacements: next };
    });
  };

  const resetAll = () => {
    commit((current) =>
      current.hidden.size === 0 && current.replacements.size === 0
        ? current
        : EMPTY_EDITS,
    );
    setSelected(null);
  };

  const download = async (variant: DownloadVariant, removeHidden: boolean) => {
    if (variant === "original") {
      saveBlob(
        new Blob([file.bytes], { type: "application/octet-stream" }),
        fileName(title, "", file.extension),
      );
      return;
    }

    const exported = await exportSchematic(file.bytes, model, {
      replacements,
      removed: removeHidden ? hiddenNames : NO_NAMES,
    });

    saveBlob(exported.blob, fileName(title, "-modified", exported.extension));
  };

  return (
    <div className={styles.workbench}>
      <header className={styles.topBar}>
        <Link href={`/builds/${buildId}`} className={styles.backLink}>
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
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span className={styles.backText}>{labels.backToBuild}</span>
        </Link>

        <div className={styles.titleGroup}>
          <h1 className={styles.title}>{title}</h1>
          <span className={styles.meta}>
            {model.width} × {model.height} × {model.length} ·{" "}
            {numberFormat.format(model.totalBlocks)} {labels.blocksSuffix}
          </span>
          {version ? <span className={styles.version}>{version}</span> : null}
        </div>

        <div className={styles.topActions}>
          <div className={styles.toolGroup}>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={labels.undo}
              title={labels.undoHint}
              disabled={!canUndo}
              onClick={undo}
            >
              <UndoIcon />
            </button>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={labels.redo}
              title={labels.redoHint}
              disabled={!canRedo}
              onClick={redo}
            >
              <UndoIcon redo />
            </button>
          </div>
          <button
            type="button"
            className={`${styles.toolButton} ${styles.desktopOnly} ${autoRotate ? styles.toolButtonActive : ""}`}
            aria-pressed={autoRotate}
            onClick={() => setAutoRotate((current) => !current)}
          >
            {labels.autoRotate}
          </button>
          <button
            type="button"
            className={`${styles.toolButton} ${styles.desktopOnly}`}
            onClick={() => setResetKey((current) => current + 1)}
          >
            {labels.resetView}
          </button>
          <button
            type="button"
            className={`${styles.toolButton} ${styles.downloadButton} ${styles.desktopOnly}`}
            onClick={() => setDownloadOpen(true)}
          >
            <DownloadIcon />
            {labels.download}
          </button>
        </div>
      </header>

      <div className={styles.body}>
        <div className={styles.stage}>
          <SchematicCanvas
            model={model}
            minY={minY}
            maxY={maxY}
            hidden={hidden}
            overrides={overrides}
            highlight={highlight}
            textures={library}
            autoRotate={autoRotate}
            resetKey={resetKey}
            onPick={pick}
            onEdgeTap={stepLayer}
          />
          <ControlsHint />
          {replacements.size > 0 ? (
            <section
              className={`${styles.changes} ${showChanges ? styles.changesActive : ""}`}
              aria-label={labels.changesTitle}
            >
              <div className={styles.changesHeader}>
                <span className={styles.changesDot} aria-hidden="true" />
                <span className={styles.changesSummary}>
                  {labels.changesSummary(
                    replacements.size,
                    numberFormat.format(replacedBlockCount),
                  )}
                </span>
                <button
                  type="button"
                  className={styles.changesAction}
                  aria-pressed={showChanges}
                  onClick={() => {
                    setShowChanges((current) => !current);
                    setSelected(null);
                  }}
                >
                  {showChanges ? labels.changesHide : labels.changesShow}
                </button>
              </div>

              <ul className={styles.changesList}>
                {[...replacements].map(([from, to]) => (
                  <li
                    key={from}
                    className={`${styles.changesItem} ${selected === from ? styles.changesItemSelected : ""}`}
                  >
                    <button
                      type="button"
                      className={styles.changesPair}
                      title={`${prettyBlockName(from)} → ${prettyBlockName(to)}`}
                      onClick={() => select(from)}
                    >
                      <span
                        className={styles.changesSwatch}
                        style={{ background: blockColor(from) }}
                      />
                      <span className={styles.changesName}>{prettyBlockName(from)}</span>
                      <span className={styles.changesArrow} aria-hidden="true">
                        →
                      </span>
                      <span
                        className={styles.changesSwatch}
                        style={{ background: blockColor(to) }}
                      />
                      <span className={styles.changesName}>{prettyBlockName(to)}</span>
                      <span className={styles.changesCount}>
                        {numberFormat.format(materialCounts.get(from) ?? 0)}
                      </span>
                    </button>
                    <button
                      type="button"
                      className={styles.changesUndo}
                      aria-label={`${labels.replaceReset}: ${prettyBlockName(from)}`}
                      title={labels.replaceReset}
                      onClick={() => undoReplace(from)}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <span className={styles.edgeHint} data-side="left" aria-hidden="true">
            −
          </span>
          <span className={styles.edgeHint} data-side="right" aria-hidden="true">
            +
          </span>
          <p className={styles.layerPill} aria-live="polite">
            {labels.layerLabel} {layer} / {topLayer}
          </p>
        </div>

        <aside
          className={`${styles.sidebar} ${section ? styles.sidebarOpen : ""}`}
          aria-label={labels.sections}
        >
          <div className={styles.sheetBar}>
            <span className={styles.sheetTitle}>
              {section ? labels.tabs[section] : ""}
            </span>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={labels.closePanel}
              onClick={() => setSection(null)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <section className={panelClass("layers")}>
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>{labels.layersTitle}</h2>
              <span className={styles.layerValue}>
                {labels.layerLabel} {layer} / {topLayer}
              </span>
            </div>

            <fieldset className={styles.segmented}>
              <legend className={styles.visuallyHidden}>
                {labels.layersTitle}
              </legend>
              <button
                type="button"
                aria-pressed={layerMode === "upTo"}
                className={layerMode === "upTo" ? styles.segmentActive : ""}
                onClick={() => setLayerMode("upTo")}
              >
                {labels.layerUpTo}
              </button>
              <button
                type="button"
                aria-pressed={layerMode === "single"}
                className={layerMode === "single" ? styles.segmentActive : ""}
                onClick={() => setLayerMode("single")}
              >
                {labels.layerOnly}
              </button>
            </fieldset>

            <div className={styles.layerRow}>
              <button
                type="button"
                className={styles.stepButton}
                aria-label={labels.previousLayer}
                disabled={layer <= 1}
                onClick={() => setLayer((current) => Math.max(1, current - 1))}
              >
                −
              </button>
              <input
                type="range"
                className={styles.range}
                min={1}
                max={topLayer}
                value={layer}
                aria-label={labels.layerLabel}
                onChange={(event) => setLayer(Number(event.target.value))}
              />
              <button
                type="button"
                className={styles.stepButton}
                aria-label={labels.nextLayer}
                disabled={layer >= topLayer}
                onClick={() =>
                  setLayer((current) => Math.min(topLayer, current + 1))
                }
              >
                +
              </button>
            </div>

            {layer < topLayer || layerMode === "single" ? (
              <button
                type="button"
                className={styles.linkButton}
                onClick={() => {
                  setLayer(topLayer);
                  setLayerMode("upTo");
                }}
              >
                {labels.showAllLayers}
              </button>
            ) : null}

            <p className={`${styles.mutedSmall} ${styles.mobileOnly}`}>
              {labels.tapHint}
            </p>
          </section>

          <section className={panelClass("view", styles.mobileOnly)}>
            <h2 className={styles.panelTitle}>{labels.viewTitle}</h2>
            <div className={styles.viewActions}>
              <button
                type="button"
                className={`${styles.toolButton} ${autoRotate ? styles.toolButtonActive : ""}`}
                aria-pressed={autoRotate}
                onClick={() => setAutoRotate((current) => !current)}
              >
                {labels.autoRotate}
              </button>
              <button
                type="button"
                className={styles.toolButton}
                onClick={() => setResetKey((current) => current + 1)}
              >
                {labels.resetView}
              </button>
            </div>
          </section>

          <section className={panelClass("block")}>
            <h2 className={styles.panelTitle}>{labels.selectedTitle}</h2>

            {selectedMaterial && selected ? (
              <>
                <div className={styles.selectedRow}>
                  <span
                    className={styles.swatch}
                    style={{
                      background: blockColor(selectedOverride ?? selected),
                    }}
                  />
                  <div className={styles.selectedText}>
                    <span className={styles.selectedName}>
                      {prettyBlockName(selectedOverride ?? selected)}
                    </span>
                    <span className={styles.selectedMeta}>
                      {selectedOverride
                        ? `${labels.replacedPrefix} ${prettyBlockName(selected)} · `
                        : ""}
                      {numberFormat.format(selectedMaterial.count)}{" "}
                      {labels.blocksSuffix}
                    </span>
                  </div>
                </div>

                <form className={styles.replaceForm} onSubmit={applyReplace}>
                  <label className={styles.replaceLabel} htmlFor="replace-block">
                    {labels.replaceWith}
                  </label>
                  {replaceTarget ? (
                    <div className={styles.replacePreview}>
                      <span className={styles.replacePreviewItem}>
                        <span
                          className={styles.swatch}
                          style={{
                            background: blockColor(selectedOverride ?? selected),
                          }}
                        />
                        <span className={styles.replacePreviewName}>
                          {prettyBlockName(selectedOverride ?? selected)}
                        </span>
                      </span>
                      <span className={styles.replacePreviewArrow} aria-hidden="true">
                        →
                      </span>
                      <span className={styles.replacePreviewItem}>
                        <span
                          className={styles.swatch}
                          style={{ background: blockColor(replaceTarget) }}
                        />
                        <span className={styles.replacePreviewName}>
                          {prettyBlockName(replaceTarget)}
                        </span>
                      </span>
                    </div>
                  ) : null}
                  <div className={styles.replaceRow}>
                    <BlockPicker
                      id="replace-block"
                      value={replaceDraft}
                      suggestions={suggestions}
                      placeholder={labels.replacePlaceholder}
                      emptyLabel={labels.replaceNoMatches}
                      onChange={setReplaceDraft}
                    />
                    <button
                      type="submit"
                      className={styles.primaryButton}
                      disabled={!replaceDraft.trim()}
                    >
                      {labels.replaceApply}
                    </button>
                  </div>
                </form>

                <div className={styles.selectedActions}>
                  {selectedOverride ? (
                    <button
                      type="button"
                      className={styles.linkButton}
                      onClick={() => undoReplace(selected)}
                    >
                      {labels.replaceReset}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={styles.linkButton}
                    onClick={() => toggleHidden(selected)}
                  >
                    {hiddenNames.has(selected) ? labels.showBlock : labels.hideBlock}
                  </button>
                  <button
                    type="button"
                    className={styles.linkButton}
                    onClick={() => select(null)}
                  >
                    {labels.clearSelection}
                  </button>
                </div>
              </>
            ) : (
              <p className={styles.muted}>{labels.selectHint}</p>
            )}
          </section>

          <TexturesPanel className={panelClass("textures")} />

          <section className={panelClass("materials", styles.materialsPanel)}>
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>{labels.materialsTitle}</h2>
              {hasChanges ? (
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={resetAll}
                >
                  {labels.resetAll}
                </button>
              ) : null}
            </div>

            <input
              type="search"
              className={styles.input}
              value={search}
              placeholder={labels.materialsSearch}
              aria-label={labels.materialsSearch}
              onChange={(event) => setSearch(event.target.value)}
            />

            <ul className={styles.materials}>
              {visibleMaterials.map(({ name, count }) => {
                const override = replacements.get(name);
                const isHidden = hiddenNames.has(name);
                const isSelected = selected === name;

                return (
                  <li
                    key={name}
                    data-material={name}
                    className={`${styles.material} ${isSelected ? styles.materialSelected : ""} ${
                      isHidden ? styles.materialHidden : ""
                    } ${override ? styles.materialReplaced : ""}`}
                  >
                    <button
                      type="button"
                      className={styles.materialMain}
                      aria-pressed={isSelected}
                      onClick={() => select(name)}
                    >
                      <span
                        className={styles.swatch}
                        style={{ background: blockColor(override ?? name) }}
                      />
                      <span className={styles.materialName}>
                        {prettyBlockName(override ?? name)}
                        {override ? (
                          <span className={styles.materialWas}>
                            {labels.replacedPrefix} {prettyBlockName(name)}
                          </span>
                        ) : null}
                      </span>
                      <span className={styles.materialCount}>
                        {numberFormat.format(count)}
                      </span>
                    </button>
                    <button
                      type="button"
                      className={styles.eyeButton}
                      aria-label={`${isHidden ? labels.showBlock : labels.hideBlock} ${prettyBlockName(name)}`}
                      aria-pressed={isHidden}
                      onClick={() => toggleHidden(name)}
                    >
                      <EyeIcon open={!isHidden} />
                    </button>
                  </li>
                );
              })}
            </ul>

            {visibleMaterials.length === 0 ? (
              <p className={styles.muted}>{labels.noMaterials}</p>
            ) : null}
          </section>
        </aside>
      </div>

      <nav className={styles.dock} aria-label={labels.sections}>
        {SECTIONS.map((name) => (
          <button
            key={name}
            type="button"
            className={`${styles.dockButton} ${section === name ? styles.dockButtonActive : ""}`}
            aria-pressed={section === name}
            onClick={() => toggleSection(name)}
          >
            <span className={styles.dockIcon}>
              <SectionIcon section={name} />
              {name === "block" && selected ? (
                <span className={styles.dockDot} aria-hidden="true" />
              ) : null}
            </span>
            {labels.tabs[name]}
          </button>
        ))}
      </nav>

      <SchematicDownloadDialog
        open={downloadOpen}
        originalExtension={file.extension}
        modifiedExtension={model.format === "litematic" ? "litematic" : "schem"}
        replacementCount={replacements.size}
        hiddenCount={hiddenNames.size}
        onClose={() => setDownloadOpen(false)}
        onDownload={download}
      />
    </div>
  );
};

const SchematicWorkbench = ({
  buildId,
  title,
  version,
  hasSchematic,
}: SchematicWorkbenchProps) => {
  const labels = useLabels(schematicViewerLabels);
  const { data, isPending, isError } = useSchematic(buildId, hasSchematic);

  if (data) {
    return (
      <Workbench buildId={buildId} title={title} version={version} file={data} />
    );
  }

  return (
    <div className={`${styles.workbench} ${styles.centered}`}>
      {hasSchematic && isPending ? (
        <div className={styles.loading}>
          <span className={styles.spinner} aria-hidden="true" />
          <span>{labels.loading}</span>
        </div>
      ) : (
        <p className={styles.stateText} role={isError ? "alert" : undefined}>
          {hasSchematic ? labels.loadError : labels.noSchematic}
        </p>
      )}
      <Link href={`/builds/${buildId}`} className={styles.backLink}>
        {labels.backToBuild}
      </Link>
    </div>
  );
};

export default SchematicWorkbench;
