"use client";

import { Logo } from "./Logo";

export type PreviewDevice = "desktop" | "phone";

const nav = ["Docs", "Components", "Changelog"];

/** A made-up landing page, there to show how a background looks behind real content. It is not interactive. */
function SamplePage({ device }: { device: PreviewDevice }) {
  const phone = device === "phone";
  return (
    <div
      inert
      aria-hidden="true"
      className="relative size-full text-white select-none"
      style={{ containerType: "inline-size" }}
    >
      <div
        className="flex size-full flex-col justify-between"
        style={{ padding: phone ? "6cqw 7cqw 9cqw" : "4cqw 4.5cqw" }}
      >
        <div>
          {phone && (
            <div className="flex items-center justify-between px-[3cqw] pt-[1cqw] pb-[3cqw] text-[3.6cqw] font-semibold">
              <span>9:41</span>
              <span className="flex items-center gap-[1.4cqw]">
                <span className="flex items-end gap-[0.5cqw]">
                  {[1.4, 2.2, 3, 3.8].map((height) => (
                    <i
                      key={height}
                      className="block w-[0.8cqw] rounded-[1px] bg-white"
                      style={{ height: `${height}cqw` }}
                    />
                  ))}
                </span>
                <i className="block h-[2.8cqw] w-[5.6cqw] rounded-[0.8cqw] border border-white/80" />
              </span>
            </div>
          )}
          <header className="flex items-center justify-between">
            <span
              className="flex items-center gap-2 font-medium"
              style={{
                fontSize: phone ? "4.2cqw" : "clamp(0.75rem, 1.5cqw, 1rem)",
              }}
            >
              <Logo className={phone ? "size-[6cqw]" : "size-5"} />
              Wefik Motion
            </span>
            {phone ? (
              <span
                className="grid place-items-center rounded-[2.2cqw] bg-white/10 backdrop-blur"
                style={{ width: "9.5cqw", height: "9.5cqw" }}
              >
                <span className="grid gap-[1cqw]">
                  {[0, 1, 2].map((line) => (
                    <i
                      key={line}
                      className="block h-px bg-white"
                      style={{ width: "4.2cqw" }}
                    />
                  ))}
                </span>
              </span>
            ) : (
              <>
                <nav
                  className="flex gap-[3.2cqw] text-white/60"
                  style={{ fontSize: "clamp(0.7rem, 1.3cqw, 0.9rem)" }}
                >
                  {nav.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </nav>
                <span
                  className="rounded-lg bg-white font-medium text-black"
                  style={{
                    fontSize: "clamp(0.7rem, 1.25cqw, 0.85rem)",
                    padding: "0.5em 1em",
                  }}
                >
                  Get started
                </span>
              </>
            )}
          </header>
        </div>
        <div
          className={
            phone
              ? "space-y-[3cqw]"
              : "max-w-[56%] space-y-[1.6cqw]"
          }
        >
          <h3
            className="font-semibold tracking-tight"
            style={{
              fontSize: phone ? "8.6cqw" : "clamp(1.6rem, 4.3cqw, 3.2rem)",
              lineHeight: 1.05,
            }}
          >
            Motion you can feel.
          </h3>
          <p
            className="text-white/65"
            style={{
              fontSize: phone ? "3.7cqw" : "clamp(0.7rem, 1.35cqw, 0.95rem)",
              lineHeight: 1.5,
            }}
          >
            Wefik Motion brings movement and character to your interface, one
            copy-paste component at a time.
          </p>
          <div
            className={
              phone
                ? "grid gap-[2.4cqw] pt-[2.5cqw]"
                : "flex gap-[1.2cqw] pt-[1cqw]"
            }
            style={{
              fontSize: phone ? "3.8cqw" : "clamp(0.7rem, 1.3cqw, 0.9rem)",
            }}
          >
            <span
              className="rounded-[3cqw] bg-white text-center font-medium whitespace-nowrap text-black"
              style={{ padding: phone ? "3.2cqw 4cqw" : "0.65em 1.2em" }}
            >
              Start building
            </span>
            <span
              className="rounded-[3cqw] bg-white/10 text-center font-medium whitespace-nowrap backdrop-blur"
              style={{ padding: phone ? "3.2cqw 4cqw" : "0.65em 1.2em" }}
            >
              Browse components
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A background shown the way it would be used: behind a page, in a browser window or on a phone. */
export function ContentPreview({
  device,
  children,
}: {
  device: PreviewDevice;
  children: React.ReactNode;
}) {
  // The background fills its box whatever size the demo gave itself.
  const layer =
    "absolute inset-0 [&>*]:h-full! [&>*]:w-full! [&>*]:rounded-none!";

  if (device === "phone") {
    return (
      <div
        data-testid="phone-frame"
        className="relative aspect-[9/19] h-full max-h-full rounded-[2.4rem] border-[6px] border-[#1d1d20] bg-black shadow-2xl ring-1 ring-white/10"
      >
        <div className="relative size-full overflow-hidden rounded-[1.9rem] bg-[#07060a]">
          <div className={layer}>{children}</div>
          <SamplePage device="phone" />
          <span
            aria-hidden="true"
            className="absolute top-[1.8%] left-1/2 h-[3.2%] w-[28%] -translate-x-1/2 rounded-full bg-black"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-[1.4%] left-1/2 h-[0.5%] w-[34%] -translate-x-1/2 rounded-full bg-white/70"
          />
        </div>
      </div>
    );
  }
  return (
    <div
      data-testid="browser-frame"
      className="flex size-full max-w-5xl flex-col overflow-hidden rounded-xl border border-white/10 bg-[#07060a] shadow-2xl"
    >
      <div className="flex h-8 flex-none items-center border-b border-white/10 bg-[#121214] px-3">
        <span aria-hidden="true" className="flex w-16 gap-1.5">
          {[0, 1, 2].map((dot) => (
            <i key={dot} className="block size-2.5 rounded-full bg-white/15" />
          ))}
        </span>
        <span className="mx-auto w-1/2 min-w-0 truncate rounded-md bg-white/6 py-0.5 text-center text-[11px] text-white/45">
          yourproject.dev
        </span>
        <span className="w-16" />
      </div>
      <div className="relative min-h-0 flex-1">
        <div className={layer}>{children}</div>
        <SamplePage device="desktop" />
      </div>
    </div>
  );
}
