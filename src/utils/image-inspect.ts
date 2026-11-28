import { $ } from "bun";
import z from "zod";

const inspectSchema = z.object({
  Name: z.string(),
  Digest: z.string(),
  RepoTags: z.array(z.string()).optional().default([]),
  Labels: z.record(z.string(), z.string().optional()).optional().default({}),
  Layers: z.array(z.string()).optional().default([]),
  LayersData: z
    .array(
      z.object({
        MIMEType: z.string(),
        Digest: z.string(),
        Size: z.number(),
        Annotations: z
          .record(z.string(), z.string().optional())
          .optional()
          .default({}),
      }),
    )
    .optional()
    .default([]),
});

type Inspect = z.infer<typeof inspectSchema>;

export async function inspectImage(image: string, manifestJson?: string) {
  manifestJson ??= await $`skopeo inspect docker://${image}`.text();
  return inspectSchema.parse(JSON.parse(manifestJson));
}

export async function assertBootableImage(inspect: Inspect) {
  const image = inspect.Name;
  const labels = inspect.Labels;

  function checkTruthy(value: string | undefined): boolean {
    return value === "1" || value === "true";
  }

  const isBootcImage = checkTruthy(labels["containers.bootc"]);
  const isBootable = checkTruthy(labels["ostree.bootable"]);

  if (!isBootcImage || !isBootable) {
    throw new Error(
      `The image ${image} is not a bootable image. Please use a bootable image.`,
    );
  }
}

export async function getImageVersions(inspect: Inspect) {
  const labels = inspect.Labels;
  return {
    image: labels["org.opencontainers.image.version"],
    kernel: labels["ostree.linux"],
  };
}
