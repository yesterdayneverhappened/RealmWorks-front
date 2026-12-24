import { defineLabels, pluralRu } from "@/shared/i18n/config";

const en = {
  brand: {
    logo: "RealmWorks",
    homeAriaLabel: "RealmWorks home",
    copyright: "© 2026 RealmWorks · Built for builders, by builders",
  },
  meta: {
    login: {
      title: "Sign in | RealmWorks",
      description: "Sign in to publish builds and download schematics.",
    },
    register: {
      title: "Create account | RealmWorks",
      description: "Create a RealmWorks account and share your first build.",
    },
    verify: {
      title: "Confirm your email | RealmWorks",
      description: "Arrange the blocks from your email to confirm your address.",
    },
  },
  login: {
    prompt: "New here?",
    promptLink: "Sign up",
    eyebrow: "Welcome back",
    title: "Sign in to your realm",
    subtitle:
      "Pick up your builds, saved schematics, and the creators you follow.",
    submit: "Sign in",
    submitting: "Signing in...",
    footerText: "Don't have an account?",
    footerLink: "Sign up",
  },
  register: {
    prompt: "Already a member?",
    promptLink: "Log in",
    eyebrow: "Join the community",
    title: "Build your next chapter",
    subtitle: "A world of inspiration. A place for your creations.",
    terms:
      "By creating an account, you agree to our Terms of Service and Privacy Policy.",
    passwordHint: "Use at least 8 characters, including a number.",
    submit: "Create account",
    submitting: "Creating account...",
    footerText: "Already have an account?",
    footerLink: "Log in",
  },
  verify: {
    eyebrow: "Confirm your email",
    title: "Put the blocks in order",
    subtitle: (email: string) =>
      `We emailed the correct order to ${email}. Drag the blocks so they match.`,
    loadingSubtitle: "Loading your blocks...",
    listLabel: "Blocks to arrange",
    hint: "Drag the blocks into place, or press Tab and use the arrow keys.",
    moveHandle: (name: string, position: number, total: number) =>
      `Move ${name}, position ${position} of ${total}`,
    moved: (name: string, position: number, total: number) =>
      `${name} moved to position ${position} of ${total}.`,
    submit: "Confirm email",
    submitting: "Checking...",
    wrongOrder: (attemptsLeft: number) =>
      `That order doesn't match the email. ${attemptsLeft} ${
        attemptsLeft === 1 ? "attempt" : "attempts"
      } left.`,
    locked:
      "Too many wrong attempts. Send yourself a new set of blocks to try again.",
    expired: "These blocks have expired. Send yourself a new set to try again.",
    resend: "Email me a new set",
    resending: "Sending...",
    resendIn: (seconds: number) => `Email me a new set in ${seconds}s`,
    resent: "A new set of blocks is on its way. Check your inbox.",
    notSent: "We couldn't send the email right now. Try again in a minute.",
    resendLimit: "You've reached today's email limit. Try again tomorrow.",
    notFound: {
      title: "This confirmation link is no longer valid",
      text: "Your email may already be confirmed. Try signing in, or sign in again to get a fresh set of blocks.",
      action: "Go to sign in",
    },
    footerText: "Wrong email address?",
    footerLink: "Create a new account",
  },
  fields: {
    name: {
      label: "Username",
      placeholder: "Choose your builder name",
    },
    email: {
      label: "Email address",
      placeholder: "you@example.com",
    },
    password: {
      label: "Password",
      loginPlaceholder: "Enter your password",
      registerPlaceholder: "Create a password",
      show: "Show password",
      hide: "Hide password",
    },
  },
  errors: {
    login: "We could not sign you in. Check your email and password.",
    register: "We could not create your account. Please try again.",
    password: "Use at least 8 characters, including a number.",
    verify: "We couldn't check the order. Please try again.",
  },
};

export const authLabels = defineLabels({
  en,
  ru: {
    brand: {
      logo: "RealmWorks",
      homeAriaLabel: "Главная RealmWorks",
      copyright: "© 2026 RealmWorks · Сделано строителями для строителей",
    },
    meta: {
      login: {
        title: "Вход | RealmWorks",
        description: "Войдите, чтобы публиковать постройки и скачивать схематики.",
      },
      register: {
        title: "Регистрация | RealmWorks",
        description: "Создайте аккаунт RealmWorks и поделитесь первой постройкой.",
      },
      verify: {
        title: "Подтверждение почты | RealmWorks",
        description: "Расставьте блоки из письма, чтобы подтвердить адрес.",
      },
    },
    login: {
      prompt: "Впервые здесь?",
      promptLink: "Регистрация",
      eyebrow: "С возвращением",
      title: "Вход в ваш мир",
      subtitle: "Ваши постройки, сохранённые схематики и любимые авторы ждут вас.",
      submit: "Войти",
      submitting: "Входим...",
      footerText: "Нет аккаунта?",
      footerLink: "Зарегистрироваться",
    },
    register: {
      prompt: "Уже с нами?",
      promptLink: "Войти",
      eyebrow: "Присоединяйтесь",
      title: "Начните новую главу",
      subtitle: "Мир вдохновения. Место для ваших творений.",
      terms:
        "Создавая аккаунт, вы соглашаетесь с Условиями использования и Политикой конфиденциальности.",
      passwordHint: "Не меньше 8 символов, включая цифру.",
      submit: "Создать аккаунт",
      submitting: "Создаём аккаунт...",
      footerText: "Уже есть аккаунт?",
      footerLink: "Войти",
    },
    verify: {
      eyebrow: "Подтвердите почту",
      title: "Расставьте блоки по порядку",
      subtitle: (email: string) =>
        `Мы отправили правильный порядок на ${email}. Перетащите блоки, чтобы он совпал.`,
      loadingSubtitle: "Загружаем блоки...",
      listLabel: "Блоки для расстановки",
      hint: "Перетаскивайте блоки или нажмите Tab и используйте стрелки.",
      moveHandle: (name: string, position: number, total: number) =>
        `Переместить ${name}, позиция ${position} из ${total}`,
      moved: (name: string, position: number, total: number) =>
        `${name}: позиция ${position} из ${total}.`,
      submit: "Подтвердить почту",
      submitting: "Проверяем...",
      wrongOrder: (attemptsLeft: number) =>
        `Порядок не совпадает с письмом. ${pluralRu(attemptsLeft, "Осталась", "Осталось", "Осталось")} ${attemptsLeft} ${pluralRu(attemptsLeft, "попытка", "попытки", "попыток")}.`,
      locked: "Слишком много неверных попыток. Запросите новый набор блоков.",
      expired: "Срок действия блоков истёк. Запросите новый набор.",
      resend: "Прислать новый набор",
      resending: "Отправляем...",
      resendIn: (seconds: number) => `Новый набор можно запросить через ${seconds} с`,
      resent: "Новый набор блоков уже в пути. Проверьте почту.",
      notSent: "Не удалось отправить письмо. Попробуйте через минуту.",
      resendLimit: "Лимит писем на сегодня исчерпан. Попробуйте завтра.",
      notFound: {
        title: "Ссылка для подтверждения больше не действует",
        text: "Возможно, почта уже подтверждена. Попробуйте войти — при необходимости мы пришлём новый набор блоков.",
        action: "Перейти ко входу",
      },
      footerText: "Ошиблись адресом?",
      footerLink: "Создать новый аккаунт",
    },
    fields: {
      name: {
        label: "Имя пользователя",
        placeholder: "Придумайте имя строителя",
      },
      email: {
        label: "Электронная почта",
        placeholder: "you@example.com",
      },
      password: {
        label: "Пароль",
        loginPlaceholder: "Введите пароль",
        registerPlaceholder: "Придумайте пароль",
        show: "Показать пароль",
        hide: "Скрыть пароль",
      },
    },
    errors: {
      login: "Не удалось войти. Проверьте почту и пароль.",
      register: "Не удалось создать аккаунт. Попробуйте ещё раз.",
      password: "Не меньше 8 символов, включая цифру.",
      verify: "Не удалось проверить порядок. Попробуйте ещё раз.",
    },
  },
});
