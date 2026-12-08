import { defineWidget } from "@widget/defineWidget";
import { Cpu } from "./Cpu";
import { checks, defaults } from "./config";

export const cpu = defineWidget({ component: Cpu, defaults, checks });
