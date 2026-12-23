import type { WidgetChecks, WidgetDefaults } from "@bar/defineWidget";
import type { WidgetStyle } from "@bar/types";
import type { IconLabelSettings } from "@components/icon-label/types";
import type { PopupConfig } from "@components/popup/types";

export interface CpuConfig extends WidgetStyle, IconLabelSettings {
	icon: string;
	interval: string;
	popup: PopupConfig;
}

export const defaults: WidgetDefaults<CpuConfig> = {
	icon: "",
	interval: "2s",
	popup: {},
};

export const checks: WidgetChecks<CpuConfig> = {};
