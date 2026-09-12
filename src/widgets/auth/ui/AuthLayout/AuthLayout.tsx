import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { authLabels } from "../../constants/authLabels";
import AuthBackground from "../AuthBackground/AuthBackground";
import styles from "./AuthLayout.module.scss";

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}

const AuthLayout = ({
  eyebrow,
  title,
  subtitle,
  footer,
  children,
}: AuthLayoutProps) => {
  return (
    <div className={styles.root}>
      <AuthBackground />

      <main className={styles.content}>
        <section className={styles.brand}>
          <Link
            href="/"
            className={styles.logo}
            aria-label={authLabels.brand.homeAriaLabel}
          >
            <Image
              src="/icons/logo-cube.svg"
              alt=""
              width={36}
              height={32}
              priority
            />
            <span>{authLabels.brand.logo}</span>
          </Link>

          <span className={styles.brandEyebrow}>{authLabels.brand.eyebrow}</span>
          <h1 className={styles.brandTitle}>{authLabels.brand.title}</h1>
          <p className={styles.brandDescription}>
            {authLabels.brand.description}
          </p>

          <ul className={styles.highlights}>
            {authLabels.brand.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>

          <dl className={styles.stats}>
            {authLabels.brand.stats.map((stat) => (
              <div key={stat.label} className={styles.stat}>
                <dt className={styles.statValue}>{stat.value}</dt>
                <dd className={styles.statLabel}>{stat.label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.panel}>
          <header className={styles.panelHeader}>
            <span className={styles.panelEyebrow}>{eyebrow}</span>
            <h2 className={styles.panelTitle}>{title}</h2>
            <p className={styles.panelSubtitle}>{subtitle}</p>
          </header>

          {children}

          <p className={styles.panelFooter}>{footer}</p>

          <Link href="/" className={styles.backLink}>
            {authLabels.brand.backLink}
          </Link>
        </section>
      </main>
    </div>
  );
};

export default AuthLayout;
