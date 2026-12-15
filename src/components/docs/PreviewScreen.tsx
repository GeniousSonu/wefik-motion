"use client";

import { useEffect, useState } from "react";
import { demos } from "@/catalog/demos";
import type { Control } from "@/catalog/types";
import {
  asPreviewTheme,
  backgrounds,
  isBackground,
  pickValues,
  type Background,
  type PreviewTheme,
} from "@/lib/preview-config";
import { PreviewBoundary } from "./PreviewBoundary";

/** One component filling the window: shown in the device frames and in a new tab. */
export function PreviewScreen({
  name,
  controls,
}: {
  name: string;
  controls: Control[];
}) {
  const [values, setValues] = useState(() => pickValues(controls, null));
  const [background, setBackground] = useState<Background>("grid");
  const [theme, setTheme] = useState<PreviewTheme>(null);
  const Demo = demos[name];

  useEffect(() => {
    const apply = (config: {
      values?: unknown;
      background?: unknown;
      theme?: unknown;
    }) => {
      setTheme(asPreviewTheme(config.theme));
      setValues(pickValues(controls, config.values));
      if (isBackground(config.background)) setBackground(config.background);
    };
    const onMessage = (event: MessageEvent) => {
      if (
        event.origin === location.origin &&
        event.source === window.parent &&
        event.data?.type === "wefik:preview"
      )
        apply(event.data);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "wefik:ready" }, location.origin);
    // A new tab carries the settings in its address.
    queueMicrotask(() => {
      try {
        if (location.hash.length > 1)
          apply(JSON.parse(decodeURIComponent(location.hash.slice(1))));
      } catch {
        // An address edited by hand keeps the defaults.
      }
    });
    return () => window.removeEventListener("message", onMessage);
  }, [controls]);

  return (
    <div
      data-testid="preview-screen"
      data-background={background}
      className={`grid min-h-dvh place-items-center overflow-hidden p-6 ${backgrounds[background]}`}
    >
      <div data-testid="theme-scope" className={`contents ${theme ?? ""}`}>
        <PreviewBoundary key={JSON.stringify(values)}>
          <Demo {...values} />
        </PreviewBoundary>
      </div>
    </div>
  );
}
