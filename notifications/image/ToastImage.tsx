import type Notifd from "gi://AstalNotifd";
import type Gdk from "gi://Gdk?version=4.0";
import Gtk from "gi://Gtk?version=4.0";
import { notificationImage } from "./image";

const ICON_SCALE = 0.55;

// picture isn't measured as an overlay child and can't stretch toast
function Thumbnail({
	paintable,
	size,
}: {
	paintable: Gdk.Paintable;
	size: number;
}) {
	return (
		<Gtk.Overlay
			class="toast-image"
			overflow={Gtk.Overflow.HIDDEN}
			valign={Gtk.Align.START}
		>
			<Gtk.Box heightRequest={size} widthRequest={size} />
			<Gtk.Picture
				contentFit={Gtk.ContentFit.COVER}
				paintable={paintable}
				slot="overlay"
			/>
		</Gtk.Overlay>
	);
}

function IconTile({ icon, size }: { icon: string; size: number }) {
	return (
		<Gtk.Box
			class="toast-icon-tile"
			heightRequest={size}
			valign={Gtk.Align.START}
			widthRequest={size}
		>
			<Gtk.Image
				halign={Gtk.Align.CENTER}
				hexpand={true}
				iconName={icon}
				pixelSize={Math.round(size * ICON_SCALE)}
				valign={Gtk.Align.CENTER}
				vexpand={true}
			/>
		</Gtk.Box>
	);
}

export function ToastImage({
	n,
	size,
}: {
	n: Notifd.Notification;
	size: number;
}) {
	const image = notificationImage(n);

	if (image === null) {
		return null;
	}

	if (typeof image === "string") {
		return <IconTile icon={image} size={size} />;
	}

	return <Thumbnail paintable={image} size={size} />;
}
