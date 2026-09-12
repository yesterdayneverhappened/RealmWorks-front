"use client";

import { useState } from "react";
import { getGoogleAuthUrl } from "@/entities/users/api/google-auth";
import { authLabels } from "../../constants/authLabels";
import GoogleIcon from "../icons/GoogleIcon";
import styles from "./GoogleAuthBlock.module.scss";

interface GoogleAuthBlockProps {
  label: string;
}

const GoogleAuthBlock = ({ label }: GoogleAuthBlockProps) => {
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleClick = () => {
    setIsRedirecting(true);
    window.location.assign(getGoogleAuthUrl());
  };

  return (
    <div className={styles.block}>
      <button
        type="button"
        className={styles.button}
        onClick={handleClick}
        disabled={isRedirecting}
      >
        <GoogleIcon />
        <span>{isRedirecting ? authLabels.google.redirecting : label}</span>
      </button>

      <p className={styles.hint}>{authLabels.google.hint}</p>

      <div className={styles.divider}>
        <span>{authLabels.google.divider}</span>
      </div>
    </div>
  );
};

export default GoogleAuthBlock;
