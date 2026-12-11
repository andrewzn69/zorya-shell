import type Notifd from "gi://AstalNotifd";
import Gdk from "gi://Gdk?version=4.0";
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";

function fileExists(path: string) {
	return GLib.file_test(path, GLib.FileTest.EXISTS);
}

// symbolic icons take their color from css
function iconName(name: string) {
	const display = Gdk.Display.get_default();
	const symbolic = `${name}-symbolic`;

	if (display && Gtk.IconTheme.get_for_display(display).has_icon(symbolic)) {
		return symbolic;
	}

	return name;
}

// picture isn't measured as an overlay child and can't stretch toast
function Thumbnail({ path, size }: { path: string; size: number }) {
	return (
		<Gtk.Overlay
			class="toast-image"
			overflow={Gtk.Overflow.HIDDEN}
			valign={Gtk.Align.START}
		>
			<Gtk.Box heightRequest={size} widthRequest={size} />
			<Gtk.Picture
				contentFit={Gtk.ContentFit.COVER}
				file={Gio.File.new_for_path(path)}
				slot="overlay"
			/>
		</Gtk.Overlay>
	);
}

export function AppIcon({ icon }: { icon: string }) {
	if (GLib.path_is_absolute(icon)) {
		return <Gtk.Image class="toast-icon" file={icon} />;
	}

	return <Gtk.Image class="toast-icon" iconName={iconName(icon)} />;
}

export function ToastImage({
	n,
	size,
}: {
	n: Notifd.Notification;
	size: number;
}) {
	if (!(n.image && fileExists(n.image))) {
		return null;
	}

	return <Thumbnail path={n.image} size={size} />;
}
