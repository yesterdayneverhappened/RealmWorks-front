"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MINECRAFT_BLOCKS } from "@/entities/schematic/constants/minecraftBlocks";
import { useResourcePacks } from "@/entities/schematic/hooks/useResourcePacks";
import { blockColor } from "@/entities/schematic/lib/block-colors";
import { normalizeBlockName, prettyBlockName } from "@/entities/schematic/lib/block-state";
import { exportModelAsSponge } from "@/entities/schematic/lib/export-schematic";
import BlockPicker from "@/entities/schematic/ui/BlockPicker/BlockPicker";
import SchematicCanvas from "@/entities/schematic/ui/SchematicCanvas/SchematicCanvas";
import { useLabels, useNumberFormat } from "@/shared/i18n";
import { builderHandbookLabels } from "../../constants/builderHandbookLabels";
import { defaultParams, randomParams } from "../../lib/params";
import { gridToModel } from "../../lib/voxel-grid";
import { PRESETS } from "../../model/presets";
import type { CategoryId, ParamDef, Params, ParamValue, Preset } from "../../model/types";
import PresetThumb from "../PresetThumb/PresetThumb";
import styles from "./BuilderHandbook.module.scss";

type Panel = "catalog" | "shape" | "blocks";

const CATEGORIES: CategoryId[] = ["arches", "openings", "domes"];
const STYLES_BY_CATEGORY = Object.fromEntries(
  CATEGORIES.map((category) => [category, PRESETS.filter((item) => item.category === category)]),
) as Record<CategoryId, Preset[]>;
const DEFAULT_STYLES: Record<CategoryId, string> = {
  arches: "pointed-arch",
  openings: "gothic-portal",
  domes: "onion-dome",
};
const PANELS: Panel[] = ["catalog", "shape", "blocks"];
const KNOWN_BLOCKS = new Set([...MINECRAFT_BLOCKS, "air"]);
const BLOCK_SUGGESTIONS = [...MINECRAFT_BLOCKS];
const NO_HIDDEN: ReadonlySet<number> = new Set();
const NO_OVERRIDES: ReadonlyMap<number, string> = new Map();
const toBlockId = (value: string) =>
  value.trim().toLowerCase().replace(/^minecraft:/, "").replace(/\s+/g, "_");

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

interface ParamControlProps {
  def: ParamDef;
  value: ParamValue;
  presetId: string;
  onChange: (value: ParamValue) => void;
}

const ParamControl = ({ def, value, presetId, onChange }: ParamControlProps) => {
  const labels = useLabels(builderHandbookLabels);
  const label = labels.params[def.id] ?? def.id;

  if (def.kind === "toggle") {
    return (
      <label className={styles.toggle}>
        <span>{label}</span>
        <input
          type="checkbox"
          className={styles.switch}
          checked={value === true}
          onChange={(event) => onChange(event.target.checked)}
        />
      </label>
    );
  }

  if (def.kind === "choice") {
    return (
      <fieldset className={styles.field}>
        <legend className={styles.fieldLabel}>{label}</legend>
        <div className={styles.segmented}>
          {def.options.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={value === option}
              className={value === option ? styles.segmentActive : ""}
              onClick={() => onChange(option)}
            >
              {labels.options[option] ?? option}
            </button>
          ))}
        </div>
      </fieldset>
    );
  }

  const numeric = Number(value);
  const hint = def.id === "factor" ? labels.factorHints[presetId] : undefined;

  return (
    <label className={styles.field}>
      <span className={styles.fieldHeader}>
        <span className={styles.fieldLabel}>
          {label}
          {hint ? <span className={styles.fieldHint}>{hint}</span> : null}
        </span>
        <span className={styles.fieldValue}>
          {Number.isInteger(def.step ?? 1) ? numeric : numeric.toFixed(2)}
        </span>
      </span>
      <input
        type="range"
        className={styles.range}
        min={def.min}
        max={def.max}
        step={def.step ?? 1}
        value={numeric}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
};

interface RoleRowProps {
  id: string;
  label: string;
  block: string;
  count: number;
  onChange: (block: string) => void;
}

const RoleRow = ({ id, label, block, count, onChange }: RoleRowProps) => {
  const labels = useLabels(builderHandbookLabels);
  const numberFormat = useNumberFormat();
  const [draft, setDraft] = useState(block);

  useEffect(() => {
    setDraft(block);
  }, [block]);

  const handleChange = (value: string) => {
    setDraft(value);
    const next = toBlockId(value);

    if (KNOWN_BLOCKS.has(next)) {
      onChange(next);
    }
  };

  return (
    <li className={styles.role}>
      <div className={styles.roleHeader}>
        <span className={styles.roleLabel}>{label}</span>
        <span className={styles.roleCount} title={labels.stacks(count)}>
          {numberFormat.format(count)}
          <span className={styles.roleStacks}>{labels.stacks(count)}</span>
        </span>
      </div>
      <BlockPicker
        id={`handbook-role-${id}`}
        value={draft}
        suggestions={BLOCK_SUGGESTIONS}
        placeholder={labels.blockPlaceholder}
        emptyLabel={labels.noMatches}
        maxOptions={Number.POSITIVE_INFINITY}
        listClassName={styles.pickerList}
        onChange={handleChange}
        onSubmit={() => setDraft(block)}
      />
    </li>
  );
};

const BuilderHandbook = () => {
  const labels = useLabels(builderHandbookLabels);
  const numberFormat = useNumberFormat();
  const { library } = useResourcePacks();
  const [category, setCategory] = useState<CategoryId>("arches");
  const [styleByCategory, setStyleByCategory] = useState(DEFAULT_STYLES);
  const [paramsById, setParamsById] = useState<Record<string, Params>>({});
  const [blocksById, setBlocksById] = useState<Record<string, Record<string, string>>>({});
  const [autoRotate, setAutoRotate] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [layer, setLayer] = useState<number | null>(null);
  const [panel, setPanel] = useState<Panel>("shape");
  const [isExporting, setIsExporting] = useState(false);

  const categoryStyles = STYLES_BY_CATEGORY[category];
  const preset =
    categoryStyles.find((item) => item.id === styleByCategory[category]) ?? categoryStyles[0];
  const params = useMemo(
    () => paramsById[preset.id] ?? defaultParams(preset.params),
    [paramsById, preset],
  );
  const blocks = useMemo(
    () => preset.roles.map((role) => blocksById[preset.id]?.[role.id] ?? role.block),
    [blocksById, preset],
  );
  const grid = useMemo(() => preset.build(params), [preset, params]);
  const model = useMemo(() => gridToModel(grid, blocks), [grid, blocks]);
  const text = labels.presets[preset.id];
  const topLayer = model.height;
  const visibleLayer = layer === null ? topLayer : Math.min(layer, topLayer);

  const setParam = (id: string, value: ParamValue) =>
    setParamsById((current) => ({ ...current, [preset.id]: { ...params, [id]: value } }));

  const setBlock = (roleId: string, block: string) =>
    setBlocksById((current) => ({
      ...current,
      [preset.id]: { ...current[preset.id], [roleId]: block },
    }));

  const chooseCategory = (next: CategoryId) => {
    setCategory(next);
    setLayer(null);
    setPanel("shape");
  };

  const chooseStyle = (id: string) => {
    setStyleByCategory((current) => ({ ...current, [category]: id }));
    setLayer(null);
  };

  const resetShape = () => {
    setParamsById((current) => {
      const { [preset.id]: _removed, ...rest } = current;
      return rest;
    });
    setBlocksById((current) => {
      const { [preset.id]: _removed, ...rest } = current;
      return rest;
    });
    setLayer(null);
  };

  const download = async () => {
    setIsExporting(true);

    try {
      const blob = await exportModelAsSponge(model);
      saveBlob(blob, `${preset.id}-${model.width}x${model.height}x${model.length}.schem`);
    } finally {
      setIsExporting(false);
    }
  };

  const visibleParams = preset.params.filter((def) => !def.when || def.when(params));

  return (
    <div className={styles.handbook}>
      <header className={styles.topBar}>
        <Link href="/" className={styles.backLink}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span className={styles.backText}>{labels.back}</span>
        </Link>

        <div className={styles.titleGroup}>
          <h1 className={styles.title}>{labels.title}</h1>
          <span className={styles.meta}>
            {labels.dimensions(model.width, model.height, model.length, model.totalBlocks)}
          </span>
        </div>

        <div className={styles.topActions}>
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
            className={`${styles.toolButton} ${styles.primaryButton}`}
            disabled={isExporting || model.totalBlocks === 0}
            title={labels.exportNote}
            onClick={download}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
            </svg>
            <span>{isExporting ? labels.downloading : labels.download}</span>
          </button>
        </div>
      </header>

      <nav className={styles.tabs} aria-label={labels.title}>
        {PANELS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={panel === name}
            className={`${styles.tab} ${panel === name ? styles.tabActive : ""}`}
            onClick={() => setPanel(name)}
          >
            {labels[name]}
          </button>
        ))}
      </nav>

      <div className={styles.body}>
        <aside
          className={`${styles.catalog} ${panel === "catalog" ? styles.panelOpen : ""}`}
          aria-label={labels.catalog}
        >
          <h2 className={styles.categoryTitle}>{labels.catalog}</h2>
          <ul className={styles.presetList}>
            {CATEGORIES.map((item) => {
              const items = STYLES_BY_CATEGORY[item];
              const current = items.find((style) => style.id === styleByCategory[item]) ?? items[0];
              const isActive = item === category;

              return (
                <li key={item}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.presetCard} ${isActive ? styles.presetCardActive : ""}`}
                    onClick={() => chooseCategory(item)}
                  >
                    <PresetThumb preset={current} />
                    <span className={styles.presetText}>
                      <span className={styles.presetName}>
                        {labels.categories[item].name}
                        <span className={styles.presetCount}>{labels.stylesCount(items.length)}</span>
                      </span>
                      <span className={styles.presetDescription}>
                        {labels.categories[item].description}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className={styles.stage}>
          <SchematicCanvas
            model={model}
            minY={0}
            maxY={visibleLayer - 1}
            hidden={NO_HIDDEN}
            overrides={NO_OVERRIDES}
            highlight={null}
            textures={library}
            autoRotate={autoRotate}
            resetKey={resetKey}
            frameKey={preset.id}
          />

          <div className={styles.stageCaption}>
            <span className={styles.stageName}>{text.name}</span>
            <span className={styles.stageDescription}>{text.description}</span>
          </div>

          <div className={styles.layerBar}>
            <span className={styles.layerLabel}>
              {labels.layer} {visibleLayer} / {topLayer}
            </span>
            <input
              type="range"
              className={styles.range}
              min={1}
              max={topLayer}
              value={visibleLayer}
              aria-label={labels.layer}
              onChange={(event) => {
                const next = Number(event.target.value);
                setLayer(next >= topLayer ? null : next);
              }}
            />
            {layer !== null ? (
              <button type="button" className={styles.linkButton} onClick={() => setLayer(null)}>
                {labels.allLayers}
              </button>
            ) : null}
          </div>

          <p className={styles.controlsHint}>{labels.controlsHint}</p>
        </div>

        <aside className={styles.inspector}>
          <section
            className={`${styles.section} ${panel === "shape" ? styles.panelOpen : ""}`}
            aria-label={labels.shape}
          >
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{labels.shape}</h2>
              <div className={styles.sectionActions}>
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={() =>
                    setParamsById((current) => ({
                      ...current,
                      [preset.id]: randomParams(preset.params),
                    }))
                  }
                >
                  {labels.randomize}
                </button>
                <button type="button" className={styles.linkButton} onClick={resetShape}>
                  {labels.resetShape}
                </button>
              </div>
            </div>

            <label className={styles.styleField}>
              <span className={styles.fieldLabel}>{labels.style}</span>
              <span className={styles.selectWrap}>
                <select
                  className={styles.select}
                  value={preset.id}
                  onChange={(event) => chooseStyle(event.target.value)}
                >
                  {categoryStyles.map((item) => (
                    <option key={item.id} value={item.id}>
                      {labels.presets[item.id].name}
                    </option>
                  ))}
                </select>
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
              <span className={styles.styleDescription}>{text.description}</span>
            </label>

            <div className={styles.fields}>
              {visibleParams.map((def) => (
                <ParamControl
                  key={def.id}
                  def={def}
                  presetId={preset.id}
                  value={params[def.id] ?? def.value}
                  onChange={(value) => setParam(def.id, value)}
                />
              ))}
            </div>
          </section>

          <section
            className={`${styles.section} ${panel === "blocks" ? styles.panelOpen : ""}`}
            aria-label={labels.blocks}
          >
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{labels.blocks}</h2>
              <span className={styles.total}>
                {labels.totalLabel} {numberFormat.format(model.totalBlocks)}
              </span>
            </div>

            <ul className={styles.roles}>
              {preset.roles.map((role, index) => (
                <RoleRow
                  key={`${preset.id}-${role.id}`}
                  id={role.id}
                  label={labels.roles[role.id] ?? role.id}
                  block={blocks[index]}
                  count={model.counts[index + 1] ?? 0}
                  onChange={(block) => setBlock(role.id, block)}
                />
              ))}
            </ul>

            <div className={styles.palette} aria-hidden="true">
              {blocks.map((block, index) => (
                <span
                  key={`${preset.roles[index].id}-${block}`}
                  className={styles.paletteSwatch}
                  style={{ background: blockColor(normalizeBlockName(block)) }}
                  title={prettyBlockName(block)}
                />
              ))}
            </div>

            <p className={styles.note}>{labels.exportNote}</p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default BuilderHandbook;
