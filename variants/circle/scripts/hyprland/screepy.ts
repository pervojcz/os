import tools from "~/tools";

export async function installScreepy() {
  const {
    architecture: { kernel: arch },
  } = await tools.fedora.getFedoraInfo();

  const releases = await tools.github.listReleases("erencanucarr/screepy");
  const asset = releases
    .at(0)
    ?.assets.find((a) => a.name.endsWith(`.${arch}.rpm`));
  if (!asset) throw new Error("Screepy rpm asset not found");

  await tools.packages.installPackages(asset.url);
}
