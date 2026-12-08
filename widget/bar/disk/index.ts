import { defineWidget } from "@widget/defineWidget";
import { checks, defaults } from "./config";
import { Disk } from "./Disk";

export const disk = defineWidget({ component: Disk, defaults, checks });
