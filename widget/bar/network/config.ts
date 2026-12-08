import type {
	DataUnit,
	IconLabelSettings,
	UnitPrefix,
	WidgetStyle,
} from "@lib/types";

export interface NetworkConfig extends WidgetStyle, IconLabelSettings {
	icon: {
		upload: string;
		download: string;
	};
	interval: string;
	unit: DataUnit;
	prefix: UnitPrefix;
}
