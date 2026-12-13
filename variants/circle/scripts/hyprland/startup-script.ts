import { $ } from "bun";
import { writeFile } from "node:fs/promises";

export async function createStartupScript() {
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
