import { $ } from "bun";
import tools from "~/tools";

export async function createGnomeOverrides() {
  await tools.gschema.createGschemaOverride(
    "custom.gnome",
    {
      schema: "org.gnome.mutter",
      overrides: {
        "center-new-windows": "true",
      },
    },
    {
      schema: "org.gnome.desktop.interface",
      overrides: {
        "font-name": "'Geist 11'",
        "document-font-name": "'Geist 11'",
        "monospace-font-name": "'Geist Mono 10'",
      },
    },
  );

  await removeGnomeSoftwarePlugins(
    "fedora-pkgdb-collections", // Fedora upgrades
    "dkms", // local kernel-module key enrollment flow
  );
}

function removeGnomeSoftwarePlugins(...plugins: string[]) {
  return Promise.all(
    plugins.map(async (plugin) => {
      const pluginFile = `libgs_plugin_${plugin}.so`;
      return await $`rm -f /usr/lib64/gnome-software/plugins-*/${pluginFile}`;
    }),
  );
}
