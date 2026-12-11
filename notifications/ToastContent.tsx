import type Notifd from "gi://AstalNotifd";
import Gtk from "gi://Gtk?version=4.0";
import type { NotifConfig } from "./config";
import { ToastImage } from "./ToastImage";

const { VERTICAL } = Gtk.Orientation;

export function ToastContent({
	n,
	config,
}: {
	n: Notifd.Notification;
	config: NotifConfig;
}) {
	return (
		<Gtk.Box class="toast-content" spacing={config.spacing.gap}>
			<Gtk.Box hexpand={true} orientation={VERTICAL}>
				<Gtk.Label
					class="toast-summary"
					label={n.summary}
					maxWidthChars={config.maxChars}
					wrap={true}
					xalign={0}
				/>
				{Boolean(n.body) && (
					<Gtk.Label
						class="toast-body"
						label={n.body}
						maxWidthChars={config.maxChars}
						useMarkup={true}
						wrap={true}
						xalign={0}
					/>
				)}
			</Gtk.Box>
			<ToastImage n={n} size={config.imageSize} />
		</Gtk.Box>
	);
}
