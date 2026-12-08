import type Gdk from "gi://Gdk?version=4.0";
import type { Check } from "@lib/checks";
import type { IconLabelSettings } from "@lib/types";
import type { GnimNode } from "gnim";

export interface WidgetProps<C> {
	config: C;
	monitor: Gdk.Monitor;
}

export type WidgetDefaults<C> = Omit<C, keyof IconLabelSettings>;

export type WidgetChecks<C> = Partial<Record<keyof C, Check>>;

export interface WidgetDef<C> {
	component: (props: WidgetProps<C>) => GnimNode;
	defaults: WidgetDefaults<C>;
	checks: WidgetChecks<C>;
}

export function defineWidget<C>(def: WidgetDef<C>) {
	return def;
}
