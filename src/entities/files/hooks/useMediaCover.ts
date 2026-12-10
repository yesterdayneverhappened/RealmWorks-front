"use client";

import {
  type SyntheticEvent,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { mediaPath, readMedia, writeMedia } from "../lib/media-cache";

const GIVE_UP_AFTER_MS = 4000;

interface MediaCover {
  ratio: number | null;
  showImage: boolean;
  showPlaceholder: boolean;
  ready: boolean;
  onLoad: (event: SyntheticEvent<HTMLImageElement>) => void;
  onError: () => void;
  ref: (node: HTMLImageElement | null) => void;
}

export function useMediaCover(url: string | null | undefined): MediaCover {
  const path = mediaPath(url);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [ratio, setRatio] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const clearTimers = useCallback(() => {
    for (const id of timers.current) {
      window.clearTimeout(id);
    }

    timers.current = [];
  }, []);

  useLayoutEffect(() => {
    clearTimers();

    if (!url || !path) {
      setStatus("failed");
      setRatio(null);
      return;
    }

    const cached = readMedia(path);

    if (cached?.failed) {
      setStatus("failed");
      setRatio(null);
      return;
    }

    const cachedRatio =
      cached?.width && cached?.height ? cached.width / cached.height : null;
    const image = imageRef.current;

    if (image?.complete && image.naturalWidth > 0 && image.naturalHeight > 0) {
      writeMedia(path, {
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
      setRatio(image.naturalWidth / image.naturalHeight);
      setStatus("ready");
      return;
    }

    setStatus("loading");
    setRatio(cachedRatio);
    timers.current = [
      window.setTimeout(() => {
        const image = imageRef.current;

        if (image && image.naturalWidth > 0 && image.naturalHeight > 0) {
          if (path) {
            writeMedia(path, {
              width: image.naturalWidth,
              height: image.naturalHeight,
            });
          }

          setRatio(image.naturalWidth / image.naturalHeight);
          setStatus("ready");
          return;
        }

        if (readMedia(path)?.width) {
          return;
        }

        writeMedia(path, { failed: true });
        setStatus("failed");
      }, GIVE_UP_AFTER_MS),
    ];

    return clearTimers;
  }, [clearTimers, path, url]);

  const settle = useCallback(
    (image: HTMLImageElement) => {
      clearTimers();

      if (image.naturalWidth > 0 && image.naturalHeight > 0) {
        if (path) {
          writeMedia(path, {
            width: image.naturalWidth,
            height: image.naturalHeight,
          });
        }

        setRatio(image.naturalWidth / image.naturalHeight);
        setStatus("ready");
        return;
      }

      if (path) {
        writeMedia(path, { failed: true });
      }

      setStatus("failed");
    },
    [clearTimers, path],
  );

  const onLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    settle(event.currentTarget);
  };

  const onError = () => {
    clearTimers();

    if (path) {
      writeMedia(path, { failed: true });
    }

    setStatus("failed");
  };

  const ref = (node: HTMLImageElement | null) => {
    imageRef.current = node;

    if (
      node?.complete &&
      node.naturalWidth > 0 &&
      node.naturalHeight > 0
    ) {
      settle(node);
    }
  };

  return {
    ratio,
    showImage: Boolean(url) && status !== "failed",
    showPlaceholder: status !== "ready",
    ready: status === "ready",
    onLoad,
    onError,
    ref,
  };
}
