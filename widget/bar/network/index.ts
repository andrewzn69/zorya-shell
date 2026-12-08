import { defineWidget } from "@widget/defineWidget";
import { defaults } from "./config";
import { Network } from "./Network";

export const network = defineWidget({ component: Network, defaults });
