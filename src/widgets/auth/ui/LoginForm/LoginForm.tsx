"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useAuth } from "@/entities/users/model/AuthProvider";
import { getErrorMessage } from "@/shared/api/get-error-message";
import Button from "@/shared/ui/Button/Button";
import TextField from "@/shared/ui/TextField/TextField";
import { authLabels } from "../../constants/authLabels";
import styles from "./LoginForm.module.scss";

const LoginForm = () => {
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
      setError(requestError);
    } finally {
      setIsPending(false);
    }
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
      />

      <TextField
        label={authLabels.fields.password.label}
        placeholder={authLabels.fields.password.loginPlaceholder}
        type="password"
        name="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      {error ? (
        <p className={styles.error} role="alert">
          {getErrorMessage(error, authLabels.errors.login)}
        </p>
      ) : null}

      <Button type="submit" fullWidth className={styles.submit} disabled={isPending}>
        {isPending ? authLabels.login.submitting : authLabels.login.submit}
      </Button>
    </form>
  );
};

export default LoginForm;
