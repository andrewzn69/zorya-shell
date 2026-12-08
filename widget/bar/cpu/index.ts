import { defineWidget } from "@widget/defineWidget";
import { Cpu } from "./Cpu";
import { defaults } from "./config";

export const cpu = defineWidget({ component: Cpu, defaults });
