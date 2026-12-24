"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useAuth } from "@/entities/users/model/AuthProvider";
import { getErrorMessage } from "@/shared/api/get-error-message";
import { useLabels } from "@/shared/i18n";
import Button from "@/shared/ui/Button/Button";
import TextField from "@/shared/ui/TextField/TextField";
import { authLabels } from "../../constants/authLabels";
import styles from "./RegisterForm.module.scss";

const MIN_PASSWORD_LENGTH = 8;

function isPasswordValid(password: string) {
  return password.length >= MIN_PASSWORD_LENGTH && /\d/.test(password);
}

const RegisterForm = () => {
  const labels = useLabels(authLabels);
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isPasswordValid(password)) {
      setValidationError(labels.errors.password);
      return;
    }

    setValidationError("");
    setIsPending(true);
    setError(null);

    try {
      const { verificationId } = await register({ name, email, password });
      router.push(`/verify-email?id=${verificationId}`);
    } catch (requestError) {
      setError(requestError);
    } finally {
      setIsPending(false);
    }
  };

  const requestError = error
    ? getErrorMessage(error, labels.errors.register)
    : "";
  const formError = validationError || requestError;

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <TextField
        label={labels.fields.name.label}
        placeholder={labels.fields.name.placeholder}
        name="name"
        autoComplete="username"
        required
        value={name}
        onChange={(event) => setName(event.target.value)}
      />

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
        placeholder={labels.fields.password.registerPlaceholder}
        showPasswordLabel={labels.fields.password.show}
        hidePasswordLabel={labels.fields.password.hide}
        hint={labels.register.passwordHint}
        type="password"
        name="password"
        autoComplete="new-password"
        minLength={MIN_PASSWORD_LENGTH}
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      <p className={styles.terms}>{labels.register.terms}</p>

      {formError ? (
        <p className={styles.error} role="alert">
          {formError}
        </p>
      ) : null}

      <Button type="submit" fullWidth className={styles.submit} disabled={isPending}>
        {isPending
          ? labels.register.submitting
          : labels.register.submit}
      </Button>
    </form>
  );
};

export default RegisterForm;
