"use client";

import { useState } from "react";
import { uploadBuildLabels } from "../../constants/uploadBuildLabels";
import { type UploadPhoto, uploadFileKey } from "../../types";
import BuildDetailsCard from "../BuildDetailsCard/BuildDetailsCard";
import BuildPreviewCard from "../BuildPreviewCard/BuildPreviewCard";
import PhotosUploadCard from "../PhotosUploadCard/PhotosUploadCard";
import PublishChecklist from "../PublishChecklist/PublishChecklist";
import SchematicUploadCard from "../SchematicUploadCard/SchematicUploadCard";
import UploadBuildHero from "../UploadBuildHero/UploadBuildHero";
import UploadFormActions from "../UploadFormActions/UploadFormActions";
import styles from "./UploadBuild.module.scss";

const UploadBuild = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    uploadBuildLabels.selectedCategory,
  );
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [photos, setPhotos] = useState<UploadPhoto[]>([]);
  const [schematic, setSchematic] = useState<File | null>(null);
  const { checklist } = uploadBuildLabels;
  const checklistItems = [
    { id: "photo", label: checklist.photo, done: photos.length > 0 },
    {
      id: "details",
      label: checklist.details,
      done: title.trim().length > 0 && description.trim().length > 0,
    },
    {
      id: "category",
      label: checklist.category,
      done: selectedCategory.trim().length > 0,
    },
    { id: "schematic", label: checklist.schematic, done: schematic !== null },
  ];

  const toggleTag = (tag: string) => {
    setSelectedTags((current) =>
      current.includes(tag)
        ? current.filter((currentTag) => currentTag !== tag)
        : [...current, tag],
    );
  };

  const addTags = (tags: string[]) => {
    setSelectedTags((current) => {
      const next = [...current];

      for (const tag of tags) {
        const exists = next.some(
          (currentTag) => currentTag.toLowerCase() === tag.toLowerCase(),
        );

        if (!exists) {
          next.push(tag);
        }
      }

      return next;
    });
  };

  const changePhotos = (files: File[]) => {
    setPhotos((current) => {
      const nextIds = new Set(files.map(uploadFileKey));

      for (const photo of current) {
        if (!nextIds.has(photo.id)) {
          URL.revokeObjectURL(photo.url);
        }
      }

      const currentById = new Map(current.map((photo) => [photo.id, photo]));

      return files.map((file) => {
        const id = uploadFileKey(file);

        return (
          currentById.get(id) ?? {
            id,
            file,
            url: URL.createObjectURL(file),
          }
        );
      });
    });
  };

  return (
    <main className={styles.page}>
      <UploadBuildHero />

      <div className={styles.layout}>
        <form
          className={styles.form}
          onSubmit={(event) => event.preventDefault()}
        >
          <BuildDetailsCard
            title={title}
            description={description}
            selectedCategory={selectedCategory}
            selectedTags={selectedTags}
            onTitleChange={setTitle}
            onDescriptionChange={setDescription}
            onCategoryChange={setSelectedCategory}
            onTagToggle={toggleTag}
            onTagsAdd={addTags}
          />
          <PhotosUploadCard photos={photos} onPhotosChange={changePhotos} />
          <SchematicUploadCard file={schematic} onFileChange={setSchematic} />
          <UploadFormActions />
        </form>

        <aside className={styles.sidebar}>
          <BuildPreviewCard
            title={title}
            selectedCategory={selectedCategory}
            selectedTags={selectedTags}
            photos={photos}
          />
          <PublishChecklist items={checklistItems} />
        </aside>
      </div>
    </main>
  );
};

export default UploadBuild;
