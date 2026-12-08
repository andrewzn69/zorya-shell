import { oneOf } from "@lib/checks";
import type {
	DataUnit,
	IconLabelSettings,
	UnitPrefix,
	WidgetStyle,
} from "@lib/types";
import type { WidgetChecks, WidgetDefaults } from "@widget/defineWidget";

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

export const checks: WidgetChecks<NetworkConfig> = {
	unit: oneOf("bytes", "bits"),
	prefix: oneOf("binary", "decimal"),
};
