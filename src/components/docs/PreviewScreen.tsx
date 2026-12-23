"use client";

import { useEffect, useState } from "react";
import { demos } from "@/catalog/demos";
import type { Control } from "@/catalog/types";
import { pickValues, stageBackground } from "@/lib/preview-config";
import { PreviewBoundary } from "./PreviewBoundary";

/** One component filling the window: shown in the device frames and in a new tab. */
export function PreviewScreen({
  name,
  controls,
  fill = false,
}: {
  name: string;
  controls: Control[];
  fill?: boolean;
}) {
  const [values, setValues] = useState(() => pickValues(controls, null));
  const Demo = demos[name];

  useEffect(() => {
    const apply = (config: { values?: unknown }) => {
      setValues(pickValues(controls, config.values));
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
    <div data-testid="preview-screen" className={`@container grid min-h-dvh place-items-center overflow-hidden ${fill ? 'grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] p-0' : 'p-6'} ${stageBackground}`}>
      <PreviewBoundary key={JSON.stringify(values)}>
        <Demo {...values} />
      </PreviewBoundary>
    </div>
  );
}
