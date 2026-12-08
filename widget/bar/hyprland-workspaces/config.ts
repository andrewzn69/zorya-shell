import type { WidgetSpacing, WidgetStyle } from "@lib/types";

export interface HyprlandWorkspacesSpacing extends Partial<WidgetSpacing> {
	buttonSize: number;
	activeWidth: number;
}

export interface HyprlandWorkspacesConfig extends WidgetStyle {
	spacing: HyprlandWorkspacesSpacing;
}
