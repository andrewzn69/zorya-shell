import { defineWidget } from "@widget/defineWidget";
import { Clock } from "./Clock";
import { defaults } from "./config";

export const clock = defineWidget({ component: Clock, defaults });
