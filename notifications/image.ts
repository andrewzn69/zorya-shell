import type Notifd from "gi://AstalNotifd";
import Gdk from "gi://Gdk?version=4.0";
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";

const PIXELS_TYPE = "(iiibiiay)"; // struct of width, height, rowstride, has alpha, bits per sample, channels and pixel bytes
const BITS_PER_SAMPLE = 8;
const RGB_CHANNELS = 3;
const RGBA_CHANNELS = 4;

function isPixels(
	variant: GLib.Variant | null,
): variant is GLib.Variant<typeof PIXELS_TYPE> {
	return variant?.get_type_string() === PIXELS_TYPE;
}

function pixelFormat(hasAlpha: boolean, channels: number) {
	if (hasAlpha && channels === RGBA_CHANNELS) {
		return Gdk.MemoryFormat.R8G8B8A8;
	}

	if (!hasAlpha && channels === RGB_CHANNELS) {
		return Gdk.MemoryFormat.R8G8B8;
	}

	return null;
}

function fromPixels(n: Notifd.Notification, hint: string): Gdk.Texture | null {
	const variant = n.get_hint(hint);

	if (!isPixels(variant)) {
		return null;
	}

	const [width, height, rowstride, hasAlpha, bitsPerSample, channels, data] =
		variant.deepUnpack();
	const format = pixelFormat(hasAlpha, channels);
	const rowSize = width * channels;
	// pixbuf data can leave out padding after its last row
	const fits =
		width > 0 &&
		height > 0 &&
		rowstride >= rowSize &&
		data.length >= rowstride * (height - 1) + rowSize;

	if (format === null || bitsPerSample !== BITS_PER_SAMPLE || !fits) {
		return null;
	}

	return Gdk.MemoryTexture.new(width, height, format, data, rowstride);
}

// spec allows a file uri or an icon name, and apps also send plain paths
function sourceFile(source: string): Gio.File | null {
	if (GLib.path_is_absolute(source)) {
		return Gio.File.new_for_path(source);
	}

	if (GLib.uri_peek_scheme(source) === "file") {
		return Gio.File.new_for_uri(source);
	}

	return null;
}

function loadTexture(file: Gio.File): Gdk.Texture | null {
	try {
		return Gdk.Texture.new_from_file(file);
	} catch (error) {
		// app sent a missing file or one that is not an image
		if (error instanceof GLib.Error) {
			return null;
		}

		throw error;
	}
}

export function hasIcon(name: string) {
	const display = Gdk.Display.get_default();

	return (
		display !== null && Gtk.IconTheme.get_for_display(display).has_icon(name)
	);
}

// texture for a file, name for a theme icon, null when neither exists
export function loadImage(source: string): Gdk.Texture | string | null {
	if (!source) {
		return null;
	}

	const file = sourceFile(source);

	if (file) {
		return loadTexture(file);
	}

	if (hasIcon(source)) {
		return source;
	}

	return null;
}

// spec's order of precedence
export function notificationImage(
	n: Notifd.Notification,
): Gdk.Texture | string | null {
	return (
		fromPixels(n, "image-data") ??
		// older name of hint above
		fromPixels(n, "image_data") ??
		loadImage(n.image) ??
		fromPixels(n, "icon_data")
	);
}
