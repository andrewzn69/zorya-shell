import type Gdk from "gi://Gdk?version=4.0";
import type { GnimNode } from "gnim";

export interface WidgetProps<C> {
	config: C;
	monitor: Gdk.Monitor;
}

export interface WidgetDef<C> {
	component: (props: WidgetProps<C>) => GnimNode;
}

export function defineWidget<C>(def: WidgetDef<C>) {
	return def;
}
