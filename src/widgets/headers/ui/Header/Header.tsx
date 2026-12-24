"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/entities/users/model/AuthProvider";
import UserAvatar from "@/entities/users/ui/UserAvatar/UserAvatar";
import { useLabels } from "@/shared/i18n";
import { LocaleSwitcher } from "@/shared/ui/LocaleSwitcher";
import { LogoMark } from "@/shared/ui/LogoMark";
import { headerLabels } from "../../constants/headerLabels";
import styles from "./Header.module.scss";

type HeaderNavItem = "explore" | "categories";

const navItems: { href: string; value: HeaderNavItem }[] = [
  { href: "/", value: "explore" },
  { href: "/categories", value: "categories" },
];

const SearchIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M9.16667 15.8333C12.8486 15.8333 15.8333 12.8486 15.8333 9.16667C15.8333 5.48477 12.8486 2.5 9.16667 2.5C5.48477 2.5 2.5 5.48477 2.5 9.16667C2.5 12.8486 5.48477 15.8333 9.16667 15.8333Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17.5 17.5L13.875 13.875"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const UploadIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M8 10.6667V2.66667"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.66667 6L8 2.66667L11.3333 6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.66667 10.6667V12.6667C2.66667 13.403 3.26362 14 4 14H12C12.7364 14 13.3333 13.403 13.3333 12.6667V10.6667"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function avatarSrc(url: string | null | undefined) {
  if (!url) {
    return null;
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return null;
}

const Header = () => {
  const pathname = usePathname();
  const { user, status } = useAuth();
  const labels = useLabels(headerLabels);
  const activeItem: HeaderNavItem | undefined = pathname.startsWith(
    "/categories",
  )
    ? "categories"
    : pathname === "/" || pathname.startsWith("/builds")
      ? "explore"
      : undefined;

  return (
    <header className={styles.header}>
      <Link
        href="/"
        className={styles.logo}
        aria-label={labels.homeAriaLabel}
      >
        <LogoMark />
        <span className={styles.logoText}>{labels.logo}</span>
      </Link>

      <nav className={styles.nav} aria-label={labels.navigationAriaLabel}>
        {navItems.map((item) => (
          <Link
            key={item.value}
            href={item.href}
            className={`${styles.navLink} ${
              activeItem === item.value ? styles.navLinkActive : ""
            }`}
            aria-current={activeItem === item.value ? "page" : undefined}
          >
            {labels.nav[item.value]}
          </Link>
        ))}
      </nav>

      <div className={styles.actions}>
        <LocaleSwitcher ariaLabel={labels.language} />
        <Link
          href="/search"
          className={styles.searchButton}
          aria-label={labels.searchAriaLabel}
        >
          <SearchIcon />
        </Link>

        {status === "authenticated" && user ? (
          <div className={styles.account}>
            <Link href="/upload" className={styles.uploadButton}>
              <UploadIcon />
              <span>{labels.upload}</span>
            </Link>
            <Link
              href="/profile"
              className={styles.profileLink}
              aria-label={labels.profileAriaLabel}
            >
              <UserAvatar
                name={user.name}
                avatarUrl={avatarSrc(user.avatarUrl)}
                size="lg"
                border="soft"
                alt=""
              />
            </Link>
          </div>
        ) : status === "anonymous" ? (
          <div className={styles.account}>
            <Link href="/login" className={styles.accountLink}>
              {labels.login}
            </Link>
            <Link
              href="/register"
              className={`${styles.accountLink} ${styles.accountLinkStrong}`}
            >
              {labels.register}
            </Link>
          </div>
        ) : (
          <span className={styles.accountPlaceholder} aria-hidden="true" />
        )}
      </div>
    </header>
  );
};

export default Header;
