import type { WidgetChecks, WidgetDefaults } from "@bar/defineWidget";
import type { WidgetStyle } from "@bar/types";
import type { IconLabelSettings } from "@components/icon-label/types";
import { oneOf } from "@lib/checks";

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
