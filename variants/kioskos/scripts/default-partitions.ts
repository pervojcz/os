import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import tools from "~/tools";

export async function configureDefaultPartitions() {
  const config: any = await tools.github
    .getFileObjectContent(
      "osbuild/image-builder",
      "/data/distrodefs/fedora/imagetypes.yaml",
    )
    .then(Bun.YAML.parse);

  const partition_table =
    config.image_types["iot-raw-xz"].partition_table.aarch64;

  delete partition_table.uuid;
  partition_table.size = "8 GiB";

  const partitions: any[] = partition_table.partitions;
  delete partition_table.partitions;

  for (const partition of partitions) {
    delete partition.uuid;
  }
  partition_table.partitions = partitions;

  const partitionsConfig = Bun.YAML.stringify(
    { mount_configuration: "units", partition_table },
    undefined,
    2,
  );

  const targetDir = "/usr/lib/image-builder/bootc/variant.d/rpi";
  await mkdir(targetDir, { recursive: true });
  await writeFile(join(targetDir, "disk.yaml"), partitionsConfig, "utf-8");
}
