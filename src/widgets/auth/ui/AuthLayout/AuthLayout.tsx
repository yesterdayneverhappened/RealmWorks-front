import type { ReactNode } from "react";
import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { authLabels } from "../../constants/authLabels";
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
    <PageBackdrop>
      <main className={styles.main}>
        <header className={styles.welcome}>
          <span className={styles.eyebrow}>{eyebrow}</span>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.subtitle}>{subtitle}</p>
        </header>

        <section className={styles.card}>
          {children}
          <p className={styles.footer}>{footer}</p>
        </section>

        <p className={styles.copyright}>{authLabels.brand.copyright}</p>
      </main>
    </PageBackdrop>
  );
};

export default AuthLayout;
