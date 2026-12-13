import { installMainHyprlandPackages } from "./main-packages";
import { installScreepy } from "./screepy";
import { createStartupScript } from "./startup-script";
import { runHyperlandSystemOverrides } from "./system-overrides";

export async function installHyprland() {
  await installMainHyprlandPackages();
  await createStartupScript();
  await runHyperlandSystemOverrides();

  await installScreepy();
}
