import type Notifd from "gi://AstalNotifd";
import type Gdk from "gi://Gdk?version=4.0";
import Gtk from "gi://Gtk?version=4.0";
import type { NotifImage } from "@notifications/config";
import { notificationImage } from "./image";

const ICON_SCALE = 0.55;

// keeps picture's shape so nothing gets cut off or stretched
function fittedSize(texture: Gdk.Texture, config: NotifImage) {
	const scale = Math.min(
		config.width / texture.width,
		config.height / texture.height,
	);

	return {
		width: Math.round(texture.width * scale),
		height: Math.round(texture.height * scale),
	};
}

// picture isn't measured as an overlay child and can't stretch toast
function Thumbnail({
	texture,
	config,
}: {
	texture: Gdk.Texture;
	config: NotifImage;
}) {
	const { width, height } = fittedSize(texture, config);

	return (
		<Gtk.Overlay
			class="toast-image"
			overflow={Gtk.Overflow.HIDDEN}
			valign={Gtk.Align.START}
		>
			<Gtk.Box heightRequest={height} widthRequest={width} />
			<Gtk.Picture
				contentFit={Gtk.ContentFit.COVER}
				paintable={texture}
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

	return <Thumbnail config={config} texture={image} />;
}
