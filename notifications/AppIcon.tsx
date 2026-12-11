import Gdk from "gi://Gdk?version=4.0";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";

// symbolic icons take their color from css
function iconName(name: string) {
	const display = Gdk.Display.get_default();
	const symbolic = `${name}-symbolic`;

	if (display && Gtk.IconTheme.get_for_display(display).has_icon(symbolic)) {
		return symbolic;
	}

	return name;
}

export function AppIcon({ icon }: { icon: string }) {
	if (GLib.path_is_absolute(icon)) {
		return <Gtk.Image class="toast-icon" file={icon} />;
	}

	return <Gtk.Image class="toast-icon" iconName={iconName(icon)} />;
}
