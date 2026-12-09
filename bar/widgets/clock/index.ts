import { defineWidget } from "@bar/defineWidget";
import { Clock } from "./Clock";
import { checks, defaults } from "./config";

export const clock = defineWidget({ component: Clock, defaults, checks });
