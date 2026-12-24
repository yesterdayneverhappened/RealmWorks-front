"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { getVerificationError } from "@/entities/users/api/email-verification";
import { useAuth } from "@/entities/users/model/AuthProvider";
import { getErrorMessage } from "@/shared/api/get-error-message";
import { useLabels } from "@/shared/i18n";
import Button from "@/shared/ui/Button/Button";
import TextField from "@/shared/ui/TextField/TextField";
import { authLabels } from "../../constants/authLabels";
import styles from "./LoginForm.module.scss";

const LoginForm = () => {
  const labels = useLabels(authLabels);
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsPending(true);
    setError(null);

    try {
      await login({ email, password });
      router.push("/");
    } catch (requestError) {
      const verification = getVerificationError(requestError);

      if (
        verification?.code === "EMAIL_NOT_VERIFIED" &&
        verification.verificationId
      ) {
        router.push(`/verify-email?id=${verification.verificationId}`);
        return;
      }

      setError(requestError);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <TextField
        label={labels.fields.email.label}
        placeholder={labels.fields.email.placeholder}
        type="email"
        name="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />

      <TextField
        label={labels.fields.password.label}
        placeholder={labels.fields.password.loginPlaceholder}
        showPasswordLabel={labels.fields.password.show}
        hidePasswordLabel={labels.fields.password.hide}
        type="password"
        name="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      {error ? (
        <p className={styles.error} role="alert">
          {getErrorMessage(error, labels.errors.login)}
        </p>
      ) : null}

      <Button type="submit" fullWidth className={styles.submit} disabled={isPending}>
        {isPending ? labels.login.submitting : labels.login.submit}
      </Button>
    </form>
  );
};

export default LoginForm;
