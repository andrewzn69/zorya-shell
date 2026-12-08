import type { WidgetDef } from "@widget/defineWidget";
import { clock } from "./clock";
import { cpu } from "./cpu";
import { disk } from "./disk";
import { hyprlandWorkspaces } from "./hyprland-workspaces";
import { network } from "./network";
import { player } from "./player";
import { ram } from "./ram";

export const registry = {
	"hyprland-workspaces": hyprlandWorkspaces,
	clock,
	player,
	cpu,
	ram,
	disk,
	network,
} satisfies Record<string, WidgetDef>;

export type WidgetName = keyof typeof registry;

export function isWidgetName(name: string): name is WidgetName {
	return Object.hasOwn(registry, name);
}
