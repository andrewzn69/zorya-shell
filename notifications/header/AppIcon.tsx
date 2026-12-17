import type Gdk from "gi://Gdk?version=4.0";
import Gtk from "gi://Gtk?version=4.0";
import type { NotifIcon } from "@notifications/config";
import { hasIcon, loadImage } from "@notifications/image/image";

const { CENTER } = Gtk.Align;

// unset pixel size keeps gtk's own icon size
const GTK_SIZE = -1;

// symbolic icons take their color from css
function iconName(name: string) {
	const symbolic = `${name}-symbolic`;

	if (hasIcon(symbolic)) {
		return symbolic;
	}

	return name;
}

function AppImage({
	image,
	size,
	expand,
}: {
	image: string | Gdk.Paintable;
	size: number;
	expand: boolean;
}) {
	if (typeof image === "string") {
		return (
			<Gtk.Image
				class="toast-icon"
				halign={CENTER}
				hexpand={expand}
				iconName={iconName(image)}
				pixelSize={size}
				valign={CENTER}
				vexpand={expand}
			/>
		);
	}

	return (
		<Gtk.Image
			class="toast-icon"
			halign={CENTER}
			hexpand={expand}
			paintable={image}
			pixelSize={size}
			valign={CENTER}
			vexpand={expand}
		/>
	);
}

export function AppIcon({ name, config }: { name: string; config: NotifIcon }) {
	const image = loadImage(name);

	if (image === null) {
		return null;
	}

	const size = config.size ?? GTK_SIZE;

	if (config.tile === 0) {
		return <AppImage expand={false} image={image} size={size} />;
	}

	// explicit expand keeps centered icon from stretching header
	return (
		<Gtk.Box
			class="toast-app-tile"
			heightRequest={config.tile}
			hexpand={false}
			valign={CENTER}
			vexpand={false}
			widthRequest={config.tile}
		>
			<AppImage expand={true} image={image} size={size} />
		</Gtk.Box>
	);
}
