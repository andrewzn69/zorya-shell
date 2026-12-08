import type { IconLabelSettings, WidgetStyle } from "@lib/types";

export interface ClockConfig extends WidgetStyle, IconLabelSettings {
	icon: string;
	interval: string;
	format: string;
}
