"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useRegister } from "@/entities/users/hooks/useRegister";
import { getErrorMessage } from "@/shared/api/get-error-message";
import Button from "@/shared/ui/Button/Button";
import TextField from "@/shared/ui/TextField/TextField";
import { authLabels } from "../../constants/authLabels";
import LockIcon from "../icons/LockIcon";
import MailIcon from "../icons/MailIcon";
import UserIcon from "../icons/UserIcon";
import styles from "./RegisterForm.module.scss";

const MIN_PASSWORD_LENGTH = 8;

const RegisterForm = () => {
  const router = useRouter();
  const { mutate, isPending, error } = useRegister();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password.length < MIN_PASSWORD_LENGTH) {
      setValidationError(authLabels.errors.passwordLength);
      return;
    }

    if (password !== confirmPassword) {
      setValidationError(authLabels.errors.passwordMismatch);
      return;
    }

    if (!acceptedTerms) {
      setValidationError(authLabels.errors.terms);
      return;
    }

    setValidationError("");
    mutate({ name, email, password }, { onSuccess: () => router.push("/") });
  };

  const requestError = error
    ? getErrorMessage(error, authLabels.errors.register)
    : "";
  const formError = validationError || requestError;

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <TextField
        label={authLabels.fields.name.label}
        placeholder={authLabels.fields.name.placeholder}
        hint={authLabels.fields.name.hint}
        name="name"
        autoComplete="username"
        required
        value={name}
        onChange={(event) => setName(event.target.value)}
        icon={<UserIcon />}
      />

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

      <div className={styles.grid}>
        <TextField
          label={authLabels.fields.password.label}
          placeholder={authLabels.fields.password.placeholder}
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          icon={<LockIcon />}
        />

        <TextField
          label={authLabels.fields.confirmPassword.label}
          placeholder={authLabels.fields.confirmPassword.placeholder}
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          icon={<LockIcon />}
        />
      </div>

      <label className={styles.checkbox}>
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(event) => setAcceptedTerms(event.target.checked)}
        />
        <span>{authLabels.register.terms}</span>
      </label>

      {formError ? (
        <p className={styles.error} role="alert">
          {formError}
        </p>
      ) : null}

      <Button type="submit" fullWidth disabled={isPending}>
        {isPending ? authLabels.register.submitting : authLabels.register.submit}
      </Button>
    </form>
  );
};

export default RegisterForm;
