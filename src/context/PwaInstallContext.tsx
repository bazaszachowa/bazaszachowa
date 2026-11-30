import { createContext } from "react";

interface PwaInstallContextValue {
  canInstall: boolean;
  install: () => Promise<void>;
  installed: boolean;
}

export const PwaInstallContext = createContext<null | PwaInstallContextValue>(
  null,
);
