import { $ } from "bun";

export async function runHyperlandSystemOverrides() {
  await $`systemctl --global add-wants graphical-session.target oo7-daemon.service`;
  await $`systemctl --global add-wants hyprland-session.target xdg-desktop-autostart.target`;
  await $`echo -e "\norg.freedesktop.impl.portal.Secret=oo7-portal;gnome-keyring;" >> /usr/share/xdg-desktop-portal/hyprland-portals.conf`;
}
