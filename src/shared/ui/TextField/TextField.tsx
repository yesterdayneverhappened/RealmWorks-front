"use client";

import {
  type InputHTMLAttributes,
  type ReactNode,
  useId,
  useState,
} from "react";
import styles from "./TextField.module.scss";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  icon?: ReactNode;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
}

const EyeIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M1.5 9S4.5 3.75 9 3.75 16.5 9 16.5 9 13.5 14.25 9 14.25 1.5 9 1.5 9Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 11.25A2.25 2.25 0 1 0 9 6.75a2.25 2.25 0 0 0 0 4.5Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const EyeOffIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M7.5 3.96A6.6 6.6 0 0 1 9 3.75C13.5 3.75 16.5 9 16.5 9a12.9 12.9 0 0 1-1.9 2.63M4.68 4.68A12.6 12.6 0 0 0 1.5 9s3 5.25 7.5 5.25a6.9 6.9 0 0 0 3.32-.82"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.59 10.59a2.25 2.25 0 0 1-3.18-3.18M2.25 2.25l13.5 13.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const TextField = ({
  label,
  hint,
  error,
  icon,
  showPasswordLabel = "Show password",
  hidePasswordLabel = "Hide password",
  type = "text",
  id,
  className = "",
  ...props
}: TextFieldProps) => {
  const generatedId = useId();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const fieldId = id ?? generatedId;
  const messageId = `${fieldId}-message`;
  const message = error ?? hint;
  const isPassword = type === "password";
  const inputType = isPassword && isPasswordVisible ? "text" : type;

  return (
    <div className={`${styles.field} ${className}`}>
      <label className={styles.label} htmlFor={fieldId}>
        {label}
      </label>

      <div className={`${styles.control} ${error ? styles.controlError : ""}`}>
        {icon ? <span className={styles.icon}>{icon}</span> : null}

        <input
          id={fieldId}
          className={styles.input}
          type={inputType}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            aria-label={isPasswordVisible ? hidePasswordLabel : showPasswordLabel}
            aria-pressed={isPasswordVisible}
          >
            {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        ) : null}
      </div>

      {message ? (
        <span
          id={messageId}
          className={error ? styles.error : styles.hint}
          role={error ? "alert" : undefined}
        >
          {message}
        </span>
      ) : null}
    </div>
  );
};

export default TextField;
