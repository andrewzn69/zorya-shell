import { oneOf } from "@lib/checks";
import type { IconLabelSettings, WidgetStyle } from "@lib/types";
import type { WidgetChecks, WidgetDefaults } from "@widget/defineWidget";

export interface DiskConfig extends WidgetStyle, IconLabelSettings {
	icon: string;
	interval: string;
	format: "bytes" | "percent";
	show: "free" | "used";
	mount: string;
}

export const defaults: WidgetDefaults<DiskConfig> = {
	icon: "󰋊",
	interval: "2s",
	format: "bytes",
	show: "free",
	mount: "/",
};

export const checks: WidgetChecks<DiskConfig> = {
	format: oneOf("bytes", "percent"),
	show: oneOf("free", "used"),
};
