import { defineWidget } from "@widget/defineWidget";
import { Clock } from "./Clock";
import { checks, defaults } from "./config";

export const clock = defineWidget({ component: Clock, defaults, checks });
