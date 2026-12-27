"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { tr, type Lang } from "@/lib/strings";

/**
 * Chrome 152 and newer have a microphone button of their own. It works even after the user has blocked
 * the microphone, when a page may no longer ask.
 */
export const hasMicButton = () => typeof window !== "undefined" && "HTMLMicrophoneElement" in window;

/** Turns the microphone on: the browser's own button where there is one, or ours, which makes the browser ask. */
export function AllowMic({ lang, onAllowed }: { lang: Lang; onAllowed: () => void }) {
  const place = useRef<HTMLSpanElement>(null);
  const native = hasMicButton();
  const allowed = useEffectEvent(onAllowed);

  useEffect(() => {
    if (!native) return;
    const button = document.createElement("microphone") as HTMLElement & { track?: MediaStreamTrack };
    button.lang = lang; // the browser writes the words itself
    button.className = "usemic";
    button.addEventListener("track", () => {
      button.track?.stop(); // only the permission is wanted here. The call opens the microphone
      allowed();
    });
    const holder = place.current!;
    holder.append(button);
    return () => holder.replaceChildren();
  }, [native, lang]);

  if (native) return <span ref={place} className="micplace" />;

  const ask = () =>
    navigator.mediaDevices?.getUserMedia({ audio: true }).then(
      (stream) => {
        stream.getTracks().forEach((track) => track.stop());
        onAllowed();
      },
      () => {}, // still off, and the screen already says so
    );
  return <button className="go" onClick={() => void ask()}>{tr(lang, "micStep2")}</button>;
}
