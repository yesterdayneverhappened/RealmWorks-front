"use client";

import { useState } from "react";
import { MINECRAFT_VERSIONS } from "@/entities/builds/constants/minecraft-versions";
import { categoryName } from "@/entities/categories/constants/categoryLabels";
import type { Category } from "@/entities/categories/types/category";
import { useLabels, useLocale } from "@/shared/i18n";
import {
  SUGGESTED_TAGS,
  uploadBuildLabels,
} from "../../constants/uploadBuildLabels";
import styles from "../UploadBuild/UploadBuild.module.scss";

const DESCRIPTION_MAX_LENGTH = 228;

interface BuildDetailsCardProps {
  title: string;
  description: string;
  categories: Category[];
  selectedCategoryId: string | null;
  version: string;
  selectedTags: string[];
  onTitleChange: (title: string) => void;
  onDescriptionChange: (description: string) => void;
  onCategoryChange: (categoryId: string) => void;
  onVersionChange: (version: string) => void;
  onTagToggle: (tag: string) => void;
  onTagsAdd: (tags: string[]) => void;
}

function tagName(value: string) {
  return value.trim().replace(/^#/, "");
}

const BuildDetailsCard = ({
  title,
  description,
  categories,
  selectedCategoryId,
  version,
  selectedTags,
  onTitleChange,
  onDescriptionChange,
  onCategoryChange,
  onVersionChange,
  onTagToggle,
  onTagsAdd,
}: BuildDetailsCardProps) => {
  const locale = useLocale();
  const labels = useLabels(uploadBuildLabels);
  const [tagDraft, setTagDraft] = useState("");
  const customTags = selectedTags.filter(
    (tag) => !SUGGESTED_TAGS.includes(tag),
  );

  const commitDraft = (raw: string) => {
    const tags = raw
      .split(",")
      .map(tagName)
      .filter((tag) => tag.length > 0);

    if (tags.length === 0) {
      return;
    }

    onTagsAdd(tags);
    setTagDraft("");
  };

  return (
    <section className={styles.card}>
      <div className={styles.sectionHeading}>
        <h2 className={styles.sectionTitle}>{labels.formTitle}</h2>
        <p className={styles.sectionDescription}>
          {labels.formDescription}
        </p>
      </div>

      <label className={styles.field}>
        <span className={styles.label}>{labels.fields.title}</span>
        <input
          className={styles.input}
          type="text"
          value={title}
          placeholder={labels.fields.titlePlaceholder}
          onChange={(event) => onTitleChange(event.target.value)}
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>
          {labels.fields.description}
        </span>
        <textarea
          className={`${styles.input} ${styles.textarea}`}
          value={description}
          maxLength={DESCRIPTION_MAX_LENGTH}
          placeholder={labels.fields.descriptionPlaceholder}
          onChange={(event) => onDescriptionChange(event.target.value)}
        />
      </label>

      <div className={styles.field}>
        <span className={styles.label}>
          {labels.fields.category}
        </span>
        <div className={styles.categoryGrid}>
          {categories.map((category) => {
            const isActive = selectedCategoryId === category.id;

            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isActive}
                className={`${styles.categoryChip} ${
                  isActive ? styles.categoryChipActive : ""
                }`}
                onClick={() => onCategoryChange(category.id)}
              >
                {categoryName(category.slug, category.name, locale)}
              </button>
            );
          })}
        </div>
      </div>

      <label className={styles.field} htmlFor="build-version">
        <span className={styles.label}>
          {labels.fields.version}
        </span>
        <select
          id="build-version"
          className={`${styles.input} ${styles.select}`}
          value={version}
          required
          onChange={(event) => onVersionChange(event.target.value)}
        >
          <option value="" disabled>
            {labels.fields.versionPlaceholder}
          </option>
          {MINECRAFT_VERSIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="build-tags">
          {labels.fields.tags}
        </label>
        <input
          id="build-tags"
          className={styles.input}
          type="text"
          value={tagDraft}
          placeholder={labels.fields.tagsPlaceholder}
          onChange={(event) => {
            const { value } = event.target;

            if (value.includes(",")) {
              commitDraft(value);
              return;
            }

            setTagDraft(value);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") {
              return;
            }

            event.preventDefault();
            commitDraft(tagDraft);
          }}
        />
        <div className={styles.tagSuggestions}>
          {SUGGESTED_TAGS.map((tag) => {
            const isActive = selectedTags.includes(tag);

            return (
              <button
                key={tag}
                type="button"
                aria-pressed={isActive}
                className={`${styles.tagChip} ${
                  isActive ? styles.tagChipActive : ""
                }`}
                onClick={() => onTagToggle(tag)}
              >
                #{tag}
              </button>
            );
          })}
          {customTags.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed
              className={`${styles.tagChip} ${styles.tagChipActive}`}
              onClick={() => onTagToggle(tag)}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BuildDetailsCard;
