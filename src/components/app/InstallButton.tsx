import { useI18n } from "../../context/useI18n";
import { usePwaInstall } from "../../context/usePwaInstall";

const InstallButton = () => {
  const { t } = useI18n();
  const { canInstall, install, installed } = usePwaInstall();

  if (installed || !canInstall) {
    return null;
  }

  return (
    <button onClick={() => void install()} type="button">
      {t("install_app")}
    </button>
  );
};

export default InstallButton;
