"use client";

import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { createBuild } from "@/entities/builds/api/create-build";
import { getCategories } from "@/entities/categories/api/get-categories";
import { categoryName } from "@/entities/categories/constants/categoryLabels";
import type { Category } from "@/entities/categories/types/category";
import { uploadImage, uploadSchematic } from "@/entities/files/api/upload-file";
import { useAuth } from "@/entities/users/model/AuthProvider";
import { getErrorMessage } from "@/shared/api/get-error-message";
import { useLabels, useLocale } from "@/shared/i18n";
import { revalidateHomeFeed } from "../../actions/revalidate-home";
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
  const router = useRouter();
  const { user } = useAuth();
  const locale = useLocale();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [version, setVersion] = useState("");
  const [photos, setPhotos] = useState<UploadPhoto[]>([]);
  const [schematic, setSchematic] = useState<File | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState("");
  const labels = useLabels(uploadBuildLabels);
  const { checklist } = labels;
  const selectedCategoryItem = categories.find(
    (category) => category.id === selectedCategoryId,
  );
  const selectedCategory = selectedCategoryItem
    ? categoryName(selectedCategoryItem.slug, selectedCategoryItem.name, locale)
    : "";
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
      done: selectedCategoryId !== null,
    },
    { id: "version", label: checklist.version, done: version.length > 0 },
    { id: "schematic", label: checklist.schematic, done: schematic !== null },
  ];
  const canPublish = checklistItems.every((item) => item.done);

  useEffect(() => {
    let active = true;

    getCategories()
      .then((items) => {
        if (!active) {
          return;
        }

        setCategories(items);
        setSelectedCategoryId((current) => current ?? items[0]?.id ?? null);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            getErrorMessage(requestError, labels.errors.publish),
          );
        }
      });

    return () => {
      active = false;
    };
  }, [labels.errors.publish]);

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

  const publishBuild = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isPublishing) {
      return;
    }

    if (!canPublish || !selectedCategoryId || !version || !schematic) {
      setError(labels.errors.incomplete);
      return;
    }

    setIsPublishing(true);
    setError("");

    try {
      const [photoKeys, schematicKey] = await Promise.all([
        Promise.all(photos.map((photo) => uploadImage(photo.file))),
        uploadSchematic(schematic),
      ]);

      await createBuild({
        title: title.trim(),
        description: description.trim(),
        photos: photoKeys,
        schematicUrl: schematicKey,
        categoryId: selectedCategoryId,
        version,
        tags: selectedTags,
        status: "PUBLISHED",
      });

      await revalidateHomeFeed();
      router.push("/");
      router.refresh();
    } catch (requestError) {
      if (isAxiosError(requestError) && requestError.response?.status === 401) {
        setError(labels.errors.auth);
        return;
      }

      setError(getErrorMessage(requestError, labels.errors.publish));
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <main className={styles.page}>
      <UploadBuildHero />

      <div className={styles.layout}>
        <form className={styles.form} onSubmit={publishBuild}>
          <BuildDetailsCard
            title={title}
            description={description}
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            version={version}
            selectedTags={selectedTags}
            onTitleChange={setTitle}
            onDescriptionChange={setDescription}
            onCategoryChange={setSelectedCategoryId}
            onVersionChange={setVersion}
            onTagToggle={toggleTag}
            onTagsAdd={addTags}
          />
          <PhotosUploadCard photos={photos} onPhotosChange={changePhotos} />
          <SchematicUploadCard file={schematic} onFileChange={setSchematic} />
          {error ? (
            <p className={styles.formError} role="alert">
              {error}
            </p>
          ) : null}
          <UploadFormActions isPublishing={isPublishing} />
        </form>

        <aside className={styles.sidebar}>
          <BuildPreviewCard
            title={title}
            authorName={user?.name ?? ""}
            selectedCategory={selectedCategory}
            version={version}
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
