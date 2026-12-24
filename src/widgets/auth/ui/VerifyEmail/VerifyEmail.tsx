"use client";

import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getVerificationError,
  resendVerification,
} from "@/entities/users/api/email-verification";
import {
  emailVerificationQueryKey,
  useEmailVerification,
} from "@/entities/users/hooks/useEmailVerification";
import { useAuth } from "@/entities/users/model/AuthProvider";
import type { VerificationChallenge } from "@/entities/users/types/auth";
import { getErrorMessage } from "@/shared/api/get-error-message";
import { useLabels } from "@/shared/i18n";
import Button from "@/shared/ui/Button/Button";
import { authLabels } from "../../constants/authLabels";
import AuthLayout from "../AuthLayout/AuthLayout";
import BlockOrderList from "../BlockOrderList/BlockOrderList";
import styles from "./VerifyEmail.module.scss";

const SKELETON_ROWS = ["one", "two", "three", "four", "five"];

function useSecondsUntil(isoDate: string | null) {
  const target = isoDate ? Date.parse(isoDate) : 0;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (target <= Date.now()) {
      return;
    }

    const timer = window.setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= target) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [target]);

  return Math.max(0, Math.ceil((target - now) / 1000));
}

interface Notice {
  tone: "error" | "info";
  text: string;
}

const VerificationPuzzle = ({
  challenge,
}: {
  challenge: VerificationChallenge;
}) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { confirmEmail } = useAuth();
  const auth = useLabels(authLabels);
  const labels = auth.verify;

  const [blocks, setBlocks] = useState(challenge.blocks);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const resendSeconds = useSecondsUntil(challenge.resendAvailableAt);

  const queryKey = emailVerificationQueryKey(challenge.id);
  const updateChallenge = (patch: Partial<VerificationChallenge>) =>
    queryClient.setQueryData<VerificationChallenge>(queryKey, (current) =>
      current ? { ...current, ...patch } : current,
    );

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setNotice(null);

    try {
      await confirmEmail(
        challenge.id,
        blocks.map((block) => block.id),
      );
      router.push("/");
    } catch (error) {
      const failure = getVerificationError(error);

      if (failure?.code === "WRONG_ORDER") {
        const attemptsLeft = failure.attemptsLeft ?? 0;
        updateChallenge({ attemptsLeft, solvable: attemptsLeft > 0 });
        setNotice({ tone: "error", text: labels.wrongOrder(attemptsLeft) });
      } else if (failure?.code === "CHALLENGE_LOCKED") {
        updateChallenge({ solvable: false });
      } else if (failure?.code === "CHALLENGE_NOT_FOUND") {
        await queryClient.invalidateQueries({ queryKey });
      } else {
        setNotice({
          tone: "error",
          text: getErrorMessage(error, auth.errors.verify),
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setNotice(null);

    try {
      const { emailSent, ...next } = await resendVerification(challenge.id);
      queryClient.setQueryData(queryKey, next);
      setNotice(
        emailSent
          ? { tone: "info", text: labels.resent }
          : { tone: "error", text: labels.notSent },
      );
    } catch (error) {
      const failure = getVerificationError(error);

      if (failure?.resendAvailableAt) {
        updateChallenge({ resendAvailableAt: failure.resendAvailableAt });
      }
      setNotice({
        tone: "error",
        text:
          failure?.code === "RESEND_LIMIT"
            ? labels.resendLimit
            : getErrorMessage(error, labels.notSent),
      });
    } finally {
      setIsResending(false);
    }
  };

  const lockedText =
    challenge.attemptsLeft === 0 ? labels.locked : labels.expired;
  const resendLabel = isResending
    ? labels.resending
    : resendSeconds > 0
      ? labels.resendIn(resendSeconds)
      : labels.resend;

  return (
    <div className={styles.puzzle}>
      {challenge.solvable ? (
        <>
          <p className={styles.hint}>{labels.hint}</p>
          <BlockOrderList
            blocks={blocks}
            onReorder={(next) => {
              setBlocks(next);
              setNotice(null);
            }}
            disabled={isSubmitting}
          />
        </>
      ) : (
        <p className={styles.blocked} role="alert">
          {lockedText}
        </p>
      )}

      {notice ? (
        <p
          className={notice.tone === "error" ? styles.error : styles.info}
          role={notice.tone === "error" ? "alert" : "status"}
        >
          {notice.text}
        </p>
      ) : null}

      {challenge.solvable ? (
        <Button
          fullWidth
          className={styles.submit}
          disabled={isSubmitting}
          onClick={handleSubmit}
        >
          {isSubmitting ? labels.submitting : labels.submit}
        </Button>
      ) : null}

      <Button
        variant="secondary"
        fullWidth
        className={styles.resend}
        disabled={isResending || resendSeconds > 0}
        onClick={handleResend}
      >
        {resendLabel}
      </Button>
    </div>
  );
};

const VerifyEmail = ({ verificationId }: { verificationId: string }) => {
  const query = useEmailVerification(verificationId);
  const challenge = query.data;
  const auth = useLabels(authLabels);
  const labels = auth.verify;

  const footer = (
    <>
      {labels.footerText} <Link href="/register">{labels.footerLink}</Link>
    </>
  );

  const isGone =
    !verificationId ||
    (isAxiosError(query.error) &&
      (query.error.response?.status === 404 ||
        query.error.response?.status === 400));

  if (isGone) {
    return (
      <AuthLayout
        eyebrow={labels.eyebrow}
        title={labels.notFound.title}
        subtitle={labels.notFound.text}
        footer={footer}
      >
        <Link href="/login" className={styles.action}>
          {labels.notFound.action}
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow={labels.eyebrow}
      title={labels.title}
      subtitle={
        challenge ? labels.subtitle(challenge.email) : labels.loadingSubtitle
      }
      footer={footer}
      wide
    >
      {challenge ? (
        <VerificationPuzzle
          key={challenge.blocks.map((block) => block.id).join()}
          challenge={challenge}
        />
      ) : query.error ? (
        <p className={styles.error} role="alert">
          {getErrorMessage(query.error, auth.errors.verify)}
        </p>
      ) : (
        <div className={styles.skeleton} aria-hidden="true">
          {SKELETON_ROWS.map((row) => (
            <span key={row} />
          ))}
        </div>
      )}
    </AuthLayout>
  );
};

export default VerifyEmail;
