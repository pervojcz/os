import VariantsMap from "~/variants-map";
import circleVariant from "./circle/variant";
import kioskOsVariant from "./kioskos/variant";
import tvOsVariant from "./tvos/variant";
import vpsOsVariant from "./vpsos/variant";

const variants = VariantsMap.builder()
  .variant(circleVariant)
  .variant(tvOsVariant)
  .variant(vpsOsVariant)
  .variant(kioskOsVariant)
  .build();

export default variants;
