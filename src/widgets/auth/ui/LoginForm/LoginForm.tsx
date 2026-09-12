"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useLogin } from "@/entities/users/hooks/useLogin";
import { getErrorMessage } from "@/shared/api/get-error-message";
import Button from "@/shared/ui/Button/Button";
import TextField from "@/shared/ui/TextField/TextField";
import { authLabels } from "../../constants/authLabels";
import LockIcon from "../icons/LockIcon";
import MailIcon from "../icons/MailIcon";
import styles from "./LoginForm.module.scss";

const LoginForm = () => {
  const router = useRouter();
  const { mutate, isPending, error } = useLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    mutate(
      { email, password, remember },
      { onSuccess: () => router.push("/") },
    );
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <TextField
        label={authLabels.fields.email.label}
        placeholder={authLabels.fields.email.placeholder}
        type="email"
        name="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        icon={<MailIcon />}
      />

      <TextField
        label={authLabels.fields.password.label}
        placeholder={authLabels.fields.password.placeholder}
        type="password"
        name="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        icon={<LockIcon />}
      />

      <div className={styles.row}>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          <span>{authLabels.login.remember}</span>
        </label>

        <Link href="/forgot-password" className={styles.link}>
          {authLabels.login.forgotPassword}
        </Link>
      </div>

      {error ? (
        <p className={styles.error} role="alert">
          {getErrorMessage(error, authLabels.errors.login)}
        </p>
      ) : null}

      <Button type="submit" fullWidth disabled={isPending}>
        {isPending ? authLabels.login.submitting : authLabels.login.submit}
      </Button>
    </form>
  );
};

export default LoginForm;
