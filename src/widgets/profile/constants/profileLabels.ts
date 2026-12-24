import { defineLabels } from "@/shared/i18n/config";

export type ProfileTabId = "my" | "liked" | "collections";

export const PROFILE_TAB_IDS: ProfileTabId[] = ["my", "liked", "collections"];

const en = {
  editProfile: "Edit Profile",
  shareProfile: "Share Profile",
  logout: "Log out",
  tabsAriaLabel: "Profile builds",
  tabs: {
    my: "My Builds",
    liked: "Liked Builds",
    collections: "Saved Collections",
  } as Record<ProfileTabId, string>,
  empty: {
    my: "You have not published a build yet.",
    liked: "No liked builds yet",
    collections: "No saved collections yet",
  } as Record<ProfileTabId, string>,
};

export const profileLabels = defineLabels({
  en,
  ru: {
    editProfile: "Редактировать профиль",
    shareProfile: "Поделиться профилем",
    logout: "Выйти",
    tabsAriaLabel: "Постройки профиля",
    tabs: {
      my: "Мои постройки",
      liked: "Понравившиеся",
      collections: "Коллекции",
    },
    empty: {
      my: "Вы ещё не опубликовали ни одной постройки.",
      liked: "Понравившихся построек пока нет",
      collections: "Сохранённых коллекций пока нет",
    },
  },
});
