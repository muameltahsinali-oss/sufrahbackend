"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { APP_ENV, RESTAURANT_APP_BASE_PATH } from "./constants";
import { detectAppEnvironment } from "./detect";
import { getClientAppMeta } from "../native/appVersion";

const AppEnvContext = createContext(null);

const defaultValue = {
  env: APP_ENV.WEB,
  isNative: false,
  isRestaurantAppSurface: false,
  platform: "web",
  basePath: RESTAURANT_APP_BASE_PATH,
  appMeta: null,
  ready: false,
};

export function AppEnvProvider({ children, forceAppSurface = false }) {
  const [state, setState] = useState(() => ({
    ...defaultValue,
    ...detectAppEnvironment({ forceAppSurface }),
    ready: typeof window === "undefined" ? false : true,
    appMeta: typeof window === "undefined" ? null : getClientAppMeta(),
  }));

  useEffect(() => {
    const detected = detectAppEnvironment({ forceAppSurface });
    setState({
      ...defaultValue,
      ...detected,
      ready: true,
      appMeta: getClientAppMeta(),
      basePath: RESTAURANT_APP_BASE_PATH,
    });
  }, [forceAppSurface]);

  const value = useMemo(() => state, [state]);

  return <AppEnvContext.Provider value={value}>{children}</AppEnvContext.Provider>;
}

export function useAppEnv() {
  const ctx = useContext(AppEnvContext);
  if (!ctx) {
    return defaultValue;
  }
  return ctx;
}
