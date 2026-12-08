import { defineWidget } from "@widget/defineWidget";
import { defaults } from "./config";
import { Ram } from "./Ram";

export const ram = defineWidget({ component: Ram, defaults });
