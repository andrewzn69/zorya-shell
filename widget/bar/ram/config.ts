import type { IconLabelSettings, WidgetStyle } from "@lib/types";
import type { WidgetDefaults } from "@widget/defineWidget";

export interface RamConfig extends WidgetStyle, IconLabelSettings {
	icon: string;
	interval: string;
	format: "bytes" | "percent";
	show: "used" | "available";
}

export const defaults: WidgetDefaults<RamConfig> = {
	icon: "",
	interval: "2s",
	format: "bytes",
	show: "used",
};
