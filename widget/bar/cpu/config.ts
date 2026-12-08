import type { IconLabelSettings, WidgetStyle } from "@lib/types";
import type { WidgetChecks, WidgetDefaults } from "@widget/defineWidget";

export interface CpuConfig extends WidgetStyle, IconLabelSettings {
	icon: string;
	interval: string;
}

export const defaults: WidgetDefaults<CpuConfig> = {
	icon: "",
	interval: "2s",
};

export const checks: WidgetChecks<CpuConfig> = {};
