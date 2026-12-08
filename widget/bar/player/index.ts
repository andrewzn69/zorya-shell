import { defineWidget } from "@widget/defineWidget";
import { checks, defaults } from "./config";
import { Player } from "./Player";

export const player = defineWidget({ component: Player, defaults, checks });
