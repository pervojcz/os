import { $ } from "bun";
import z from "zod";

const inspectSchema = z.array(
  z.object({
    Id: z.string(),
    Digest: z.string(),
    RepoTags: z.array(z.string()).optional().default([]),
    Architecture: z.string(),
    Size: z.number(),
    Labels: z.record(z.string(), z.string().optional()).optional().default({}),
    NamesHistory: z.array(z.string()).optional().default([]),
  }),
);

type Inspect = z.infer<typeof inspectSchema>;
type InspectEntry = Inspect[number];

export async function inspectImage(image: string, manifestJson?: string) {
  manifestJson ??= await $`podman inspect ${image}`.text();
  return inspectSchema.parse(JSON.parse(manifestJson));
}

export function getFirstInspectEntry(inspect: Inspect) {
  const entry = inspect.at(0);
  if (!entry) throw new Error("No inspect entries found");
  return entry;
}

export function getImageName(entry: InspectEntry) {
  return entry.RepoTags.at(0) ?? entry.NamesHistory.at(0) ?? entry.Id;
}

export async function assertBootableImage(entry: InspectEntry) {
  const image = getImageName(entry);
  const labels = entry.Labels;

  function checkTruthy(value: string | undefined): boolean {
    return ["1", "true"].includes((value ?? "").toLowerCase());
  }

  const isBootcImage = checkTruthy(labels["containers.bootc"]);
  const isBootable = checkTruthy(labels["ostree.bootable"]);

  if (!isBootcImage || !isBootable) {
    throw new Error(
      `The image ${image} is not a bootable image. Please use a bootable image.`,
    );
  }
}

export async function getImageVersions(entry: InspectEntry) {
  return {
    image: entry.Labels["org.opencontainers.image.version"],
    kernel: entry.Labels["ostree.linux"],
  };
}
