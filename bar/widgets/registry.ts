import type { WidgetDef } from "@bar/defineWidget";
import { clock } from "./clock";
import { cpu } from "./cpu";
import { disk } from "./disk";
import { hyprlandWorkspaces } from "./hyprland-workspaces";
import { network } from "./network";
import { player } from "./player";
import { ram } from "./ram";
import type { ConfigByWidget } from "./widgetConfigs";

export const registry: Registry = {
	"hyprland-workspaces": hyprlandWorkspaces,
	clock,
	player,
	cpu,
	ram,
	disk,
	network,
};

export type WidgetName = keyof ConfigByWidget;

export type Registry = { [K in WidgetName]: WidgetDef<ConfigByWidget[K]> };

export function isWidgetName(name: string): name is WidgetName {
	return Object.hasOwn(registry, name);
}
