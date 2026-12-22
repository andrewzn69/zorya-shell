import Astal from "gi://Astal?version=4.0";
import type Gdk from "gi://Gdk?version=4.0";
import Gtk from "gi://Gtk?version=4.0";
import { app } from "@lib/app";
import type { Config } from "@lib/config";
import type { BarSlot, WidgetsConfig } from "./types";
import { isWidgetName, registry, type WidgetName } from "./widgets/registry";

function renderWidget<K extends WidgetName>(
	name: K,
	widgets: WidgetsConfig,
	monitor: Gdk.Monitor,
	slot: BarSlot,
) {
	const { component: Widget } = registry[name];
	return <Widget barSlot={slot} config={widgets[name]} monitor={monitor} />;
}

export function Bar({
	config,
	monitor,
}: {
	config: Config;
	monitor: Gdk.Monitor;
}) {
	const { TOP, LEFT, RIGHT } = Astal.WindowAnchor;
	const connector = monitor.get_connector() ?? "";

	let layoutKey = "*";
	if (Object.hasOwn(config.bar.layouts, connector)) {
		layoutKey = connector;
	}
	const layout = config.bar.layouts[layoutKey];
	if (!layout) {
		return null;
	}

	const renderSlot = (slot: BarSlot) =>
		layout[slot].flatMap((name) => {
			if (!isWidgetName(name)) {
				console.warn(
					`zorya: config.bar.layouts.${layoutKey}.${slot} has unknown widget "${name}", skipping it`,
				);
				return [];
			}
			return [renderWidget(name, config.widgets, monitor, slot)];
		});

	return (
		<Astal.Window
			anchor={TOP | LEFT | RIGHT}
			application={app}
			class="Bar"
			exclusivity={Astal.Exclusivity.EXCLUSIVE}
			gdkmonitor={monitor}
			name={`bar-${connector}`}
			visible={true}
		>
			<Gtk.CenterBox>
				<Gtk.Box slot="start">{renderSlot("left")}</Gtk.Box>
				<Gtk.Box slot="center">{renderSlot("center")}</Gtk.Box>
				<Gtk.Box slot="end">{renderSlot("right")}</Gtk.Box>
			</Gtk.CenterBox>
		</Astal.Window>
	);
}
