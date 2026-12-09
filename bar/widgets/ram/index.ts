import { defineWidget } from "@bar/defineWidget";
import { checks, defaults } from "./config";
import { Ram } from "./Ram";

export const ram = defineWidget({ component: Ram, defaults, checks });
