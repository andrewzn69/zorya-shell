import type { WidgetsConfig } from "@lib/types";
import type { WidgetDef } from "@widget/defineWidget";
import { clock } from "./clock";
import { cpu } from "./cpu";
import { disk } from "./disk";
import { hyprlandWorkspaces } from "./hyprland-workspaces";
import { network } from "./network";
import { player } from "./player";
import { ram } from "./ram";

const widgets = {
	"hyprland-workspaces": hyprlandWorkspaces,
	clock,
	player,
	cpu,
	ram,
	disk,
	network,
};

export type WidgetName = keyof typeof widgets;

export type Registry = { [K in WidgetName]: WidgetDef<WidgetsConfig[K]> };

export const registry: Registry = widgets;

export function isWidgetName(name: string): name is WidgetName {
	return Object.hasOwn(registry, name);
}
