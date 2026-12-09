import type { WidgetChecks, WidgetDefaults } from "@bar/defineWidget";
import type { WidgetSpacing, WidgetStyle } from "@bar/types";

export interface HyprlandWorkspacesSpacing extends Partial<WidgetSpacing> {
	buttonSize: number;
	activeWidth: number;
}

export interface HyprlandWorkspacesConfig extends WidgetStyle {
	spacing: HyprlandWorkspacesSpacing;
}

export const defaults: WidgetDefaults<HyprlandWorkspacesConfig> = {
	spacing: {
		buttonSize: 14,
		activeWidth: 36,
	},
};

export const checks: WidgetChecks<HyprlandWorkspacesConfig> = {};
