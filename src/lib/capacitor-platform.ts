"use client";

import { Capacitor } from "@capacitor/core";
import { useEffect, useLayoutEffect, useState } from "react";

export type CapacitorPlatformName = "android" | "ios" | "web";

export type CapacitorPlatformInfo = {
  /** Conservative SSR value: becomes accurate before the first browser paint. */
  platform: CapacitorPlatformName;
  isNative: boolean;
  isAndroid: boolean;
  isIOS: boolean;
  /** False during SSR / the first render, true once the runtime is known. */
  ready: boolean;
};

const WEB_PLATFORM: CapacitorPlatformInfo = {
  platform: "web",
  isNative: false,
  isAndroid: false,
  isIOS: false,
  ready: false,
};

/** Avoid React's useLayoutEffect warning during server rendering. */
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Single source of truth for "are we inside the Android app?".
 *
 * Capacitor.isNativePlatform() is the authority; Capacitor.getPlatform() only
 * labels which native runtime it is. The web value is used for SSR so server
 * and client markup agree, then corrected before paint on a real device.
 */
export function useCapacitorPlatform(): CapacitorPlatformInfo {
  const [info, setInfo] = useState<CapacitorPlatformInfo>(WEB_PLATFORM);

  useIsomorphicLayoutEffect(() => {
    const platform = Capacitor.getPlatform();
    const isNative = Capacitor.isNativePlatform();
    const normalized: CapacitorPlatformName =
      platform === "android" || platform === "ios" ? platform : "web";

    setInfo({
      platform: normalized,
      isNative,
      isAndroid: isNative && normalized === "android",
      isIOS: isNative && normalized === "ios",
      ready: true,
    });
  }, []);

  return info;
}

/** Non-React helper for modules that need a one-off runtime check. */
export function isNativeRuntime(): boolean {
  return typeof window !== "undefined" && Capacitor.isNativePlatform();
}
