import Notifd from "gi://AstalNotifd";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import Pango from "gi://Pango";
import { createPoll } from "@lib/poll";
import type { NotifIcon } from "@notifications/config";
import type { Accessor } from "gnim";
import { AppIcon } from "./AppIcon";

const { END } = Pango.EllipsizeMode;

const MINUTE_MS = GLib.TIME_SPAN_MINUTE / GLib.TIME_SPAN_MILLISECOND;

function timeAgo(unix: number): string {
	const elapsed = GLib.get_real_time() - unix * GLib.USEC_PER_SEC;

	if (elapsed < GLib.TIME_SPAN_MINUTE) {
		return "now";
	}

	if (elapsed < GLib.TIME_SPAN_HOUR) {
		return `${Math.floor(elapsed / GLib.TIME_SPAN_MINUTE)} min ago`;
	}

	return `${Math.floor(elapsed / GLib.TIME_SPAN_HOUR)} h ago`;
}

export function ToastHeader({
	n,
	dismiss,
	gap,
	icon,
	paused,
}: {
	n: Notifd.Notification;
	dismiss: () => void;
	gap: number;
	icon: NotifIcon;
	paused: Accessor<boolean>;
}) {
	const app = n.appName || "Unknown";
	const ago = createPoll(timeAgo(n.time), MINUTE_MS, () => timeAgo(n.time));

	return (
		<Gtk.Box class="toast-header" spacing={gap}>
			{Boolean(n.appIcon) && <AppIcon config={icon} name={n.appIcon} />}
			<Gtk.Label
				class="toast-meta"
				ellipsize={END}
				hexpand={true}
				label={ago.as((text) => `${app} · ${text}`)}
				xalign={0}
			/>
			<Gtk.Label class="toast-paused" label="Paused" visible={paused} />
			{n.urgency === Notifd.Urgency.CRITICAL && (
				<Gtk.Label class="toast-tag" label="Critical" />
			)}
			<Gtk.Button
				class="toast-close"
				iconName="window-close-symbolic"
				onClicked={dismiss}
			/>
		</Gtk.Box>
	);
}
