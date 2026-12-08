import { oneOf } from "@lib/checks";
import type { IconLabelSettings, WidgetStyle } from "@lib/types";
import type { WidgetChecks, WidgetDefaults } from "@widget/defineWidget";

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

export const checks: WidgetChecks<RamConfig> = {
	format: oneOf("bytes", "percent"),
	show: oneOf("used", "available"),
};
