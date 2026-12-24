import { defineLabels } from "@/shared/i18n/config";

export const SUGGESTED_TAGS = ["Fantasy", "Sky", "MegaBuild", "SurvivalFriendly"];

export const PREVIEW_COUNTS = {
  likes: 0,
  comments: 0,
  downloads: 0,
};

const en = {
  eyebrow: "New Build",
  title: "Upload a Minecraft Build",
  description:
    "Add screenshots, a schematic file, category, and tags so other creators can discover and download your build.",
  draftStatus: "Draft preview",
  formTitle: "Build Details",
  formDescription:
    "These fields map to the build model: title, description, photos, schematicUrl, category, version, tags, and publish metadata.",
  mediaTitle: "Photos",
  mediaDescription:
    "Upload the main cover image first, then add extra gallery shots.",
  schematicTitle: "Schematic File",
  schematicDescription: "Attach a .schem or .litematic file for downloads.",
  previewTitle: "Live Preview",
  publishChecklistTitle: "Publish Checklist",
  uploadPhotos: "Drop photos here or browse",
  uploadSchematic: "Drop schematic file here or browse",
  publish: "Publish Build",
  publishing: "Publishing...",
  saveDraft: "Save Draft",
  coverHint: "PNG, JPG, or WEBP up to 10MB",
  schematicHint: ".schem, .schematic, or .litematic",
  photoReject: "Some files were skipped. Use PNG, JPG, or WEBP up to 10MB.",
  schematicReject:
    "That file was skipped. Use .schem, .schematic, or .litematic.",
  removeFile: "Remove",
  coverBadge: "Cover",
  metaTitle: "Upload a build | RealmWorks",
  fields: {
    title: "Title",
    titlePlaceholder: "Zephyr Cloud Castle & Gardens",
    description: "Description",
    descriptionPlaceholder:
      "Tell builders what makes this project special, how it was built, and what is included...",
    category: "Category",
    version: "Minecraft version",
    versionPlaceholder: "Select a version",
    tags: "Tags",
    tagsPlaceholder: "Fantasy, Sky, MegaBuild",
  },
  errors: {
    incomplete:
      "Add a title, description, category, Minecraft version, photo, and schematic before publishing.",
    auth: "Sign in to publish a build.",
    publish: "We could not publish this build. Please try again.",
  },
  checklist: {
    photo: "At least one photo",
    details: "Clear title and description",
    category: "Category selected",
    version: "Minecraft version selected",
    schematic: "Schematic file attached",
  },
};

export const uploadBuildLabels = defineLabels({
  en,
  ru: {
    eyebrow: "Новая постройка",
    title: "Загрузить постройку Minecraft",
    description:
      "Добавьте скриншоты, файл схемы, категорию и теги, чтобы другие строители могли найти и скачать вашу постройку.",
    draftStatus: "Черновик",
    formTitle: "О постройке",
    formDescription:
      "Название, описание, фото, файл схемы, категория, версия и теги — всё, что увидят другие игроки.",
    mediaTitle: "Фото",
    mediaDescription:
      "Сначала загрузите главную обложку, затем добавьте дополнительные кадры.",
    schematicTitle: "Файл схемы",
    schematicDescription: "Прикрепите файл .schem или .litematic для скачивания.",
    previewTitle: "Предпросмотр",
    publishChecklistTitle: "Перед публикацией",
    uploadPhotos: "Перетащите фото сюда или выберите файлы",
    uploadSchematic: "Перетащите файл схемы сюда или выберите его",
    publish: "Опубликовать",
    publishing: "Публикуем...",
    saveDraft: "Сохранить черновик",
    coverHint: "PNG, JPG или WEBP до 10 МБ",
    schematicHint: ".schem, .schematic или .litematic",
    photoReject:
      "Часть файлов пропущена. Подойдут PNG, JPG или WEBP до 10 МБ.",
    schematicReject:
      "Файл пропущен. Подойдут .schem, .schematic или .litematic.",
    removeFile: "Удалить",
    coverBadge: "Обложка",
    metaTitle: "Загрузить постройку | RealmWorks",
    fields: {
      title: "Название",
      titlePlaceholder: "Замок в облаках с садами",
      description: "Описание",
      descriptionPlaceholder:
        "Расскажите, чем особенен проект, как он строился и что входит в схему...",
      category: "Категория",
      version: "Версия Minecraft",
      versionPlaceholder: "Выберите версию",
      tags: "Теги",
      tagsPlaceholder: "Fantasy, Sky, MegaBuild",
    },
    errors: {
      incomplete:
        "Перед публикацией добавьте название, описание, категорию, версию Minecraft, фото и файл схемы.",
      auth: "Войдите, чтобы опубликовать постройку.",
      publish: "Не получилось опубликовать постройку. Попробуйте ещё раз.",
    },
    checklist: {
      photo: "Хотя бы одно фото",
      details: "Название и описание",
      category: "Категория выбрана",
      version: "Версия Minecraft выбрана",
      schematic: "Файл схемы прикреплён",
    },
  },
});
