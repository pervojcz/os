import { $ } from "bun";
import { exists, readFile, writeFile } from "node:fs/promises";
import tools from ".";

export async function installNvidiaDrivers() {
  const script = "/tmp/akmods-rpms/ublue-os/nvidia-install.sh";
  if (!(await exists(script))) return;

  const os = await tools.formats.osrelease.readOsReleaseFile();
  const variant = os.get("VARIANT_ID") ?? os.get("ID") ?? "unknown";

  await $`${script}`.env({ ...process.env, IMAGE_NAME: variant });

  const autostart = "/etc/xdg/autostart/nvidia-settings-load.desktop";
  if (await exists(autostart)) {
    const desktopEntry = await readFile(autostart, "utf-8");
    const execLine =
      'Exec=sh -c "if [ -e /dev/nvidia0 ] && [ -f ~/.nvidia-settings-rc ]; then exec /usr/bin/nvidia-settings --load-config-only; fi"';
    await writeFile(autostart, desktopEntry.replace(/^Exec=.*$/m, execLine));
  }

  await tools.dracut.rebuildInitramfs();
}
