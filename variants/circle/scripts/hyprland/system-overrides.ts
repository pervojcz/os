import { $ } from "bun";
import { mkdir, writeFile } from "node:fs/promises";

export async function runHyperlandSystemOverrides() {
  await $`systemctl --global add-wants graphical-session.target oo7-daemon.service`;
  await $`systemctl --global add-wants hyprland-session.target xdg-desktop-autostart.target`;
  await $`echo -e "\norg.freedesktop.impl.portal.Secret=oo7-portal;gnome-keyring;" >> /usr/share/xdg-desktop-portal/hyprland-portals.conf`;

  const ibusPortalOverrides = "/usr/lib/systemd/user/ibus-portal.service.d";
  await mkdir(ibusPortalOverrides, { recursive: true });
  await writeFile(
    `${ibusPortalOverrides}/skip-on-hyprland.conf`,
    "[Unit]\nConditionEnvironment=!XDG_CURRENT_DESKTOP=Hyprland\n",
    "utf-8",
  );
}
