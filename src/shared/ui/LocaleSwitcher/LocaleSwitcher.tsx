"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_NAMES,
  LOCALES,
  type Locale,
  useLocale,
} from "@/shared/i18n";
import styles from "./LocaleSwitcher.module.scss";

interface LocaleSwitcherProps {
  ariaLabel: string;
  className?: string;
}

const LocaleSwitcher = ({ ariaLabel, className }: LocaleSwitcherProps) => {
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const choose = (next: Locale) => {
    if (next === locale) return;

    // biome-ignore lint/suspicious/noDocumentCookie: the locale cookie must be readable by the proxy on the next request.
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
    document.documentElement.lang = next;
    startTransition(() => router.refresh());
  };

  return (
    <fieldset
      className={`${styles.switcher} ${isPending ? styles.pending : ""} ${className ?? ""}`}
      aria-label={ariaLabel}
    >
      {LOCALES.map((item) => (
        <button
          key={item}
          type="button"
          lang={item}
          title={LOCALE_NAMES[item]}
          aria-pressed={item === locale}
          className={`${styles.option} ${item === locale ? styles.active : ""}`}
          onClick={() => choose(item)}
        >
          {item.toUpperCase()}
        </button>
      ))}
    </fieldset>
  );
};

export default LocaleSwitcher;
