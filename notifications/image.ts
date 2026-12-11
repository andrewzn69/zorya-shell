import type Notifd from "gi://AstalNotifd";
import Gdk from "gi://Gdk?version=4.0";
import GLib from "gi://GLib";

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

function fromPath(path: string): Gdk.Texture | null {
	if (!path) {
		return null;
	}

	try {
		return Gdk.Texture.new_from_filename(path);
	} catch (error) {
		// app sent a missing file or one that is not an image
		if (error instanceof GLib.Error) {
			return null;
		}

		throw error;
	}
}

// spec's order of precedence
export function imageTexture(n: Notifd.Notification): Gdk.Texture | null {
	return (
		fromPixels(n, "image-data") ??
		// older name of hint above
		fromPixels(n, "image_data") ??
		fromPath(n.image) ??
		fromPixels(n, "icon_data")
	);
}
