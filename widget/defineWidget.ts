import type { GnimNode } from "gnim";

export interface WidgetProps {
	monitorConnector: string;
}

export interface WidgetDef {
	component: (props: WidgetProps) => GnimNode;
}

export function defineWidget(def: WidgetDef) {
	return def;
}
