import tools from "~/tools";

export async function installHyprland() {
  await tools.repos.addRepositoryFromCopr("lionheartp/Hyprland");

  await tools.packages.installPackages(
    "hyprland",
    "hyprpolkitagent",
    "xdg-desktop-portal-hyprland",
    "dunst",
    "waybar",
    "hyprpaper",
    "xwaylandvideobridge",
    "hyprscreenshot",
    "hyprpicker",

    "kitty", // temporary
  );
}
