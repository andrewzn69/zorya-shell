import { dateFormat } from "@lib/checks";
import type { IconLabelSettings, WidgetStyle } from "@lib/types";
import type { WidgetChecks, WidgetDefaults } from "@widget/defineWidget";

export interface ClockConfig extends WidgetStyle, IconLabelSettings {
	icon: string;
	interval: string;
	format: string;
}

export const defaults: WidgetDefaults<ClockConfig> = {
	icon: "",
	interval: "1s",
	format: "%H:%M",
};

export const checks: WidgetChecks<ClockConfig> = {
	format: dateFormat,
};
