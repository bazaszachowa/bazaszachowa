import { type ReactNode, useCallback, useEffect, useState } from "react";

import { PwaInstallContext } from "./PwaInstallContext";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

export const PwaInstallProvider = ({
  children,
}: {
  readonly children: ReactNode;
}) => {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const checkInstalled = () => {
      const standalone = globalThis.matchMedia(
        "(display-mode: standalone)",
      ).matches;

      const iosStandalone =
        (navigator as { standalone?: boolean } & Navigator).standalone === true;

      setInstalled(standalone || iosStandalone);
    };

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };

    const media = globalThis.matchMedia("(display-mode: standalone)");

    checkInstalled();

    globalThis.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt,
    );

    globalThis.addEventListener("appinstalled", handleAppInstalled);

    media.addEventListener("change", checkInstalled);

    return () => {
      globalThis.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );

      globalThis.removeEventListener("appinstalled", handleAppInstalled);

      media.removeEventListener("change", checkInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!installPrompt) {
      return;
    }

    const prompt = installPrompt;

    setInstallPrompt(null);

    await prompt.prompt();

    const choice = await prompt.userChoice;

    if (choice.outcome === "accepted") {
      setInstalled(true);
    }
  }, [installPrompt]);

  return (
    <PwaInstallContext
      value={
        {
          canInstall: installPrompt !== null && !installed,
          install,
          installed,
        } as const
      }
    >
      {children}
    </PwaInstallContext>
  );
};
