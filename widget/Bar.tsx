import Astal from "gi://Astal?version=4.0";
import type Gdk from "gi://Gdk?version=4.0";
import Gtk from "gi://Gtk?version=4.0";
import { app } from "@lib/app";
import { config } from "@lib/config";
import { Clock } from "./bar/clock/Clock";
import { Cpu } from "./bar/cpu/Cpu";
import { Disk } from "./bar/disk/Disk";
import { HyprlandWorkspaces } from "./bar/hyprland-workspaces/HyprlandWorkspaces";
import { Network } from "./bar/network/Network";
import { Ram } from "./bar/ram/Ram";
import { Spotify } from "./bar/spotify/Spotify";

export function Bar(gdkmonitor: Gdk.Monitor) {
	const { TOP, LEFT, RIGHT } = Astal.WindowAnchor;
	const connector = gdkmonitor.get_connector() ?? "";

	const layout = config.bar.layouts[connector] ?? config.bar.layouts["*"];
	if (!layout) {
		return null;
	}

	const renderSlot = (names: string[]) =>
		names.flatMap((name) => {
			switch (name) {
				case "hyprland-workspaces":
					return [<HyprlandWorkspaces monitorConnector={connector} />];
				case "clock":
					return [<Clock />];
				case "spotify":
					return [<Spotify />];
				case "cpu":
					return [<Cpu />];
				case "ram":
					return [<Ram />];
				case "disk":
					return [<Disk />];
				case "network":
					return [<Network />];
				default:
					return [];
			}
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
				<Gtk.Box slot="start">{renderSlot(layout.left)}</Gtk.Box>
				<Gtk.Box slot="center">{renderSlot(layout.center)}</Gtk.Box>
				<Gtk.Box slot="end">{renderSlot(layout.right)}</Gtk.Box>
			</Gtk.CenterBox>
		</Astal.Window>
	);
}
