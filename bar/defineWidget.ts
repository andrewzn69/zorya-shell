import type Gdk from "gi://Gdk?version=4.0";
import type { IconLabelSettings } from "@components/icon-label/types";
import type { PopupConfig } from "@components/popup/types";
import type { Check } from "@lib/checks";
import type { GnimNode } from "gnim";
import type { BarSlot, WidgetStyle } from "./types";

// shared popup keys come from widgets."*".popup, only widget's own ones go here
type OwnPopupDefaults<C> = C extends { popup: infer P }
	? { popup: Omit<P, keyof PopupConfig> }
	: unknown;

export type BaseWidgetConfig = WidgetStyle & Partial<IconLabelSettings>;

export interface WidgetProps<C> {
	config: C;
	monitor: Gdk.Monitor;
	barSlot: BarSlot;
}

export type WidgetDefaults<C> = Omit<C, keyof IconLabelSettings | "popup"> &
	OwnPopupDefaults<C>;

export type WidgetChecks<C> = Partial<Record<keyof C, Check>>;

export interface WidgetDef<C extends BaseWidgetConfig> {
	component: (props: WidgetProps<C>) => GnimNode;
	defaults: WidgetDefaults<C>;
	checks: WidgetChecks<C>;
}

export function defineWidget<C extends BaseWidgetConfig>(def: WidgetDef<C>) {
	return def;
}
