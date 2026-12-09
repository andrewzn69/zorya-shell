import Gdk from "gi://Gdk?version=4.0";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import { Bar } from "@bar/Bar";
import { registry } from "@bar/widgets/registry";
import { render } from "@gnim-js/gtk4";
import { app } from "@lib/app";
import { loadConfig } from "@lib/config";
import { loadStyle } from "@lib/style";
import { Notifications } from "@notifications/Notifications";
import type { GnimNode } from "gnim";
import { programArgs, programInvocationName } from "system";

const config = loadConfig(registry);

function applyStyle(display: Gdk.Display) {
	const provider = new Gtk.CssProvider();
	provider.load_from_string(loadStyle(config, registry));
	Gtk.StyleContext.add_provider_for_display(
		display,
		provider,
		Gtk.STYLE_PROVIDER_PRIORITY_USER,
	);
}

function listMonitors(display: Gdk.Display): Gdk.Monitor[] {
	const model = display.get_monitors();
	const monitors: Gdk.Monitor[] = [];
	for (let i = 0; i < model.get_n_items(); i += 1) {
		const monitor = model.get_item(i);
		if (monitor instanceof Gdk.Monitor) {
			monitors.push(monitor);
		}
	}
	return monitors;
}

function windows(monitors: Gdk.Monitor[]): GnimNode[] {
	const result: GnimNode[] = [];
	if (config.bar.enabled) {
		result.push(...monitors.map((monitor) => Bar({ config, monitor })));
	}
	if (config.notifications.enabled) {
		const connector = config.notifications.monitor;
		const monitor = monitors.find((m) => m.get_connector() === connector);
		if (!monitor) {
			console.warn(`monitor "${connector}" not found, falling back to primary`);
		}
		result.push(
			Notifications({
				config: config.notifications,
				monitor: monitor ?? monitors[0],
			}),
		);
	}
	return result;
}

let dispose: (() => void) | undefined;

app.connect("activate", () => {
	if (dispose) {
		return;
	}
	const display = Gdk.Display.get_default();
	if (!display) {
		throw new Error("no display to show zorya on");
	}
	applyStyle(display);
	const monitors = listMonitors(display);
	dispose = render(() => windows(monitors));
});
app.connect("shutdown", () => dispose?.());

// wrapper's preload should not reach sass or other subprocesses
GLib.setenv("LD_PRELOAD", "", true);
app.runAsync([programInvocationName, ...programArgs]);
