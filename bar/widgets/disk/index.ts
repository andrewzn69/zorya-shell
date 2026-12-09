import { defineWidget } from "@bar/defineWidget";
import { checks, defaults } from "./config";
import { Disk } from "./Disk";

export const disk = defineWidget({ component: Disk, defaults, checks });
