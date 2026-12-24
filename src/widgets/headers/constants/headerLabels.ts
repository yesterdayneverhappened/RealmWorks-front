import { defineLabels } from "@/shared/i18n/config";

const en = {
  logo: "RealmWorks",
  homeAriaLabel: "RealmWorks home",
  navigationAriaLabel: "Main navigation",
  searchAriaLabel: "Search",
  upload: "Upload Build",
  profileAriaLabel: "User profile",
  login: "Log in",
  register: "Sign up",
  language: "Language",
  nav: {
    explore: "Explore",
    categories: "Categories",
  },
};

export const headerLabels = defineLabels({
  en,
  ru: {
    logo: "RealmWorks",
    homeAriaLabel: "Главная RealmWorks",
    navigationAriaLabel: "Основная навигация",
    searchAriaLabel: "Поиск",
    upload: "Загрузить постройку",
    profileAriaLabel: "Профиль",
    login: "Войти",
    register: "Регистрация",
    language: "Язык",
    nav: {
      explore: "Обзор",
      categories: "Категории",
    },
  },
});
