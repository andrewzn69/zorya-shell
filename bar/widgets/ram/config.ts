import type { WidgetChecks, WidgetDefaults } from "@bar/defineWidget";
import type { WidgetStyle } from "@bar/types";
import type { IconLabelSettings } from "@components/icon-label/types";
import { oneOf } from "@lib/checks";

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
