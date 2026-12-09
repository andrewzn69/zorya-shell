import type { WidgetChecks, WidgetDefaults } from "@bar/defineWidget";
import type { WidgetStyle } from "@bar/types";
import type { IconLabelSettings } from "@components/icon-label/types";
import { dateFormat } from "@lib/checks";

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
