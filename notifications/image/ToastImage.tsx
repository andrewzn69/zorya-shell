import type Notifd from "gi://AstalNotifd";
import type Gdk from "gi://Gdk?version=4.0";
import Gtk from "gi://Gtk?version=4.0";
import type { NotifImage } from "@notifications/config";
import { notificationImage } from "./image";

const ICON_SCALE = 0.55;

// picture isn't measured as an overlay child and can't stretch toast
function Thumbnail({
	paintable,
	config,
}: {
	paintable: Gdk.Paintable;
	config: NotifImage;
}) {
	return (
		<Gtk.Overlay
			class="toast-image"
			overflow={Gtk.Overflow.HIDDEN}
			valign={Gtk.Align.START}
		>
			<Gtk.Box heightRequest={config.height} widthRequest={config.width} />
			<Gtk.Picture
				contentFit={Gtk.ContentFit.COVER}
				paintable={paintable}
				slot="overlay"
			/>
		</Gtk.Overlay>
	);
}

function IconTile({ icon, config }: { icon: string; config: NotifImage }) {
	const side = Math.min(config.width, config.height);

	return (
		<Gtk.Box
			class="toast-icon-tile"
			heightRequest={config.height}
			valign={Gtk.Align.START}
			widthRequest={config.width}
		>
			<Gtk.Image
				halign={Gtk.Align.CENTER}
				hexpand={true}
				iconName={icon}
				pixelSize={Math.round(side * ICON_SCALE)}
				valign={Gtk.Align.CENTER}
				vexpand={true}
			/>
		</Gtk.Box>
	);
}

export function ToastImage({
	n,
	config,
}: {
	n: Notifd.Notification;
	config: NotifImage;
}) {
	const image = notificationImage(n);

	if (image === null) {
		return null;
	}

	if (typeof image === "string") {
		return <IconTile config={config} icon={image} />;
	}

	return <Thumbnail config={config} paintable={image} />;
}
