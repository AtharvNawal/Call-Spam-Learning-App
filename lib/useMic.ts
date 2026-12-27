"use client";

import { useEffect, useEffectEvent, useState } from "react";

/**
 * Whether the browser lets this site use the microphone. `null` when the browser does not say.
 * `onAllowed` runs when the user turns it on while the page is open.
 */
export function useMic(onAllowed: () => void): PermissionState | null {
  const [state, setState] = useState<PermissionState | null>(null);
  const allowed = useEffectEvent(onAllowed);

  useEffect(() => {
    let status: PermissionStatus | undefined;
    let gone = false;
    const changed = () => {
      setState(status!.state);
      if (status!.state === "granted") allowed();
    };
    void navigator.permissions?.query({ name: "microphone" as PermissionName }).then(
      (found) => {
        if (gone) return;
        status = found;
        setState(found.state);
        found.addEventListener("change", changed);
      },
      () => {}, // an older browser: the call itself says when the microphone is off
    );
    return () => {
      gone = true;
      status?.removeEventListener("change", changed);
    };
  }, []);

  return state;
}
