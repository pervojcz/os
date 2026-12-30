import variants from "../../variants/variants";

export async function listVariants(args: { nvidia?: boolean; matrix?: boolean }) {
  const result = args.matrix
    ? variants.buildMatrix(args.nvidia)
    : variants.list(args.nvidia);
  console.log(JSON.stringify(result));
}
