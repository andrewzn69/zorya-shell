import Gtk from "gi://Gtk?version=4.0";
import { hasIcon, loadImage } from "@notifications/image/image";

// symbolic icons take their color from css
function iconName(name: string) {
	const symbolic = `${name}-symbolic`;

	if (hasIcon(symbolic)) {
		return symbolic;
	}

	return name;
}

export function AppIcon({ icon }: { icon: string }) {
	const image = loadImage(icon);

	if (image === null) {
		return null;
	}

	if (typeof image === "string") {
		return <Gtk.Image class="toast-icon" iconName={iconName(image)} />;
	}

	return <Gtk.Image class="toast-icon" paintable={image} />;
}
