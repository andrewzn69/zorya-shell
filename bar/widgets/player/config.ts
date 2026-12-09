import type { WidgetChecks, WidgetDefaults } from "@bar/defineWidget";
import type { WidgetSpacing, WidgetStyle } from "@bar/types";
import type { IconLabelSettings } from "@components/icon-label/types";

export interface PlayerIcons {
	// name of player's desktop entry
	[entry: string]: string;
	default: string;
	paused: string;
}

export interface PlayerSpacing extends Partial<WidgetSpacing> {
	maxWidth: number;
}

export interface PlayerConfig extends WidgetStyle, IconLabelSettings {
	icon: PlayerIcons;
	spacing: PlayerSpacing;
}

export const defaults: WidgetDefaults<PlayerConfig> = {
	icon: {
		default: "󰝚",
		paused: "󰏤",
		spotify: "󰓇",
		firefox: "󰖟",
		mpv: "󰐍",
	},
	spacing: {
		maxWidth: 300,
	},
};

export const checks: WidgetChecks<PlayerConfig> = {};
