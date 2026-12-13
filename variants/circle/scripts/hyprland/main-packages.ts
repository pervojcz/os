import tools from "~/tools";

export async function installMainHyprlandPackages() {
  await tools.repos.addRepositoryFromCopr("lionheartp/Hyprland");

  await tools.packages.installPackages(
    "hyprland",
    "hyprpolkitagent",
    "xdg-desktop-portal-hyprland",
    "hyprland-guiutils",
    "dunst",
    "waybar",
    "hyprpaper",
    "hyprscreenshot",
    "hyprpicker",
    "kanshi",
    "wlr-randr",
  );
}
