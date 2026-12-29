import type { Variant } from "./define-variant";

export default class VariantsMap {
  private constructor(private variants: Record<string, Variant>) {}

  static builder() {
    const variants: Record<string, Variant> = {};

    const builder = {} as {
      variant: (variant: Variant) => typeof builder;
      build: () => VariantsMap;
    };

    builder.variant = (variant: Variant) => {
      if (variant.name in variants) {
        throw new Error(`Variant ${variant.name} already exists`);
      }

      variants[variant.name] = variant;
      return builder;
    };

    builder.build = () => new VariantsMap(variants);

    return builder;
  }

  get(variantName?: string) {
    if (!variantName || !(variantName in this.variants)) return null;
    return this.variants[variantName];
  }

  list(nvidiaOnly = false) {
    return Object.values(this.variants)
      .filter((variant) => (nvidiaOnly ? variant.nvidia : true))
      .map((variant) => variant.name);
  }

  buildMatrix(nvidiaOnly = false) {
    return Object.values(this.variants).flatMap((variant) => {
      const architectures = new Set(
        variant.architectures ?? (["x86_64"] as const),
      );
      return Array.from(architectures, (architecture) => ({
        variant: variant.name,
        architecture,
        multiArch: architectures.size > 1,
        nvidia: architecture == "x86_64" && !!variant.nvidia,
      })).filter((target) => (nvidiaOnly ? target.nvidia : true));
    });
  }
}
