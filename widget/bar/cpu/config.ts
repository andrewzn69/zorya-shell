import type { IconLabelSettings, WidgetStyle } from "@lib/types";

export interface CpuConfig extends WidgetStyle, IconLabelSettings {
	icon: string;
	interval: string;
}
