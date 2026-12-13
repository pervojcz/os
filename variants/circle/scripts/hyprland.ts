import { $ } from "bun";
import { writeFile } from "node:fs/promises";
import tools from "~/tools";

export async function installHyprland() {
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

  await $`systemctl --global add-wants graphical-session.target oo7-daemon.service`;
  await $`systemctl --global add-wants hyprland-session.target xdg-desktop-autostart.target`;
  await $`echo -e "\norg.freedesktop.impl.portal.Secret=oo7-portal;gnome-keyring;" >> /usr/share/xdg-desktop-portal/hyprland-portals.conf`;

  await createStartupScript();
}

async function createStartupScript() {
  const script = `
#!/bin/bash

if [[ -x \${SHELL:-} ]] &&
    [[ \${SHELL##*/} != nologin && \${SHELL##*/} != false ]] &&
    grep -Fxq -- "$SHELL" /etc/shells; then
  exec -l "$SHELL" -c 'exec /usr/bin/start-hyprland'
fi

exec /usr/bin/start-hyprland
  `.trim();

  const scriptPathOriginal = "/usr/bin/start-hyprland";
  const scriptPath = `${scriptPathOriginal}-wrapper`;

  await writeFile(scriptPath, script, "utf-8");
  await $`chmod +x ${scriptPath}`;

  await $`sed -i "s/${scriptPathOriginal.replaceAll("/", "\\/")}/${scriptPath.replaceAll("/", "\\/")}/g" /usr/share/wayland-sessions/hyprland.desktop`;
}
