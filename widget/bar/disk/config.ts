import type { IconLabelSettings, WidgetStyle } from "@lib/types";

export interface DiskConfig extends WidgetStyle, IconLabelSettings {
	icon: string;
	interval: string;
	format: "bytes" | "percent";
	show: "free" | "used";
	mount: string;
}
