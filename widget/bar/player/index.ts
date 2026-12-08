import { defineWidget } from "@widget/defineWidget";
import { defaults } from "./config";
import { Player } from "./Player";

export const player = defineWidget({ component: Player, defaults });
