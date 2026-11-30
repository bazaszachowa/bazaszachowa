import { useContext } from "react";

import { PwaInstallContext } from "./PwaInstallContext";

export const usePwaInstall = () => {
  const context = useContext(PwaInstallContext);

  if (!context) {
    throw new Error("usePwaInstall must be used inside PwaInstallProvider");
  }

  return context;
};
