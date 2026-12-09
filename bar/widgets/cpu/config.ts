import type { WidgetChecks, WidgetDefaults } from "@bar/defineWidget";
import type { WidgetStyle } from "@bar/types";
import type { IconLabelSettings } from "@components/icon-label/types";

export interface CpuConfig extends WidgetStyle, IconLabelSettings {
	icon: string;
	interval: string;
}

export const defaults: WidgetDefaults<CpuConfig> = {
	icon: "",
	interval: "2s",
};

export const checks: WidgetChecks<CpuConfig> = {};
