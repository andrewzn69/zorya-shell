import type {
	DataUnit,
	IconLabelSettings,
	UnitPrefix,
	WidgetStyle,
} from "@lib/types";
import type { WidgetDefaults } from "@widget/defineWidget";

export interface NetworkConfig extends WidgetStyle, IconLabelSettings {
	icon: {
		upload: string;
		download: string;
	};
	interval: string;
	unit: DataUnit;
	prefix: UnitPrefix;
}

export const defaults: WidgetDefaults<NetworkConfig> = {
	icon: {
		upload: "󰜷",
		download: "󰜮",
	},
	interval: "2s",
	unit: "bytes",
	prefix: "binary",
};
