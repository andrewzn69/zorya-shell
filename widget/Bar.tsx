import Astal from "gi://Astal?version=4.0";
import type Gdk from "gi://Gdk?version=4.0";
import Gtk from "gi://Gtk?version=4.0";
import { app } from "@lib/app";
import { config } from "@lib/config";
import type { BarLayout } from "@lib/types";
import { isWidgetName, registry } from "./bar/registry";

export function Bar(gdkmonitor: Gdk.Monitor) {
	const { TOP, LEFT, RIGHT } = Astal.WindowAnchor;
	const connector = gdkmonitor.get_connector() ?? "";

	let layoutKey = "*";
	if (Object.hasOwn(config.bar.layouts, connector)) {
		layoutKey = connector;
	}
	const layout = config.bar.layouts[layoutKey];
	if (!layout) {
		return null;
	}

	const renderSlot = (slot: keyof BarLayout) =>
		layout[slot].flatMap((name) => {
			if (!isWidgetName(name)) {
				console.warn(
					`zorya: config.bar.layouts.${layoutKey}.${slot} has unknown widget "${name}", skipping it`,
				);
				return [];
			}
			const { component: Widget } = registry[name];
			return [<Widget monitorConnector={connector} />];
		});

	return (
		<Astal.Window
			anchor={TOP | LEFT | RIGHT}
			application={app}
			class="Bar"
			exclusivity={Astal.Exclusivity.EXCLUSIVE}
			gdkmonitor={gdkmonitor}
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
