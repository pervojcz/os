import { $ } from "bun";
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

  await $`echo -e "\norg.freedesktop.impl.portal.Secret=oo7-portal;gnome-keyring;" >> /usr/share/xdg-desktop-portal/hyprland-portals.conf`;
}
