import { defineWidget } from "@widget/defineWidget";
import { checks, defaults } from "./config";
import { Network } from "./Network";

export const network = defineWidget({ component: Network, defaults, checks });
