import { defineWidget } from "@bar/defineWidget";
import { Cpu } from "./Cpu";
import { checks, defaults } from "./config";

export const cpu = defineWidget({ component: Cpu, defaults, checks });
