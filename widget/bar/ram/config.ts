import type { IconLabelSettings, WidgetStyle } from "@lib/types";

export interface RamConfig extends WidgetStyle, IconLabelSettings {
	icon: string;
	interval: string;
	format: "bytes" | "percent";
	show: "used" | "available";
}
