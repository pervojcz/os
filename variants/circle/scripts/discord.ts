import tools from "~/tools";

export async function installDiscord() {
  const {
    architecture: { nodejs: arch },
  } = await tools.fedora.getFedoraInfo();

  const url = new URL(
    "https://discord.com/api/downloads/distributions/app/installers/latest",
  );
  url.searchParams.set("channel", "stable");
  url.searchParams.set("platform", "linux");
  url.searchParams.set("arch", arch);
  url.searchParams.set("format", "rpm");

  await tools.packages.installPackages(url.href);
}
